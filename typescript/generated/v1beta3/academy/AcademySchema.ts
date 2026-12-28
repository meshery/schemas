/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const AcademySchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Academy API",
    "description": "OpenAPI schema for Meshery Academy content and curriculum management.",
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
      "name": "Academy",
      "description": "Operations related to Meshery Academy content and curriculum"
    }
  ],
  "paths": {
    "/api/academy/curricula/registered": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "getMyAcademyCurricula",
        "summary": "Get academy content",
        "description": "Returns a list of academy content registered by the user with optional filtering.",
        "parameters": [
          {
            "name": "contentType",
            "in": "query",
            "description": "Filter content by content types",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "orgId",
            "in": "query",
            "description": "Filter content by organization IDs",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A list of content with total count",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "total": {
                      "type": "integer",
                      "description": "Total number of Curricula",
                      "example": 7,
                      "minimum": 0
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "x-go-type": "AcademyCurricula",
                        "type": "object",
                        "additionalProperties": false,
                        "description": "AcademyCurricula entity schema.",
                        "required": [
                          "id",
                          "type",
                          "orgId",
                          "visibility",
                          "status",
                          "slug",
                          "createdAt",
                          "updatedAt",
                          "deletedAt",
                          "metadata",
                          "level"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Id of the Curricula",
                            "example": "923458-3490394-934893",
                            "x-go-name": "ID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "json": "id"
                            },
                            "maxLength": 500,
                            "format": "uuid"
                          },
                          "type": {
                            "x-go-type": "ContentType",
                            "x-oapi-codegen-extra-tags": {
                              "db": "type"
                            },
                            "type": "string",
                            "enum": [
                              "learning-path",
                              "challenge",
                              "certification"
                            ]
                          },
                          "orgId": {
                            "type": "string",
                            "description": "Organization ID that owns this learning path",
                            "example": "meshery",
                            "x-oapi-codegen-extra-tags": {
                              "db": "org_id",
                              "json": "orgId"
                            }
                          },
                          "visibility": {
                            "description": "Visibility of the Curricula",
                            "x-go-type": "Visibility",
                            "x-oapi-codegen-extra-tags": {
                              "db": "visibility",
                              "json": "visibility"
                            },
                            "type": "string",
                            "enum": [
                              "public",
                              "private"
                            ]
                          },
                          "status": {
                            "example": "ready",
                            "description": "Status of the Curricula",
                            "x-go-type": "Status",
                            "x-oapi-codegen-extra-tags": {
                              "db": "status",
                              "json": "status"
                            },
                            "type": "string",
                            "enum": [
                              "ready",
                              "archived",
                              "not_ready"
                            ]
                          },
                          "slug": {
                            "type": "string",
                            "description": "slug of the Curricula",
                            "example": "intro-kubernetes-course",
                            "maxLength": 500
                          },
                          "level": {
                            "description": "Level of the Curricula",
                            "x-go-type": "Level",
                            "x-oapi-codegen-extra-tags": {
                              "db": "level",
                              "json": "level"
                            },
                            "type": "string",
                            "enum": [
                              "beginner",
                              "intermediate",
                              "advanced"
                            ]
                          },
                          "badgeId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "ID of the badge to be awarded on completion of this curricula",
                            "x-go-type": "core.Uuid",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "badge_id",
                              "json": "badgeId"
                            }
                          },
                          "inviteId": {
                            "allOf": [
                              {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              }
                            ],
                            "description": "ID of the invite associated with this Curricula",
                            "x-oapi-codegen-extra-tags": {
                              "db": "invite_id",
                              "json": "inviteId"
                            }
                          },
                          "workspaceId": {
                            "allOf": [
                              {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              }
                            ],
                            "description": "ID of the workspace to which this Curricula belongs",
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId"
                            }
                          },
                          "createdAt": {
                            "allOf": [
                              {
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              }
                            ],
                            "description": "When the Curricula item was created",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "json": "createdAt"
                            }
                          },
                          "updatedAt": {
                            "allOf": [
                              {
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              }
                            ],
                            "description": "When the Curricula was last updated",
                            "x-go-type": "core.Time",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            }
                          },
                          "deletedAt": {
                            "allOf": [
                              {
                                "description": "Timestamp when the resource was deleted.",
                                "x-go-type": "NullTime",
                                "type": "string",
                                "format": "date-time",
                                "x-go-name": "DeletedAt",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "deleted_at",
                                  "yaml": "deleted_at"
                                },
                                "x-go-type-skip-optional-pointer": true
                              }
                            ],
                            "x-go-type": "core.NullTime",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            }
                          },
                          "metadata": {
                            "type": "object",
                            "description": "Additional metadata about the Curricula",
                            "additionalProperties": true,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "metadata",
                              "json": "metadata"
                            },
                            "oneOf": [
                              {
                                "x-go-type": "CurriculaMetadata",
                                "type": "object",
                                "properties": {
                                  "title": {
                                    "type": "string",
                                    "description": "Title of the learning path",
                                    "example": "Mastering Kubernetes for Engineers",
                                    "maxLength": 500
                                  },
                                  "description": {
                                    "type": "string",
                                    "description": "Short description of the curricula",
                                    "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                                    "maxLength": 5000
                                  },
                                  "detailedDescription": {
                                    "type": "string",
                                    "description": "Detailed description of the curricula",
                                    "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                                    "maxLength": 500
                                  },
                                  "banner": {
                                    "type": "string",
                                    "format": "uri",
                                    "nullable": true,
                                    "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                    "example": "kubernetes-icon.svg"
                                  },
                                  "permalink": {
                                    "type": "string",
                                    "format": "uri",
                                    "description": "Canonical URL for the learning path",
                                    "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                                  },
                                  "certificate": {
                                    "x-go-type": "Certificate",
                                    "type": "object",
                                    "required": [
                                      "id",
                                      "orgId",
                                      "title",
                                      "description",
                                      "issuingAuthorities",
                                      "issuedDate",
                                      "recipientId",
                                      "recipientName"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Unique identifier for the certificate",
                                        "example": "550e8400-e29b-41d4-a716-446655440000",
                                        "x-go-name": "ID",
                                        "maxLength": 500,
                                        "format": "uuid"
                                      },
                                      "orgId": {
                                        "type": "string",
                                        "format": "uuid",
                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                        "x-go-type": "uuid.UUID",
                                        "x-go-type-import": {
                                          "path": "github.com/gofrs/uuid"
                                        }
                                      },
                                      "recipientId": {
                                        "type": "string",
                                        "description": "ID of the recipient (user) who received the certificate",
                                        "example": "550e8400-e29b-41d4-a716-446655440001",
                                        "maxLength": 500,
                                        "format": "uuid"
                                      },
                                      "recipientName": {
                                        "type": "string",
                                        "description": "Name of the recipient (user) who received the certificate",
                                        "example": "John Doe",
                                        "maxLength": 500
                                      },
                                      "title": {
                                        "type": "string",
                                        "description": "Title of the certificate",
                                        "example": "Kubernetes Expert Certification",
                                        "maxLength": 500
                                      },
                                      "description": {
                                        "type": "string",
                                        "description": "Description of the certificate",
                                        "example": "Awarded for successfully completing the Kubernetes Expert course",
                                        "maxLength": 5000
                                      },
                                      "issuingAuthorities": {
                                        "type": "array",
                                        "items": {
                                          "x-go-type": "CertificateIssuingAuthority",
                                          "type": "object",
                                          "required": [
                                            "name",
                                            "url"
                                          ],
                                          "properties": {
                                            "name": {
                                              "type": "string",
                                              "description": "Name of the issuing authority",
                                              "example": "Cloud Native Foundation",
                                              "minLength": 1,
                                              "maxLength": 255
                                            },
                                            "role": {
                                              "type": "string",
                                              "description": "Role of the issuing authority",
                                              "example": "COO",
                                              "maxLength": 500
                                            },
                                            "signatureUrl": {
                                              "type": "string",
                                              "format": "uri",
                                              "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                              "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                            }
                                          }
                                        },
                                        "description": "List of issuing authorities for the certificate"
                                      },
                                      "issuedDate": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Date when the certificate was issued",
                                        "example": "2023-10-01 12:00:00+00:00"
                                      },
                                      "expirationDate": {
                                        "type": "string",
                                        "format": "date-time",
                                        "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                        "example": "2025-10-01 12:00:00+00:00"
                                      },
                                      "expiresIn": {
                                        "type": "integer",
                                        "description": "Number of months after which the certificate expires",
                                        "example": 24,
                                        "minimum": 0
                                      }
                                    }
                                  },
                                  "children": {
                                    "type": "array",
                                    "description": "List of children items in the top-level curricula",
                                    "items": {
                                      "x-go-type": "ChildNode",
                                      "type": "object",
                                      "properties": {
                                        "id": {
                                          "type": "string",
                                          "description": "Unique identifier for the course",
                                          "example": "550e8400-e29b-41d4-a716-446655440002",
                                          "x-go-name": "ID",
                                          "x-oapi-codegen-extra-tags": {
                                            "db": "id",
                                            "json": "id"
                                          },
                                          "maxLength": 500,
                                          "format": "uuid"
                                        },
                                        "title": {
                                          "type": "string",
                                          "description": "Title of the course",
                                          "example": "Kubernetes Basics",
                                          "maxLength": 500
                                        },
                                        "permalink": {
                                          "type": "string",
                                          "format": "uri",
                                          "description": "URL to the course content",
                                          "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                        },
                                        "description": {
                                          "type": "string",
                                          "description": "Course description",
                                          "example": "Learn the basics of Kubernetes",
                                          "maxLength": 5000
                                        },
                                        "weight": {
                                          "type": "number",
                                          "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                          "example": "eg 1 , 2",
                                          "minimum": 0
                                        },
                                        "banner": {
                                          "type": "string",
                                          "format": "uri",
                                          "nullable": true,
                                          "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                          "example": "kubernetes-icon.svg"
                                        },
                                        "type": {
                                          "x-go-type": "ContentType",
                                          "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                          "type": "string",
                                          "enum": [
                                            "learning-path",
                                            "challenge",
                                            "certification"
                                          ]
                                        },
                                        "children": {
                                          "type": "array",
                                          "description": "List of child nodes (sub-courses or modules)",
                                          "items": {
                                            "type": "object",
                                            "x-go-type": "ChildNode"
                                          }
                                        }
                                      },
                                      "required": [
                                        "title",
                                        "description",
                                        "id",
                                        "permalink"
                                      ]
                                    }
                                  }
                                },
                                "required": [
                                  "title",
                                  "description",
                                  "permalink"
                                ]
                              }
                            ]
                          }
                        }
                      },
                      "description": "The data of the academycurriculalistresponse."
                    }
                  },
                  "required": [
                    "total",
                    "data"
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/curricula": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "createAcademyCurricula",
        "summary": "Create a new academy curricula",
        "description": "Creates a new academy curricula with the provided details.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "type": {
                    "description": "Type of the curricula",
                    "x-go-name": "Type",
                    "x-go-type": "ContentType",
                    "x-oapi-codegen-extra-tags": {
                      "json": "type"
                    },
                    "type": "string",
                    "enum": [
                      "learning-path",
                      "challenge",
                      "certification"
                    ]
                  },
                  "title": {
                    "type": "string",
                    "description": "Title of the curricula",
                    "example": "Introduction to Kubernetes",
                    "x-go-name": "Title",
                    "x-oapi-codegen-extra-tags": {
                      "json": "title"
                    },
                    "maxLength": 500
                  },
                  "orgId": {
                    "type": "string",
                    "description": "Organization ID that owns this learning path",
                    "example": "meshery",
                    "x-oapi-codegen-extra-tags": {
                      "db": "org_id",
                      "json": "orgId"
                    }
                  },
                  "workspaceId": {
                    "allOf": [
                      {
                        "type": "string",
                        "format": "uuid",
                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      }
                    ],
                    "description": "ID of the workspace to which this Curricula belongs",
                    "x-oapi-codegen-extra-tags": {
                      "db": "workspace_id",
                      "json": "workspaceId"
                    }
                  },
                  "badgeId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "ID of the badge to be awarded on completion of this curricula",
                    "x-go-type": "core.Uuid",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "db": "badge_id",
                      "json": "badgeId"
                    }
                  },
                  "teamId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "TeamId",
                    "x-oapi-codegen-extra-tags": {
                      "json": "teamId",
                      "db": "team_id"
                    }
                  },
                  "accessExpiresAt": {
                    "allOf": [
                      {
                        "type": "string",
                        "format": "date-time",
                        "x-go-type-skip-optional-pointer": true
                      }
                    ],
                    "description": "Expiry time for curricula access",
                    "x-go-type": "*time.Time",
                    "x-go-type-import": {
                      "path": "time"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "accessExpiresAt",
                      "db": "access_expires_at"
                    }
                  },
                  "accessStatus": {
                    "description": "Current access status of the curricula",
                    "x-go-name": "AccessStatus",
                    "x-go-type": "invitationv1beta3.InvitationStatus",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/invitation",
                      "name": "invitationv1beta3"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "json": "accessStatus",
                      "db": "access_status"
                    },
                    "type": "string",
                    "enum": [
                      "enabled",
                      "disabled"
                    ]
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Additional metadata about the Curricula",
                    "additionalProperties": true,
                    "x-go-type": "core.Map",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "db": "metadata",
                      "json": "metadata"
                    },
                    "oneOf": [
                      {
                        "x-go-type": "CurriculaMetadata",
                        "type": "object",
                        "properties": {
                          "title": {
                            "type": "string",
                            "description": "Title of the learning path",
                            "example": "Mastering Kubernetes for Engineers",
                            "maxLength": 500
                          },
                          "description": {
                            "type": "string",
                            "description": "Short description of the curricula",
                            "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                            "maxLength": 5000
                          },
                          "detailedDescription": {
                            "type": "string",
                            "description": "Detailed description of the curricula",
                            "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                            "maxLength": 500
                          },
                          "banner": {
                            "type": "string",
                            "format": "uri",
                            "nullable": true,
                            "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                            "example": "kubernetes-icon.svg"
                          },
                          "permalink": {
                            "type": "string",
                            "format": "uri",
                            "description": "Canonical URL for the learning path",
                            "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                          },
                          "certificate": {
                            "x-go-type": "Certificate",
                            "type": "object",
                            "required": [
                              "id",
                              "orgId",
                              "title",
                              "description",
                              "issuingAuthorities",
                              "issuedDate",
                              "recipientId",
                              "recipientName"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Unique identifier for the certificate",
                                "example": "550e8400-e29b-41d4-a716-446655440000",
                                "x-go-name": "ID",
                                "maxLength": 500,
                                "format": "uuid"
                              },
                              "orgId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "recipientId": {
                                "type": "string",
                                "description": "ID of the recipient (user) who received the certificate",
                                "example": "550e8400-e29b-41d4-a716-446655440001",
                                "maxLength": 500,
                                "format": "uuid"
                              },
                              "recipientName": {
                                "type": "string",
                                "description": "Name of the recipient (user) who received the certificate",
                                "example": "John Doe",
                                "maxLength": 500
                              },
                              "title": {
                                "type": "string",
                                "description": "Title of the certificate",
                                "example": "Kubernetes Expert Certification",
                                "maxLength": 500
                              },
                              "description": {
                                "type": "string",
                                "description": "Description of the certificate",
                                "example": "Awarded for successfully completing the Kubernetes Expert course",
                                "maxLength": 5000
                              },
                              "issuingAuthorities": {
                                "type": "array",
                                "items": {
                                  "x-go-type": "CertificateIssuingAuthority",
                                  "type": "object",
                                  "required": [
                                    "name",
                                    "url"
                                  ],
                                  "properties": {
                                    "name": {
                                      "type": "string",
                                      "description": "Name of the issuing authority",
                                      "example": "Cloud Native Foundation",
                                      "minLength": 1,
                                      "maxLength": 255
                                    },
                                    "role": {
                                      "type": "string",
                                      "description": "Role of the issuing authority",
                                      "example": "COO",
                                      "maxLength": 500
                                    },
                                    "signatureUrl": {
                                      "type": "string",
                                      "format": "uri",
                                      "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                      "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                    }
                                  }
                                },
                                "description": "List of issuing authorities for the certificate"
                              },
                              "issuedDate": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Date when the certificate was issued",
                                "example": "2023-10-01 12:00:00+00:00"
                              },
                              "expirationDate": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                "example": "2025-10-01 12:00:00+00:00"
                              },
                              "expiresIn": {
                                "type": "integer",
                                "description": "Number of months after which the certificate expires",
                                "example": 24,
                                "minimum": 0
                              }
                            }
                          },
                          "children": {
                            "type": "array",
                            "description": "List of children items in the top-level curricula",
                            "items": {
                              "x-go-type": "ChildNode",
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "Unique identifier for the course",
                                  "example": "550e8400-e29b-41d4-a716-446655440002",
                                  "x-go-name": "ID",
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "id",
                                    "json": "id"
                                  },
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "title": {
                                  "type": "string",
                                  "description": "Title of the course",
                                  "example": "Kubernetes Basics",
                                  "maxLength": 500
                                },
                                "permalink": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "URL to the course content",
                                  "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Course description",
                                  "example": "Learn the basics of Kubernetes",
                                  "maxLength": 5000
                                },
                                "weight": {
                                  "type": "number",
                                  "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                  "example": "eg 1 , 2",
                                  "minimum": 0
                                },
                                "banner": {
                                  "type": "string",
                                  "format": "uri",
                                  "nullable": true,
                                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                  "example": "kubernetes-icon.svg"
                                },
                                "type": {
                                  "x-go-type": "ContentType",
                                  "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                  "type": "string",
                                  "enum": [
                                    "learning-path",
                                    "challenge",
                                    "certification"
                                  ]
                                },
                                "children": {
                                  "type": "array",
                                  "description": "List of child nodes (sub-courses or modules)",
                                  "items": {
                                    "type": "object",
                                    "x-go-type": "ChildNode"
                                  }
                                }
                              },
                              "required": [
                                "title",
                                "description",
                                "id",
                                "permalink"
                              ]
                            }
                          }
                        },
                        "required": [
                          "title",
                          "description",
                          "permalink"
                        ]
                      }
                    ]
                  }
                },
                "required": [
                  "type",
                  "title",
                  "orgId",
                  "workspaceId",
                  "teamId",
                  "accessStatus",
                  "metadata"
                ]
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "created the curricula",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "AcademyCurricula entity schema.",
                  "required": [
                    "id",
                    "type",
                    "orgId",
                    "visibility",
                    "status",
                    "slug",
                    "createdAt",
                    "updatedAt",
                    "deletedAt",
                    "metadata",
                    "level"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Id of the Curricula",
                      "example": "923458-3490394-934893",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "type": {
                      "x-go-type": "ContentType",
                      "x-oapi-codegen-extra-tags": {
                        "db": "type"
                      },
                      "type": "string",
                      "enum": [
                        "learning-path",
                        "challenge",
                        "certification"
                      ]
                    },
                    "orgId": {
                      "type": "string",
                      "description": "Organization ID that owns this learning path",
                      "example": "meshery",
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      }
                    },
                    "visibility": {
                      "description": "Visibility of the Curricula",
                      "x-go-type": "Visibility",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility",
                        "json": "visibility"
                      },
                      "type": "string",
                      "enum": [
                        "public",
                        "private"
                      ]
                    },
                    "status": {
                      "example": "ready",
                      "description": "Status of the Curricula",
                      "x-go-type": "Status",
                      "x-oapi-codegen-extra-tags": {
                        "db": "status",
                        "json": "status"
                      },
                      "type": "string",
                      "enum": [
                        "ready",
                        "archived",
                        "not_ready"
                      ]
                    },
                    "slug": {
                      "type": "string",
                      "description": "slug of the Curricula",
                      "example": "intro-kubernetes-course",
                      "maxLength": 500
                    },
                    "level": {
                      "description": "Level of the Curricula",
                      "x-go-type": "Level",
                      "x-oapi-codegen-extra-tags": {
                        "db": "level",
                        "json": "level"
                      },
                      "type": "string",
                      "enum": [
                        "beginner",
                        "intermediate",
                        "advanced"
                      ]
                    },
                    "badgeId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of the badge to be awarded on completion of this curricula",
                      "x-go-type": "core.Uuid",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "badge_id",
                        "json": "badgeId"
                      }
                    },
                    "inviteId": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      ],
                      "description": "ID of the invite associated with this Curricula",
                      "x-oapi-codegen-extra-tags": {
                        "db": "invite_id",
                        "json": "inviteId"
                      }
                    },
                    "workspaceId": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      ],
                      "description": "ID of the workspace to which this Curricula belongs",
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId"
                      }
                    },
                    "createdAt": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "description": "When the Curricula item was created",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      }
                    },
                    "updatedAt": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "description": "When the Curricula was last updated",
                      "x-go-type": "core.Time",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      }
                    },
                    "deletedAt": {
                      "allOf": [
                        {
                          "description": "Timestamp when the resource was deleted.",
                          "x-go-type": "NullTime",
                          "type": "string",
                          "format": "date-time",
                          "x-go-name": "DeletedAt",
                          "x-oapi-codegen-extra-tags": {
                            "db": "deleted_at",
                            "yaml": "deleted_at"
                          },
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "x-go-type": "core.NullTime",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Additional metadata about the Curricula",
                      "additionalProperties": true,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      },
                      "oneOf": [
                        {
                          "x-go-type": "CurriculaMetadata",
                          "type": "object",
                          "properties": {
                            "title": {
                              "type": "string",
                              "description": "Title of the learning path",
                              "example": "Mastering Kubernetes for Engineers",
                              "maxLength": 500
                            },
                            "description": {
                              "type": "string",
                              "description": "Short description of the curricula",
                              "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                              "maxLength": 5000
                            },
                            "detailedDescription": {
                              "type": "string",
                              "description": "Detailed description of the curricula",
                              "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                              "maxLength": 500
                            },
                            "banner": {
                              "type": "string",
                              "format": "uri",
                              "nullable": true,
                              "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                              "example": "kubernetes-icon.svg"
                            },
                            "permalink": {
                              "type": "string",
                              "format": "uri",
                              "description": "Canonical URL for the learning path",
                              "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                            },
                            "certificate": {
                              "x-go-type": "Certificate",
                              "type": "object",
                              "required": [
                                "id",
                                "orgId",
                                "title",
                                "description",
                                "issuingAuthorities",
                                "issuedDate",
                                "recipientId",
                                "recipientName"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "Unique identifier for the certificate",
                                  "example": "550e8400-e29b-41d4-a716-446655440000",
                                  "x-go-name": "ID",
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "orgId": {
                                  "type": "string",
                                  "format": "uuid",
                                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                  "x-go-type": "uuid.UUID",
                                  "x-go-type-import": {
                                    "path": "github.com/gofrs/uuid"
                                  }
                                },
                                "recipientId": {
                                  "type": "string",
                                  "description": "ID of the recipient (user) who received the certificate",
                                  "example": "550e8400-e29b-41d4-a716-446655440001",
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "recipientName": {
                                  "type": "string",
                                  "description": "Name of the recipient (user) who received the certificate",
                                  "example": "John Doe",
                                  "maxLength": 500
                                },
                                "title": {
                                  "type": "string",
                                  "description": "Title of the certificate",
                                  "example": "Kubernetes Expert Certification",
                                  "maxLength": 500
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Description of the certificate",
                                  "example": "Awarded for successfully completing the Kubernetes Expert course",
                                  "maxLength": 5000
                                },
                                "issuingAuthorities": {
                                  "type": "array",
                                  "items": {
                                    "x-go-type": "CertificateIssuingAuthority",
                                    "type": "object",
                                    "required": [
                                      "name",
                                      "url"
                                    ],
                                    "properties": {
                                      "name": {
                                        "type": "string",
                                        "description": "Name of the issuing authority",
                                        "example": "Cloud Native Foundation",
                                        "minLength": 1,
                                        "maxLength": 255
                                      },
                                      "role": {
                                        "type": "string",
                                        "description": "Role of the issuing authority",
                                        "example": "COO",
                                        "maxLength": 500
                                      },
                                      "signatureUrl": {
                                        "type": "string",
                                        "format": "uri",
                                        "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                        "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                      }
                                    }
                                  },
                                  "description": "List of issuing authorities for the certificate"
                                },
                                "issuedDate": {
                                  "type": "string",
                                  "format": "date-time",
                                  "description": "Date when the certificate was issued",
                                  "example": "2023-10-01 12:00:00+00:00"
                                },
                                "expirationDate": {
                                  "type": "string",
                                  "format": "date-time",
                                  "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                  "example": "2025-10-01 12:00:00+00:00"
                                },
                                "expiresIn": {
                                  "type": "integer",
                                  "description": "Number of months after which the certificate expires",
                                  "example": 24,
                                  "minimum": 0
                                }
                              }
                            },
                            "children": {
                              "type": "array",
                              "description": "List of children items in the top-level curricula",
                              "items": {
                                "x-go-type": "ChildNode",
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Unique identifier for the course",
                                    "example": "550e8400-e29b-41d4-a716-446655440002",
                                    "x-go-name": "ID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "id",
                                      "json": "id"
                                    },
                                    "maxLength": 500,
                                    "format": "uuid"
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "Title of the course",
                                    "example": "Kubernetes Basics",
                                    "maxLength": 500
                                  },
                                  "permalink": {
                                    "type": "string",
                                    "format": "uri",
                                    "description": "URL to the course content",
                                    "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                  },
                                  "description": {
                                    "type": "string",
                                    "description": "Course description",
                                    "example": "Learn the basics of Kubernetes",
                                    "maxLength": 5000
                                  },
                                  "weight": {
                                    "type": "number",
                                    "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                    "example": "eg 1 , 2",
                                    "minimum": 0
                                  },
                                  "banner": {
                                    "type": "string",
                                    "format": "uri",
                                    "nullable": true,
                                    "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                    "example": "kubernetes-icon.svg"
                                  },
                                  "type": {
                                    "x-go-type": "ContentType",
                                    "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                    "type": "string",
                                    "enum": [
                                      "learning-path",
                                      "challenge",
                                      "certification"
                                    ]
                                  },
                                  "children": {
                                    "type": "array",
                                    "description": "List of child nodes (sub-courses or modules)",
                                    "items": {
                                      "type": "object",
                                      "x-go-type": "ChildNode"
                                    }
                                  }
                                },
                                "required": [
                                  "title",
                                  "description",
                                  "id",
                                  "permalink"
                                ]
                              }
                            }
                          },
                          "required": [
                            "title",
                            "description",
                            "permalink"
                          ]
                        }
                      ]
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      },
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "getAcademyCurricula",
        "summary": "Get academy content",
        "description": "Returns a list of academy content with optional filtering.",
        "parameters": [
          {
            "name": "contentType",
            "in": "query",
            "description": "Filter content by content types",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "visibility",
            "in": "query",
            "description": "Filter content by visibility (public/private)",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "level",
            "in": "query",
            "description": "Filter content by difficulty level",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "orgId",
            "in": "query",
            "description": "Filter content by organization IDs",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "category",
            "in": "query",
            "description": "Filter content by categories",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "status",
            "in": "query",
            "description": "Filter by registration status",
            "required": false,
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "search",
            "in": "query",
            "description": "Search content by title",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "sort",
            "in": "query",
            "description": "Sort results by a specific field (e.g., title, createdAt)",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "order",
            "in": "query",
            "description": "Order of sorting (asc or desc)",
            "required": false,
            "schema": {
              "type": "string",
              "enum": [
                "asc",
                "desc"
              ]
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of results per page",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
          {
            "name": "pagesize",
            "in": "query",
            "description": "Number of results per page. Deprecated alias of pageSize.",
            "required": false,
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "page",
            "in": "query",
            "description": "Page number",
            "required": false,
            "schema": {
              "type": "integer"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A list of content with total count",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "total": {
                      "type": "integer",
                      "description": "Total number of Curricula",
                      "example": 7,
                      "minimum": 0
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "x-go-type": "AcademyCurriculaWithMetrics",
                        "x-go-type-skip-optional-pointer": true,
                        "allOf": [
                          {
                            "type": "object",
                            "additionalProperties": false,
                            "description": "AcademyCurricula entity schema.",
                            "required": [
                              "id",
                              "type",
                              "orgId",
                              "visibility",
                              "status",
                              "slug",
                              "createdAt",
                              "updatedAt",
                              "deletedAt",
                              "metadata",
                              "level"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Id of the Curricula",
                                "example": "923458-3490394-934893",
                                "x-go-name": "ID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id",
                                  "json": "id"
                                },
                                "maxLength": 500,
                                "format": "uuid"
                              },
                              "type": {
                                "x-go-type": "ContentType",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "type"
                                },
                                "type": "string",
                                "enum": [
                                  "learning-path",
                                  "challenge",
                                  "certification"
                                ]
                              },
                              "orgId": {
                                "type": "string",
                                "description": "Organization ID that owns this learning path",
                                "example": "meshery",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "org_id",
                                  "json": "orgId"
                                }
                              },
                              "visibility": {
                                "description": "Visibility of the Curricula",
                                "x-go-type": "Visibility",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "visibility",
                                  "json": "visibility"
                                },
                                "type": "string",
                                "enum": [
                                  "public",
                                  "private"
                                ]
                              },
                              "status": {
                                "example": "ready",
                                "description": "Status of the Curricula",
                                "x-go-type": "Status",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "status",
                                  "json": "status"
                                },
                                "type": "string",
                                "enum": [
                                  "ready",
                                  "archived",
                                  "not_ready"
                                ]
                              },
                              "slug": {
                                "type": "string",
                                "description": "slug of the Curricula",
                                "example": "intro-kubernetes-course",
                                "maxLength": 500
                              },
                              "level": {
                                "description": "Level of the Curricula",
                                "x-go-type": "Level",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "level",
                                  "json": "level"
                                },
                                "type": "string",
                                "enum": [
                                  "beginner",
                                  "intermediate",
                                  "advanced"
                                ]
                              },
                              "badgeId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "ID of the badge to be awarded on completion of this curricula",
                                "x-go-type": "core.Uuid",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "badge_id",
                                  "json": "badgeId"
                                }
                              },
                              "inviteId": {
                                "allOf": [
                                  {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  }
                                ],
                                "description": "ID of the invite associated with this Curricula",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "invite_id",
                                  "json": "inviteId"
                                }
                              },
                              "workspaceId": {
                                "allOf": [
                                  {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  }
                                ],
                                "description": "ID of the workspace to which this Curricula belongs",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "workspace_id",
                                  "json": "workspaceId"
                                }
                              },
                              "createdAt": {
                                "allOf": [
                                  {
                                    "type": "string",
                                    "format": "date-time",
                                    "x-go-type-skip-optional-pointer": true
                                  }
                                ],
                                "description": "When the Curricula item was created",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at",
                                  "json": "createdAt"
                                }
                              },
                              "updatedAt": {
                                "allOf": [
                                  {
                                    "type": "string",
                                    "format": "date-time",
                                    "x-go-type-skip-optional-pointer": true
                                  }
                                ],
                                "description": "When the Curricula was last updated",
                                "x-go-type": "core.Time",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at",
                                  "json": "updatedAt"
                                }
                              },
                              "deletedAt": {
                                "allOf": [
                                  {
                                    "description": "Timestamp when the resource was deleted.",
                                    "x-go-type": "NullTime",
                                    "type": "string",
                                    "format": "date-time",
                                    "x-go-name": "DeletedAt",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "deleted_at",
                                      "yaml": "deleted_at"
                                    },
                                    "x-go-type-skip-optional-pointer": true
                                  }
                                ],
                                "x-go-type": "core.NullTime",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "deleted_at",
                                  "json": "deletedAt"
                                }
                              },
                              "metadata": {
                                "type": "object",
                                "description": "Additional metadata about the Curricula",
                                "additionalProperties": true,
                                "x-go-type": "core.Map",
                                "x-go-type-skip-optional-pointer": true,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "metadata",
                                  "json": "metadata"
                                },
                                "oneOf": [
                                  {
                                    "x-go-type": "CurriculaMetadata",
                                    "type": "object",
                                    "properties": {
                                      "title": {
                                        "type": "string",
                                        "description": "Title of the learning path",
                                        "example": "Mastering Kubernetes for Engineers",
                                        "maxLength": 500
                                      },
                                      "description": {
                                        "type": "string",
                                        "description": "Short description of the curricula",
                                        "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                                        "maxLength": 5000
                                      },
                                      "detailedDescription": {
                                        "type": "string",
                                        "description": "Detailed description of the curricula",
                                        "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                                        "maxLength": 500
                                      },
                                      "banner": {
                                        "type": "string",
                                        "format": "uri",
                                        "nullable": true,
                                        "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                        "example": "kubernetes-icon.svg"
                                      },
                                      "permalink": {
                                        "type": "string",
                                        "format": "uri",
                                        "description": "Canonical URL for the learning path",
                                        "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                                      },
                                      "certificate": {
                                        "x-go-type": "Certificate",
                                        "type": "object",
                                        "required": [
                                          "id",
                                          "orgId",
                                          "title",
                                          "description",
                                          "issuingAuthorities",
                                          "issuedDate",
                                          "recipientId",
                                          "recipientName"
                                        ],
                                        "properties": {
                                          "id": {
                                            "type": "string",
                                            "description": "Unique identifier for the certificate",
                                            "example": "550e8400-e29b-41d4-a716-446655440000",
                                            "x-go-name": "ID",
                                            "maxLength": 500,
                                            "format": "uuid"
                                          },
                                          "orgId": {
                                            "type": "string",
                                            "format": "uuid",
                                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                            "x-go-type": "uuid.UUID",
                                            "x-go-type-import": {
                                              "path": "github.com/gofrs/uuid"
                                            }
                                          },
                                          "recipientId": {
                                            "type": "string",
                                            "description": "ID of the recipient (user) who received the certificate",
                                            "example": "550e8400-e29b-41d4-a716-446655440001",
                                            "maxLength": 500,
                                            "format": "uuid"
                                          },
                                          "recipientName": {
                                            "type": "string",
                                            "description": "Name of the recipient (user) who received the certificate",
                                            "example": "John Doe",
                                            "maxLength": 500
                                          },
                                          "title": {
                                            "type": "string",
                                            "description": "Title of the certificate",
                                            "example": "Kubernetes Expert Certification",
                                            "maxLength": 500
                                          },
                                          "description": {
                                            "type": "string",
                                            "description": "Description of the certificate",
                                            "example": "Awarded for successfully completing the Kubernetes Expert course",
                                            "maxLength": 5000
                                          },
                                          "issuingAuthorities": {
                                            "type": "array",
                                            "items": {
                                              "x-go-type": "CertificateIssuingAuthority",
                                              "type": "object",
                                              "required": [
                                                "name",
                                                "url"
                                              ],
                                              "properties": {
                                                "name": {
                                                  "type": "string",
                                                  "description": "Name of the issuing authority",
                                                  "example": "Cloud Native Foundation",
                                                  "minLength": 1,
                                                  "maxLength": 255
                                                },
                                                "role": {
                                                  "type": "string",
                                                  "description": "Role of the issuing authority",
                                                  "example": "COO",
                                                  "maxLength": 500
                                                },
                                                "signatureUrl": {
                                                  "type": "string",
                                                  "format": "uri",
                                                  "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                                  "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                                }
                                              }
                                            },
                                            "description": "List of issuing authorities for the certificate"
                                          },
                                          "issuedDate": {
                                            "type": "string",
                                            "format": "date-time",
                                            "description": "Date when the certificate was issued",
                                            "example": "2023-10-01 12:00:00+00:00"
                                          },
                                          "expirationDate": {
                                            "type": "string",
                                            "format": "date-time",
                                            "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                            "example": "2025-10-01 12:00:00+00:00"
                                          },
                                          "expiresIn": {
                                            "type": "integer",
                                            "description": "Number of months after which the certificate expires",
                                            "example": 24,
                                            "minimum": 0
                                          }
                                        }
                                      },
                                      "children": {
                                        "type": "array",
                                        "description": "List of children items in the top-level curricula",
                                        "items": {
                                          "x-go-type": "ChildNode",
                                          "type": "object",
                                          "properties": {
                                            "id": {
                                              "type": "string",
                                              "description": "Unique identifier for the course",
                                              "example": "550e8400-e29b-41d4-a716-446655440002",
                                              "x-go-name": "ID",
                                              "x-oapi-codegen-extra-tags": {
                                                "db": "id",
                                                "json": "id"
                                              },
                                              "maxLength": 500,
                                              "format": "uuid"
                                            },
                                            "title": {
                                              "type": "string",
                                              "description": "Title of the course",
                                              "example": "Kubernetes Basics",
                                              "maxLength": 500
                                            },
                                            "permalink": {
                                              "type": "string",
                                              "format": "uri",
                                              "description": "URL to the course content",
                                              "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                            },
                                            "description": {
                                              "type": "string",
                                              "description": "Course description",
                                              "example": "Learn the basics of Kubernetes",
                                              "maxLength": 5000
                                            },
                                            "weight": {
                                              "type": "number",
                                              "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                              "example": "eg 1 , 2",
                                              "minimum": 0
                                            },
                                            "banner": {
                                              "type": "string",
                                              "format": "uri",
                                              "nullable": true,
                                              "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                              "example": "kubernetes-icon.svg"
                                            },
                                            "type": {
                                              "x-go-type": "ContentType",
                                              "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                              "type": "string",
                                              "enum": [
                                                "learning-path",
                                                "challenge",
                                                "certification"
                                              ]
                                            },
                                            "children": {
                                              "type": "array",
                                              "description": "List of child nodes (sub-courses or modules)",
                                              "items": {
                                                "type": "object",
                                                "x-go-type": "ChildNode"
                                              }
                                            }
                                          },
                                          "required": [
                                            "title",
                                            "description",
                                            "id",
                                            "permalink"
                                          ]
                                        }
                                      }
                                    },
                                    "required": [
                                      "title",
                                      "description",
                                      "permalink"
                                    ]
                                  }
                                ]
                              }
                            }
                          },
                          {
                            "type": "object",
                            "required": [
                              "registrationCount"
                            ],
                            "properties": {
                              "registrationCount": {
                                "type": "number",
                                "description": "Number of registrations associated with this curriculum.",
                                "minimum": 0,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "registration_count,omitempty",
                                  "json": "registrationCount,omitempty"
                                }
                              }
                            }
                          }
                        ]
                      },
                      "description": "The data of the academycurriculawithmetricslistresponse."
                    }
                  },
                  "required": [
                    "total",
                    "data"
                  ]
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/{type}/{orgId}/{slug}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "getAcademyContent",
        "summary": "Get a single learning path",
        "description": "Returns a learning path identified by type, orgId, and slug.",
        "parameters": [
          {
            "name": "type",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "slug",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A single academy content",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "AcademyCurricula entity schema.",
                  "required": [
                    "id",
                    "type",
                    "orgId",
                    "visibility",
                    "status",
                    "slug",
                    "createdAt",
                    "updatedAt",
                    "deletedAt",
                    "metadata",
                    "level"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Id of the Curricula",
                      "example": "923458-3490394-934893",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "type": {
                      "x-go-type": "ContentType",
                      "x-oapi-codegen-extra-tags": {
                        "db": "type"
                      },
                      "type": "string",
                      "enum": [
                        "learning-path",
                        "challenge",
                        "certification"
                      ]
                    },
                    "orgId": {
                      "type": "string",
                      "description": "Organization ID that owns this learning path",
                      "example": "meshery",
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      }
                    },
                    "visibility": {
                      "description": "Visibility of the Curricula",
                      "x-go-type": "Visibility",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility",
                        "json": "visibility"
                      },
                      "type": "string",
                      "enum": [
                        "public",
                        "private"
                      ]
                    },
                    "status": {
                      "example": "ready",
                      "description": "Status of the Curricula",
                      "x-go-type": "Status",
                      "x-oapi-codegen-extra-tags": {
                        "db": "status",
                        "json": "status"
                      },
                      "type": "string",
                      "enum": [
                        "ready",
                        "archived",
                        "not_ready"
                      ]
                    },
                    "slug": {
                      "type": "string",
                      "description": "slug of the Curricula",
                      "example": "intro-kubernetes-course",
                      "maxLength": 500
                    },
                    "level": {
                      "description": "Level of the Curricula",
                      "x-go-type": "Level",
                      "x-oapi-codegen-extra-tags": {
                        "db": "level",
                        "json": "level"
                      },
                      "type": "string",
                      "enum": [
                        "beginner",
                        "intermediate",
                        "advanced"
                      ]
                    },
                    "badgeId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of the badge to be awarded on completion of this curricula",
                      "x-go-type": "core.Uuid",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "badge_id",
                        "json": "badgeId"
                      }
                    },
                    "inviteId": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      ],
                      "description": "ID of the invite associated with this Curricula",
                      "x-oapi-codegen-extra-tags": {
                        "db": "invite_id",
                        "json": "inviteId"
                      }
                    },
                    "workspaceId": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      ],
                      "description": "ID of the workspace to which this Curricula belongs",
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId"
                      }
                    },
                    "createdAt": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "description": "When the Curricula item was created",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      }
                    },
                    "updatedAt": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "description": "When the Curricula was last updated",
                      "x-go-type": "core.Time",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      }
                    },
                    "deletedAt": {
                      "allOf": [
                        {
                          "description": "Timestamp when the resource was deleted.",
                          "x-go-type": "NullTime",
                          "type": "string",
                          "format": "date-time",
                          "x-go-name": "DeletedAt",
                          "x-oapi-codegen-extra-tags": {
                            "db": "deleted_at",
                            "yaml": "deleted_at"
                          },
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "x-go-type": "core.NullTime",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Additional metadata about the Curricula",
                      "additionalProperties": true,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      },
                      "oneOf": [
                        {
                          "x-go-type": "CurriculaMetadata",
                          "type": "object",
                          "properties": {
                            "title": {
                              "type": "string",
                              "description": "Title of the learning path",
                              "example": "Mastering Kubernetes for Engineers",
                              "maxLength": 500
                            },
                            "description": {
                              "type": "string",
                              "description": "Short description of the curricula",
                              "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                              "maxLength": 5000
                            },
                            "detailedDescription": {
                              "type": "string",
                              "description": "Detailed description of the curricula",
                              "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                              "maxLength": 500
                            },
                            "banner": {
                              "type": "string",
                              "format": "uri",
                              "nullable": true,
                              "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                              "example": "kubernetes-icon.svg"
                            },
                            "permalink": {
                              "type": "string",
                              "format": "uri",
                              "description": "Canonical URL for the learning path",
                              "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                            },
                            "certificate": {
                              "x-go-type": "Certificate",
                              "type": "object",
                              "required": [
                                "id",
                                "orgId",
                                "title",
                                "description",
                                "issuingAuthorities",
                                "issuedDate",
                                "recipientId",
                                "recipientName"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "Unique identifier for the certificate",
                                  "example": "550e8400-e29b-41d4-a716-446655440000",
                                  "x-go-name": "ID",
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "orgId": {
                                  "type": "string",
                                  "format": "uuid",
                                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                  "x-go-type": "uuid.UUID",
                                  "x-go-type-import": {
                                    "path": "github.com/gofrs/uuid"
                                  }
                                },
                                "recipientId": {
                                  "type": "string",
                                  "description": "ID of the recipient (user) who received the certificate",
                                  "example": "550e8400-e29b-41d4-a716-446655440001",
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "recipientName": {
                                  "type": "string",
                                  "description": "Name of the recipient (user) who received the certificate",
                                  "example": "John Doe",
                                  "maxLength": 500
                                },
                                "title": {
                                  "type": "string",
                                  "description": "Title of the certificate",
                                  "example": "Kubernetes Expert Certification",
                                  "maxLength": 500
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Description of the certificate",
                                  "example": "Awarded for successfully completing the Kubernetes Expert course",
                                  "maxLength": 5000
                                },
                                "issuingAuthorities": {
                                  "type": "array",
                                  "items": {
                                    "x-go-type": "CertificateIssuingAuthority",
                                    "type": "object",
                                    "required": [
                                      "name",
                                      "url"
                                    ],
                                    "properties": {
                                      "name": {
                                        "type": "string",
                                        "description": "Name of the issuing authority",
                                        "example": "Cloud Native Foundation",
                                        "minLength": 1,
                                        "maxLength": 255
                                      },
                                      "role": {
                                        "type": "string",
                                        "description": "Role of the issuing authority",
                                        "example": "COO",
                                        "maxLength": 500
                                      },
                                      "signatureUrl": {
                                        "type": "string",
                                        "format": "uri",
                                        "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                        "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                      }
                                    }
                                  },
                                  "description": "List of issuing authorities for the certificate"
                                },
                                "issuedDate": {
                                  "type": "string",
                                  "format": "date-time",
                                  "description": "Date when the certificate was issued",
                                  "example": "2023-10-01 12:00:00+00:00"
                                },
                                "expirationDate": {
                                  "type": "string",
                                  "format": "date-time",
                                  "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                  "example": "2025-10-01 12:00:00+00:00"
                                },
                                "expiresIn": {
                                  "type": "integer",
                                  "description": "Number of months after which the certificate expires",
                                  "example": 24,
                                  "minimum": 0
                                }
                              }
                            },
                            "children": {
                              "type": "array",
                              "description": "List of children items in the top-level curricula",
                              "items": {
                                "x-go-type": "ChildNode",
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Unique identifier for the course",
                                    "example": "550e8400-e29b-41d4-a716-446655440002",
                                    "x-go-name": "ID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "id",
                                      "json": "id"
                                    },
                                    "maxLength": 500,
                                    "format": "uuid"
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "Title of the course",
                                    "example": "Kubernetes Basics",
                                    "maxLength": 500
                                  },
                                  "permalink": {
                                    "type": "string",
                                    "format": "uri",
                                    "description": "URL to the course content",
                                    "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                  },
                                  "description": {
                                    "type": "string",
                                    "description": "Course description",
                                    "example": "Learn the basics of Kubernetes",
                                    "maxLength": 5000
                                  },
                                  "weight": {
                                    "type": "number",
                                    "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                    "example": "eg 1 , 2",
                                    "minimum": 0
                                  },
                                  "banner": {
                                    "type": "string",
                                    "format": "uri",
                                    "nullable": true,
                                    "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                    "example": "kubernetes-icon.svg"
                                  },
                                  "type": {
                                    "x-go-type": "ContentType",
                                    "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                    "type": "string",
                                    "enum": [
                                      "learning-path",
                                      "challenge",
                                      "certification"
                                    ]
                                  },
                                  "children": {
                                    "type": "array",
                                    "description": "List of child nodes (sub-courses or modules)",
                                    "items": {
                                      "type": "object",
                                      "x-go-type": "ChildNode"
                                    }
                                  }
                                },
                                "required": [
                                  "title",
                                  "description",
                                  "id",
                                  "permalink"
                                ]
                              }
                            }
                          },
                          "required": [
                            "title",
                            "description",
                            "permalink"
                          ]
                        }
                      ]
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/register": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "summary": "Register a user to academy content",
        "operationId": "registerToAcademyContent",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "contentId",
                  "userId"
                ],
                "properties": {
                  "contentId": {
                    "type": "string",
                    "description": "ID of the academy content to register for",
                    "maxLength": 500,
                    "format": "uuid"
                  },
                  "userId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "ID of the user registering for the content."
                  },
                  "contentType": {
                    "type": "string",
                    "enum": [
                      "learning-path",
                      "challenge",
                      "certification"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "registered content",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "id",
                    "orgId",
                    "userId",
                    "status",
                    "createdAt",
                    "updatedAt",
                    "contentId",
                    "certificate",
                    "metadata"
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id"
                      }
                    },
                    "contentId": {
                      "type": "string",
                      "description": "ID of the course content",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_id"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "userId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      }
                    },
                    "status": {
                      "x-go-type": "AcademyRegistrationStatus",
                      "description": "Status of the user's course registration",
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "type": "string",
                      "enum": [
                        "registered",
                        "completed",
                        "failed",
                        "withdrawn"
                      ]
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "When the registration was updated",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      }
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "When the registration was created",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      }
                    },
                    "deletedAt": {
                      "description": "Timestamp when the resource was deleted.",
                      "x-go-type": "NullTime",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "DeletedAt",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at"
                      },
                      "x-go-type-skip-optional-pointer": true
                    },
                    "certificate": {
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "Issued certificate for completing the curricula under registration",
                      "x-oapi-codegen-extra-tags": {
                        "db": "certificate"
                      },
                      "type": "object",
                      "required": [
                        "id",
                        "orgId",
                        "title",
                        "description",
                        "issuingAuthorities",
                        "issuedDate",
                        "recipientId",
                        "recipientName"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Unique identifier for the certificate",
                          "example": "550e8400-e29b-41d4-a716-446655440000",
                          "x-go-name": "ID",
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "orgId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "recipientId": {
                          "type": "string",
                          "description": "ID of the recipient (user) who received the certificate",
                          "example": "550e8400-e29b-41d4-a716-446655440001",
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "recipientName": {
                          "type": "string",
                          "description": "Name of the recipient (user) who received the certificate",
                          "example": "John Doe",
                          "maxLength": 500
                        },
                        "title": {
                          "type": "string",
                          "description": "Title of the certificate",
                          "example": "Kubernetes Expert Certification",
                          "maxLength": 500
                        },
                        "description": {
                          "type": "string",
                          "description": "Description of the certificate",
                          "example": "Awarded for successfully completing the Kubernetes Expert course",
                          "maxLength": 5000
                        },
                        "issuingAuthorities": {
                          "type": "array",
                          "items": {
                            "x-go-type": "CertificateIssuingAuthority",
                            "type": "object",
                            "required": [
                              "name",
                              "url"
                            ],
                            "properties": {
                              "name": {
                                "type": "string",
                                "description": "Name of the issuing authority",
                                "example": "Cloud Native Foundation",
                                "minLength": 1,
                                "maxLength": 255
                              },
                              "role": {
                                "type": "string",
                                "description": "Role of the issuing authority",
                                "example": "COO",
                                "maxLength": 500
                              },
                              "signatureUrl": {
                                "type": "string",
                                "format": "uri",
                                "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                              }
                            }
                          },
                          "description": "List of issuing authorities for the certificate"
                        },
                        "issuedDate": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Date when the certificate was issued",
                          "example": "2023-10-01 12:00:00+00:00"
                        },
                        "expirationDate": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                          "example": "2025-10-01 12:00:00+00:00"
                        },
                        "expiresIn": {
                          "type": "integer",
                          "description": "Number of months after which the certificate expires",
                          "example": 24,
                          "minimum": 0
                        }
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Additional metadata about the registration",
                      "additionalProperties": true,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/curricula/registrations/{id}/withdraw": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "summary": "Withdraw a user from academy content",
        "operationId": "withdrawFromAcademyContent",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "The ID of the curricula",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "registered content",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "id",
                    "orgId",
                    "userId",
                    "status",
                    "createdAt",
                    "updatedAt",
                    "contentId",
                    "certificate",
                    "metadata"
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id"
                      }
                    },
                    "contentId": {
                      "type": "string",
                      "description": "ID of the course content",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_id"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "userId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      }
                    },
                    "status": {
                      "x-go-type": "AcademyRegistrationStatus",
                      "description": "Status of the user's course registration",
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "type": "string",
                      "enum": [
                        "registered",
                        "completed",
                        "failed",
                        "withdrawn"
                      ]
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "When the registration was updated",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      }
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "When the registration was created",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      }
                    },
                    "deletedAt": {
                      "description": "Timestamp when the resource was deleted.",
                      "x-go-type": "NullTime",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "DeletedAt",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at"
                      },
                      "x-go-type-skip-optional-pointer": true
                    },
                    "certificate": {
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "Issued certificate for completing the curricula under registration",
                      "x-oapi-codegen-extra-tags": {
                        "db": "certificate"
                      },
                      "type": "object",
                      "required": [
                        "id",
                        "orgId",
                        "title",
                        "description",
                        "issuingAuthorities",
                        "issuedDate",
                        "recipientId",
                        "recipientName"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Unique identifier for the certificate",
                          "example": "550e8400-e29b-41d4-a716-446655440000",
                          "x-go-name": "ID",
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "orgId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "recipientId": {
                          "type": "string",
                          "description": "ID of the recipient (user) who received the certificate",
                          "example": "550e8400-e29b-41d4-a716-446655440001",
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "recipientName": {
                          "type": "string",
                          "description": "Name of the recipient (user) who received the certificate",
                          "example": "John Doe",
                          "maxLength": 500
                        },
                        "title": {
                          "type": "string",
                          "description": "Title of the certificate",
                          "example": "Kubernetes Expert Certification",
                          "maxLength": 500
                        },
                        "description": {
                          "type": "string",
                          "description": "Description of the certificate",
                          "example": "Awarded for successfully completing the Kubernetes Expert course",
                          "maxLength": 5000
                        },
                        "issuingAuthorities": {
                          "type": "array",
                          "items": {
                            "x-go-type": "CertificateIssuingAuthority",
                            "type": "object",
                            "required": [
                              "name",
                              "url"
                            ],
                            "properties": {
                              "name": {
                                "type": "string",
                                "description": "Name of the issuing authority",
                                "example": "Cloud Native Foundation",
                                "minLength": 1,
                                "maxLength": 255
                              },
                              "role": {
                                "type": "string",
                                "description": "Role of the issuing authority",
                                "example": "COO",
                                "maxLength": 500
                              },
                              "signatureUrl": {
                                "type": "string",
                                "format": "uri",
                                "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                              }
                            }
                          },
                          "description": "List of issuing authorities for the certificate"
                        },
                        "issuedDate": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Date when the certificate was issued",
                          "example": "2023-10-01 12:00:00+00:00"
                        },
                        "expirationDate": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                          "example": "2025-10-01 12:00:00+00:00"
                        },
                        "expiresIn": {
                          "type": "integer",
                          "description": "Number of months after which the certificate expires",
                          "example": 24,
                          "minimum": 0
                        }
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Additional metadata about the registration",
                      "additionalProperties": true,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/curricula/{id}": {
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "updateAcademyCurriculaById",
        "summary": "Update an existing academy curricula by ID",
        "description": "Updates the details of an existing academy curricula identified by its ID.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "The ID of the curricula",
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "type": {
                    "description": "Type of the curricula",
                    "x-go-name": "Type",
                    "x-go-type": "ContentType",
                    "x-oapi-codegen-extra-tags": {
                      "json": "type"
                    },
                    "type": "string",
                    "enum": [
                      "learning-path",
                      "challenge",
                      "certification"
                    ]
                  },
                  "title": {
                    "type": "string",
                    "description": "Title of the curricula",
                    "example": "Introduction to Kubernetes",
                    "x-go-name": "Title",
                    "x-oapi-codegen-extra-tags": {
                      "json": "title"
                    },
                    "maxLength": 500
                  },
                  "orgId": {
                    "type": "string",
                    "description": "Organization ID that owns this learning path",
                    "example": "meshery",
                    "x-oapi-codegen-extra-tags": {
                      "db": "org_id",
                      "json": "orgId"
                    }
                  },
                  "workspaceId": {
                    "allOf": [
                      {
                        "type": "string",
                        "format": "uuid",
                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      }
                    ],
                    "description": "ID of the workspace to which this Curricula belongs",
                    "x-oapi-codegen-extra-tags": {
                      "db": "workspace_id",
                      "json": "workspaceId"
                    }
                  },
                  "badgeId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "ID of the badge to be awarded on completion of this curricula",
                    "x-go-type": "core.Uuid",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "db": "badge_id",
                      "json": "badgeId"
                    }
                  },
                  "teamId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "TeamId",
                    "x-oapi-codegen-extra-tags": {
                      "json": "teamId",
                      "db": "team_id"
                    }
                  },
                  "accessExpiresAt": {
                    "allOf": [
                      {
                        "type": "string",
                        "format": "date-time",
                        "x-go-type-skip-optional-pointer": true
                      }
                    ],
                    "description": "Expiry time for curricula access",
                    "x-go-type": "*time.Time",
                    "x-go-type-import": {
                      "path": "time"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "accessExpiresAt",
                      "db": "access_expires_at"
                    }
                  },
                  "accessStatus": {
                    "description": "Current access status of the curricula",
                    "x-go-name": "AccessStatus",
                    "x-go-type": "invitationv1beta3.InvitationStatus",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/invitation",
                      "name": "invitationv1beta3"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "json": "accessStatus",
                      "db": "access_status"
                    },
                    "type": "string",
                    "enum": [
                      "enabled",
                      "disabled"
                    ]
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Additional metadata about the Curricula",
                    "additionalProperties": true,
                    "x-go-type": "core.Map",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "db": "metadata",
                      "json": "metadata"
                    },
                    "oneOf": [
                      {
                        "x-go-type": "CurriculaMetadata",
                        "type": "object",
                        "properties": {
                          "title": {
                            "type": "string",
                            "description": "Title of the learning path",
                            "example": "Mastering Kubernetes for Engineers",
                            "maxLength": 500
                          },
                          "description": {
                            "type": "string",
                            "description": "Short description of the curricula",
                            "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                            "maxLength": 5000
                          },
                          "detailedDescription": {
                            "type": "string",
                            "description": "Detailed description of the curricula",
                            "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                            "maxLength": 500
                          },
                          "banner": {
                            "type": "string",
                            "format": "uri",
                            "nullable": true,
                            "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                            "example": "kubernetes-icon.svg"
                          },
                          "permalink": {
                            "type": "string",
                            "format": "uri",
                            "description": "Canonical URL for the learning path",
                            "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                          },
                          "certificate": {
                            "x-go-type": "Certificate",
                            "type": "object",
                            "required": [
                              "id",
                              "orgId",
                              "title",
                              "description",
                              "issuingAuthorities",
                              "issuedDate",
                              "recipientId",
                              "recipientName"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Unique identifier for the certificate",
                                "example": "550e8400-e29b-41d4-a716-446655440000",
                                "x-go-name": "ID",
                                "maxLength": 500,
                                "format": "uuid"
                              },
                              "orgId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "recipientId": {
                                "type": "string",
                                "description": "ID of the recipient (user) who received the certificate",
                                "example": "550e8400-e29b-41d4-a716-446655440001",
                                "maxLength": 500,
                                "format": "uuid"
                              },
                              "recipientName": {
                                "type": "string",
                                "description": "Name of the recipient (user) who received the certificate",
                                "example": "John Doe",
                                "maxLength": 500
                              },
                              "title": {
                                "type": "string",
                                "description": "Title of the certificate",
                                "example": "Kubernetes Expert Certification",
                                "maxLength": 500
                              },
                              "description": {
                                "type": "string",
                                "description": "Description of the certificate",
                                "example": "Awarded for successfully completing the Kubernetes Expert course",
                                "maxLength": 5000
                              },
                              "issuingAuthorities": {
                                "type": "array",
                                "items": {
                                  "x-go-type": "CertificateIssuingAuthority",
                                  "type": "object",
                                  "required": [
                                    "name",
                                    "url"
                                  ],
                                  "properties": {
                                    "name": {
                                      "type": "string",
                                      "description": "Name of the issuing authority",
                                      "example": "Cloud Native Foundation",
                                      "minLength": 1,
                                      "maxLength": 255
                                    },
                                    "role": {
                                      "type": "string",
                                      "description": "Role of the issuing authority",
                                      "example": "COO",
                                      "maxLength": 500
                                    },
                                    "signatureUrl": {
                                      "type": "string",
                                      "format": "uri",
                                      "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                      "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                    }
                                  }
                                },
                                "description": "List of issuing authorities for the certificate"
                              },
                              "issuedDate": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Date when the certificate was issued",
                                "example": "2023-10-01 12:00:00+00:00"
                              },
                              "expirationDate": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                "example": "2025-10-01 12:00:00+00:00"
                              },
                              "expiresIn": {
                                "type": "integer",
                                "description": "Number of months after which the certificate expires",
                                "example": 24,
                                "minimum": 0
                              }
                            }
                          },
                          "children": {
                            "type": "array",
                            "description": "List of children items in the top-level curricula",
                            "items": {
                              "x-go-type": "ChildNode",
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "Unique identifier for the course",
                                  "example": "550e8400-e29b-41d4-a716-446655440002",
                                  "x-go-name": "ID",
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "id",
                                    "json": "id"
                                  },
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "title": {
                                  "type": "string",
                                  "description": "Title of the course",
                                  "example": "Kubernetes Basics",
                                  "maxLength": 500
                                },
                                "permalink": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "URL to the course content",
                                  "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Course description",
                                  "example": "Learn the basics of Kubernetes",
                                  "maxLength": 5000
                                },
                                "weight": {
                                  "type": "number",
                                  "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                  "example": "eg 1 , 2",
                                  "minimum": 0
                                },
                                "banner": {
                                  "type": "string",
                                  "format": "uri",
                                  "nullable": true,
                                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                  "example": "kubernetes-icon.svg"
                                },
                                "type": {
                                  "x-go-type": "ContentType",
                                  "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                  "type": "string",
                                  "enum": [
                                    "learning-path",
                                    "challenge",
                                    "certification"
                                  ]
                                },
                                "children": {
                                  "type": "array",
                                  "description": "List of child nodes (sub-courses or modules)",
                                  "items": {
                                    "type": "object",
                                    "x-go-type": "ChildNode"
                                  }
                                }
                              },
                              "required": [
                                "title",
                                "description",
                                "id",
                                "permalink"
                              ]
                            }
                          }
                        },
                        "required": [
                          "title",
                          "description",
                          "permalink"
                        ]
                      }
                    ]
                  }
                },
                "required": [
                  "type",
                  "title",
                  "orgId",
                  "workspaceId",
                  "teamId",
                  "accessStatus",
                  "metadata"
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "updated the curricula",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "allOf": [
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "description": "AcademyCurricula entity schema.",
                      "required": [
                        "id",
                        "type",
                        "orgId",
                        "visibility",
                        "status",
                        "slug",
                        "createdAt",
                        "updatedAt",
                        "deletedAt",
                        "metadata",
                        "level"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Id of the Curricula",
                          "example": "923458-3490394-934893",
                          "x-go-name": "ID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "id",
                            "json": "id"
                          },
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "type": {
                          "x-go-type": "ContentType",
                          "x-oapi-codegen-extra-tags": {
                            "db": "type"
                          },
                          "type": "string",
                          "enum": [
                            "learning-path",
                            "challenge",
                            "certification"
                          ]
                        },
                        "orgId": {
                          "type": "string",
                          "description": "Organization ID that owns this learning path",
                          "example": "meshery",
                          "x-oapi-codegen-extra-tags": {
                            "db": "org_id",
                            "json": "orgId"
                          }
                        },
                        "visibility": {
                          "description": "Visibility of the Curricula",
                          "x-go-type": "Visibility",
                          "x-oapi-codegen-extra-tags": {
                            "db": "visibility",
                            "json": "visibility"
                          },
                          "type": "string",
                          "enum": [
                            "public",
                            "private"
                          ]
                        },
                        "status": {
                          "example": "ready",
                          "description": "Status of the Curricula",
                          "x-go-type": "Status",
                          "x-oapi-codegen-extra-tags": {
                            "db": "status",
                            "json": "status"
                          },
                          "type": "string",
                          "enum": [
                            "ready",
                            "archived",
                            "not_ready"
                          ]
                        },
                        "slug": {
                          "type": "string",
                          "description": "slug of the Curricula",
                          "example": "intro-kubernetes-course",
                          "maxLength": 500
                        },
                        "level": {
                          "description": "Level of the Curricula",
                          "x-go-type": "Level",
                          "x-oapi-codegen-extra-tags": {
                            "db": "level",
                            "json": "level"
                          },
                          "type": "string",
                          "enum": [
                            "beginner",
                            "intermediate",
                            "advanced"
                          ]
                        },
                        "badgeId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "ID of the badge to be awarded on completion of this curricula",
                          "x-go-type": "core.Uuid",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "badge_id",
                            "json": "badgeId"
                          }
                        },
                        "inviteId": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              }
                            }
                          ],
                          "description": "ID of the invite associated with this Curricula",
                          "x-oapi-codegen-extra-tags": {
                            "db": "invite_id",
                            "json": "inviteId"
                          }
                        },
                        "workspaceId": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              }
                            }
                          ],
                          "description": "ID of the workspace to which this Curricula belongs",
                          "x-oapi-codegen-extra-tags": {
                            "db": "workspace_id",
                            "json": "workspaceId"
                          }
                        },
                        "createdAt": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "date-time",
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "description": "When the Curricula item was created",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at",
                            "json": "createdAt"
                          }
                        },
                        "updatedAt": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "date-time",
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "description": "When the Curricula was last updated",
                          "x-go-type": "core.Time",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at",
                            "json": "updatedAt"
                          }
                        },
                        "deletedAt": {
                          "allOf": [
                            {
                              "description": "Timestamp when the resource was deleted.",
                              "x-go-type": "NullTime",
                              "type": "string",
                              "format": "date-time",
                              "x-go-name": "DeletedAt",
                              "x-oapi-codegen-extra-tags": {
                                "db": "deleted_at",
                                "yaml": "deleted_at"
                              },
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "x-go-type": "core.NullTime",
                          "x-oapi-codegen-extra-tags": {
                            "db": "deleted_at",
                            "json": "deletedAt"
                          }
                        },
                        "metadata": {
                          "type": "object",
                          "description": "Additional metadata about the Curricula",
                          "additionalProperties": true,
                          "x-go-type": "core.Map",
                          "x-go-type-skip-optional-pointer": true,
                          "x-oapi-codegen-extra-tags": {
                            "db": "metadata",
                            "json": "metadata"
                          },
                          "oneOf": [
                            {
                              "x-go-type": "CurriculaMetadata",
                              "type": "object",
                              "properties": {
                                "title": {
                                  "type": "string",
                                  "description": "Title of the learning path",
                                  "example": "Mastering Kubernetes for Engineers",
                                  "maxLength": 500
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Short description of the curricula",
                                  "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                                  "maxLength": 5000
                                },
                                "detailedDescription": {
                                  "type": "string",
                                  "description": "Detailed description of the curricula",
                                  "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                                  "maxLength": 500
                                },
                                "banner": {
                                  "type": "string",
                                  "format": "uri",
                                  "nullable": true,
                                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                  "example": "kubernetes-icon.svg"
                                },
                                "permalink": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "Canonical URL for the learning path",
                                  "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                                },
                                "certificate": {
                                  "x-go-type": "Certificate",
                                  "type": "object",
                                  "required": [
                                    "id",
                                    "orgId",
                                    "title",
                                    "description",
                                    "issuingAuthorities",
                                    "issuedDate",
                                    "recipientId",
                                    "recipientName"
                                  ],
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "description": "Unique identifier for the certificate",
                                      "example": "550e8400-e29b-41d4-a716-446655440000",
                                      "x-go-name": "ID",
                                      "maxLength": 500,
                                      "format": "uuid"
                                    },
                                    "orgId": {
                                      "type": "string",
                                      "format": "uuid",
                                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                      "x-go-type": "uuid.UUID",
                                      "x-go-type-import": {
                                        "path": "github.com/gofrs/uuid"
                                      }
                                    },
                                    "recipientId": {
                                      "type": "string",
                                      "description": "ID of the recipient (user) who received the certificate",
                                      "example": "550e8400-e29b-41d4-a716-446655440001",
                                      "maxLength": 500,
                                      "format": "uuid"
                                    },
                                    "recipientName": {
                                      "type": "string",
                                      "description": "Name of the recipient (user) who received the certificate",
                                      "example": "John Doe",
                                      "maxLength": 500
                                    },
                                    "title": {
                                      "type": "string",
                                      "description": "Title of the certificate",
                                      "example": "Kubernetes Expert Certification",
                                      "maxLength": 500
                                    },
                                    "description": {
                                      "type": "string",
                                      "description": "Description of the certificate",
                                      "example": "Awarded for successfully completing the Kubernetes Expert course",
                                      "maxLength": 5000
                                    },
                                    "issuingAuthorities": {
                                      "type": "array",
                                      "items": {
                                        "x-go-type": "CertificateIssuingAuthority",
                                        "type": "object",
                                        "required": [
                                          "name",
                                          "url"
                                        ],
                                        "properties": {
                                          "name": {
                                            "type": "string",
                                            "description": "Name of the issuing authority",
                                            "example": "Cloud Native Foundation",
                                            "minLength": 1,
                                            "maxLength": 255
                                          },
                                          "role": {
                                            "type": "string",
                                            "description": "Role of the issuing authority",
                                            "example": "COO",
                                            "maxLength": 500
                                          },
                                          "signatureUrl": {
                                            "type": "string",
                                            "format": "uri",
                                            "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                            "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                          }
                                        }
                                      },
                                      "description": "List of issuing authorities for the certificate"
                                    },
                                    "issuedDate": {
                                      "type": "string",
                                      "format": "date-time",
                                      "description": "Date when the certificate was issued",
                                      "example": "2023-10-01 12:00:00+00:00"
                                    },
                                    "expirationDate": {
                                      "type": "string",
                                      "format": "date-time",
                                      "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                      "example": "2025-10-01 12:00:00+00:00"
                                    },
                                    "expiresIn": {
                                      "type": "integer",
                                      "description": "Number of months after which the certificate expires",
                                      "example": 24,
                                      "minimum": 0
                                    }
                                  }
                                },
                                "children": {
                                  "type": "array",
                                  "description": "List of children items in the top-level curricula",
                                  "items": {
                                    "x-go-type": "ChildNode",
                                    "type": "object",
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Unique identifier for the course",
                                        "example": "550e8400-e29b-41d4-a716-446655440002",
                                        "x-go-name": "ID",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "id",
                                          "json": "id"
                                        },
                                        "maxLength": 500,
                                        "format": "uuid"
                                      },
                                      "title": {
                                        "type": "string",
                                        "description": "Title of the course",
                                        "example": "Kubernetes Basics",
                                        "maxLength": 500
                                      },
                                      "permalink": {
                                        "type": "string",
                                        "format": "uri",
                                        "description": "URL to the course content",
                                        "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                      },
                                      "description": {
                                        "type": "string",
                                        "description": "Course description",
                                        "example": "Learn the basics of Kubernetes",
                                        "maxLength": 5000
                                      },
                                      "weight": {
                                        "type": "number",
                                        "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                        "example": "eg 1 , 2",
                                        "minimum": 0
                                      },
                                      "banner": {
                                        "type": "string",
                                        "format": "uri",
                                        "nullable": true,
                                        "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                        "example": "kubernetes-icon.svg"
                                      },
                                      "type": {
                                        "x-go-type": "ContentType",
                                        "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                        "type": "string",
                                        "enum": [
                                          "learning-path",
                                          "challenge",
                                          "certification"
                                        ]
                                      },
                                      "children": {
                                        "type": "array",
                                        "description": "List of child nodes (sub-courses or modules)",
                                        "items": {
                                          "type": "object",
                                          "x-go-type": "ChildNode"
                                        }
                                      }
                                    },
                                    "required": [
                                      "title",
                                      "description",
                                      "id",
                                      "permalink"
                                    ]
                                  }
                                }
                              },
                              "required": [
                                "title",
                                "description",
                                "permalink"
                              ]
                            }
                          ]
                        }
                      }
                    },
                    {
                      "type": "object",
                      "required": [
                        "registrationCount"
                      ],
                      "properties": {
                        "registrationCount": {
                          "type": "number",
                          "description": "Number of registrations associated with this curriculum.",
                          "minimum": 0,
                          "x-oapi-codegen-extra-tags": {
                            "db": "registration_count,omitempty",
                            "json": "registrationCount,omitempty"
                          }
                        },
                        "invitation": {
                          "x-go-type": "invitationv1beta3.Invitation",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/v1beta3/invitation",
                            "name": "invitationv1beta3"
                          },
                          "type": "object",
                          "additionalProperties": false,
                          "description": "Invitation entity schema.",
                          "required": [
                            "id",
                            "owner",
                            "name",
                            "description",
                            "orgId",
                            "acceptedBy",
                            "emails",
                            "roles",
                            "teams",
                            "status",
                            "createdAt",
                            "updatedAt",
                            "deletedAt"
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
                              "readOnly": true,
                              "x-go-name": "ID",
                              "x-oapi-codegen-extra-tags": {
                                "db": "id",
                                "json": "id"
                              }
                            },
                            "owner": {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              },
                              "readOnly": true,
                              "x-go-name": "Owner",
                              "x-oapi-codegen-extra-tags": {
                                "db": "owner",
                                "json": "owner"
                              }
                            },
                            "isDefault": {
                              "type": "boolean",
                              "description": "Indicates whether the invitation is a default invitation (open invite), which can be used to assign users when signing up from fqdn or custom domain. An organization can only have one default invitation.",
                              "x-oapi-codegen-extra-tags": {
                                "db": "is_default",
                                "json": "isDefault"
                              }
                            },
                            "name": {
                              "type": "string",
                              "description": "Name of the invitation, which can be used to identify it. Required; cannot be an empty string.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "description": {
                              "type": "string",
                              "description": "Description of the invitation, which can be used to provide additional context. Null or empty string means the invitation does not have a description.",
                              "maxLength": 5000
                            },
                            "emails": {
                              "type": "array",
                              "nullable": true,
                              "description": "Email addresses or patterns for which the invitation is valid. Null means the invitation is valid for any email address.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "x-go-type-skip-optional-pointer": true,
                              "items": {
                                "type": "string",
                                "pattern": "^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,}|@[a-zA-Z0-9.-]+\\.[a-z]{2,})$",
                                "description": "Exact email address or the email address pattern for which the invitation is valid.",
                                "x-go-type": "string"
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
                              "readOnly": true,
                              "x-go-name": "OrgID",
                              "x-oapi-codegen-extra-tags": {
                                "db": "org_id",
                                "json": "orgId"
                              }
                            },
                            "expiresAt": {
                              "type": "string",
                              "format": "date-time",
                              "nullable": true,
                              "description": "Timestamp when the invitation expires, if applicable. Null or empty means the invitation does not expire.",
                              "x-oapi-codegen-extra-tags": {
                                "db": "expires_at",
                                "json": "expiresAt"
                              }
                            },
                            "quota": {
                              "type": "integer",
                              "description": "Quota for the invitation; limits the number of users that can accept it. Null or empty means the invitation is unlimited.",
                              "minimum": 0
                            },
                            "acceptedBy": {
                              "type": "array",
                              "readOnly": true,
                              "description": "List of user ids that have already accepted the invitation. Empty means the invitation has not been used yet.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "x-go-type-skip-optional-pointer": true,
                              "items": {
                                "type": "string"
                              },
                              "x-oapi-codegen-extra-tags": {
                                "db": "accepted_by",
                                "json": "acceptedBy"
                              }
                            },
                            "roles": {
                              "type": "array",
                              "description": "Roles that the user will have when accepting the invitation. Empty means the invitation does not specify any roles.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "items": {
                                "type": "string",
                                "description": "Role identifier granted by this invitation on acceptance."
                              }
                            },
                            "teams": {
                              "type": "array",
                              "description": "Teams that the user will be added to when accepting the invitation. Empty means the invitation does not specify any teams.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "items": {
                                "type": "string",
                                "description": "Team identifier the invited user is added to on acceptance."
                              }
                            },
                            "acceptanceOutcome": {
                              "description": "Determines what accepting this invitation does for the accepting user, for new and existing accounts alike. direct_membership (the default, and the behavior of every invitation that omits this property) adds the user to the inviting organization. child_organization creates a new child organization for the user whose parent is always the inviting organization; the child follows the standard organization-creation procedure (a My Team team, a My Workspace workspace, and the accepting user as its owner with organization administrator privileges). The child's display name is set by childOrganizationName when present and non-empty; otherwise it defaults to \"My Organization\". With child_organization the invitation's roles and teams apply in the child organization, not in the inviting organization.",
                              "x-go-type": "InvitationAcceptanceOutcome",
                              "x-oapi-codegen-extra-tags": {
                                "db": "acceptance_outcome",
                                "json": "acceptanceOutcome"
                              },
                              "type": "string",
                              "enum": [
                                "direct_membership",
                                "child_organization"
                              ],
                              "default": "direct_membership"
                            },
                            "childOrganizationBranding": {
                              "description": "Determines what branding a child organization created by accepting this invitation starts with. Applies only when acceptanceOutcome is child_organization; ignored otherwise. parent (the default, including every invitation that omits this property) copies the inviting organization's branding into the child at creation: theme (logos and colors), authentication-page branding, email branding (sender name, templates, and footer), links (including social profiles), and the authentication-page carousel setting. provider copies the provider organization's branding instead. none gives the child no branding of its own. Every copy is a snapshot: later changes to the source do not propagate, and the child's administrators can change its branding afterwards without affecting the source.",
                              "x-go-type": "InvitationChildOrganizationBranding",
                              "x-oapi-codegen-extra-tags": {
                                "db": "child_organization_branding",
                                "json": "childOrganizationBranding"
                              },
                              "type": "string",
                              "enum": [
                                "parent",
                                "provider",
                                "none"
                              ],
                              "default": "parent"
                            },
                            "childOrganizationName": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Display name for the child organization created when acceptanceOutcome is child_organization. Applies only when acceptanceOutcome is child_organization; ignored otherwise. When this property is omitted or empty, the child is named \"My Organization\". When present and non-empty, that string is the child organization's name at creation. Administrators can rename the child afterward.",
                              "x-oapi-codegen-extra-tags": {
                                "db": "child_organization_name",
                                "json": "childOrganizationName"
                              }
                            },
                            "status": {
                              "description": "Activation status of the invitation.",
                              "x-go-type": "InvitationStatus",
                              "type": "string",
                              "enum": [
                                "enabled",
                                "disabled"
                              ]
                            },
                            "createdAt": {
                              "type": "string",
                              "format": "date-time",
                              "readOnly": true,
                              "description": "Timestamp when the invitation was created.",
                              "x-go-type-skip-optional-pointer": true,
                              "x-oapi-codegen-extra-tags": {
                                "db": "created_at",
                                "json": "createdAt"
                              }
                            },
                            "updatedAt": {
                              "type": "string",
                              "format": "date-time",
                              "readOnly": true,
                              "description": "Timestamp when the invitation was last updated.",
                              "x-go-type-skip-optional-pointer": true,
                              "x-oapi-codegen-extra-tags": {
                                "db": "updated_at",
                                "json": "updatedAt"
                              }
                            },
                            "deletedAt": {
                              "type": "string",
                              "format": "date-time",
                              "readOnly": true,
                              "nullable": true,
                              "description": "Timestamp when the invitation was deleted, if applicable.",
                              "x-go-type": "core.NullTime",
                              "x-go-type-skip-optional-pointer": true,
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/core"
                              },
                              "x-oapi-codegen-extra-tags": {
                                "db": "deleted_at",
                                "json": "deletedAt"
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
            "description": "Invalid request parameters"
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
            "description": "Curricula not found"
          },
          "500": {
            "description": "Server error"
          }
        }
      },
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "deleteAcademyCurriculaById",
        "summary": "Delete an academy curricula by ID",
        "description": "Deletes an existing academy curricula identified by its ID.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "The ID of the curricula",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Curricula deleted"
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Curricula not found"
          },
          "500": {
            "description": "Server error"
          }
        }
      },
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "getAcademyCurriculaById",
        "summary": "Get a single academy curricula by ID",
        "description": "Returns a single academy curricula identified by its ID.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "The ID of the curricula",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A single curricula",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "allOf": [
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "description": "AcademyCurricula entity schema.",
                      "required": [
                        "id",
                        "type",
                        "orgId",
                        "visibility",
                        "status",
                        "slug",
                        "createdAt",
                        "updatedAt",
                        "deletedAt",
                        "metadata",
                        "level"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Id of the Curricula",
                          "example": "923458-3490394-934893",
                          "x-go-name": "ID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "id",
                            "json": "id"
                          },
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "type": {
                          "x-go-type": "ContentType",
                          "x-oapi-codegen-extra-tags": {
                            "db": "type"
                          },
                          "type": "string",
                          "enum": [
                            "learning-path",
                            "challenge",
                            "certification"
                          ]
                        },
                        "orgId": {
                          "type": "string",
                          "description": "Organization ID that owns this learning path",
                          "example": "meshery",
                          "x-oapi-codegen-extra-tags": {
                            "db": "org_id",
                            "json": "orgId"
                          }
                        },
                        "visibility": {
                          "description": "Visibility of the Curricula",
                          "x-go-type": "Visibility",
                          "x-oapi-codegen-extra-tags": {
                            "db": "visibility",
                            "json": "visibility"
                          },
                          "type": "string",
                          "enum": [
                            "public",
                            "private"
                          ]
                        },
                        "status": {
                          "example": "ready",
                          "description": "Status of the Curricula",
                          "x-go-type": "Status",
                          "x-oapi-codegen-extra-tags": {
                            "db": "status",
                            "json": "status"
                          },
                          "type": "string",
                          "enum": [
                            "ready",
                            "archived",
                            "not_ready"
                          ]
                        },
                        "slug": {
                          "type": "string",
                          "description": "slug of the Curricula",
                          "example": "intro-kubernetes-course",
                          "maxLength": 500
                        },
                        "level": {
                          "description": "Level of the Curricula",
                          "x-go-type": "Level",
                          "x-oapi-codegen-extra-tags": {
                            "db": "level",
                            "json": "level"
                          },
                          "type": "string",
                          "enum": [
                            "beginner",
                            "intermediate",
                            "advanced"
                          ]
                        },
                        "badgeId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "ID of the badge to be awarded on completion of this curricula",
                          "x-go-type": "core.Uuid",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "badge_id",
                            "json": "badgeId"
                          }
                        },
                        "inviteId": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              }
                            }
                          ],
                          "description": "ID of the invite associated with this Curricula",
                          "x-oapi-codegen-extra-tags": {
                            "db": "invite_id",
                            "json": "inviteId"
                          }
                        },
                        "workspaceId": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              }
                            }
                          ],
                          "description": "ID of the workspace to which this Curricula belongs",
                          "x-oapi-codegen-extra-tags": {
                            "db": "workspace_id",
                            "json": "workspaceId"
                          }
                        },
                        "createdAt": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "date-time",
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "description": "When the Curricula item was created",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at",
                            "json": "createdAt"
                          }
                        },
                        "updatedAt": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "date-time",
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "description": "When the Curricula was last updated",
                          "x-go-type": "core.Time",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at",
                            "json": "updatedAt"
                          }
                        },
                        "deletedAt": {
                          "allOf": [
                            {
                              "description": "Timestamp when the resource was deleted.",
                              "x-go-type": "NullTime",
                              "type": "string",
                              "format": "date-time",
                              "x-go-name": "DeletedAt",
                              "x-oapi-codegen-extra-tags": {
                                "db": "deleted_at",
                                "yaml": "deleted_at"
                              },
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "x-go-type": "core.NullTime",
                          "x-oapi-codegen-extra-tags": {
                            "db": "deleted_at",
                            "json": "deletedAt"
                          }
                        },
                        "metadata": {
                          "type": "object",
                          "description": "Additional metadata about the Curricula",
                          "additionalProperties": true,
                          "x-go-type": "core.Map",
                          "x-go-type-skip-optional-pointer": true,
                          "x-oapi-codegen-extra-tags": {
                            "db": "metadata",
                            "json": "metadata"
                          },
                          "oneOf": [
                            {
                              "x-go-type": "CurriculaMetadata",
                              "type": "object",
                              "properties": {
                                "title": {
                                  "type": "string",
                                  "description": "Title of the learning path",
                                  "example": "Mastering Kubernetes for Engineers",
                                  "maxLength": 500
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Short description of the curricula",
                                  "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                                  "maxLength": 5000
                                },
                                "detailedDescription": {
                                  "type": "string",
                                  "description": "Detailed description of the curricula",
                                  "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                                  "maxLength": 500
                                },
                                "banner": {
                                  "type": "string",
                                  "format": "uri",
                                  "nullable": true,
                                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                  "example": "kubernetes-icon.svg"
                                },
                                "permalink": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "Canonical URL for the learning path",
                                  "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                                },
                                "certificate": {
                                  "x-go-type": "Certificate",
                                  "type": "object",
                                  "required": [
                                    "id",
                                    "orgId",
                                    "title",
                                    "description",
                                    "issuingAuthorities",
                                    "issuedDate",
                                    "recipientId",
                                    "recipientName"
                                  ],
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "description": "Unique identifier for the certificate",
                                      "example": "550e8400-e29b-41d4-a716-446655440000",
                                      "x-go-name": "ID",
                                      "maxLength": 500,
                                      "format": "uuid"
                                    },
                                    "orgId": {
                                      "type": "string",
                                      "format": "uuid",
                                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                      "x-go-type": "uuid.UUID",
                                      "x-go-type-import": {
                                        "path": "github.com/gofrs/uuid"
                                      }
                                    },
                                    "recipientId": {
                                      "type": "string",
                                      "description": "ID of the recipient (user) who received the certificate",
                                      "example": "550e8400-e29b-41d4-a716-446655440001",
                                      "maxLength": 500,
                                      "format": "uuid"
                                    },
                                    "recipientName": {
                                      "type": "string",
                                      "description": "Name of the recipient (user) who received the certificate",
                                      "example": "John Doe",
                                      "maxLength": 500
                                    },
                                    "title": {
                                      "type": "string",
                                      "description": "Title of the certificate",
                                      "example": "Kubernetes Expert Certification",
                                      "maxLength": 500
                                    },
                                    "description": {
                                      "type": "string",
                                      "description": "Description of the certificate",
                                      "example": "Awarded for successfully completing the Kubernetes Expert course",
                                      "maxLength": 5000
                                    },
                                    "issuingAuthorities": {
                                      "type": "array",
                                      "items": {
                                        "x-go-type": "CertificateIssuingAuthority",
                                        "type": "object",
                                        "required": [
                                          "name",
                                          "url"
                                        ],
                                        "properties": {
                                          "name": {
                                            "type": "string",
                                            "description": "Name of the issuing authority",
                                            "example": "Cloud Native Foundation",
                                            "minLength": 1,
                                            "maxLength": 255
                                          },
                                          "role": {
                                            "type": "string",
                                            "description": "Role of the issuing authority",
                                            "example": "COO",
                                            "maxLength": 500
                                          },
                                          "signatureUrl": {
                                            "type": "string",
                                            "format": "uri",
                                            "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                            "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                          }
                                        }
                                      },
                                      "description": "List of issuing authorities for the certificate"
                                    },
                                    "issuedDate": {
                                      "type": "string",
                                      "format": "date-time",
                                      "description": "Date when the certificate was issued",
                                      "example": "2023-10-01 12:00:00+00:00"
                                    },
                                    "expirationDate": {
                                      "type": "string",
                                      "format": "date-time",
                                      "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                      "example": "2025-10-01 12:00:00+00:00"
                                    },
                                    "expiresIn": {
                                      "type": "integer",
                                      "description": "Number of months after which the certificate expires",
                                      "example": 24,
                                      "minimum": 0
                                    }
                                  }
                                },
                                "children": {
                                  "type": "array",
                                  "description": "List of children items in the top-level curricula",
                                  "items": {
                                    "x-go-type": "ChildNode",
                                    "type": "object",
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Unique identifier for the course",
                                        "example": "550e8400-e29b-41d4-a716-446655440002",
                                        "x-go-name": "ID",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "id",
                                          "json": "id"
                                        },
                                        "maxLength": 500,
                                        "format": "uuid"
                                      },
                                      "title": {
                                        "type": "string",
                                        "description": "Title of the course",
                                        "example": "Kubernetes Basics",
                                        "maxLength": 500
                                      },
                                      "permalink": {
                                        "type": "string",
                                        "format": "uri",
                                        "description": "URL to the course content",
                                        "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                      },
                                      "description": {
                                        "type": "string",
                                        "description": "Course description",
                                        "example": "Learn the basics of Kubernetes",
                                        "maxLength": 5000
                                      },
                                      "weight": {
                                        "type": "number",
                                        "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                        "example": "eg 1 , 2",
                                        "minimum": 0
                                      },
                                      "banner": {
                                        "type": "string",
                                        "format": "uri",
                                        "nullable": true,
                                        "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                        "example": "kubernetes-icon.svg"
                                      },
                                      "type": {
                                        "x-go-type": "ContentType",
                                        "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                        "type": "string",
                                        "enum": [
                                          "learning-path",
                                          "challenge",
                                          "certification"
                                        ]
                                      },
                                      "children": {
                                        "type": "array",
                                        "description": "List of child nodes (sub-courses or modules)",
                                        "items": {
                                          "type": "object",
                                          "x-go-type": "ChildNode"
                                        }
                                      }
                                    },
                                    "required": [
                                      "title",
                                      "description",
                                      "id",
                                      "permalink"
                                    ]
                                  }
                                }
                              },
                              "required": [
                                "title",
                                "description",
                                "permalink"
                              ]
                            }
                          ]
                        }
                      }
                    },
                    {
                      "type": "object",
                      "required": [
                        "registrationCount"
                      ],
                      "properties": {
                        "registrationCount": {
                          "type": "number",
                          "description": "Number of registrations associated with this curriculum.",
                          "minimum": 0,
                          "x-oapi-codegen-extra-tags": {
                            "db": "registration_count,omitempty",
                            "json": "registrationCount,omitempty"
                          }
                        },
                        "invitation": {
                          "x-go-type": "invitationv1beta3.Invitation",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/v1beta3/invitation",
                            "name": "invitationv1beta3"
                          },
                          "type": "object",
                          "additionalProperties": false,
                          "description": "Invitation entity schema.",
                          "required": [
                            "id",
                            "owner",
                            "name",
                            "description",
                            "orgId",
                            "acceptedBy",
                            "emails",
                            "roles",
                            "teams",
                            "status",
                            "createdAt",
                            "updatedAt",
                            "deletedAt"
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
                              "readOnly": true,
                              "x-go-name": "ID",
                              "x-oapi-codegen-extra-tags": {
                                "db": "id",
                                "json": "id"
                              }
                            },
                            "owner": {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              },
                              "readOnly": true,
                              "x-go-name": "Owner",
                              "x-oapi-codegen-extra-tags": {
                                "db": "owner",
                                "json": "owner"
                              }
                            },
                            "isDefault": {
                              "type": "boolean",
                              "description": "Indicates whether the invitation is a default invitation (open invite), which can be used to assign users when signing up from fqdn or custom domain. An organization can only have one default invitation.",
                              "x-oapi-codegen-extra-tags": {
                                "db": "is_default",
                                "json": "isDefault"
                              }
                            },
                            "name": {
                              "type": "string",
                              "description": "Name of the invitation, which can be used to identify it. Required; cannot be an empty string.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "description": {
                              "type": "string",
                              "description": "Description of the invitation, which can be used to provide additional context. Null or empty string means the invitation does not have a description.",
                              "maxLength": 5000
                            },
                            "emails": {
                              "type": "array",
                              "nullable": true,
                              "description": "Email addresses or patterns for which the invitation is valid. Null means the invitation is valid for any email address.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "x-go-type-skip-optional-pointer": true,
                              "items": {
                                "type": "string",
                                "pattern": "^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,}|@[a-zA-Z0-9.-]+\\.[a-z]{2,})$",
                                "description": "Exact email address or the email address pattern for which the invitation is valid.",
                                "x-go-type": "string"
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
                              "readOnly": true,
                              "x-go-name": "OrgID",
                              "x-oapi-codegen-extra-tags": {
                                "db": "org_id",
                                "json": "orgId"
                              }
                            },
                            "expiresAt": {
                              "type": "string",
                              "format": "date-time",
                              "nullable": true,
                              "description": "Timestamp when the invitation expires, if applicable. Null or empty means the invitation does not expire.",
                              "x-oapi-codegen-extra-tags": {
                                "db": "expires_at",
                                "json": "expiresAt"
                              }
                            },
                            "quota": {
                              "type": "integer",
                              "description": "Quota for the invitation; limits the number of users that can accept it. Null or empty means the invitation is unlimited.",
                              "minimum": 0
                            },
                            "acceptedBy": {
                              "type": "array",
                              "readOnly": true,
                              "description": "List of user ids that have already accepted the invitation. Empty means the invitation has not been used yet.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "x-go-type-skip-optional-pointer": true,
                              "items": {
                                "type": "string"
                              },
                              "x-oapi-codegen-extra-tags": {
                                "db": "accepted_by",
                                "json": "acceptedBy"
                              }
                            },
                            "roles": {
                              "type": "array",
                              "description": "Roles that the user will have when accepting the invitation. Empty means the invitation does not specify any roles.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "items": {
                                "type": "string",
                                "description": "Role identifier granted by this invitation on acceptance."
                              }
                            },
                            "teams": {
                              "type": "array",
                              "description": "Teams that the user will be added to when accepting the invitation. Empty means the invitation does not specify any teams.",
                              "x-go-type": "pq.StringArray",
                              "x-go-type-import": {
                                "path": "github.com/lib/pq"
                              },
                              "items": {
                                "type": "string",
                                "description": "Team identifier the invited user is added to on acceptance."
                              }
                            },
                            "acceptanceOutcome": {
                              "description": "Determines what accepting this invitation does for the accepting user, for new and existing accounts alike. direct_membership (the default, and the behavior of every invitation that omits this property) adds the user to the inviting organization. child_organization creates a new child organization for the user whose parent is always the inviting organization; the child follows the standard organization-creation procedure (a My Team team, a My Workspace workspace, and the accepting user as its owner with organization administrator privileges). The child's display name is set by childOrganizationName when present and non-empty; otherwise it defaults to \"My Organization\". With child_organization the invitation's roles and teams apply in the child organization, not in the inviting organization.",
                              "x-go-type": "InvitationAcceptanceOutcome",
                              "x-oapi-codegen-extra-tags": {
                                "db": "acceptance_outcome",
                                "json": "acceptanceOutcome"
                              },
                              "type": "string",
                              "enum": [
                                "direct_membership",
                                "child_organization"
                              ],
                              "default": "direct_membership"
                            },
                            "childOrganizationBranding": {
                              "description": "Determines what branding a child organization created by accepting this invitation starts with. Applies only when acceptanceOutcome is child_organization; ignored otherwise. parent (the default, including every invitation that omits this property) copies the inviting organization's branding into the child at creation: theme (logos and colors), authentication-page branding, email branding (sender name, templates, and footer), links (including social profiles), and the authentication-page carousel setting. provider copies the provider organization's branding instead. none gives the child no branding of its own. Every copy is a snapshot: later changes to the source do not propagate, and the child's administrators can change its branding afterwards without affecting the source.",
                              "x-go-type": "InvitationChildOrganizationBranding",
                              "x-oapi-codegen-extra-tags": {
                                "db": "child_organization_branding",
                                "json": "childOrganizationBranding"
                              },
                              "type": "string",
                              "enum": [
                                "parent",
                                "provider",
                                "none"
                              ],
                              "default": "parent"
                            },
                            "childOrganizationName": {
                              "type": "string",
                              "maxLength": 255,
                              "description": "Display name for the child organization created when acceptanceOutcome is child_organization. Applies only when acceptanceOutcome is child_organization; ignored otherwise. When this property is omitted or empty, the child is named \"My Organization\". When present and non-empty, that string is the child organization's name at creation. Administrators can rename the child afterward.",
                              "x-oapi-codegen-extra-tags": {
                                "db": "child_organization_name",
                                "json": "childOrganizationName"
                              }
                            },
                            "status": {
                              "description": "Activation status of the invitation.",
                              "x-go-type": "InvitationStatus",
                              "type": "string",
                              "enum": [
                                "enabled",
                                "disabled"
                              ]
                            },
                            "createdAt": {
                              "type": "string",
                              "format": "date-time",
                              "readOnly": true,
                              "description": "Timestamp when the invitation was created.",
                              "x-go-type-skip-optional-pointer": true,
                              "x-oapi-codegen-extra-tags": {
                                "db": "created_at",
                                "json": "createdAt"
                              }
                            },
                            "updatedAt": {
                              "type": "string",
                              "format": "date-time",
                              "readOnly": true,
                              "description": "Timestamp when the invitation was last updated.",
                              "x-go-type-skip-optional-pointer": true,
                              "x-oapi-codegen-extra-tags": {
                                "db": "updated_at",
                                "json": "updatedAt"
                              }
                            },
                            "deletedAt": {
                              "type": "string",
                              "format": "date-time",
                              "readOnly": true,
                              "nullable": true,
                              "description": "Timestamp when the invitation was deleted, if applicable.",
                              "x-go-type": "core.NullTime",
                              "x-go-type-skip-optional-pointer": true,
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/core"
                              },
                              "x-oapi-codegen-extra-tags": {
                                "db": "deleted_at",
                                "json": "deletedAt"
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
            "description": "Invalid request parameters"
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
            "description": "Curricula not found"
          },
          "500": {
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/registrations/{contentId}": {
      "get": {
        "tags": [
          "Academy"
        ],
        "x-internal": [
          "cloud"
        ],
        "summary": "Get registration information for academy content",
        "description": "Returns registration data for a specific content item, optionally filtered by status.",
        "parameters": [
          {
            "name": "contentId",
            "in": "path",
            "required": true,
            "description": "The ID of the content to retrieve registration data for",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "description": "Filter registrations by status (e.g., registered, completed)",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Registration data for the specified content",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "id",
                    "orgId",
                    "userId",
                    "status",
                    "createdAt",
                    "updatedAt",
                    "contentId",
                    "certificate",
                    "metadata"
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id"
                      }
                    },
                    "contentId": {
                      "type": "string",
                      "description": "ID of the course content",
                      "x-oapi-codegen-extra-tags": {
                        "db": "content_id"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "userId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      }
                    },
                    "status": {
                      "x-go-type": "AcademyRegistrationStatus",
                      "description": "Status of the user's course registration",
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "type": "string",
                      "enum": [
                        "registered",
                        "completed",
                        "failed",
                        "withdrawn"
                      ]
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "When the registration was updated",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      }
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "When the registration was created",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      }
                    },
                    "deletedAt": {
                      "description": "Timestamp when the resource was deleted.",
                      "x-go-type": "NullTime",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "DeletedAt",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at"
                      },
                      "x-go-type-skip-optional-pointer": true
                    },
                    "certificate": {
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "Issued certificate for completing the curricula under registration",
                      "x-oapi-codegen-extra-tags": {
                        "db": "certificate"
                      },
                      "type": "object",
                      "required": [
                        "id",
                        "orgId",
                        "title",
                        "description",
                        "issuingAuthorities",
                        "issuedDate",
                        "recipientId",
                        "recipientName"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Unique identifier for the certificate",
                          "example": "550e8400-e29b-41d4-a716-446655440000",
                          "x-go-name": "ID",
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "orgId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "recipientId": {
                          "type": "string",
                          "description": "ID of the recipient (user) who received the certificate",
                          "example": "550e8400-e29b-41d4-a716-446655440001",
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "recipientName": {
                          "type": "string",
                          "description": "Name of the recipient (user) who received the certificate",
                          "example": "John Doe",
                          "maxLength": 500
                        },
                        "title": {
                          "type": "string",
                          "description": "Title of the certificate",
                          "example": "Kubernetes Expert Certification",
                          "maxLength": 500
                        },
                        "description": {
                          "type": "string",
                          "description": "Description of the certificate",
                          "example": "Awarded for successfully completing the Kubernetes Expert course",
                          "maxLength": 5000
                        },
                        "issuingAuthorities": {
                          "type": "array",
                          "items": {
                            "x-go-type": "CertificateIssuingAuthority",
                            "type": "object",
                            "required": [
                              "name",
                              "url"
                            ],
                            "properties": {
                              "name": {
                                "type": "string",
                                "description": "Name of the issuing authority",
                                "example": "Cloud Native Foundation",
                                "minLength": 1,
                                "maxLength": 255
                              },
                              "role": {
                                "type": "string",
                                "description": "Role of the issuing authority",
                                "example": "COO",
                                "maxLength": 500
                              },
                              "signatureUrl": {
                                "type": "string",
                                "format": "uri",
                                "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                              }
                            }
                          },
                          "description": "List of issuing authorities for the certificate"
                        },
                        "issuedDate": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Date when the certificate was issued",
                          "example": "2023-10-01 12:00:00+00:00"
                        },
                        "expirationDate": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                          "example": "2025-10-01 12:00:00+00:00"
                        },
                        "expiresIn": {
                          "type": "integer",
                          "description": "Number of months after which the certificate expires",
                          "example": 24,
                          "minimum": 0
                        }
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Additional metadata about the registration",
                      "additionalProperties": true,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Content not found"
          },
          "500": {
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/registrations/{registrationId}/progress-tracker/update-current-item": {
      "post": {
        "tags": [
          "Academy"
        ],
        "x-internal": [
          "cloud"
        ],
        "operationId": "updateCurrentItemInProgressTracker",
        "summary": "Update the current item in the progress tracker",
        "parameters": [
          {
            "name": "registrationId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "The ID of the registration"
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "contentType": {
                    "type": "string",
                    "enum": [
                      "learning-path",
                      "challenge",
                      "certification"
                    ],
                    "x-go-type": "ContentType"
                  },
                  "itemData": {
                    "x-go-type": "CurriculaCurrentItemData",
                    "type": "object",
                    "required": [
                      "id",
                      "lastOpened",
                      "contentType"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
                        "example": "kubernetes-quickstart",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "lastOpened": {
                        "type": "string",
                        "format": "date-time",
                        "description": "The last opened of the curriculacurrentitemdata."
                      },
                      "contentType": {
                        "type": "string",
                        "enum": [
                          "learning-path",
                          "challenge",
                          "certification"
                        ],
                        "x-go-type": "ContentType"
                      }
                    }
                  }
                },
                "required": [
                  "contentType",
                  "itemData"
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Progress tracker updated",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "message": {
                      "type": "string",
                      "description": "The message of the updatecurrentitemprogressresponse.",
                      "maxLength": 500
                    },
                    "progressTracker": {
                      "type": "object",
                      "required": [
                        "currentItem",
                        "grades",
                        "timeSpent",
                        "completed",
                        "completedItems"
                      ],
                      "properties": {
                        "currentItem": {
                          "type": "object",
                          "additionalProperties": {
                            "x-go-type": "CurriculaCurrentItemData",
                            "type": "object",
                            "required": [
                              "id",
                              "lastOpened",
                              "contentType"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
                                "example": "kubernetes-quickstart",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "lastOpened": {
                                "type": "string",
                                "format": "date-time",
                                "description": "The last opened of the curriculacurrentitemdata."
                              },
                              "contentType": {
                                "type": "string",
                                "enum": [
                                  "learning-path",
                                  "challenge",
                                  "certification"
                                ],
                                "x-go-type": "ContentType"
                              }
                            }
                          },
                          "description": "The current item of the curriculaprogresstracker."
                        },
                        "grades": {
                          "type": "object",
                          "additionalProperties": {
                            "x-go-type": "QuizEvaluationResult",
                            "type": "object",
                            "required": [
                              "score",
                              "passed",
                              "totalMarks",
                              "passPercentage",
                              "quiz",
                              "attemptedAt",
                              "attempts",
                              "percentageScored",
                              "correctSubmissions"
                            ],
                            "properties": {
                              "score": {
                                "type": "integer",
                                "description": "The score of the quizevaluationresult.",
                                "minimum": 0
                              },
                              "passed": {
                                "type": "boolean",
                                "description": "The passed of the quizevaluationresult."
                              },
                              "percentageScored": {
                                "type": "number",
                                "format": "float",
                                "description": "The percentage scored of the quizevaluationresult.",
                                "minimum": 0
                              },
                              "totalMarks": {
                                "type": "integer",
                                "description": "The total marks of the quizevaluationresult.",
                                "minimum": 0
                              },
                              "passPercentage": {
                                "type": "number",
                                "format": "float",
                                "description": "The pass percentage of the quizevaluationresult.",
                                "minimum": 0
                              },
                              "correctSubmissions": {
                                "type": "object",
                                "additionalProperties": {
                                  "type": "boolean"
                                },
                                "description": "The correct submissions of the quizevaluationresult."
                              },
                              "quiz": {
                                "x-go-type": "Quiz",
                                "x-generate-db-helpers": true,
                                "type": "object",
                                "required": [
                                  "id",
                                  "title",
                                  "orgId",
                                  "description",
                                  "slug",
                                  "relPermalink",
                                  "permalink",
                                  "type",
                                  "section",
                                  "layout",
                                  "date",
                                  "final",
                                  "lastmod",
                                  "draft",
                                  "filePath",
                                  "passPercentage",
                                  "timeLimit",
                                  "maxAttempts",
                                  "questions",
                                  "totalQuestions",
                                  "totalQuestionsInBank",
                                  "totalQuestionSets",
                                  "totalMarks",
                                  "prerequisites",
                                  "nextPage"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "x-go-name": "ID",
                                    "x-oapi-codegen-extra-tags": {
                                      "json": "id"
                                    },
                                    "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                                    "example": "corporate-sustainability",
                                    "maxLength": 500,
                                    "x-id-format": "external"
                                  },
                                  "orgId": {
                                    "type": "string",
                                    "description": "Organization ID that owns this quiz",
                                    "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "org_id",
                                      "json": "orgId"
                                    },
                                    "maxLength": 500,
                                    "format": "uuid"
                                  },
                                  "final": {
                                    "type": "boolean",
                                    "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                                    "example": true
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "The title of the quiz.",
                                    "maxLength": 500
                                  },
                                  "description": {
                                    "type": "string",
                                    "description": "Description of the quiz.",
                                    "maxLength": 5000
                                  },
                                  "slug": {
                                    "type": "string",
                                    "description": "The slug of the quiz.",
                                    "maxLength": 500
                                  },
                                  "relPermalink": {
                                    "type": "string",
                                    "description": "The rel permalink of the quiz.",
                                    "maxLength": 500
                                  },
                                  "permalink": {
                                    "type": "string",
                                    "description": "The permalink of the quiz.",
                                    "maxLength": 500
                                  },
                                  "type": {
                                    "type": "string",
                                    "description": "Type of the resource.",
                                    "maxLength": 255
                                  },
                                  "section": {
                                    "type": "string",
                                    "description": "The section of the quiz.",
                                    "maxLength": 500
                                  },
                                  "layout": {
                                    "type": "string",
                                    "description": "The layout of the quiz.",
                                    "maxLength": 500
                                  },
                                  "date": {
                                    "type": "string",
                                    "format": "date",
                                    "description": "The date of the quiz."
                                  },
                                  "lastmod": {
                                    "type": "string",
                                    "format": "date",
                                    "description": "The lastmod of the quiz."
                                  },
                                  "draft": {
                                    "type": "boolean",
                                    "description": "The draft of the quiz."
                                  },
                                  "filePath": {
                                    "type": "string",
                                    "description": "The file path of the quiz.",
                                    "maxLength": 500
                                  },
                                  "passPercentage": {
                                    "type": "number",
                                    "format": "float",
                                    "description": "The pass percentage of the quiz.",
                                    "minimum": 0
                                  },
                                  "timeLimit": {
                                    "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                                    "oneOf": [
                                      {
                                        "type": "integer",
                                        "minimum": 0
                                      },
                                      {
                                        "type": "string"
                                      }
                                    ],
                                    "x-go-type": "QuizTimeLimit",
                                    "x-go-type-skip-optional-pointer": true
                                  },
                                  "maxAttempts": {
                                    "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                                    "type": "integer",
                                    "minimum": 0
                                  },
                                  "questions": {
                                    "type": "array",
                                    "items": {
                                      "x-go-type": "Question",
                                      "type": "object",
                                      "required": [
                                        "id",
                                        "text",
                                        "type",
                                        "marks",
                                        "options",
                                        "correctAnswer"
                                      ],
                                      "properties": {
                                        "id": {
                                          "type": "string",
                                          "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                          "example": "q1",
                                          "maxLength": 500,
                                          "x-id-format": "external"
                                        },
                                        "text": {
                                          "type": "string",
                                          "description": "The text of the question.",
                                          "maxLength": 500
                                        },
                                        "type": {
                                          "x-go-type": "QuestionType",
                                          "type": "string",
                                          "x-enum-varnames": [
                                            "QuestionTypeMultipleAnswers",
                                            "QuestionTypeSingleAnswer",
                                            "QuestionTypeShortAnswer",
                                            "QuestionTypeEssay"
                                          ],
                                          "enum": [
                                            "multiple-answers",
                                            "single-answer",
                                            "short-answer",
                                            "essay"
                                          ]
                                        },
                                        "marks": {
                                          "type": "integer",
                                          "description": "The marks of the question.",
                                          "minimum": 0
                                        },
                                        "multipleAnswers": {
                                          "type": "boolean",
                                          "description": "The multiple answers of the question."
                                        },
                                        "options": {
                                          "type": "array",
                                          "items": {
                                            "x-go-type": "QuestionOption",
                                            "type": "object",
                                            "required": [
                                              "id",
                                              "text",
                                              "isCorrect"
                                            ],
                                            "properties": {
                                              "id": {
                                                "type": "string",
                                                "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                                "example": "a",
                                                "maxLength": 500,
                                                "x-id-format": "external"
                                              },
                                              "text": {
                                                "type": "string",
                                                "description": "The text of the questionoption.",
                                                "maxLength": 500
                                              },
                                              "isCorrect": {
                                                "type": "boolean",
                                                "description": "The is correct of the questionoption."
                                              }
                                            }
                                          },
                                          "description": "The options of the question."
                                        },
                                        "correctAnswer": {
                                          "type": "string",
                                          "description": "The correct answer of the question.",
                                          "maxLength": 500
                                        }
                                      }
                                    },
                                    "description": "The questions of the quiz."
                                  },
                                  "totalQuestions": {
                                    "type": "integer",
                                    "description": "The total questions of the quiz.",
                                    "minimum": 0
                                  },
                                  "totalQuestionsInBank": {
                                    "type": "integer",
                                    "description": "The total questions in bank of the quiz.",
                                    "minimum": 0
                                  },
                                  "totalQuestionSets": {
                                    "type": "integer",
                                    "description": "The total question sets of the quiz.",
                                    "minimum": 0
                                  },
                                  "totalMarks": {
                                    "type": "integer",
                                    "description": "The total marks of the quiz.",
                                    "minimum": 0
                                  },
                                  "prerequisites": {
                                    "type": "array",
                                    "items": {
                                      "x-go-type": "Parent",
                                      "type": "object",
                                      "required": [
                                        "id",
                                        "title",
                                        "relPermalink",
                                        "type"
                                      ],
                                      "properties": {
                                        "id": {
                                          "type": "string",
                                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                          "example": "introduction-to-devops-and-sre",
                                          "maxLength": 500,
                                          "x-id-format": "external"
                                        },
                                        "title": {
                                          "type": "string",
                                          "description": "The title of the parent.",
                                          "maxLength": 500
                                        },
                                        "relPermalink": {
                                          "type": "string",
                                          "description": "The rel permalink of the parent.",
                                          "maxLength": 500
                                        },
                                        "type": {
                                          "type": "string",
                                          "description": "Type of the resource.",
                                          "maxLength": 255
                                        }
                                      }
                                    },
                                    "description": "The prerequisites of the quiz."
                                  },
                                  "parent": {
                                    "x-go-type": "Parent",
                                    "type": "object",
                                    "required": [
                                      "id",
                                      "title",
                                      "relPermalink",
                                      "type"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                        "example": "introduction-to-devops-and-sre",
                                        "maxLength": 500,
                                        "x-id-format": "external"
                                      },
                                      "title": {
                                        "type": "string",
                                        "description": "The title of the parent.",
                                        "maxLength": 500
                                      },
                                      "relPermalink": {
                                        "type": "string",
                                        "description": "The rel permalink of the parent.",
                                        "maxLength": 500
                                      },
                                      "type": {
                                        "type": "string",
                                        "description": "Type of the resource.",
                                        "maxLength": 255
                                      }
                                    }
                                  },
                                  "nextPage": {
                                    "x-go-type": "Parent",
                                    "type": "object",
                                    "required": [
                                      "id",
                                      "title",
                                      "relPermalink",
                                      "type"
                                    ],
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                        "example": "introduction-to-devops-and-sre",
                                        "maxLength": 500,
                                        "x-id-format": "external"
                                      },
                                      "title": {
                                        "type": "string",
                                        "description": "The title of the parent.",
                                        "maxLength": 500
                                      },
                                      "relPermalink": {
                                        "type": "string",
                                        "description": "The rel permalink of the parent.",
                                        "maxLength": 500
                                      },
                                      "type": {
                                        "type": "string",
                                        "description": "Type of the resource.",
                                        "maxLength": 255
                                      }
                                    }
                                  }
                                }
                              },
                              "attemptedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "The attempted at of the quizevaluationresult."
                              },
                              "attempts": {
                                "type": "integer",
                                "description": "The attempts of the quizevaluationresult.",
                                "minimum": 0
                              }
                            }
                          },
                          "description": "The grades of the curriculaprogresstracker."
                        },
                        "timeSpent": {
                          "type": "integer",
                          "description": "Total time spent in seconds",
                          "minimum": 0
                        },
                        "completedItems": {
                          "type": "object",
                          "description": "Items that have been completed (map of item IDs to item data)",
                          "additionalProperties": {
                            "x-go-type": "ProgressItemCompleted",
                            "type": "object",
                            "required": [
                              "completedAt",
                              "itemData"
                            ],
                            "properties": {
                              "completedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Timestamp when the item was completed"
                              },
                              "itemData": {
                                "x-go-type": "Parent",
                                "type": "object",
                                "required": [
                                  "id",
                                  "title",
                                  "relPermalink",
                                  "type"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                    "example": "introduction-to-devops-and-sre",
                                    "maxLength": 500,
                                    "x-id-format": "external"
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "The title of the parent.",
                                    "maxLength": 500
                                  },
                                  "relPermalink": {
                                    "type": "string",
                                    "description": "The rel permalink of the parent.",
                                    "maxLength": 500
                                  },
                                  "type": {
                                    "type": "string",
                                    "description": "Type of the resource.",
                                    "maxLength": 255
                                  }
                                }
                              }
                            }
                          }
                        },
                        "completed": {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type": "core.NullTime",
                          "description": "The completed of the curriculaprogresstracker."
                        }
                      }
                    },
                    "registrationId": {
                      "type": "string",
                      "description": "ID of the associated registration.",
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "contentType": {
                      "type": "string",
                      "enum": [
                        "learning-path",
                        "challenge",
                        "certification"
                      ]
                    },
                    "itemData": {
                      "type": "object",
                      "required": [
                        "id",
                        "lastOpened",
                        "contentType"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
                          "example": "kubernetes-quickstart",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "lastOpened": {
                          "type": "string",
                          "format": "date-time",
                          "description": "The last opened of the curriculacurrentitemdata."
                        },
                        "contentType": {
                          "type": "string",
                          "enum": [
                            "learning-path",
                            "challenge",
                            "certification"
                          ],
                          "x-go-type": "ContentType"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string",
                      "description": "The error of the errorresponse.",
                      "maxLength": 500
                    },
                    "details": {
                      "type": "string",
                      "description": "The details of the errorresponse.",
                      "maxLength": 500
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
              "text/plain": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "500": {
            "description": "Server error",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string",
                      "description": "The error of the errorresponse.",
                      "maxLength": 500
                    },
                    "details": {
                      "type": "string",
                      "description": "The details of the errorresponse.",
                      "maxLength": 500
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/academy/registrations/tests": {
      "get": {
        "tags": [
          "Academy"
        ],
        "x-internal": [
          "cloud"
        ],
        "operationId": "getTestByAbsPath",
        "summary": "Get test metadata",
        "description": "Returns metadata for test identified by its absolute path.",
        "parameters": [
          {
            "name": "absPath",
            "in": "query",
            "required": true,
            "description": "The absolute path of the test to retrieve",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A single test",
            "content": {
              "application/json": {
                "schema": {
                  "x-generate-db-helpers": true,
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "orgId",
                    "description",
                    "slug",
                    "relPermalink",
                    "permalink",
                    "type",
                    "section",
                    "layout",
                    "date",
                    "final",
                    "lastmod",
                    "draft",
                    "filePath",
                    "passPercentage",
                    "timeLimit",
                    "maxAttempts",
                    "questions",
                    "totalQuestions",
                    "totalQuestionsInBank",
                    "totalQuestionSets",
                    "totalMarks",
                    "prerequisites",
                    "nextPage"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "json": "id"
                      },
                      "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                      "example": "corporate-sustainability",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "orgId": {
                      "type": "string",
                      "description": "Organization ID that owns this quiz",
                      "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "final": {
                      "type": "boolean",
                      "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                      "example": true
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the quiz.",
                      "maxLength": 500
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the quiz.",
                      "maxLength": 5000
                    },
                    "slug": {
                      "type": "string",
                      "description": "The slug of the quiz.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the quiz.",
                      "maxLength": 500
                    },
                    "permalink": {
                      "type": "string",
                      "description": "The permalink of the quiz.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    },
                    "section": {
                      "type": "string",
                      "description": "The section of the quiz.",
                      "maxLength": 500
                    },
                    "layout": {
                      "type": "string",
                      "description": "The layout of the quiz.",
                      "maxLength": 500
                    },
                    "date": {
                      "type": "string",
                      "format": "date",
                      "description": "The date of the quiz."
                    },
                    "lastmod": {
                      "type": "string",
                      "format": "date",
                      "description": "The lastmod of the quiz."
                    },
                    "draft": {
                      "type": "boolean",
                      "description": "The draft of the quiz."
                    },
                    "filePath": {
                      "type": "string",
                      "description": "The file path of the quiz.",
                      "maxLength": 500
                    },
                    "passPercentage": {
                      "type": "number",
                      "format": "float",
                      "description": "The pass percentage of the quiz.",
                      "minimum": 0
                    },
                    "timeLimit": {
                      "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                      "oneOf": [
                        {
                          "type": "integer",
                          "minimum": 0
                        },
                        {
                          "type": "string"
                        }
                      ],
                      "x-go-type": "QuizTimeLimit",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "maxAttempts": {
                      "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                      "type": "integer",
                      "minimum": 0
                    },
                    "questions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Question",
                        "type": "object",
                        "required": [
                          "id",
                          "text",
                          "type",
                          "marks",
                          "options",
                          "correctAnswer"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                            "example": "q1",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "text": {
                            "type": "string",
                            "description": "The text of the question.",
                            "maxLength": 500
                          },
                          "type": {
                            "x-go-type": "QuestionType",
                            "type": "string",
                            "x-enum-varnames": [
                              "QuestionTypeMultipleAnswers",
                              "QuestionTypeSingleAnswer",
                              "QuestionTypeShortAnswer",
                              "QuestionTypeEssay"
                            ],
                            "enum": [
                              "multiple-answers",
                              "single-answer",
                              "short-answer",
                              "essay"
                            ]
                          },
                          "marks": {
                            "type": "integer",
                            "description": "The marks of the question.",
                            "minimum": 0
                          },
                          "multipleAnswers": {
                            "type": "boolean",
                            "description": "The multiple answers of the question."
                          },
                          "options": {
                            "type": "array",
                            "items": {
                              "x-go-type": "QuestionOption",
                              "type": "object",
                              "required": [
                                "id",
                                "text",
                                "isCorrect"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                  "example": "a",
                                  "maxLength": 500,
                                  "x-id-format": "external"
                                },
                                "text": {
                                  "type": "string",
                                  "description": "The text of the questionoption.",
                                  "maxLength": 500
                                },
                                "isCorrect": {
                                  "type": "boolean",
                                  "description": "The is correct of the questionoption."
                                }
                              }
                            },
                            "description": "The options of the question."
                          },
                          "correctAnswer": {
                            "type": "string",
                            "description": "The correct answer of the question.",
                            "maxLength": 500
                          }
                        }
                      },
                      "description": "The questions of the quiz."
                    },
                    "totalQuestions": {
                      "type": "integer",
                      "description": "The total questions of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionsInBank": {
                      "type": "integer",
                      "description": "The total questions in bank of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionSets": {
                      "type": "integer",
                      "description": "The total question sets of the quiz.",
                      "minimum": 0
                    },
                    "totalMarks": {
                      "type": "integer",
                      "description": "The total marks of the quiz.",
                      "minimum": 0
                    },
                    "prerequisites": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Parent",
                        "type": "object",
                        "required": [
                          "id",
                          "title",
                          "relPermalink",
                          "type"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                            "example": "introduction-to-devops-and-sre",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "title": {
                            "type": "string",
                            "description": "The title of the parent.",
                            "maxLength": 500
                          },
                          "relPermalink": {
                            "type": "string",
                            "description": "The rel permalink of the parent.",
                            "maxLength": 500
                          },
                          "type": {
                            "type": "string",
                            "description": "Type of the resource.",
                            "maxLength": 255
                          }
                        }
                      },
                      "description": "The prerequisites of the quiz."
                    },
                    "parent": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    },
                    "nextPage": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Quiz not found"
          },
          "500": {
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/registrations/test-sessions/start": {
      "post": {
        "tags": [
          "Academy"
        ],
        "x-internal": [
          "cloud"
        ],
        "operationId": "startTestById",
        "summary": "Start a Test by ID",
        "description": "Starts a new test session for the quiz identified by its ID.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "testAbsPath",
                  "registrationId"
                ],
                "properties": {
                  "testAbsPath": {
                    "type": "string",
                    "description": "The test abs path of the starttestrequest.",
                    "maxLength": 500
                  },
                  "registrationId": {
                    "type": "string",
                    "description": "ID of the associated registration.",
                    "maxLength": 500,
                    "format": "uuid"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "A single test",
            "content": {
              "application/json": {
                "schema": {
                  "x-generate-db-helpers": true,
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "orgId",
                    "description",
                    "slug",
                    "relPermalink",
                    "permalink",
                    "type",
                    "section",
                    "layout",
                    "date",
                    "final",
                    "lastmod",
                    "draft",
                    "filePath",
                    "passPercentage",
                    "timeLimit",
                    "maxAttempts",
                    "questions",
                    "totalQuestions",
                    "totalQuestionsInBank",
                    "totalQuestionSets",
                    "totalMarks",
                    "prerequisites",
                    "nextPage"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "json": "id"
                      },
                      "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                      "example": "corporate-sustainability",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "orgId": {
                      "type": "string",
                      "description": "Organization ID that owns this quiz",
                      "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "final": {
                      "type": "boolean",
                      "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                      "example": true
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the quiz.",
                      "maxLength": 500
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the quiz.",
                      "maxLength": 5000
                    },
                    "slug": {
                      "type": "string",
                      "description": "The slug of the quiz.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the quiz.",
                      "maxLength": 500
                    },
                    "permalink": {
                      "type": "string",
                      "description": "The permalink of the quiz.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    },
                    "section": {
                      "type": "string",
                      "description": "The section of the quiz.",
                      "maxLength": 500
                    },
                    "layout": {
                      "type": "string",
                      "description": "The layout of the quiz.",
                      "maxLength": 500
                    },
                    "date": {
                      "type": "string",
                      "format": "date",
                      "description": "The date of the quiz."
                    },
                    "lastmod": {
                      "type": "string",
                      "format": "date",
                      "description": "The lastmod of the quiz."
                    },
                    "draft": {
                      "type": "boolean",
                      "description": "The draft of the quiz."
                    },
                    "filePath": {
                      "type": "string",
                      "description": "The file path of the quiz.",
                      "maxLength": 500
                    },
                    "passPercentage": {
                      "type": "number",
                      "format": "float",
                      "description": "The pass percentage of the quiz.",
                      "minimum": 0
                    },
                    "timeLimit": {
                      "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                      "oneOf": [
                        {
                          "type": "integer",
                          "minimum": 0
                        },
                        {
                          "type": "string"
                        }
                      ],
                      "x-go-type": "QuizTimeLimit",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "maxAttempts": {
                      "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                      "type": "integer",
                      "minimum": 0
                    },
                    "questions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Question",
                        "type": "object",
                        "required": [
                          "id",
                          "text",
                          "type",
                          "marks",
                          "options",
                          "correctAnswer"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                            "example": "q1",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "text": {
                            "type": "string",
                            "description": "The text of the question.",
                            "maxLength": 500
                          },
                          "type": {
                            "x-go-type": "QuestionType",
                            "type": "string",
                            "x-enum-varnames": [
                              "QuestionTypeMultipleAnswers",
                              "QuestionTypeSingleAnswer",
                              "QuestionTypeShortAnswer",
                              "QuestionTypeEssay"
                            ],
                            "enum": [
                              "multiple-answers",
                              "single-answer",
                              "short-answer",
                              "essay"
                            ]
                          },
                          "marks": {
                            "type": "integer",
                            "description": "The marks of the question.",
                            "minimum": 0
                          },
                          "multipleAnswers": {
                            "type": "boolean",
                            "description": "The multiple answers of the question."
                          },
                          "options": {
                            "type": "array",
                            "items": {
                              "x-go-type": "QuestionOption",
                              "type": "object",
                              "required": [
                                "id",
                                "text",
                                "isCorrect"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                  "example": "a",
                                  "maxLength": 500,
                                  "x-id-format": "external"
                                },
                                "text": {
                                  "type": "string",
                                  "description": "The text of the questionoption.",
                                  "maxLength": 500
                                },
                                "isCorrect": {
                                  "type": "boolean",
                                  "description": "The is correct of the questionoption."
                                }
                              }
                            },
                            "description": "The options of the question."
                          },
                          "correctAnswer": {
                            "type": "string",
                            "description": "The correct answer of the question.",
                            "maxLength": 500
                          }
                        }
                      },
                      "description": "The questions of the quiz."
                    },
                    "totalQuestions": {
                      "type": "integer",
                      "description": "The total questions of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionsInBank": {
                      "type": "integer",
                      "description": "The total questions in bank of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionSets": {
                      "type": "integer",
                      "description": "The total question sets of the quiz.",
                      "minimum": 0
                    },
                    "totalMarks": {
                      "type": "integer",
                      "description": "The total marks of the quiz.",
                      "minimum": 0
                    },
                    "prerequisites": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Parent",
                        "type": "object",
                        "required": [
                          "id",
                          "title",
                          "relPermalink",
                          "type"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                            "example": "introduction-to-devops-and-sre",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "title": {
                            "type": "string",
                            "description": "The title of the parent.",
                            "maxLength": 500
                          },
                          "relPermalink": {
                            "type": "string",
                            "description": "The rel permalink of the parent.",
                            "maxLength": 500
                          },
                          "type": {
                            "type": "string",
                            "description": "Type of the resource.",
                            "maxLength": 255
                          }
                        }
                      },
                      "description": "The prerequisites of the quiz."
                    },
                    "parent": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    },
                    "nextPage": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Quiz not found"
          },
          "500": {
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/registrations/{id}/test-sessions": {
      "get": {
        "tags": [
          "Academy"
        ],
        "x-internal": [
          "cloud"
        ],
        "operationId": "getAllTestSessionsForRegistration",
        "summary": "Get all tests for a registration",
        "description": "Returns all tests associated with a specific registration ID for a user.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "The ID of the registration to retrieve tests for",
            "schema": {
              "type": "string"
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize",
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "testAbsPath",
            "in": "query",
            "required": false,
            "description": "Filter tests by absolute path",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A list of tests for the specified registration",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "type": "array",
                    "description": "Test submissions made by the user (array of QuizEvaluationResult)",
                    "items": {
                      "type": "object",
                      "required": [
                        "score",
                        "passed",
                        "totalMarks",
                        "passPercentage",
                        "quiz",
                        "attemptedAt",
                        "attempts",
                        "percentageScored",
                        "correctSubmissions"
                      ],
                      "properties": {
                        "score": {
                          "type": "integer",
                          "description": "The score of the quizevaluationresult.",
                          "minimum": 0
                        },
                        "passed": {
                          "type": "boolean",
                          "description": "The passed of the quizevaluationresult."
                        },
                        "percentageScored": {
                          "type": "number",
                          "format": "float",
                          "description": "The percentage scored of the quizevaluationresult.",
                          "minimum": 0
                        },
                        "totalMarks": {
                          "type": "integer",
                          "description": "The total marks of the quizevaluationresult.",
                          "minimum": 0
                        },
                        "passPercentage": {
                          "type": "number",
                          "format": "float",
                          "description": "The pass percentage of the quizevaluationresult.",
                          "minimum": 0
                        },
                        "correctSubmissions": {
                          "type": "object",
                          "additionalProperties": {
                            "type": "boolean"
                          },
                          "description": "The correct submissions of the quizevaluationresult."
                        },
                        "quiz": {
                          "x-go-type": "Quiz",
                          "x-generate-db-helpers": true,
                          "type": "object",
                          "required": [
                            "id",
                            "title",
                            "orgId",
                            "description",
                            "slug",
                            "relPermalink",
                            "permalink",
                            "type",
                            "section",
                            "layout",
                            "date",
                            "final",
                            "lastmod",
                            "draft",
                            "filePath",
                            "passPercentage",
                            "timeLimit",
                            "maxAttempts",
                            "questions",
                            "totalQuestions",
                            "totalQuestionsInBank",
                            "totalQuestionSets",
                            "totalMarks",
                            "prerequisites",
                            "nextPage"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "x-go-name": "ID",
                              "x-oapi-codegen-extra-tags": {
                                "json": "id"
                              },
                              "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                              "example": "corporate-sustainability",
                              "maxLength": 500,
                              "x-id-format": "external"
                            },
                            "orgId": {
                              "type": "string",
                              "description": "Organization ID that owns this quiz",
                              "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                              "x-oapi-codegen-extra-tags": {
                                "db": "org_id",
                                "json": "orgId"
                              },
                              "maxLength": 500,
                              "format": "uuid"
                            },
                            "final": {
                              "type": "boolean",
                              "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                              "example": true
                            },
                            "title": {
                              "type": "string",
                              "description": "The title of the quiz.",
                              "maxLength": 500
                            },
                            "description": {
                              "type": "string",
                              "description": "Description of the quiz.",
                              "maxLength": 5000
                            },
                            "slug": {
                              "type": "string",
                              "description": "The slug of the quiz.",
                              "maxLength": 500
                            },
                            "relPermalink": {
                              "type": "string",
                              "description": "The rel permalink of the quiz.",
                              "maxLength": 500
                            },
                            "permalink": {
                              "type": "string",
                              "description": "The permalink of the quiz.",
                              "maxLength": 500
                            },
                            "type": {
                              "type": "string",
                              "description": "Type of the resource.",
                              "maxLength": 255
                            },
                            "section": {
                              "type": "string",
                              "description": "The section of the quiz.",
                              "maxLength": 500
                            },
                            "layout": {
                              "type": "string",
                              "description": "The layout of the quiz.",
                              "maxLength": 500
                            },
                            "date": {
                              "type": "string",
                              "format": "date",
                              "description": "The date of the quiz."
                            },
                            "lastmod": {
                              "type": "string",
                              "format": "date",
                              "description": "The lastmod of the quiz."
                            },
                            "draft": {
                              "type": "boolean",
                              "description": "The draft of the quiz."
                            },
                            "filePath": {
                              "type": "string",
                              "description": "The file path of the quiz.",
                              "maxLength": 500
                            },
                            "passPercentage": {
                              "type": "number",
                              "format": "float",
                              "description": "The pass percentage of the quiz.",
                              "minimum": 0
                            },
                            "timeLimit": {
                              "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                              "oneOf": [
                                {
                                  "type": "integer",
                                  "minimum": 0
                                },
                                {
                                  "type": "string"
                                }
                              ],
                              "x-go-type": "QuizTimeLimit",
                              "x-go-type-skip-optional-pointer": true
                            },
                            "maxAttempts": {
                              "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                              "type": "integer",
                              "minimum": 0
                            },
                            "questions": {
                              "type": "array",
                              "items": {
                                "x-go-type": "Question",
                                "type": "object",
                                "required": [
                                  "id",
                                  "text",
                                  "type",
                                  "marks",
                                  "options",
                                  "correctAnswer"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                    "example": "q1",
                                    "maxLength": 500,
                                    "x-id-format": "external"
                                  },
                                  "text": {
                                    "type": "string",
                                    "description": "The text of the question.",
                                    "maxLength": 500
                                  },
                                  "type": {
                                    "x-go-type": "QuestionType",
                                    "type": "string",
                                    "x-enum-varnames": [
                                      "QuestionTypeMultipleAnswers",
                                      "QuestionTypeSingleAnswer",
                                      "QuestionTypeShortAnswer",
                                      "QuestionTypeEssay"
                                    ],
                                    "enum": [
                                      "multiple-answers",
                                      "single-answer",
                                      "short-answer",
                                      "essay"
                                    ]
                                  },
                                  "marks": {
                                    "type": "integer",
                                    "description": "The marks of the question.",
                                    "minimum": 0
                                  },
                                  "multipleAnswers": {
                                    "type": "boolean",
                                    "description": "The multiple answers of the question."
                                  },
                                  "options": {
                                    "type": "array",
                                    "items": {
                                      "x-go-type": "QuestionOption",
                                      "type": "object",
                                      "required": [
                                        "id",
                                        "text",
                                        "isCorrect"
                                      ],
                                      "properties": {
                                        "id": {
                                          "type": "string",
                                          "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                          "example": "a",
                                          "maxLength": 500,
                                          "x-id-format": "external"
                                        },
                                        "text": {
                                          "type": "string",
                                          "description": "The text of the questionoption.",
                                          "maxLength": 500
                                        },
                                        "isCorrect": {
                                          "type": "boolean",
                                          "description": "The is correct of the questionoption."
                                        }
                                      }
                                    },
                                    "description": "The options of the question."
                                  },
                                  "correctAnswer": {
                                    "type": "string",
                                    "description": "The correct answer of the question.",
                                    "maxLength": 500
                                  }
                                }
                              },
                              "description": "The questions of the quiz."
                            },
                            "totalQuestions": {
                              "type": "integer",
                              "description": "The total questions of the quiz.",
                              "minimum": 0
                            },
                            "totalQuestionsInBank": {
                              "type": "integer",
                              "description": "The total questions in bank of the quiz.",
                              "minimum": 0
                            },
                            "totalQuestionSets": {
                              "type": "integer",
                              "description": "The total question sets of the quiz.",
                              "minimum": 0
                            },
                            "totalMarks": {
                              "type": "integer",
                              "description": "The total marks of the quiz.",
                              "minimum": 0
                            },
                            "prerequisites": {
                              "type": "array",
                              "items": {
                                "x-go-type": "Parent",
                                "type": "object",
                                "required": [
                                  "id",
                                  "title",
                                  "relPermalink",
                                  "type"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                    "example": "introduction-to-devops-and-sre",
                                    "maxLength": 500,
                                    "x-id-format": "external"
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "The title of the parent.",
                                    "maxLength": 500
                                  },
                                  "relPermalink": {
                                    "type": "string",
                                    "description": "The rel permalink of the parent.",
                                    "maxLength": 500
                                  },
                                  "type": {
                                    "type": "string",
                                    "description": "Type of the resource.",
                                    "maxLength": 255
                                  }
                                }
                              },
                              "description": "The prerequisites of the quiz."
                            },
                            "parent": {
                              "x-go-type": "Parent",
                              "type": "object",
                              "required": [
                                "id",
                                "title",
                                "relPermalink",
                                "type"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                  "example": "introduction-to-devops-and-sre",
                                  "maxLength": 500,
                                  "x-id-format": "external"
                                },
                                "title": {
                                  "type": "string",
                                  "description": "The title of the parent.",
                                  "maxLength": 500
                                },
                                "relPermalink": {
                                  "type": "string",
                                  "description": "The rel permalink of the parent.",
                                  "maxLength": 500
                                },
                                "type": {
                                  "type": "string",
                                  "description": "Type of the resource.",
                                  "maxLength": 255
                                }
                              }
                            },
                            "nextPage": {
                              "x-go-type": "Parent",
                              "type": "object",
                              "required": [
                                "id",
                                "title",
                                "relPermalink",
                                "type"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                  "example": "introduction-to-devops-and-sre",
                                  "maxLength": 500,
                                  "x-id-format": "external"
                                },
                                "title": {
                                  "type": "string",
                                  "description": "The title of the parent.",
                                  "maxLength": 500
                                },
                                "relPermalink": {
                                  "type": "string",
                                  "description": "The rel permalink of the parent.",
                                  "maxLength": 500
                                },
                                "type": {
                                  "type": "string",
                                  "description": "Type of the resource.",
                                  "maxLength": 255
                                }
                              }
                            }
                          }
                        },
                        "attemptedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "The attempted at of the quizevaluationresult."
                        },
                        "attempts": {
                          "type": "integer",
                          "description": "The attempts of the quizevaluationresult.",
                          "minimum": 0
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Registration not found"
          },
          "500": {
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/registrations/test-sessions/submit": {
      "post": {
        "tags": [
          "Academy"
        ],
        "x-internal": [
          "cloud"
        ],
        "operationId": "submitQuiz",
        "summary": "Submit a quiz for evaluation",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "A learner's answers to a quiz. Submitted as the `submitQuiz` request body and persisted verbatim as `TestSubmission.submissionData`. `registrationId` and `userId` are a convenience echo of the authoritative values on the enclosing `TestSubmission` (`registrationId` / `userId`, backed by the `registration_id` and `owner` `uuid NOT NULL` columns); read them from the enclosing submission, not from here.",
                "required": [
                  "quizAbsPath",
                  "testSessionId",
                  "answers"
                ],
                "properties": {
                  "testSessionId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "quizAbsPath": {
                    "type": "string",
                    "description": "The quiz abs path of the quizsubmission.",
                    "maxLength": 500
                  },
                  "registrationId": {
                    "type": "string",
                    "description": "ID of the associated registration. Optional, because a submission may not carry this echo; when it is absent the authoritative value is `TestSubmission.registrationId`. Absence MUST be expressed as `null` or an omitted property - the empty string is not a valid identifier.",
                    "maxLength": 500,
                    "format": "uuid",
                    "nullable": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "registrationId,omitempty"
                    }
                  },
                  "userId": {
                    "type": "string",
                    "description": "ID of the user who owns or created this resource. Optional, because a submission may not carry this echo; when it is absent the authoritative value is `TestSubmission.userId`. Absence MUST be expressed as `null` or an omitted property - the empty string is not a valid identifier.",
                    "maxLength": 500,
                    "format": "uuid",
                    "nullable": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "userId,omitempty"
                    }
                  },
                  "answers": {
                    "type": "array",
                    "items": {
                      "x-go-type": "SubmittedAnswer",
                      "type": "object",
                      "required": [
                        "questionId",
                        "selectedOptionId",
                        "answerText"
                      ],
                      "properties": {
                        "questionId": {
                          "type": "string",
                          "description": "ID of the associated question. Mirrors `Question.id`, a content-authored string rather than a database row identifier, so it is not a UUID.",
                          "example": "q1",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "selectedOptionId": {
                          "type": "object",
                          "additionalProperties": {
                            "type": "boolean"
                          },
                          "description": "Map of selected option IDs to a boolean value indicating if it was selected."
                        },
                        "answerText": {
                          "type": "string",
                          "description": "The answer text of the submittedanswer.",
                          "maxLength": 500
                        }
                      }
                    },
                    "description": "The answers of the quizsubmission."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Progress tracker updated",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "score",
                    "passed",
                    "totalMarks",
                    "passPercentage",
                    "quiz",
                    "attemptedAt",
                    "attempts",
                    "percentageScored",
                    "correctSubmissions"
                  ],
                  "properties": {
                    "score": {
                      "type": "integer",
                      "description": "The score of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "passed": {
                      "type": "boolean",
                      "description": "The passed of the quizevaluationresult."
                    },
                    "percentageScored": {
                      "type": "number",
                      "format": "float",
                      "description": "The percentage scored of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "totalMarks": {
                      "type": "integer",
                      "description": "The total marks of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "passPercentage": {
                      "type": "number",
                      "format": "float",
                      "description": "The pass percentage of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "correctSubmissions": {
                      "type": "object",
                      "additionalProperties": {
                        "type": "boolean"
                      },
                      "description": "The correct submissions of the quizevaluationresult."
                    },
                    "quiz": {
                      "x-go-type": "Quiz",
                      "x-generate-db-helpers": true,
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "orgId",
                        "description",
                        "slug",
                        "relPermalink",
                        "permalink",
                        "type",
                        "section",
                        "layout",
                        "date",
                        "final",
                        "lastmod",
                        "draft",
                        "filePath",
                        "passPercentage",
                        "timeLimit",
                        "maxAttempts",
                        "questions",
                        "totalQuestions",
                        "totalQuestionsInBank",
                        "totalQuestionSets",
                        "totalMarks",
                        "prerequisites",
                        "nextPage"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "x-go-name": "ID",
                          "x-oapi-codegen-extra-tags": {
                            "json": "id"
                          },
                          "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                          "example": "corporate-sustainability",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "orgId": {
                          "type": "string",
                          "description": "Organization ID that owns this quiz",
                          "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                          "x-oapi-codegen-extra-tags": {
                            "db": "org_id",
                            "json": "orgId"
                          },
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "final": {
                          "type": "boolean",
                          "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                          "example": true
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the quiz.",
                          "maxLength": 500
                        },
                        "description": {
                          "type": "string",
                          "description": "Description of the quiz.",
                          "maxLength": 5000
                        },
                        "slug": {
                          "type": "string",
                          "description": "The slug of the quiz.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the quiz.",
                          "maxLength": 500
                        },
                        "permalink": {
                          "type": "string",
                          "description": "The permalink of the quiz.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        },
                        "section": {
                          "type": "string",
                          "description": "The section of the quiz.",
                          "maxLength": 500
                        },
                        "layout": {
                          "type": "string",
                          "description": "The layout of the quiz.",
                          "maxLength": 500
                        },
                        "date": {
                          "type": "string",
                          "format": "date",
                          "description": "The date of the quiz."
                        },
                        "lastmod": {
                          "type": "string",
                          "format": "date",
                          "description": "The lastmod of the quiz."
                        },
                        "draft": {
                          "type": "boolean",
                          "description": "The draft of the quiz."
                        },
                        "filePath": {
                          "type": "string",
                          "description": "The file path of the quiz.",
                          "maxLength": 500
                        },
                        "passPercentage": {
                          "type": "number",
                          "format": "float",
                          "description": "The pass percentage of the quiz.",
                          "minimum": 0
                        },
                        "timeLimit": {
                          "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                          "oneOf": [
                            {
                              "type": "integer",
                              "minimum": 0
                            },
                            {
                              "type": "string"
                            }
                          ],
                          "x-go-type": "QuizTimeLimit",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "maxAttempts": {
                          "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                          "type": "integer",
                          "minimum": 0
                        },
                        "questions": {
                          "type": "array",
                          "items": {
                            "x-go-type": "Question",
                            "type": "object",
                            "required": [
                              "id",
                              "text",
                              "type",
                              "marks",
                              "options",
                              "correctAnswer"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                "example": "q1",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "text": {
                                "type": "string",
                                "description": "The text of the question.",
                                "maxLength": 500
                              },
                              "type": {
                                "x-go-type": "QuestionType",
                                "type": "string",
                                "x-enum-varnames": [
                                  "QuestionTypeMultipleAnswers",
                                  "QuestionTypeSingleAnswer",
                                  "QuestionTypeShortAnswer",
                                  "QuestionTypeEssay"
                                ],
                                "enum": [
                                  "multiple-answers",
                                  "single-answer",
                                  "short-answer",
                                  "essay"
                                ]
                              },
                              "marks": {
                                "type": "integer",
                                "description": "The marks of the question.",
                                "minimum": 0
                              },
                              "multipleAnswers": {
                                "type": "boolean",
                                "description": "The multiple answers of the question."
                              },
                              "options": {
                                "type": "array",
                                "items": {
                                  "x-go-type": "QuestionOption",
                                  "type": "object",
                                  "required": [
                                    "id",
                                    "text",
                                    "isCorrect"
                                  ],
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                      "example": "a",
                                      "maxLength": 500,
                                      "x-id-format": "external"
                                    },
                                    "text": {
                                      "type": "string",
                                      "description": "The text of the questionoption.",
                                      "maxLength": 500
                                    },
                                    "isCorrect": {
                                      "type": "boolean",
                                      "description": "The is correct of the questionoption."
                                    }
                                  }
                                },
                                "description": "The options of the question."
                              },
                              "correctAnswer": {
                                "type": "string",
                                "description": "The correct answer of the question.",
                                "maxLength": 500
                              }
                            }
                          },
                          "description": "The questions of the quiz."
                        },
                        "totalQuestions": {
                          "type": "integer",
                          "description": "The total questions of the quiz.",
                          "minimum": 0
                        },
                        "totalQuestionsInBank": {
                          "type": "integer",
                          "description": "The total questions in bank of the quiz.",
                          "minimum": 0
                        },
                        "totalQuestionSets": {
                          "type": "integer",
                          "description": "The total question sets of the quiz.",
                          "minimum": 0
                        },
                        "totalMarks": {
                          "type": "integer",
                          "description": "The total marks of the quiz.",
                          "minimum": 0
                        },
                        "prerequisites": {
                          "type": "array",
                          "items": {
                            "x-go-type": "Parent",
                            "type": "object",
                            "required": [
                              "id",
                              "title",
                              "relPermalink",
                              "type"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                "example": "introduction-to-devops-and-sre",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "title": {
                                "type": "string",
                                "description": "The title of the parent.",
                                "maxLength": 500
                              },
                              "relPermalink": {
                                "type": "string",
                                "description": "The rel permalink of the parent.",
                                "maxLength": 500
                              },
                              "type": {
                                "type": "string",
                                "description": "Type of the resource.",
                                "maxLength": 255
                              }
                            }
                          },
                          "description": "The prerequisites of the quiz."
                        },
                        "parent": {
                          "x-go-type": "Parent",
                          "type": "object",
                          "required": [
                            "id",
                            "title",
                            "relPermalink",
                            "type"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                              "example": "introduction-to-devops-and-sre",
                              "maxLength": 500,
                              "x-id-format": "external"
                            },
                            "title": {
                              "type": "string",
                              "description": "The title of the parent.",
                              "maxLength": 500
                            },
                            "relPermalink": {
                              "type": "string",
                              "description": "The rel permalink of the parent.",
                              "maxLength": 500
                            },
                            "type": {
                              "type": "string",
                              "description": "Type of the resource.",
                              "maxLength": 255
                            }
                          }
                        },
                        "nextPage": {
                          "x-go-type": "Parent",
                          "type": "object",
                          "required": [
                            "id",
                            "title",
                            "relPermalink",
                            "type"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                              "example": "introduction-to-devops-and-sre",
                              "maxLength": 500,
                              "x-id-format": "external"
                            },
                            "title": {
                              "type": "string",
                              "description": "The title of the parent.",
                              "maxLength": 500
                            },
                            "relPermalink": {
                              "type": "string",
                              "description": "The rel permalink of the parent.",
                              "maxLength": 500
                            },
                            "type": {
                              "type": "string",
                              "description": "Type of the resource.",
                              "maxLength": 255
                            }
                          }
                        }
                      }
                    },
                    "attemptedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "The attempted at of the quizevaluationresult."
                    },
                    "attempts": {
                      "type": "integer",
                      "description": "The attempts of the quizevaluationresult.",
                      "minimum": 0
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad request",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string",
                      "description": "The error of the errorresponse.",
                      "maxLength": 500
                    },
                    "details": {
                      "type": "string",
                      "description": "The details of the errorresponse.",
                      "maxLength": 500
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
          "500": {
            "description": "Server error",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string",
                      "description": "The error of the errorresponse.",
                      "maxLength": 500
                    },
                    "details": {
                      "type": "string",
                      "description": "The details of the errorresponse.",
                      "maxLength": 500
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/academy/admin/summary": {
      "get": {
        "tags": [
          "Academy"
        ],
        "x-internal": [
          "cloud"
        ],
        "operationId": "getAcademyAdminSummary",
        "summary": "Get academy content summary",
        "description": "Returns a summary of all academy content with  metrics.",
        "responses": {
          "200": {
            "description": "A list of content with total count and registration metrics",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Aggregate metrics for the instructor console, mirroring the deployed handler's InstructorConsoleSummary struct.\n",
                  "properties": {
                    "orgConfig": {
                      "type": "object",
                      "description": "Academy module configuration for the organization.",
                      "properties": {
                        "module": {
                          "type": "string",
                          "description": "Academy module assigned to the organization."
                        },
                        "version": {
                          "type": "string",
                          "description": "Version of the assigned academy module."
                        }
                      }
                    },
                    "totalLearners": {
                      "type": "integer",
                      "description": "Total distinct learners registered for the organization."
                    },
                    "totalActiveLearners": {
                      "type": "integer",
                      "description": "Learners with at least one active registration."
                    },
                    "curricula": {
                      "type": "array",
                      "description": "Per-content-type registration counts.",
                      "items": {
                        "type": "object",
                        "properties": {
                          "type": {
                            "type": "string",
                            "description": "Academy content type."
                          },
                          "totalCount": {
                            "type": "integer",
                            "description": "Registrations for this content type."
                          }
                        }
                      }
                    },
                    "registrationsSummary": {
                      "type": "array",
                      "description": "Per-status registration counts.",
                      "items": {
                        "type": "object",
                        "properties": {
                          "status": {
                            "type": "string",
                            "description": "Registration status."
                          },
                          "totalCount": {
                            "type": "integer",
                            "description": "Registrations in this status."
                          }
                        }
                      }
                    },
                    "testsSummary": {
                      "type": "object",
                      "description": "Aggregate test outcomes across the organization.",
                      "properties": {
                        "totalPassed": {
                          "type": "integer"
                        },
                        "totalFailed": {
                          "type": "integer"
                        },
                        "totalAttempts": {
                          "type": "integer"
                        }
                      }
                    },
                    "tests": {
                      "type": "array",
                      "description": "Per-test outcome counts.",
                      "items": {
                        "type": "object",
                        "properties": {
                          "test": {
                            "x-generate-db-helpers": true,
                            "type": "object",
                            "required": [
                              "id",
                              "title",
                              "orgId",
                              "description",
                              "slug",
                              "relPermalink",
                              "permalink",
                              "type",
                              "section",
                              "layout",
                              "date",
                              "final",
                              "lastmod",
                              "draft",
                              "filePath",
                              "passPercentage",
                              "timeLimit",
                              "maxAttempts",
                              "questions",
                              "totalQuestions",
                              "totalQuestionsInBank",
                              "totalQuestionSets",
                              "totalMarks",
                              "prerequisites",
                              "nextPage"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "x-go-name": "ID",
                                "x-oapi-codegen-extra-tags": {
                                  "json": "id"
                                },
                                "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                                "example": "corporate-sustainability",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "orgId": {
                                "type": "string",
                                "description": "Organization ID that owns this quiz",
                                "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "org_id",
                                  "json": "orgId"
                                },
                                "maxLength": 500,
                                "format": "uuid"
                              },
                              "final": {
                                "type": "boolean",
                                "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                                "example": true
                              },
                              "title": {
                                "type": "string",
                                "description": "The title of the quiz.",
                                "maxLength": 500
                              },
                              "description": {
                                "type": "string",
                                "description": "Description of the quiz.",
                                "maxLength": 5000
                              },
                              "slug": {
                                "type": "string",
                                "description": "The slug of the quiz.",
                                "maxLength": 500
                              },
                              "relPermalink": {
                                "type": "string",
                                "description": "The rel permalink of the quiz.",
                                "maxLength": 500
                              },
                              "permalink": {
                                "type": "string",
                                "description": "The permalink of the quiz.",
                                "maxLength": 500
                              },
                              "type": {
                                "type": "string",
                                "description": "Type of the resource.",
                                "maxLength": 255
                              },
                              "section": {
                                "type": "string",
                                "description": "The section of the quiz.",
                                "maxLength": 500
                              },
                              "layout": {
                                "type": "string",
                                "description": "The layout of the quiz.",
                                "maxLength": 500
                              },
                              "date": {
                                "type": "string",
                                "format": "date",
                                "description": "The date of the quiz."
                              },
                              "lastmod": {
                                "type": "string",
                                "format": "date",
                                "description": "The lastmod of the quiz."
                              },
                              "draft": {
                                "type": "boolean",
                                "description": "The draft of the quiz."
                              },
                              "filePath": {
                                "type": "string",
                                "description": "The file path of the quiz.",
                                "maxLength": 500
                              },
                              "passPercentage": {
                                "type": "number",
                                "format": "float",
                                "description": "The pass percentage of the quiz.",
                                "minimum": 0
                              },
                              "timeLimit": {
                                "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                                "oneOf": [
                                  {
                                    "type": "integer",
                                    "minimum": 0
                                  },
                                  {
                                    "type": "string"
                                  }
                                ],
                                "x-go-type": "QuizTimeLimit",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "maxAttempts": {
                                "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                                "type": "integer",
                                "minimum": 0
                              },
                              "questions": {
                                "type": "array",
                                "items": {
                                  "x-go-type": "Question",
                                  "type": "object",
                                  "required": [
                                    "id",
                                    "text",
                                    "type",
                                    "marks",
                                    "options",
                                    "correctAnswer"
                                  ],
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                      "example": "q1",
                                      "maxLength": 500,
                                      "x-id-format": "external"
                                    },
                                    "text": {
                                      "type": "string",
                                      "description": "The text of the question.",
                                      "maxLength": 500
                                    },
                                    "type": {
                                      "x-go-type": "QuestionType",
                                      "type": "string",
                                      "x-enum-varnames": [
                                        "QuestionTypeMultipleAnswers",
                                        "QuestionTypeSingleAnswer",
                                        "QuestionTypeShortAnswer",
                                        "QuestionTypeEssay"
                                      ],
                                      "enum": [
                                        "multiple-answers",
                                        "single-answer",
                                        "short-answer",
                                        "essay"
                                      ]
                                    },
                                    "marks": {
                                      "type": "integer",
                                      "description": "The marks of the question.",
                                      "minimum": 0
                                    },
                                    "multipleAnswers": {
                                      "type": "boolean",
                                      "description": "The multiple answers of the question."
                                    },
                                    "options": {
                                      "type": "array",
                                      "items": {
                                        "x-go-type": "QuestionOption",
                                        "type": "object",
                                        "required": [
                                          "id",
                                          "text",
                                          "isCorrect"
                                        ],
                                        "properties": {
                                          "id": {
                                            "type": "string",
                                            "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                            "example": "a",
                                            "maxLength": 500,
                                            "x-id-format": "external"
                                          },
                                          "text": {
                                            "type": "string",
                                            "description": "The text of the questionoption.",
                                            "maxLength": 500
                                          },
                                          "isCorrect": {
                                            "type": "boolean",
                                            "description": "The is correct of the questionoption."
                                          }
                                        }
                                      },
                                      "description": "The options of the question."
                                    },
                                    "correctAnswer": {
                                      "type": "string",
                                      "description": "The correct answer of the question.",
                                      "maxLength": 500
                                    }
                                  }
                                },
                                "description": "The questions of the quiz."
                              },
                              "totalQuestions": {
                                "type": "integer",
                                "description": "The total questions of the quiz.",
                                "minimum": 0
                              },
                              "totalQuestionsInBank": {
                                "type": "integer",
                                "description": "The total questions in bank of the quiz.",
                                "minimum": 0
                              },
                              "totalQuestionSets": {
                                "type": "integer",
                                "description": "The total question sets of the quiz.",
                                "minimum": 0
                              },
                              "totalMarks": {
                                "type": "integer",
                                "description": "The total marks of the quiz.",
                                "minimum": 0
                              },
                              "prerequisites": {
                                "type": "array",
                                "items": {
                                  "x-go-type": "Parent",
                                  "type": "object",
                                  "required": [
                                    "id",
                                    "title",
                                    "relPermalink",
                                    "type"
                                  ],
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                      "example": "introduction-to-devops-and-sre",
                                      "maxLength": 500,
                                      "x-id-format": "external"
                                    },
                                    "title": {
                                      "type": "string",
                                      "description": "The title of the parent.",
                                      "maxLength": 500
                                    },
                                    "relPermalink": {
                                      "type": "string",
                                      "description": "The rel permalink of the parent.",
                                      "maxLength": 500
                                    },
                                    "type": {
                                      "type": "string",
                                      "description": "Type of the resource.",
                                      "maxLength": 255
                                    }
                                  }
                                },
                                "description": "The prerequisites of the quiz."
                              },
                              "parent": {
                                "x-go-type": "Parent",
                                "type": "object",
                                "required": [
                                  "id",
                                  "title",
                                  "relPermalink",
                                  "type"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                    "example": "introduction-to-devops-and-sre",
                                    "maxLength": 500,
                                    "x-id-format": "external"
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "The title of the parent.",
                                    "maxLength": 500
                                  },
                                  "relPermalink": {
                                    "type": "string",
                                    "description": "The rel permalink of the parent.",
                                    "maxLength": 500
                                  },
                                  "type": {
                                    "type": "string",
                                    "description": "Type of the resource.",
                                    "maxLength": 255
                                  }
                                }
                              },
                              "nextPage": {
                                "x-go-type": "Parent",
                                "type": "object",
                                "required": [
                                  "id",
                                  "title",
                                  "relPermalink",
                                  "type"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                    "example": "introduction-to-devops-and-sre",
                                    "maxLength": 500,
                                    "x-id-format": "external"
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "The title of the parent.",
                                    "maxLength": 500
                                  },
                                  "relPermalink": {
                                    "type": "string",
                                    "description": "The rel permalink of the parent.",
                                    "maxLength": 500
                                  },
                                  "type": {
                                    "type": "string",
                                    "description": "Type of the resource.",
                                    "maxLength": 255
                                  }
                                }
                              }
                            },
                            "description": "The test the counts refer to."
                          },
                          "passed": {
                            "type": "integer"
                          },
                          "failed": {
                            "type": "integer"
                          },
                          "attempts": {
                            "type": "integer"
                          }
                        }
                      }
                    },
                    "curriculaList": {
                      "type": "object",
                      "properties": {
                        "total": {
                          "type": "integer",
                          "description": "Total number of Curricula",
                          "example": 7,
                          "minimum": 0
                        },
                        "data": {
                          "type": "array",
                          "items": {
                            "x-go-type": "AcademyCurriculaWithMetrics",
                            "x-go-type-skip-optional-pointer": true,
                            "allOf": [
                              {
                                "type": "object",
                                "additionalProperties": false,
                                "description": "AcademyCurricula entity schema.",
                                "required": [
                                  "id",
                                  "type",
                                  "orgId",
                                  "visibility",
                                  "status",
                                  "slug",
                                  "createdAt",
                                  "updatedAt",
                                  "deletedAt",
                                  "metadata",
                                  "level"
                                ],
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Id of the Curricula",
                                    "example": "923458-3490394-934893",
                                    "x-go-name": "ID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "id",
                                      "json": "id"
                                    },
                                    "maxLength": 500,
                                    "format": "uuid"
                                  },
                                  "type": {
                                    "x-go-type": "ContentType",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "type"
                                    },
                                    "type": "string",
                                    "enum": [
                                      "learning-path",
                                      "challenge",
                                      "certification"
                                    ]
                                  },
                                  "orgId": {
                                    "type": "string",
                                    "description": "Organization ID that owns this learning path",
                                    "example": "meshery",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "org_id",
                                      "json": "orgId"
                                    }
                                  },
                                  "visibility": {
                                    "description": "Visibility of the Curricula",
                                    "x-go-type": "Visibility",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "visibility",
                                      "json": "visibility"
                                    },
                                    "type": "string",
                                    "enum": [
                                      "public",
                                      "private"
                                    ]
                                  },
                                  "status": {
                                    "example": "ready",
                                    "description": "Status of the Curricula",
                                    "x-go-type": "Status",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "status",
                                      "json": "status"
                                    },
                                    "type": "string",
                                    "enum": [
                                      "ready",
                                      "archived",
                                      "not_ready"
                                    ]
                                  },
                                  "slug": {
                                    "type": "string",
                                    "description": "slug of the Curricula",
                                    "example": "intro-kubernetes-course",
                                    "maxLength": 500
                                  },
                                  "level": {
                                    "description": "Level of the Curricula",
                                    "x-go-type": "Level",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "level",
                                      "json": "level"
                                    },
                                    "type": "string",
                                    "enum": [
                                      "beginner",
                                      "intermediate",
                                      "advanced"
                                    ]
                                  },
                                  "badgeId": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "ID of the badge to be awarded on completion of this curricula",
                                    "x-go-type": "core.Uuid",
                                    "x-go-type-import": {
                                      "path": "github.com/meshery/schemas/models/core",
                                      "name": "core"
                                    },
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "badge_id",
                                      "json": "badgeId"
                                    }
                                  },
                                  "inviteId": {
                                    "allOf": [
                                      {
                                        "type": "string",
                                        "format": "uuid",
                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                        "x-go-type": "uuid.UUID",
                                        "x-go-type-import": {
                                          "path": "github.com/gofrs/uuid"
                                        }
                                      }
                                    ],
                                    "description": "ID of the invite associated with this Curricula",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "invite_id",
                                      "json": "inviteId"
                                    }
                                  },
                                  "workspaceId": {
                                    "allOf": [
                                      {
                                        "type": "string",
                                        "format": "uuid",
                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                        "x-go-type": "uuid.UUID",
                                        "x-go-type-import": {
                                          "path": "github.com/gofrs/uuid"
                                        }
                                      }
                                    ],
                                    "description": "ID of the workspace to which this Curricula belongs",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "workspace_id",
                                      "json": "workspaceId"
                                    }
                                  },
                                  "createdAt": {
                                    "allOf": [
                                      {
                                        "type": "string",
                                        "format": "date-time",
                                        "x-go-type-skip-optional-pointer": true
                                      }
                                    ],
                                    "description": "When the Curricula item was created",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "created_at",
                                      "json": "createdAt"
                                    }
                                  },
                                  "updatedAt": {
                                    "allOf": [
                                      {
                                        "type": "string",
                                        "format": "date-time",
                                        "x-go-type-skip-optional-pointer": true
                                      }
                                    ],
                                    "description": "When the Curricula was last updated",
                                    "x-go-type": "core.Time",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "updated_at",
                                      "json": "updatedAt"
                                    }
                                  },
                                  "deletedAt": {
                                    "allOf": [
                                      {
                                        "description": "Timestamp when the resource was deleted.",
                                        "x-go-type": "NullTime",
                                        "type": "string",
                                        "format": "date-time",
                                        "x-go-name": "DeletedAt",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "deleted_at",
                                          "yaml": "deleted_at"
                                        },
                                        "x-go-type-skip-optional-pointer": true
                                      }
                                    ],
                                    "x-go-type": "core.NullTime",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "deleted_at",
                                      "json": "deletedAt"
                                    }
                                  },
                                  "metadata": {
                                    "type": "object",
                                    "description": "Additional metadata about the Curricula",
                                    "additionalProperties": true,
                                    "x-go-type": "core.Map",
                                    "x-go-type-skip-optional-pointer": true,
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "metadata",
                                      "json": "metadata"
                                    },
                                    "oneOf": [
                                      {
                                        "x-go-type": "CurriculaMetadata",
                                        "type": "object",
                                        "properties": {
                                          "title": {
                                            "type": "string",
                                            "description": "Title of the learning path",
                                            "example": "Mastering Kubernetes for Engineers",
                                            "maxLength": 500
                                          },
                                          "description": {
                                            "type": "string",
                                            "description": "Short description of the curricula",
                                            "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                                            "maxLength": 5000
                                          },
                                          "detailedDescription": {
                                            "type": "string",
                                            "description": "Detailed description of the curricula",
                                            "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                                            "maxLength": 500
                                          },
                                          "banner": {
                                            "type": "string",
                                            "format": "uri",
                                            "nullable": true,
                                            "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                            "example": "kubernetes-icon.svg"
                                          },
                                          "permalink": {
                                            "type": "string",
                                            "format": "uri",
                                            "description": "Canonical URL for the learning path",
                                            "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                                          },
                                          "certificate": {
                                            "x-go-type": "Certificate",
                                            "type": "object",
                                            "required": [
                                              "id",
                                              "orgId",
                                              "title",
                                              "description",
                                              "issuingAuthorities",
                                              "issuedDate",
                                              "recipientId",
                                              "recipientName"
                                            ],
                                            "properties": {
                                              "id": {
                                                "type": "string",
                                                "description": "Unique identifier for the certificate",
                                                "example": "550e8400-e29b-41d4-a716-446655440000",
                                                "x-go-name": "ID",
                                                "maxLength": 500,
                                                "format": "uuid"
                                              },
                                              "orgId": {
                                                "type": "string",
                                                "format": "uuid",
                                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                                "x-go-type": "uuid.UUID",
                                                "x-go-type-import": {
                                                  "path": "github.com/gofrs/uuid"
                                                }
                                              },
                                              "recipientId": {
                                                "type": "string",
                                                "description": "ID of the recipient (user) who received the certificate",
                                                "example": "550e8400-e29b-41d4-a716-446655440001",
                                                "maxLength": 500,
                                                "format": "uuid"
                                              },
                                              "recipientName": {
                                                "type": "string",
                                                "description": "Name of the recipient (user) who received the certificate",
                                                "example": "John Doe",
                                                "maxLength": 500
                                              },
                                              "title": {
                                                "type": "string",
                                                "description": "Title of the certificate",
                                                "example": "Kubernetes Expert Certification",
                                                "maxLength": 500
                                              },
                                              "description": {
                                                "type": "string",
                                                "description": "Description of the certificate",
                                                "example": "Awarded for successfully completing the Kubernetes Expert course",
                                                "maxLength": 5000
                                              },
                                              "issuingAuthorities": {
                                                "type": "array",
                                                "items": {
                                                  "x-go-type": "CertificateIssuingAuthority",
                                                  "type": "object",
                                                  "required": [
                                                    "name",
                                                    "url"
                                                  ],
                                                  "properties": {
                                                    "name": {
                                                      "type": "string",
                                                      "description": "Name of the issuing authority",
                                                      "example": "Cloud Native Foundation",
                                                      "minLength": 1,
                                                      "maxLength": 255
                                                    },
                                                    "role": {
                                                      "type": "string",
                                                      "description": "Role of the issuing authority",
                                                      "example": "COO",
                                                      "maxLength": 500
                                                    },
                                                    "signatureUrl": {
                                                      "type": "string",
                                                      "format": "uri",
                                                      "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                                      "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                                    }
                                                  }
                                                },
                                                "description": "List of issuing authorities for the certificate"
                                              },
                                              "issuedDate": {
                                                "type": "string",
                                                "format": "date-time",
                                                "description": "Date when the certificate was issued",
                                                "example": "2023-10-01 12:00:00+00:00"
                                              },
                                              "expirationDate": {
                                                "type": "string",
                                                "format": "date-time",
                                                "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                                "example": "2025-10-01 12:00:00+00:00"
                                              },
                                              "expiresIn": {
                                                "type": "integer",
                                                "description": "Number of months after which the certificate expires",
                                                "example": 24,
                                                "minimum": 0
                                              }
                                            }
                                          },
                                          "children": {
                                            "type": "array",
                                            "description": "List of children items in the top-level curricula",
                                            "items": {
                                              "x-go-type": "ChildNode",
                                              "type": "object",
                                              "properties": {
                                                "id": {
                                                  "type": "string",
                                                  "description": "Unique identifier for the course",
                                                  "example": "550e8400-e29b-41d4-a716-446655440002",
                                                  "x-go-name": "ID",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "db": "id",
                                                    "json": "id"
                                                  },
                                                  "maxLength": 500,
                                                  "format": "uuid"
                                                },
                                                "title": {
                                                  "type": "string",
                                                  "description": "Title of the course",
                                                  "example": "Kubernetes Basics",
                                                  "maxLength": 500
                                                },
                                                "permalink": {
                                                  "type": "string",
                                                  "format": "uri",
                                                  "description": "URL to the course content",
                                                  "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                                },
                                                "description": {
                                                  "type": "string",
                                                  "description": "Course description",
                                                  "example": "Learn the basics of Kubernetes",
                                                  "maxLength": 5000
                                                },
                                                "weight": {
                                                  "type": "number",
                                                  "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                                  "example": "eg 1 , 2",
                                                  "minimum": 0
                                                },
                                                "banner": {
                                                  "type": "string",
                                                  "format": "uri",
                                                  "nullable": true,
                                                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                                  "example": "kubernetes-icon.svg"
                                                },
                                                "type": {
                                                  "x-go-type": "ContentType",
                                                  "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                                  "type": "string",
                                                  "enum": [
                                                    "learning-path",
                                                    "challenge",
                                                    "certification"
                                                  ]
                                                },
                                                "children": {
                                                  "type": "array",
                                                  "description": "List of child nodes (sub-courses or modules)",
                                                  "items": {
                                                    "type": "object",
                                                    "x-go-type": "ChildNode"
                                                  }
                                                }
                                              },
                                              "required": [
                                                "title",
                                                "description",
                                                "id",
                                                "permalink"
                                              ]
                                            }
                                          }
                                        },
                                        "required": [
                                          "title",
                                          "description",
                                          "permalink"
                                        ]
                                      }
                                    ]
                                  }
                                }
                              },
                              {
                                "type": "object",
                                "required": [
                                  "registrationCount"
                                ],
                                "properties": {
                                  "registrationCount": {
                                    "type": "number",
                                    "description": "Number of registrations associated with this curriculum.",
                                    "minimum": 0,
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "registration_count,omitempty",
                                      "json": "registrationCount,omitempty"
                                    }
                                  }
                                }
                              }
                            ]
                          },
                          "description": "The data of the academycurriculawithmetricslistresponse."
                        }
                      },
                      "required": [
                        "total",
                        "data"
                      ],
                      "description": "Curricula with metrics for the organization."
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/admin/registrations": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "getAcademyAdminRegistrations",
        "summary": "Get academy registrations",
        "description": "Returns a list of academy registrations with user, curricula, and pagination details.",
        "parameters": [
          {
            "name": "pageSize",
            "in": "query",
            "required": false,
            "description": "Number of results per page",
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
          {
            "name": "pagesize",
            "in": "query",
            "required": false,
            "description": "Number of results per page. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "page",
            "in": "query",
            "required": false,
            "description": "Page number",
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "contentType",
            "in": "query",
            "required": false,
            "description": "Filter by content types",
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "description": "Filter by registration status",
            "style": "form",
            "explode": true,
            "schema": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          }
        ],
        "responses": {
          "200": {
            "description": "List of registrations with pagination info",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "data",
                    "totalCount",
                    "pageSize",
                    "page"
                  ],
                  "properties": {
                    "data": {
                      "type": "array",
                      "items": {
                        "x-go-type": "UserRegistration",
                        "type": "object",
                        "required": [
                          "curriculaTitle",
                          "curriculaType",
                          "curriculaPermalink",
                          "registrationId",
                          "status",
                          "userId",
                          "userEmail",
                          "userLastName",
                          "userFirstName",
                          "userAvatarUrl",
                          "totalCount"
                        ],
                        "properties": {
                          "curriculaTitle": {
                            "type": "string",
                            "description": "Title of the curricula",
                            "x-oapi-codegen-extra-tags": {
                              "db": "curricula_title"
                            },
                            "maxLength": 500
                          },
                          "curriculaType": {
                            "type": "string",
                            "enum": [
                              "learning-path",
                              "challenge",
                              "certification"
                            ],
                            "description": "Type of the curricula",
                            "x-go-type": "ContentType",
                            "x-oapi-codegen-extra-tags": {
                              "db": "curricula_type"
                            }
                          },
                          "curriculaPermalink": {
                            "type": "string",
                            "description": "Permalink of the curricula",
                            "x-oapi-codegen-extra-tags": {
                              "db": "curricula_permalink"
                            },
                            "maxLength": 500
                          },
                          "registrationId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "Unique ID of the registration",
                            "x-oapi-codegen-extra-tags": {
                              "db": "registration_id"
                            }
                          },
                          "status": {
                            "description": "Registration status",
                            "x-go-type": "AcademyRegistrationStatus",
                            "x-oapi-codegen-extra-tags": {
                              "db": "status"
                            },
                            "type": "string",
                            "enum": [
                              "registered",
                              "completed",
                              "failed",
                              "withdrawn"
                            ]
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "When the registration was created",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            }
                          },
                          "userId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "ID of the user",
                            "x-oapi-codegen-extra-tags": {
                              "db": "user_id"
                            }
                          },
                          "userFirstName": {
                            "type": "string",
                            "description": "First name of the user",
                            "x-oapi-codegen-extra-tags": {
                              "db": "user_first_name"
                            },
                            "maxLength": 500
                          },
                          "userLastName": {
                            "type": "string",
                            "description": "Last name of the user",
                            "x-oapi-codegen-extra-tags": {
                              "db": "user_last_name"
                            },
                            "maxLength": 500
                          },
                          "userEmail": {
                            "type": "string",
                            "format": "email",
                            "description": "Email of the user",
                            "x-oapi-codegen-extra-tags": {
                              "db": "user_email"
                            }
                          },
                          "userAvatarUrl": {
                            "type": "string",
                            "format": "uri",
                            "description": "Avatar URL of the user",
                            "x-oapi-codegen-extra-tags": {
                              "db": "user_avatar_url"
                            }
                          },
                          "totalCount": {
                            "type": "integer",
                            "format": "int64",
                            "description": "Total count for pagination",
                            "x-oapi-codegen-extra-tags": {
                              "db": "total_count"
                            },
                            "minimum": 0
                          }
                        }
                      },
                      "description": "The data of the curricularegistrationsresponse."
                    },
                    "totalCount": {
                      "type": "integer",
                      "format": "int64",
                      "description": "Total number of items available.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1
                    },
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Server error"
          }
        }
      }
    },
    "/api/academy/certificates/{certificateId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Academy"
        ],
        "operationId": "getCertificateById",
        "summary": "Get a certificate by ID",
        "description": "Returns a certificate identified by its ID.",
        "parameters": [
          {
            "name": "certificateId",
            "in": "path",
            "required": true,
            "description": "The ID of the certificate to retrieve",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "A single certificate",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "id",
                    "orgId",
                    "title",
                    "description",
                    "issuingAuthorities",
                    "issuedDate",
                    "recipientId",
                    "recipientName"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Unique identifier for the certificate",
                      "example": "550e8400-e29b-41d4-a716-446655440000",
                      "x-go-name": "ID",
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "recipientId": {
                      "type": "string",
                      "description": "ID of the recipient (user) who received the certificate",
                      "example": "550e8400-e29b-41d4-a716-446655440001",
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "recipientName": {
                      "type": "string",
                      "description": "Name of the recipient (user) who received the certificate",
                      "example": "John Doe",
                      "maxLength": 500
                    },
                    "title": {
                      "type": "string",
                      "description": "Title of the certificate",
                      "example": "Kubernetes Expert Certification",
                      "maxLength": 500
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the certificate",
                      "example": "Awarded for successfully completing the Kubernetes Expert course",
                      "maxLength": 5000
                    },
                    "issuingAuthorities": {
                      "type": "array",
                      "items": {
                        "x-go-type": "CertificateIssuingAuthority",
                        "type": "object",
                        "required": [
                          "name",
                          "url"
                        ],
                        "properties": {
                          "name": {
                            "type": "string",
                            "description": "Name of the issuing authority",
                            "example": "Cloud Native Foundation",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "role": {
                            "type": "string",
                            "description": "Role of the issuing authority",
                            "example": "COO",
                            "maxLength": 500
                          },
                          "signatureUrl": {
                            "type": "string",
                            "format": "uri",
                            "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                            "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                          }
                        }
                      },
                      "description": "List of issuing authorities for the certificate"
                    },
                    "issuedDate": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Date when the certificate was issued",
                      "example": "2023-10-01 12:00:00+00:00"
                    },
                    "expirationDate": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                      "example": "2025-10-01 12:00:00+00:00"
                    },
                    "expiresIn": {
                      "type": "integer",
                      "description": "Number of months after which the certificate expires",
                      "example": 24,
                      "minimum": 0
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request parameters"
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
            "description": "Certificate not found"
          },
          "500": {
            "description": "Server error"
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
      "id": {
        "name": "id",
        "in": "path",
        "required": true,
        "description": "The ID of the curricula",
        "schema": {
          "type": "string"
        }
      }
    },
    "schemas": {
      "AcademyCurriculaOrgId": {
        "type": "string",
        "description": "Organization ID that owns this learning path",
        "example": "meshery",
        "x-oapi-codegen-extra-tags": {
          "db": "org_id",
          "json": "orgId"
        }
      },
      "AcademyCurriculaBadgeId": {
        "allOf": [
          {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          }
        ],
        "description": "ID of the badge to be awarded on completion of this curricula",
        "x-oapi-codegen-extra-tags": {
          "db": "badge_id",
          "json": "badgeId"
        }
      },
      "AcademyCurriculaInviteId": {
        "allOf": [
          {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          }
        ],
        "description": "ID of the invite associated with this Curricula",
        "x-oapi-codegen-extra-tags": {
          "db": "invite_id",
          "json": "inviteId"
        }
      },
      "AcademyCurriculaWorkspaceId": {
        "allOf": [
          {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          }
        ],
        "description": "ID of the workspace to which this Curricula belongs",
        "x-oapi-codegen-extra-tags": {
          "db": "workspace_id",
          "json": "workspaceId"
        }
      },
      "AcademyCurriculaCreatedAt": {
        "allOf": [
          {
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        ],
        "description": "When the Curricula item was created",
        "x-oapi-codegen-extra-tags": {
          "db": "created_at",
          "json": "createdAt"
        }
      },
      "AcademyCurriculaUpdatedAt": {
        "allOf": [
          {
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        ],
        "description": "When the Curricula was last updated",
        "x-go-type": "core.Time",
        "x-oapi-codegen-extra-tags": {
          "db": "updated_at",
          "json": "updatedAt"
        }
      },
      "AcademyCurriculaDeletedAt": {
        "allOf": [
          {
            "description": "Timestamp when the resource was deleted.",
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at"
            },
            "x-go-type-skip-optional-pointer": true
          }
        ],
        "x-go-type": "core.NullTime",
        "x-oapi-codegen-extra-tags": {
          "db": "deleted_at",
          "json": "deletedAt"
        }
      },
      "AcademyCurriculaMetadata": {
        "type": "object",
        "description": "Additional metadata about the Curricula",
        "additionalProperties": true,
        "x-go-type": "core.Map",
        "x-go-type-skip-optional-pointer": true,
        "x-oapi-codegen-extra-tags": {
          "db": "metadata",
          "json": "metadata"
        },
        "oneOf": [
          {
            "x-go-type": "CurriculaMetadata",
            "type": "object",
            "properties": {
              "title": {
                "type": "string",
                "description": "Title of the learning path",
                "example": "Mastering Kubernetes for Engineers",
                "maxLength": 500
              },
              "description": {
                "type": "string",
                "description": "Short description of the curricula",
                "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                "maxLength": 5000
              },
              "detailedDescription": {
                "type": "string",
                "description": "Detailed description of the curricula",
                "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                "maxLength": 500
              },
              "banner": {
                "type": "string",
                "format": "uri",
                "nullable": true,
                "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                "example": "kubernetes-icon.svg"
              },
              "permalink": {
                "type": "string",
                "format": "uri",
                "description": "Canonical URL for the learning path",
                "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
              },
              "certificate": {
                "x-go-type": "Certificate",
                "type": "object",
                "required": [
                  "id",
                  "orgId",
                  "title",
                  "description",
                  "issuingAuthorities",
                  "issuedDate",
                  "recipientId",
                  "recipientName"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Unique identifier for the certificate",
                    "example": "550e8400-e29b-41d4-a716-446655440000",
                    "x-go-name": "ID",
                    "maxLength": 500,
                    "format": "uuid"
                  },
                  "orgId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "recipientId": {
                    "type": "string",
                    "description": "ID of the recipient (user) who received the certificate",
                    "example": "550e8400-e29b-41d4-a716-446655440001",
                    "maxLength": 500,
                    "format": "uuid"
                  },
                  "recipientName": {
                    "type": "string",
                    "description": "Name of the recipient (user) who received the certificate",
                    "example": "John Doe",
                    "maxLength": 500
                  },
                  "title": {
                    "type": "string",
                    "description": "Title of the certificate",
                    "example": "Kubernetes Expert Certification",
                    "maxLength": 500
                  },
                  "description": {
                    "type": "string",
                    "description": "Description of the certificate",
                    "example": "Awarded for successfully completing the Kubernetes Expert course",
                    "maxLength": 5000
                  },
                  "issuingAuthorities": {
                    "type": "array",
                    "items": {
                      "x-go-type": "CertificateIssuingAuthority",
                      "type": "object",
                      "required": [
                        "name",
                        "url"
                      ],
                      "properties": {
                        "name": {
                          "type": "string",
                          "description": "Name of the issuing authority",
                          "example": "Cloud Native Foundation",
                          "minLength": 1,
                          "maxLength": 255
                        },
                        "role": {
                          "type": "string",
                          "description": "Role of the issuing authority",
                          "example": "COO",
                          "maxLength": 500
                        },
                        "signatureUrl": {
                          "type": "string",
                          "format": "uri",
                          "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                          "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                        }
                      }
                    },
                    "description": "List of issuing authorities for the certificate"
                  },
                  "issuedDate": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Date when the certificate was issued",
                    "example": "2023-10-01 12:00:00+00:00"
                  },
                  "expirationDate": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                    "example": "2025-10-01 12:00:00+00:00"
                  },
                  "expiresIn": {
                    "type": "integer",
                    "description": "Number of months after which the certificate expires",
                    "example": 24,
                    "minimum": 0
                  }
                }
              },
              "children": {
                "type": "array",
                "description": "List of children items in the top-level curricula",
                "items": {
                  "x-go-type": "ChildNode",
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Unique identifier for the course",
                      "example": "550e8400-e29b-41d4-a716-446655440002",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "title": {
                      "type": "string",
                      "description": "Title of the course",
                      "example": "Kubernetes Basics",
                      "maxLength": 500
                    },
                    "permalink": {
                      "type": "string",
                      "format": "uri",
                      "description": "URL to the course content",
                      "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                    },
                    "description": {
                      "type": "string",
                      "description": "Course description",
                      "example": "Learn the basics of Kubernetes",
                      "maxLength": 5000
                    },
                    "weight": {
                      "type": "number",
                      "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                      "example": "eg 1 , 2",
                      "minimum": 0
                    },
                    "banner": {
                      "type": "string",
                      "format": "uri",
                      "nullable": true,
                      "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                      "example": "kubernetes-icon.svg"
                    },
                    "type": {
                      "x-go-type": "ContentType",
                      "description": "Type of the content (e.g., learning-path, challenge, certification)",
                      "type": "string",
                      "enum": [
                        "learning-path",
                        "challenge",
                        "certification"
                      ]
                    },
                    "children": {
                      "type": "array",
                      "description": "List of child nodes (sub-courses or modules)",
                      "items": {
                        "type": "object",
                        "x-go-type": "ChildNode"
                      }
                    }
                  },
                  "required": [
                    "title",
                    "description",
                    "id",
                    "permalink"
                  ]
                }
              }
            },
            "required": [
              "title",
              "description",
              "permalink"
            ]
          }
        ]
      },
      "AcademyCurriculaAccessExpiresAt": {
        "allOf": [
          {
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        ],
        "description": "Expiry time for curricula access",
        "x-go-type": "*time.Time",
        "x-go-type-import": {
          "path": "time"
        },
        "x-go-type-skip-optional-pointer": true,
        "x-oapi-codegen-extra-tags": {
          "json": "accessExpiresAt",
          "db": "access_expires_at"
        }
      },
      "RegisterToAcademyContentRequest": {
        "type": "object",
        "required": [
          "contentId",
          "userId"
        ],
        "properties": {
          "contentId": {
            "type": "string",
            "description": "ID of the academy content to register for",
            "maxLength": 500,
            "format": "uuid"
          },
          "userId": {
            "type": "string",
            "format": "uuid",
            "description": "ID of the user registering for the content."
          },
          "contentType": {
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ]
          }
        }
      },
      "ContentType": {
        "type": "string",
        "enum": [
          "learning-path",
          "challenge",
          "certification"
        ]
      },
      "Visibility": {
        "type": "string",
        "enum": [
          "public",
          "private"
        ]
      },
      "Level": {
        "type": "string",
        "enum": [
          "beginner",
          "intermediate",
          "advanced"
        ]
      },
      "Status": {
        "type": "string",
        "enum": [
          "ready",
          "archived",
          "not_ready"
        ]
      },
      "AcademyCurricula": {
        "type": "object",
        "additionalProperties": false,
        "description": "AcademyCurricula entity schema.",
        "required": [
          "id",
          "type",
          "orgId",
          "visibility",
          "status",
          "slug",
          "createdAt",
          "updatedAt",
          "deletedAt",
          "metadata",
          "level"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Id of the Curricula",
            "example": "923458-3490394-934893",
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "db": "id",
              "json": "id"
            },
            "maxLength": 500,
            "format": "uuid"
          },
          "type": {
            "x-go-type": "ContentType",
            "x-oapi-codegen-extra-tags": {
              "db": "type"
            },
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ]
          },
          "orgId": {
            "type": "string",
            "description": "Organization ID that owns this learning path",
            "example": "meshery",
            "x-oapi-codegen-extra-tags": {
              "db": "org_id",
              "json": "orgId"
            }
          },
          "visibility": {
            "description": "Visibility of the Curricula",
            "x-go-type": "Visibility",
            "x-oapi-codegen-extra-tags": {
              "db": "visibility",
              "json": "visibility"
            },
            "type": "string",
            "enum": [
              "public",
              "private"
            ]
          },
          "status": {
            "example": "ready",
            "description": "Status of the Curricula",
            "x-go-type": "Status",
            "x-oapi-codegen-extra-tags": {
              "db": "status",
              "json": "status"
            },
            "type": "string",
            "enum": [
              "ready",
              "archived",
              "not_ready"
            ]
          },
          "slug": {
            "type": "string",
            "description": "slug of the Curricula",
            "example": "intro-kubernetes-course",
            "maxLength": 500
          },
          "level": {
            "description": "Level of the Curricula",
            "x-go-type": "Level",
            "x-oapi-codegen-extra-tags": {
              "db": "level",
              "json": "level"
            },
            "type": "string",
            "enum": [
              "beginner",
              "intermediate",
              "advanced"
            ]
          },
          "badgeId": {
            "type": "string",
            "format": "uuid",
            "description": "ID of the badge to be awarded on completion of this curricula",
            "x-go-type": "core.Uuid",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "badge_id",
              "json": "badgeId"
            }
          },
          "inviteId": {
            "allOf": [
              {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              }
            ],
            "description": "ID of the invite associated with this Curricula",
            "x-oapi-codegen-extra-tags": {
              "db": "invite_id",
              "json": "inviteId"
            }
          },
          "workspaceId": {
            "allOf": [
              {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              }
            ],
            "description": "ID of the workspace to which this Curricula belongs",
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
            }
          },
          "createdAt": {
            "allOf": [
              {
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              }
            ],
            "description": "When the Curricula item was created",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "json": "createdAt"
            }
          },
          "updatedAt": {
            "allOf": [
              {
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              }
            ],
            "description": "When the Curricula was last updated",
            "x-go-type": "core.Time",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt"
            }
          },
          "deletedAt": {
            "allOf": [
              {
                "description": "Timestamp when the resource was deleted.",
                "x-go-type": "NullTime",
                "type": "string",
                "format": "date-time",
                "x-go-name": "DeletedAt",
                "x-oapi-codegen-extra-tags": {
                  "db": "deleted_at",
                  "yaml": "deleted_at"
                },
                "x-go-type-skip-optional-pointer": true
              }
            ],
            "x-go-type": "core.NullTime",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "json": "deletedAt"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Additional metadata about the Curricula",
            "additionalProperties": true,
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata"
            },
            "oneOf": [
              {
                "x-go-type": "CurriculaMetadata",
                "type": "object",
                "properties": {
                  "title": {
                    "type": "string",
                    "description": "Title of the learning path",
                    "example": "Mastering Kubernetes for Engineers",
                    "maxLength": 500
                  },
                  "description": {
                    "type": "string",
                    "description": "Short description of the curricula",
                    "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                    "maxLength": 5000
                  },
                  "detailedDescription": {
                    "type": "string",
                    "description": "Detailed description of the curricula",
                    "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                    "maxLength": 500
                  },
                  "banner": {
                    "type": "string",
                    "format": "uri",
                    "nullable": true,
                    "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                    "example": "kubernetes-icon.svg"
                  },
                  "permalink": {
                    "type": "string",
                    "format": "uri",
                    "description": "Canonical URL for the learning path",
                    "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                  },
                  "certificate": {
                    "x-go-type": "Certificate",
                    "type": "object",
                    "required": [
                      "id",
                      "orgId",
                      "title",
                      "description",
                      "issuingAuthorities",
                      "issuedDate",
                      "recipientId",
                      "recipientName"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Unique identifier for the certificate",
                        "example": "550e8400-e29b-41d4-a716-446655440000",
                        "x-go-name": "ID",
                        "maxLength": 500,
                        "format": "uuid"
                      },
                      "orgId": {
                        "type": "string",
                        "format": "uuid",
                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "recipientId": {
                        "type": "string",
                        "description": "ID of the recipient (user) who received the certificate",
                        "example": "550e8400-e29b-41d4-a716-446655440001",
                        "maxLength": 500,
                        "format": "uuid"
                      },
                      "recipientName": {
                        "type": "string",
                        "description": "Name of the recipient (user) who received the certificate",
                        "example": "John Doe",
                        "maxLength": 500
                      },
                      "title": {
                        "type": "string",
                        "description": "Title of the certificate",
                        "example": "Kubernetes Expert Certification",
                        "maxLength": 500
                      },
                      "description": {
                        "type": "string",
                        "description": "Description of the certificate",
                        "example": "Awarded for successfully completing the Kubernetes Expert course",
                        "maxLength": 5000
                      },
                      "issuingAuthorities": {
                        "type": "array",
                        "items": {
                          "x-go-type": "CertificateIssuingAuthority",
                          "type": "object",
                          "required": [
                            "name",
                            "url"
                          ],
                          "properties": {
                            "name": {
                              "type": "string",
                              "description": "Name of the issuing authority",
                              "example": "Cloud Native Foundation",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "role": {
                              "type": "string",
                              "description": "Role of the issuing authority",
                              "example": "COO",
                              "maxLength": 500
                            },
                            "signatureUrl": {
                              "type": "string",
                              "format": "uri",
                              "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                              "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                            }
                          }
                        },
                        "description": "List of issuing authorities for the certificate"
                      },
                      "issuedDate": {
                        "type": "string",
                        "format": "date-time",
                        "description": "Date when the certificate was issued",
                        "example": "2023-10-01 12:00:00+00:00"
                      },
                      "expirationDate": {
                        "type": "string",
                        "format": "date-time",
                        "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                        "example": "2025-10-01 12:00:00+00:00"
                      },
                      "expiresIn": {
                        "type": "integer",
                        "description": "Number of months after which the certificate expires",
                        "example": 24,
                        "minimum": 0
                      }
                    }
                  },
                  "children": {
                    "type": "array",
                    "description": "List of children items in the top-level curricula",
                    "items": {
                      "x-go-type": "ChildNode",
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Unique identifier for the course",
                          "example": "550e8400-e29b-41d4-a716-446655440002",
                          "x-go-name": "ID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "id",
                            "json": "id"
                          },
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "title": {
                          "type": "string",
                          "description": "Title of the course",
                          "example": "Kubernetes Basics",
                          "maxLength": 500
                        },
                        "permalink": {
                          "type": "string",
                          "format": "uri",
                          "description": "URL to the course content",
                          "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                        },
                        "description": {
                          "type": "string",
                          "description": "Course description",
                          "example": "Learn the basics of Kubernetes",
                          "maxLength": 5000
                        },
                        "weight": {
                          "type": "number",
                          "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                          "example": "eg 1 , 2",
                          "minimum": 0
                        },
                        "banner": {
                          "type": "string",
                          "format": "uri",
                          "nullable": true,
                          "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                          "example": "kubernetes-icon.svg"
                        },
                        "type": {
                          "x-go-type": "ContentType",
                          "description": "Type of the content (e.g., learning-path, challenge, certification)",
                          "type": "string",
                          "enum": [
                            "learning-path",
                            "challenge",
                            "certification"
                          ]
                        },
                        "children": {
                          "type": "array",
                          "description": "List of child nodes (sub-courses or modules)",
                          "items": {
                            "type": "object",
                            "x-go-type": "ChildNode"
                          }
                        }
                      },
                      "required": [
                        "title",
                        "description",
                        "id",
                        "permalink"
                      ]
                    }
                  }
                },
                "required": [
                  "title",
                  "description",
                  "permalink"
                ]
              }
            ]
          }
        }
      },
      "SingleAcademyCurriculaResponse": {
        "type": "object",
        "allOf": [
          {
            "type": "object",
            "additionalProperties": false,
            "description": "AcademyCurricula entity schema.",
            "required": [
              "id",
              "type",
              "orgId",
              "visibility",
              "status",
              "slug",
              "createdAt",
              "updatedAt",
              "deletedAt",
              "metadata",
              "level"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Id of the Curricula",
                "example": "923458-3490394-934893",
                "x-go-name": "ID",
                "x-oapi-codegen-extra-tags": {
                  "db": "id",
                  "json": "id"
                },
                "maxLength": 500,
                "format": "uuid"
              },
              "type": {
                "x-go-type": "ContentType",
                "x-oapi-codegen-extra-tags": {
                  "db": "type"
                },
                "type": "string",
                "enum": [
                  "learning-path",
                  "challenge",
                  "certification"
                ]
              },
              "orgId": {
                "type": "string",
                "description": "Organization ID that owns this learning path",
                "example": "meshery",
                "x-oapi-codegen-extra-tags": {
                  "db": "org_id",
                  "json": "orgId"
                }
              },
              "visibility": {
                "description": "Visibility of the Curricula",
                "x-go-type": "Visibility",
                "x-oapi-codegen-extra-tags": {
                  "db": "visibility",
                  "json": "visibility"
                },
                "type": "string",
                "enum": [
                  "public",
                  "private"
                ]
              },
              "status": {
                "example": "ready",
                "description": "Status of the Curricula",
                "x-go-type": "Status",
                "x-oapi-codegen-extra-tags": {
                  "db": "status",
                  "json": "status"
                },
                "type": "string",
                "enum": [
                  "ready",
                  "archived",
                  "not_ready"
                ]
              },
              "slug": {
                "type": "string",
                "description": "slug of the Curricula",
                "example": "intro-kubernetes-course",
                "maxLength": 500
              },
              "level": {
                "description": "Level of the Curricula",
                "x-go-type": "Level",
                "x-oapi-codegen-extra-tags": {
                  "db": "level",
                  "json": "level"
                },
                "type": "string",
                "enum": [
                  "beginner",
                  "intermediate",
                  "advanced"
                ]
              },
              "badgeId": {
                "type": "string",
                "format": "uuid",
                "description": "ID of the badge to be awarded on completion of this curricula",
                "x-go-type": "core.Uuid",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "badge_id",
                  "json": "badgeId"
                }
              },
              "inviteId": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  }
                ],
                "description": "ID of the invite associated with this Curricula",
                "x-oapi-codegen-extra-tags": {
                  "db": "invite_id",
                  "json": "inviteId"
                }
              },
              "workspaceId": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  }
                ],
                "description": "ID of the workspace to which this Curricula belongs",
                "x-oapi-codegen-extra-tags": {
                  "db": "workspace_id",
                  "json": "workspaceId"
                }
              },
              "createdAt": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  }
                ],
                "description": "When the Curricula item was created",
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at",
                  "json": "createdAt"
                }
              },
              "updatedAt": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  }
                ],
                "description": "When the Curricula was last updated",
                "x-go-type": "core.Time",
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at",
                  "json": "updatedAt"
                }
              },
              "deletedAt": {
                "allOf": [
                  {
                    "description": "Timestamp when the resource was deleted.",
                    "x-go-type": "NullTime",
                    "type": "string",
                    "format": "date-time",
                    "x-go-name": "DeletedAt",
                    "x-oapi-codegen-extra-tags": {
                      "db": "deleted_at",
                      "yaml": "deleted_at"
                    },
                    "x-go-type-skip-optional-pointer": true
                  }
                ],
                "x-go-type": "core.NullTime",
                "x-oapi-codegen-extra-tags": {
                  "db": "deleted_at",
                  "json": "deletedAt"
                }
              },
              "metadata": {
                "type": "object",
                "description": "Additional metadata about the Curricula",
                "additionalProperties": true,
                "x-go-type": "core.Map",
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "metadata",
                  "json": "metadata"
                },
                "oneOf": [
                  {
                    "x-go-type": "CurriculaMetadata",
                    "type": "object",
                    "properties": {
                      "title": {
                        "type": "string",
                        "description": "Title of the learning path",
                        "example": "Mastering Kubernetes for Engineers",
                        "maxLength": 500
                      },
                      "description": {
                        "type": "string",
                        "description": "Short description of the curricula",
                        "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                        "maxLength": 5000
                      },
                      "detailedDescription": {
                        "type": "string",
                        "description": "Detailed description of the curricula",
                        "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                        "maxLength": 500
                      },
                      "banner": {
                        "type": "string",
                        "format": "uri",
                        "nullable": true,
                        "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                        "example": "kubernetes-icon.svg"
                      },
                      "permalink": {
                        "type": "string",
                        "format": "uri",
                        "description": "Canonical URL for the learning path",
                        "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                      },
                      "certificate": {
                        "x-go-type": "Certificate",
                        "type": "object",
                        "required": [
                          "id",
                          "orgId",
                          "title",
                          "description",
                          "issuingAuthorities",
                          "issuedDate",
                          "recipientId",
                          "recipientName"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Unique identifier for the certificate",
                            "example": "550e8400-e29b-41d4-a716-446655440000",
                            "x-go-name": "ID",
                            "maxLength": 500,
                            "format": "uuid"
                          },
                          "orgId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "recipientId": {
                            "type": "string",
                            "description": "ID of the recipient (user) who received the certificate",
                            "example": "550e8400-e29b-41d4-a716-446655440001",
                            "maxLength": 500,
                            "format": "uuid"
                          },
                          "recipientName": {
                            "type": "string",
                            "description": "Name of the recipient (user) who received the certificate",
                            "example": "John Doe",
                            "maxLength": 500
                          },
                          "title": {
                            "type": "string",
                            "description": "Title of the certificate",
                            "example": "Kubernetes Expert Certification",
                            "maxLength": 500
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the certificate",
                            "example": "Awarded for successfully completing the Kubernetes Expert course",
                            "maxLength": 5000
                          },
                          "issuingAuthorities": {
                            "type": "array",
                            "items": {
                              "x-go-type": "CertificateIssuingAuthority",
                              "type": "object",
                              "required": [
                                "name",
                                "url"
                              ],
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "description": "Name of the issuing authority",
                                  "example": "Cloud Native Foundation",
                                  "minLength": 1,
                                  "maxLength": 255
                                },
                                "role": {
                                  "type": "string",
                                  "description": "Role of the issuing authority",
                                  "example": "COO",
                                  "maxLength": 500
                                },
                                "signatureUrl": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                  "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                }
                              }
                            },
                            "description": "List of issuing authorities for the certificate"
                          },
                          "issuedDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Date when the certificate was issued",
                            "example": "2023-10-01 12:00:00+00:00"
                          },
                          "expirationDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                            "example": "2025-10-01 12:00:00+00:00"
                          },
                          "expiresIn": {
                            "type": "integer",
                            "description": "Number of months after which the certificate expires",
                            "example": 24,
                            "minimum": 0
                          }
                        }
                      },
                      "children": {
                        "type": "array",
                        "description": "List of children items in the top-level curricula",
                        "items": {
                          "x-go-type": "ChildNode",
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Unique identifier for the course",
                              "example": "550e8400-e29b-41d4-a716-446655440002",
                              "x-go-name": "ID",
                              "x-oapi-codegen-extra-tags": {
                                "db": "id",
                                "json": "id"
                              },
                              "maxLength": 500,
                              "format": "uuid"
                            },
                            "title": {
                              "type": "string",
                              "description": "Title of the course",
                              "example": "Kubernetes Basics",
                              "maxLength": 500
                            },
                            "permalink": {
                              "type": "string",
                              "format": "uri",
                              "description": "URL to the course content",
                              "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                            },
                            "description": {
                              "type": "string",
                              "description": "Course description",
                              "example": "Learn the basics of Kubernetes",
                              "maxLength": 5000
                            },
                            "weight": {
                              "type": "number",
                              "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                              "example": "eg 1 , 2",
                              "minimum": 0
                            },
                            "banner": {
                              "type": "string",
                              "format": "uri",
                              "nullable": true,
                              "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                              "example": "kubernetes-icon.svg"
                            },
                            "type": {
                              "x-go-type": "ContentType",
                              "description": "Type of the content (e.g., learning-path, challenge, certification)",
                              "type": "string",
                              "enum": [
                                "learning-path",
                                "challenge",
                                "certification"
                              ]
                            },
                            "children": {
                              "type": "array",
                              "description": "List of child nodes (sub-courses or modules)",
                              "items": {
                                "type": "object",
                                "x-go-type": "ChildNode"
                              }
                            }
                          },
                          "required": [
                            "title",
                            "description",
                            "id",
                            "permalink"
                          ]
                        }
                      }
                    },
                    "required": [
                      "title",
                      "description",
                      "permalink"
                    ]
                  }
                ]
              }
            }
          },
          {
            "type": "object",
            "required": [
              "registrationCount"
            ],
            "properties": {
              "registrationCount": {
                "type": "number",
                "description": "Number of registrations associated with this curriculum.",
                "minimum": 0,
                "x-oapi-codegen-extra-tags": {
                  "db": "registration_count,omitempty",
                  "json": "registrationCount,omitempty"
                }
              },
              "invitation": {
                "x-go-type": "invitationv1beta3.Invitation",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/v1beta3/invitation",
                  "name": "invitationv1beta3"
                },
                "type": "object",
                "additionalProperties": false,
                "description": "Invitation entity schema.",
                "required": [
                  "id",
                  "owner",
                  "name",
                  "description",
                  "orgId",
                  "acceptedBy",
                  "emails",
                  "roles",
                  "teams",
                  "status",
                  "createdAt",
                  "updatedAt",
                  "deletedAt"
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
                    "readOnly": true,
                    "x-go-name": "ID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "id",
                      "json": "id"
                    }
                  },
                  "owner": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "readOnly": true,
                    "x-go-name": "Owner",
                    "x-oapi-codegen-extra-tags": {
                      "db": "owner",
                      "json": "owner"
                    }
                  },
                  "isDefault": {
                    "type": "boolean",
                    "description": "Indicates whether the invitation is a default invitation (open invite), which can be used to assign users when signing up from fqdn or custom domain. An organization can only have one default invitation.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "is_default",
                      "json": "isDefault"
                    }
                  },
                  "name": {
                    "type": "string",
                    "description": "Name of the invitation, which can be used to identify it. Required; cannot be an empty string.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "description": {
                    "type": "string",
                    "description": "Description of the invitation, which can be used to provide additional context. Null or empty string means the invitation does not have a description.",
                    "maxLength": 5000
                  },
                  "emails": {
                    "type": "array",
                    "nullable": true,
                    "description": "Email addresses or patterns for which the invitation is valid. Null means the invitation is valid for any email address.",
                    "x-go-type": "pq.StringArray",
                    "x-go-type-import": {
                      "path": "github.com/lib/pq"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "items": {
                      "type": "string",
                      "pattern": "^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,}|@[a-zA-Z0-9.-]+\\.[a-z]{2,})$",
                      "description": "Exact email address or the email address pattern for which the invitation is valid.",
                      "x-go-type": "string"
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
                    "readOnly": true,
                    "x-go-name": "OrgID",
                    "x-oapi-codegen-extra-tags": {
                      "db": "org_id",
                      "json": "orgId"
                    }
                  },
                  "expiresAt": {
                    "type": "string",
                    "format": "date-time",
                    "nullable": true,
                    "description": "Timestamp when the invitation expires, if applicable. Null or empty means the invitation does not expire.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "expires_at",
                      "json": "expiresAt"
                    }
                  },
                  "quota": {
                    "type": "integer",
                    "description": "Quota for the invitation; limits the number of users that can accept it. Null or empty means the invitation is unlimited.",
                    "minimum": 0
                  },
                  "acceptedBy": {
                    "type": "array",
                    "readOnly": true,
                    "description": "List of user ids that have already accepted the invitation. Empty means the invitation has not been used yet.",
                    "x-go-type": "pq.StringArray",
                    "x-go-type-import": {
                      "path": "github.com/lib/pq"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "items": {
                      "type": "string"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "db": "accepted_by",
                      "json": "acceptedBy"
                    }
                  },
                  "roles": {
                    "type": "array",
                    "description": "Roles that the user will have when accepting the invitation. Empty means the invitation does not specify any roles.",
                    "x-go-type": "pq.StringArray",
                    "x-go-type-import": {
                      "path": "github.com/lib/pq"
                    },
                    "items": {
                      "type": "string",
                      "description": "Role identifier granted by this invitation on acceptance."
                    }
                  },
                  "teams": {
                    "type": "array",
                    "description": "Teams that the user will be added to when accepting the invitation. Empty means the invitation does not specify any teams.",
                    "x-go-type": "pq.StringArray",
                    "x-go-type-import": {
                      "path": "github.com/lib/pq"
                    },
                    "items": {
                      "type": "string",
                      "description": "Team identifier the invited user is added to on acceptance."
                    }
                  },
                  "acceptanceOutcome": {
                    "description": "Determines what accepting this invitation does for the accepting user, for new and existing accounts alike. direct_membership (the default, and the behavior of every invitation that omits this property) adds the user to the inviting organization. child_organization creates a new child organization for the user whose parent is always the inviting organization; the child follows the standard organization-creation procedure (a My Team team, a My Workspace workspace, and the accepting user as its owner with organization administrator privileges). The child's display name is set by childOrganizationName when present and non-empty; otherwise it defaults to \"My Organization\". With child_organization the invitation's roles and teams apply in the child organization, not in the inviting organization.",
                    "x-go-type": "InvitationAcceptanceOutcome",
                    "x-oapi-codegen-extra-tags": {
                      "db": "acceptance_outcome",
                      "json": "acceptanceOutcome"
                    },
                    "type": "string",
                    "enum": [
                      "direct_membership",
                      "child_organization"
                    ],
                    "default": "direct_membership"
                  },
                  "childOrganizationBranding": {
                    "description": "Determines what branding a child organization created by accepting this invitation starts with. Applies only when acceptanceOutcome is child_organization; ignored otherwise. parent (the default, including every invitation that omits this property) copies the inviting organization's branding into the child at creation: theme (logos and colors), authentication-page branding, email branding (sender name, templates, and footer), links (including social profiles), and the authentication-page carousel setting. provider copies the provider organization's branding instead. none gives the child no branding of its own. Every copy is a snapshot: later changes to the source do not propagate, and the child's administrators can change its branding afterwards without affecting the source.",
                    "x-go-type": "InvitationChildOrganizationBranding",
                    "x-oapi-codegen-extra-tags": {
                      "db": "child_organization_branding",
                      "json": "childOrganizationBranding"
                    },
                    "type": "string",
                    "enum": [
                      "parent",
                      "provider",
                      "none"
                    ],
                    "default": "parent"
                  },
                  "childOrganizationName": {
                    "type": "string",
                    "maxLength": 255,
                    "description": "Display name for the child organization created when acceptanceOutcome is child_organization. Applies only when acceptanceOutcome is child_organization; ignored otherwise. When this property is omitted or empty, the child is named \"My Organization\". When present and non-empty, that string is the child organization's name at creation. Administrators can rename the child afterward.",
                    "x-oapi-codegen-extra-tags": {
                      "db": "child_organization_name",
                      "json": "childOrganizationName"
                    }
                  },
                  "status": {
                    "description": "Activation status of the invitation.",
                    "x-go-type": "InvitationStatus",
                    "type": "string",
                    "enum": [
                      "enabled",
                      "disabled"
                    ]
                  },
                  "createdAt": {
                    "type": "string",
                    "format": "date-time",
                    "readOnly": true,
                    "description": "Timestamp when the invitation was created.",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "db": "created_at",
                      "json": "createdAt"
                    }
                  },
                  "updatedAt": {
                    "type": "string",
                    "format": "date-time",
                    "readOnly": true,
                    "description": "Timestamp when the invitation was last updated.",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "db": "updated_at",
                      "json": "updatedAt"
                    }
                  },
                  "deletedAt": {
                    "type": "string",
                    "format": "date-time",
                    "readOnly": true,
                    "nullable": true,
                    "description": "Timestamp when the invitation was deleted, if applicable.",
                    "x-go-type": "core.NullTime",
                    "x-go-type-skip-optional-pointer": true,
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "db": "deleted_at",
                      "json": "deletedAt"
                    }
                  }
                }
              }
            }
          }
        ]
      },
      "CreateAcademyCurriculaRequest": {
        "type": "object",
        "properties": {
          "type": {
            "description": "Type of the curricula",
            "x-go-name": "Type",
            "x-go-type": "ContentType",
            "x-oapi-codegen-extra-tags": {
              "json": "type"
            },
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ]
          },
          "title": {
            "type": "string",
            "description": "Title of the curricula",
            "example": "Introduction to Kubernetes",
            "x-go-name": "Title",
            "x-oapi-codegen-extra-tags": {
              "json": "title"
            },
            "maxLength": 500
          },
          "orgId": {
            "type": "string",
            "description": "Organization ID that owns this learning path",
            "example": "meshery",
            "x-oapi-codegen-extra-tags": {
              "db": "org_id",
              "json": "orgId"
            }
          },
          "workspaceId": {
            "allOf": [
              {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              }
            ],
            "description": "ID of the workspace to which this Curricula belongs",
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
            }
          },
          "badgeId": {
            "type": "string",
            "format": "uuid",
            "description": "ID of the badge to be awarded on completion of this curricula",
            "x-go-type": "core.Uuid",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "badge_id",
              "json": "badgeId"
            }
          },
          "teamId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "TeamId",
            "x-oapi-codegen-extra-tags": {
              "json": "teamId",
              "db": "team_id"
            }
          },
          "accessExpiresAt": {
            "allOf": [
              {
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              }
            ],
            "description": "Expiry time for curricula access",
            "x-go-type": "*time.Time",
            "x-go-type-import": {
              "path": "time"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "accessExpiresAt",
              "db": "access_expires_at"
            }
          },
          "accessStatus": {
            "description": "Current access status of the curricula",
            "x-go-name": "AccessStatus",
            "x-go-type": "invitationv1beta3.InvitationStatus",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/invitation",
              "name": "invitationv1beta3"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "accessStatus",
              "db": "access_status"
            },
            "type": "string",
            "enum": [
              "enabled",
              "disabled"
            ]
          },
          "metadata": {
            "type": "object",
            "description": "Additional metadata about the Curricula",
            "additionalProperties": true,
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata"
            },
            "oneOf": [
              {
                "x-go-type": "CurriculaMetadata",
                "type": "object",
                "properties": {
                  "title": {
                    "type": "string",
                    "description": "Title of the learning path",
                    "example": "Mastering Kubernetes for Engineers",
                    "maxLength": 500
                  },
                  "description": {
                    "type": "string",
                    "description": "Short description of the curricula",
                    "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                    "maxLength": 5000
                  },
                  "detailedDescription": {
                    "type": "string",
                    "description": "Detailed description of the curricula",
                    "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                    "maxLength": 500
                  },
                  "banner": {
                    "type": "string",
                    "format": "uri",
                    "nullable": true,
                    "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                    "example": "kubernetes-icon.svg"
                  },
                  "permalink": {
                    "type": "string",
                    "format": "uri",
                    "description": "Canonical URL for the learning path",
                    "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                  },
                  "certificate": {
                    "x-go-type": "Certificate",
                    "type": "object",
                    "required": [
                      "id",
                      "orgId",
                      "title",
                      "description",
                      "issuingAuthorities",
                      "issuedDate",
                      "recipientId",
                      "recipientName"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Unique identifier for the certificate",
                        "example": "550e8400-e29b-41d4-a716-446655440000",
                        "x-go-name": "ID",
                        "maxLength": 500,
                        "format": "uuid"
                      },
                      "orgId": {
                        "type": "string",
                        "format": "uuid",
                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                        "x-go-type": "uuid.UUID",
                        "x-go-type-import": {
                          "path": "github.com/gofrs/uuid"
                        }
                      },
                      "recipientId": {
                        "type": "string",
                        "description": "ID of the recipient (user) who received the certificate",
                        "example": "550e8400-e29b-41d4-a716-446655440001",
                        "maxLength": 500,
                        "format": "uuid"
                      },
                      "recipientName": {
                        "type": "string",
                        "description": "Name of the recipient (user) who received the certificate",
                        "example": "John Doe",
                        "maxLength": 500
                      },
                      "title": {
                        "type": "string",
                        "description": "Title of the certificate",
                        "example": "Kubernetes Expert Certification",
                        "maxLength": 500
                      },
                      "description": {
                        "type": "string",
                        "description": "Description of the certificate",
                        "example": "Awarded for successfully completing the Kubernetes Expert course",
                        "maxLength": 5000
                      },
                      "issuingAuthorities": {
                        "type": "array",
                        "items": {
                          "x-go-type": "CertificateIssuingAuthority",
                          "type": "object",
                          "required": [
                            "name",
                            "url"
                          ],
                          "properties": {
                            "name": {
                              "type": "string",
                              "description": "Name of the issuing authority",
                              "example": "Cloud Native Foundation",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "role": {
                              "type": "string",
                              "description": "Role of the issuing authority",
                              "example": "COO",
                              "maxLength": 500
                            },
                            "signatureUrl": {
                              "type": "string",
                              "format": "uri",
                              "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                              "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                            }
                          }
                        },
                        "description": "List of issuing authorities for the certificate"
                      },
                      "issuedDate": {
                        "type": "string",
                        "format": "date-time",
                        "description": "Date when the certificate was issued",
                        "example": "2023-10-01 12:00:00+00:00"
                      },
                      "expirationDate": {
                        "type": "string",
                        "format": "date-time",
                        "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                        "example": "2025-10-01 12:00:00+00:00"
                      },
                      "expiresIn": {
                        "type": "integer",
                        "description": "Number of months after which the certificate expires",
                        "example": 24,
                        "minimum": 0
                      }
                    }
                  },
                  "children": {
                    "type": "array",
                    "description": "List of children items in the top-level curricula",
                    "items": {
                      "x-go-type": "ChildNode",
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Unique identifier for the course",
                          "example": "550e8400-e29b-41d4-a716-446655440002",
                          "x-go-name": "ID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "id",
                            "json": "id"
                          },
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "title": {
                          "type": "string",
                          "description": "Title of the course",
                          "example": "Kubernetes Basics",
                          "maxLength": 500
                        },
                        "permalink": {
                          "type": "string",
                          "format": "uri",
                          "description": "URL to the course content",
                          "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                        },
                        "description": {
                          "type": "string",
                          "description": "Course description",
                          "example": "Learn the basics of Kubernetes",
                          "maxLength": 5000
                        },
                        "weight": {
                          "type": "number",
                          "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                          "example": "eg 1 , 2",
                          "minimum": 0
                        },
                        "banner": {
                          "type": "string",
                          "format": "uri",
                          "nullable": true,
                          "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                          "example": "kubernetes-icon.svg"
                        },
                        "type": {
                          "x-go-type": "ContentType",
                          "description": "Type of the content (e.g., learning-path, challenge, certification)",
                          "type": "string",
                          "enum": [
                            "learning-path",
                            "challenge",
                            "certification"
                          ]
                        },
                        "children": {
                          "type": "array",
                          "description": "List of child nodes (sub-courses or modules)",
                          "items": {
                            "type": "object",
                            "x-go-type": "ChildNode"
                          }
                        }
                      },
                      "required": [
                        "title",
                        "description",
                        "id",
                        "permalink"
                      ]
                    }
                  }
                },
                "required": [
                  "title",
                  "description",
                  "permalink"
                ]
              }
            ]
          }
        },
        "required": [
          "type",
          "title",
          "orgId",
          "workspaceId",
          "teamId",
          "accessStatus",
          "metadata"
        ]
      },
      "AcademyCurriculaWithMetrics": {
        "allOf": [
          {
            "type": "object",
            "additionalProperties": false,
            "description": "AcademyCurricula entity schema.",
            "required": [
              "id",
              "type",
              "orgId",
              "visibility",
              "status",
              "slug",
              "createdAt",
              "updatedAt",
              "deletedAt",
              "metadata",
              "level"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Id of the Curricula",
                "example": "923458-3490394-934893",
                "x-go-name": "ID",
                "x-oapi-codegen-extra-tags": {
                  "db": "id",
                  "json": "id"
                },
                "maxLength": 500,
                "format": "uuid"
              },
              "type": {
                "x-go-type": "ContentType",
                "x-oapi-codegen-extra-tags": {
                  "db": "type"
                },
                "type": "string",
                "enum": [
                  "learning-path",
                  "challenge",
                  "certification"
                ]
              },
              "orgId": {
                "type": "string",
                "description": "Organization ID that owns this learning path",
                "example": "meshery",
                "x-oapi-codegen-extra-tags": {
                  "db": "org_id",
                  "json": "orgId"
                }
              },
              "visibility": {
                "description": "Visibility of the Curricula",
                "x-go-type": "Visibility",
                "x-oapi-codegen-extra-tags": {
                  "db": "visibility",
                  "json": "visibility"
                },
                "type": "string",
                "enum": [
                  "public",
                  "private"
                ]
              },
              "status": {
                "example": "ready",
                "description": "Status of the Curricula",
                "x-go-type": "Status",
                "x-oapi-codegen-extra-tags": {
                  "db": "status",
                  "json": "status"
                },
                "type": "string",
                "enum": [
                  "ready",
                  "archived",
                  "not_ready"
                ]
              },
              "slug": {
                "type": "string",
                "description": "slug of the Curricula",
                "example": "intro-kubernetes-course",
                "maxLength": 500
              },
              "level": {
                "description": "Level of the Curricula",
                "x-go-type": "Level",
                "x-oapi-codegen-extra-tags": {
                  "db": "level",
                  "json": "level"
                },
                "type": "string",
                "enum": [
                  "beginner",
                  "intermediate",
                  "advanced"
                ]
              },
              "badgeId": {
                "type": "string",
                "format": "uuid",
                "description": "ID of the badge to be awarded on completion of this curricula",
                "x-go-type": "core.Uuid",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "badge_id",
                  "json": "badgeId"
                }
              },
              "inviteId": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  }
                ],
                "description": "ID of the invite associated with this Curricula",
                "x-oapi-codegen-extra-tags": {
                  "db": "invite_id",
                  "json": "inviteId"
                }
              },
              "workspaceId": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  }
                ],
                "description": "ID of the workspace to which this Curricula belongs",
                "x-oapi-codegen-extra-tags": {
                  "db": "workspace_id",
                  "json": "workspaceId"
                }
              },
              "createdAt": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  }
                ],
                "description": "When the Curricula item was created",
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at",
                  "json": "createdAt"
                }
              },
              "updatedAt": {
                "allOf": [
                  {
                    "type": "string",
                    "format": "date-time",
                    "x-go-type-skip-optional-pointer": true
                  }
                ],
                "description": "When the Curricula was last updated",
                "x-go-type": "core.Time",
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at",
                  "json": "updatedAt"
                }
              },
              "deletedAt": {
                "allOf": [
                  {
                    "description": "Timestamp when the resource was deleted.",
                    "x-go-type": "NullTime",
                    "type": "string",
                    "format": "date-time",
                    "x-go-name": "DeletedAt",
                    "x-oapi-codegen-extra-tags": {
                      "db": "deleted_at",
                      "yaml": "deleted_at"
                    },
                    "x-go-type-skip-optional-pointer": true
                  }
                ],
                "x-go-type": "core.NullTime",
                "x-oapi-codegen-extra-tags": {
                  "db": "deleted_at",
                  "json": "deletedAt"
                }
              },
              "metadata": {
                "type": "object",
                "description": "Additional metadata about the Curricula",
                "additionalProperties": true,
                "x-go-type": "core.Map",
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "metadata",
                  "json": "metadata"
                },
                "oneOf": [
                  {
                    "x-go-type": "CurriculaMetadata",
                    "type": "object",
                    "properties": {
                      "title": {
                        "type": "string",
                        "description": "Title of the learning path",
                        "example": "Mastering Kubernetes for Engineers",
                        "maxLength": 500
                      },
                      "description": {
                        "type": "string",
                        "description": "Short description of the curricula",
                        "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                        "maxLength": 5000
                      },
                      "detailedDescription": {
                        "type": "string",
                        "description": "Detailed description of the curricula",
                        "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                        "maxLength": 500
                      },
                      "banner": {
                        "type": "string",
                        "format": "uri",
                        "nullable": true,
                        "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                        "example": "kubernetes-icon.svg"
                      },
                      "permalink": {
                        "type": "string",
                        "format": "uri",
                        "description": "Canonical URL for the learning path",
                        "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                      },
                      "certificate": {
                        "x-go-type": "Certificate",
                        "type": "object",
                        "required": [
                          "id",
                          "orgId",
                          "title",
                          "description",
                          "issuingAuthorities",
                          "issuedDate",
                          "recipientId",
                          "recipientName"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Unique identifier for the certificate",
                            "example": "550e8400-e29b-41d4-a716-446655440000",
                            "x-go-name": "ID",
                            "maxLength": 500,
                            "format": "uuid"
                          },
                          "orgId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "recipientId": {
                            "type": "string",
                            "description": "ID of the recipient (user) who received the certificate",
                            "example": "550e8400-e29b-41d4-a716-446655440001",
                            "maxLength": 500,
                            "format": "uuid"
                          },
                          "recipientName": {
                            "type": "string",
                            "description": "Name of the recipient (user) who received the certificate",
                            "example": "John Doe",
                            "maxLength": 500
                          },
                          "title": {
                            "type": "string",
                            "description": "Title of the certificate",
                            "example": "Kubernetes Expert Certification",
                            "maxLength": 500
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the certificate",
                            "example": "Awarded for successfully completing the Kubernetes Expert course",
                            "maxLength": 5000
                          },
                          "issuingAuthorities": {
                            "type": "array",
                            "items": {
                              "x-go-type": "CertificateIssuingAuthority",
                              "type": "object",
                              "required": [
                                "name",
                                "url"
                              ],
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "description": "Name of the issuing authority",
                                  "example": "Cloud Native Foundation",
                                  "minLength": 1,
                                  "maxLength": 255
                                },
                                "role": {
                                  "type": "string",
                                  "description": "Role of the issuing authority",
                                  "example": "COO",
                                  "maxLength": 500
                                },
                                "signatureUrl": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                  "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                }
                              }
                            },
                            "description": "List of issuing authorities for the certificate"
                          },
                          "issuedDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Date when the certificate was issued",
                            "example": "2023-10-01 12:00:00+00:00"
                          },
                          "expirationDate": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                            "example": "2025-10-01 12:00:00+00:00"
                          },
                          "expiresIn": {
                            "type": "integer",
                            "description": "Number of months after which the certificate expires",
                            "example": 24,
                            "minimum": 0
                          }
                        }
                      },
                      "children": {
                        "type": "array",
                        "description": "List of children items in the top-level curricula",
                        "items": {
                          "x-go-type": "ChildNode",
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Unique identifier for the course",
                              "example": "550e8400-e29b-41d4-a716-446655440002",
                              "x-go-name": "ID",
                              "x-oapi-codegen-extra-tags": {
                                "db": "id",
                                "json": "id"
                              },
                              "maxLength": 500,
                              "format": "uuid"
                            },
                            "title": {
                              "type": "string",
                              "description": "Title of the course",
                              "example": "Kubernetes Basics",
                              "maxLength": 500
                            },
                            "permalink": {
                              "type": "string",
                              "format": "uri",
                              "description": "URL to the course content",
                              "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                            },
                            "description": {
                              "type": "string",
                              "description": "Course description",
                              "example": "Learn the basics of Kubernetes",
                              "maxLength": 5000
                            },
                            "weight": {
                              "type": "number",
                              "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                              "example": "eg 1 , 2",
                              "minimum": 0
                            },
                            "banner": {
                              "type": "string",
                              "format": "uri",
                              "nullable": true,
                              "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                              "example": "kubernetes-icon.svg"
                            },
                            "type": {
                              "x-go-type": "ContentType",
                              "description": "Type of the content (e.g., learning-path, challenge, certification)",
                              "type": "string",
                              "enum": [
                                "learning-path",
                                "challenge",
                                "certification"
                              ]
                            },
                            "children": {
                              "type": "array",
                              "description": "List of child nodes (sub-courses or modules)",
                              "items": {
                                "type": "object",
                                "x-go-type": "ChildNode"
                              }
                            }
                          },
                          "required": [
                            "title",
                            "description",
                            "id",
                            "permalink"
                          ]
                        }
                      }
                    },
                    "required": [
                      "title",
                      "description",
                      "permalink"
                    ]
                  }
                ]
              }
            }
          },
          {
            "type": "object",
            "required": [
              "registrationCount"
            ],
            "properties": {
              "registrationCount": {
                "type": "number",
                "description": "Number of registrations associated with this curriculum.",
                "minimum": 0,
                "x-oapi-codegen-extra-tags": {
                  "db": "registration_count,omitempty",
                  "json": "registrationCount,omitempty"
                }
              }
            }
          }
        ]
      },
      "AcademyCurriculaListResponse": {
        "type": "object",
        "properties": {
          "total": {
            "type": "integer",
            "description": "Total number of Curricula",
            "example": 7,
            "minimum": 0
          },
          "data": {
            "type": "array",
            "items": {
              "x-go-type": "AcademyCurricula",
              "type": "object",
              "additionalProperties": false,
              "description": "AcademyCurricula entity schema.",
              "required": [
                "id",
                "type",
                "orgId",
                "visibility",
                "status",
                "slug",
                "createdAt",
                "updatedAt",
                "deletedAt",
                "metadata",
                "level"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Id of the Curricula",
                  "example": "923458-3490394-934893",
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id",
                    "json": "id"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "type": {
                  "x-go-type": "ContentType",
                  "x-oapi-codegen-extra-tags": {
                    "db": "type"
                  },
                  "type": "string",
                  "enum": [
                    "learning-path",
                    "challenge",
                    "certification"
                  ]
                },
                "orgId": {
                  "type": "string",
                  "description": "Organization ID that owns this learning path",
                  "example": "meshery",
                  "x-oapi-codegen-extra-tags": {
                    "db": "org_id",
                    "json": "orgId"
                  }
                },
                "visibility": {
                  "description": "Visibility of the Curricula",
                  "x-go-type": "Visibility",
                  "x-oapi-codegen-extra-tags": {
                    "db": "visibility",
                    "json": "visibility"
                  },
                  "type": "string",
                  "enum": [
                    "public",
                    "private"
                  ]
                },
                "status": {
                  "example": "ready",
                  "description": "Status of the Curricula",
                  "x-go-type": "Status",
                  "x-oapi-codegen-extra-tags": {
                    "db": "status",
                    "json": "status"
                  },
                  "type": "string",
                  "enum": [
                    "ready",
                    "archived",
                    "not_ready"
                  ]
                },
                "slug": {
                  "type": "string",
                  "description": "slug of the Curricula",
                  "example": "intro-kubernetes-course",
                  "maxLength": 500
                },
                "level": {
                  "description": "Level of the Curricula",
                  "x-go-type": "Level",
                  "x-oapi-codegen-extra-tags": {
                    "db": "level",
                    "json": "level"
                  },
                  "type": "string",
                  "enum": [
                    "beginner",
                    "intermediate",
                    "advanced"
                  ]
                },
                "badgeId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "ID of the badge to be awarded on completion of this curricula",
                  "x-go-type": "core.Uuid",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "badge_id",
                    "json": "badgeId"
                  }
                },
                "inviteId": {
                  "allOf": [
                    {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  ],
                  "description": "ID of the invite associated with this Curricula",
                  "x-oapi-codegen-extra-tags": {
                    "db": "invite_id",
                    "json": "inviteId"
                  }
                },
                "workspaceId": {
                  "allOf": [
                    {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    }
                  ],
                  "description": "ID of the workspace to which this Curricula belongs",
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId"
                  }
                },
                "createdAt": {
                  "allOf": [
                    {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  ],
                  "description": "When the Curricula item was created",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "json": "createdAt"
                  }
                },
                "updatedAt": {
                  "allOf": [
                    {
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  ],
                  "description": "When the Curricula was last updated",
                  "x-go-type": "core.Time",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "json": "updatedAt"
                  }
                },
                "deletedAt": {
                  "allOf": [
                    {
                      "description": "Timestamp when the resource was deleted.",
                      "x-go-type": "NullTime",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "DeletedAt",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at"
                      },
                      "x-go-type-skip-optional-pointer": true
                    }
                  ],
                  "x-go-type": "core.NullTime",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "json": "deletedAt"
                  }
                },
                "metadata": {
                  "type": "object",
                  "description": "Additional metadata about the Curricula",
                  "additionalProperties": true,
                  "x-go-type": "core.Map",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "metadata",
                    "json": "metadata"
                  },
                  "oneOf": [
                    {
                      "x-go-type": "CurriculaMetadata",
                      "type": "object",
                      "properties": {
                        "title": {
                          "type": "string",
                          "description": "Title of the learning path",
                          "example": "Mastering Kubernetes for Engineers",
                          "maxLength": 500
                        },
                        "description": {
                          "type": "string",
                          "description": "Short description of the curricula",
                          "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                          "maxLength": 5000
                        },
                        "detailedDescription": {
                          "type": "string",
                          "description": "Detailed description of the curricula",
                          "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                          "maxLength": 500
                        },
                        "banner": {
                          "type": "string",
                          "format": "uri",
                          "nullable": true,
                          "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                          "example": "kubernetes-icon.svg"
                        },
                        "permalink": {
                          "type": "string",
                          "format": "uri",
                          "description": "Canonical URL for the learning path",
                          "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                        },
                        "certificate": {
                          "x-go-type": "Certificate",
                          "type": "object",
                          "required": [
                            "id",
                            "orgId",
                            "title",
                            "description",
                            "issuingAuthorities",
                            "issuedDate",
                            "recipientId",
                            "recipientName"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Unique identifier for the certificate",
                              "example": "550e8400-e29b-41d4-a716-446655440000",
                              "x-go-name": "ID",
                              "maxLength": 500,
                              "format": "uuid"
                            },
                            "orgId": {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              }
                            },
                            "recipientId": {
                              "type": "string",
                              "description": "ID of the recipient (user) who received the certificate",
                              "example": "550e8400-e29b-41d4-a716-446655440001",
                              "maxLength": 500,
                              "format": "uuid"
                            },
                            "recipientName": {
                              "type": "string",
                              "description": "Name of the recipient (user) who received the certificate",
                              "example": "John Doe",
                              "maxLength": 500
                            },
                            "title": {
                              "type": "string",
                              "description": "Title of the certificate",
                              "example": "Kubernetes Expert Certification",
                              "maxLength": 500
                            },
                            "description": {
                              "type": "string",
                              "description": "Description of the certificate",
                              "example": "Awarded for successfully completing the Kubernetes Expert course",
                              "maxLength": 5000
                            },
                            "issuingAuthorities": {
                              "type": "array",
                              "items": {
                                "x-go-type": "CertificateIssuingAuthority",
                                "type": "object",
                                "required": [
                                  "name",
                                  "url"
                                ],
                                "properties": {
                                  "name": {
                                    "type": "string",
                                    "description": "Name of the issuing authority",
                                    "example": "Cloud Native Foundation",
                                    "minLength": 1,
                                    "maxLength": 255
                                  },
                                  "role": {
                                    "type": "string",
                                    "description": "Role of the issuing authority",
                                    "example": "COO",
                                    "maxLength": 500
                                  },
                                  "signatureUrl": {
                                    "type": "string",
                                    "format": "uri",
                                    "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                    "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                  }
                                }
                              },
                              "description": "List of issuing authorities for the certificate"
                            },
                            "issuedDate": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Date when the certificate was issued",
                              "example": "2023-10-01 12:00:00+00:00"
                            },
                            "expirationDate": {
                              "type": "string",
                              "format": "date-time",
                              "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                              "example": "2025-10-01 12:00:00+00:00"
                            },
                            "expiresIn": {
                              "type": "integer",
                              "description": "Number of months after which the certificate expires",
                              "example": 24,
                              "minimum": 0
                            }
                          }
                        },
                        "children": {
                          "type": "array",
                          "description": "List of children items in the top-level curricula",
                          "items": {
                            "x-go-type": "ChildNode",
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Unique identifier for the course",
                                "example": "550e8400-e29b-41d4-a716-446655440002",
                                "x-go-name": "ID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id",
                                  "json": "id"
                                },
                                "maxLength": 500,
                                "format": "uuid"
                              },
                              "title": {
                                "type": "string",
                                "description": "Title of the course",
                                "example": "Kubernetes Basics",
                                "maxLength": 500
                              },
                              "permalink": {
                                "type": "string",
                                "format": "uri",
                                "description": "URL to the course content",
                                "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                              },
                              "description": {
                                "type": "string",
                                "description": "Course description",
                                "example": "Learn the basics of Kubernetes",
                                "maxLength": 5000
                              },
                              "weight": {
                                "type": "number",
                                "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                "example": "eg 1 , 2",
                                "minimum": 0
                              },
                              "banner": {
                                "type": "string",
                                "format": "uri",
                                "nullable": true,
                                "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                "example": "kubernetes-icon.svg"
                              },
                              "type": {
                                "x-go-type": "ContentType",
                                "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                "type": "string",
                                "enum": [
                                  "learning-path",
                                  "challenge",
                                  "certification"
                                ]
                              },
                              "children": {
                                "type": "array",
                                "description": "List of child nodes (sub-courses or modules)",
                                "items": {
                                  "type": "object",
                                  "x-go-type": "ChildNode"
                                }
                              }
                            },
                            "required": [
                              "title",
                              "description",
                              "id",
                              "permalink"
                            ]
                          }
                        }
                      },
                      "required": [
                        "title",
                        "description",
                        "permalink"
                      ]
                    }
                  ]
                }
              }
            },
            "description": "The data of the academycurriculalistresponse."
          }
        },
        "required": [
          "total",
          "data"
        ]
      },
      "InstructorConsoleSummary": {
        "type": "object",
        "description": "Aggregate metrics for the instructor console, mirroring the deployed handler's InstructorConsoleSummary struct.\n",
        "properties": {
          "orgConfig": {
            "type": "object",
            "description": "Academy module configuration for the organization.",
            "properties": {
              "module": {
                "type": "string",
                "description": "Academy module assigned to the organization."
              },
              "version": {
                "type": "string",
                "description": "Version of the assigned academy module."
              }
            }
          },
          "totalLearners": {
            "type": "integer",
            "description": "Total distinct learners registered for the organization."
          },
          "totalActiveLearners": {
            "type": "integer",
            "description": "Learners with at least one active registration."
          },
          "curricula": {
            "type": "array",
            "description": "Per-content-type registration counts.",
            "items": {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string",
                  "description": "Academy content type."
                },
                "totalCount": {
                  "type": "integer",
                  "description": "Registrations for this content type."
                }
              }
            }
          },
          "registrationsSummary": {
            "type": "array",
            "description": "Per-status registration counts.",
            "items": {
              "type": "object",
              "properties": {
                "status": {
                  "type": "string",
                  "description": "Registration status."
                },
                "totalCount": {
                  "type": "integer",
                  "description": "Registrations in this status."
                }
              }
            }
          },
          "testsSummary": {
            "type": "object",
            "description": "Aggregate test outcomes across the organization.",
            "properties": {
              "totalPassed": {
                "type": "integer"
              },
              "totalFailed": {
                "type": "integer"
              },
              "totalAttempts": {
                "type": "integer"
              }
            }
          },
          "tests": {
            "type": "array",
            "description": "Per-test outcome counts.",
            "items": {
              "type": "object",
              "properties": {
                "test": {
                  "x-generate-db-helpers": true,
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "orgId",
                    "description",
                    "slug",
                    "relPermalink",
                    "permalink",
                    "type",
                    "section",
                    "layout",
                    "date",
                    "final",
                    "lastmod",
                    "draft",
                    "filePath",
                    "passPercentage",
                    "timeLimit",
                    "maxAttempts",
                    "questions",
                    "totalQuestions",
                    "totalQuestionsInBank",
                    "totalQuestionSets",
                    "totalMarks",
                    "prerequisites",
                    "nextPage"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "json": "id"
                      },
                      "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                      "example": "corporate-sustainability",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "orgId": {
                      "type": "string",
                      "description": "Organization ID that owns this quiz",
                      "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "final": {
                      "type": "boolean",
                      "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                      "example": true
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the quiz.",
                      "maxLength": 500
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the quiz.",
                      "maxLength": 5000
                    },
                    "slug": {
                      "type": "string",
                      "description": "The slug of the quiz.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the quiz.",
                      "maxLength": 500
                    },
                    "permalink": {
                      "type": "string",
                      "description": "The permalink of the quiz.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    },
                    "section": {
                      "type": "string",
                      "description": "The section of the quiz.",
                      "maxLength": 500
                    },
                    "layout": {
                      "type": "string",
                      "description": "The layout of the quiz.",
                      "maxLength": 500
                    },
                    "date": {
                      "type": "string",
                      "format": "date",
                      "description": "The date of the quiz."
                    },
                    "lastmod": {
                      "type": "string",
                      "format": "date",
                      "description": "The lastmod of the quiz."
                    },
                    "draft": {
                      "type": "boolean",
                      "description": "The draft of the quiz."
                    },
                    "filePath": {
                      "type": "string",
                      "description": "The file path of the quiz.",
                      "maxLength": 500
                    },
                    "passPercentage": {
                      "type": "number",
                      "format": "float",
                      "description": "The pass percentage of the quiz.",
                      "minimum": 0
                    },
                    "timeLimit": {
                      "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                      "oneOf": [
                        {
                          "type": "integer",
                          "minimum": 0
                        },
                        {
                          "type": "string"
                        }
                      ],
                      "x-go-type": "QuizTimeLimit",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "maxAttempts": {
                      "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                      "type": "integer",
                      "minimum": 0
                    },
                    "questions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Question",
                        "type": "object",
                        "required": [
                          "id",
                          "text",
                          "type",
                          "marks",
                          "options",
                          "correctAnswer"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                            "example": "q1",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "text": {
                            "type": "string",
                            "description": "The text of the question.",
                            "maxLength": 500
                          },
                          "type": {
                            "x-go-type": "QuestionType",
                            "type": "string",
                            "x-enum-varnames": [
                              "QuestionTypeMultipleAnswers",
                              "QuestionTypeSingleAnswer",
                              "QuestionTypeShortAnswer",
                              "QuestionTypeEssay"
                            ],
                            "enum": [
                              "multiple-answers",
                              "single-answer",
                              "short-answer",
                              "essay"
                            ]
                          },
                          "marks": {
                            "type": "integer",
                            "description": "The marks of the question.",
                            "minimum": 0
                          },
                          "multipleAnswers": {
                            "type": "boolean",
                            "description": "The multiple answers of the question."
                          },
                          "options": {
                            "type": "array",
                            "items": {
                              "x-go-type": "QuestionOption",
                              "type": "object",
                              "required": [
                                "id",
                                "text",
                                "isCorrect"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                  "example": "a",
                                  "maxLength": 500,
                                  "x-id-format": "external"
                                },
                                "text": {
                                  "type": "string",
                                  "description": "The text of the questionoption.",
                                  "maxLength": 500
                                },
                                "isCorrect": {
                                  "type": "boolean",
                                  "description": "The is correct of the questionoption."
                                }
                              }
                            },
                            "description": "The options of the question."
                          },
                          "correctAnswer": {
                            "type": "string",
                            "description": "The correct answer of the question.",
                            "maxLength": 500
                          }
                        }
                      },
                      "description": "The questions of the quiz."
                    },
                    "totalQuestions": {
                      "type": "integer",
                      "description": "The total questions of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionsInBank": {
                      "type": "integer",
                      "description": "The total questions in bank of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionSets": {
                      "type": "integer",
                      "description": "The total question sets of the quiz.",
                      "minimum": 0
                    },
                    "totalMarks": {
                      "type": "integer",
                      "description": "The total marks of the quiz.",
                      "minimum": 0
                    },
                    "prerequisites": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Parent",
                        "type": "object",
                        "required": [
                          "id",
                          "title",
                          "relPermalink",
                          "type"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                            "example": "introduction-to-devops-and-sre",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "title": {
                            "type": "string",
                            "description": "The title of the parent.",
                            "maxLength": 500
                          },
                          "relPermalink": {
                            "type": "string",
                            "description": "The rel permalink of the parent.",
                            "maxLength": 500
                          },
                          "type": {
                            "type": "string",
                            "description": "Type of the resource.",
                            "maxLength": 255
                          }
                        }
                      },
                      "description": "The prerequisites of the quiz."
                    },
                    "parent": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    },
                    "nextPage": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    }
                  },
                  "description": "The test the counts refer to."
                },
                "passed": {
                  "type": "integer"
                },
                "failed": {
                  "type": "integer"
                },
                "attempts": {
                  "type": "integer"
                }
              }
            }
          },
          "curriculaList": {
            "type": "object",
            "properties": {
              "total": {
                "type": "integer",
                "description": "Total number of Curricula",
                "example": 7,
                "minimum": 0
              },
              "data": {
                "type": "array",
                "items": {
                  "x-go-type": "AcademyCurriculaWithMetrics",
                  "x-go-type-skip-optional-pointer": true,
                  "allOf": [
                    {
                      "type": "object",
                      "additionalProperties": false,
                      "description": "AcademyCurricula entity schema.",
                      "required": [
                        "id",
                        "type",
                        "orgId",
                        "visibility",
                        "status",
                        "slug",
                        "createdAt",
                        "updatedAt",
                        "deletedAt",
                        "metadata",
                        "level"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Id of the Curricula",
                          "example": "923458-3490394-934893",
                          "x-go-name": "ID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "id",
                            "json": "id"
                          },
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "type": {
                          "x-go-type": "ContentType",
                          "x-oapi-codegen-extra-tags": {
                            "db": "type"
                          },
                          "type": "string",
                          "enum": [
                            "learning-path",
                            "challenge",
                            "certification"
                          ]
                        },
                        "orgId": {
                          "type": "string",
                          "description": "Organization ID that owns this learning path",
                          "example": "meshery",
                          "x-oapi-codegen-extra-tags": {
                            "db": "org_id",
                            "json": "orgId"
                          }
                        },
                        "visibility": {
                          "description": "Visibility of the Curricula",
                          "x-go-type": "Visibility",
                          "x-oapi-codegen-extra-tags": {
                            "db": "visibility",
                            "json": "visibility"
                          },
                          "type": "string",
                          "enum": [
                            "public",
                            "private"
                          ]
                        },
                        "status": {
                          "example": "ready",
                          "description": "Status of the Curricula",
                          "x-go-type": "Status",
                          "x-oapi-codegen-extra-tags": {
                            "db": "status",
                            "json": "status"
                          },
                          "type": "string",
                          "enum": [
                            "ready",
                            "archived",
                            "not_ready"
                          ]
                        },
                        "slug": {
                          "type": "string",
                          "description": "slug of the Curricula",
                          "example": "intro-kubernetes-course",
                          "maxLength": 500
                        },
                        "level": {
                          "description": "Level of the Curricula",
                          "x-go-type": "Level",
                          "x-oapi-codegen-extra-tags": {
                            "db": "level",
                            "json": "level"
                          },
                          "type": "string",
                          "enum": [
                            "beginner",
                            "intermediate",
                            "advanced"
                          ]
                        },
                        "badgeId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "ID of the badge to be awarded on completion of this curricula",
                          "x-go-type": "core.Uuid",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "badge_id",
                            "json": "badgeId"
                          }
                        },
                        "inviteId": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              }
                            }
                          ],
                          "description": "ID of the invite associated with this Curricula",
                          "x-oapi-codegen-extra-tags": {
                            "db": "invite_id",
                            "json": "inviteId"
                          }
                        },
                        "workspaceId": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "uuid",
                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                              "x-go-type": "uuid.UUID",
                              "x-go-type-import": {
                                "path": "github.com/gofrs/uuid"
                              }
                            }
                          ],
                          "description": "ID of the workspace to which this Curricula belongs",
                          "x-oapi-codegen-extra-tags": {
                            "db": "workspace_id",
                            "json": "workspaceId"
                          }
                        },
                        "createdAt": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "date-time",
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "description": "When the Curricula item was created",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at",
                            "json": "createdAt"
                          }
                        },
                        "updatedAt": {
                          "allOf": [
                            {
                              "type": "string",
                              "format": "date-time",
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "description": "When the Curricula was last updated",
                          "x-go-type": "core.Time",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at",
                            "json": "updatedAt"
                          }
                        },
                        "deletedAt": {
                          "allOf": [
                            {
                              "description": "Timestamp when the resource was deleted.",
                              "x-go-type": "NullTime",
                              "type": "string",
                              "format": "date-time",
                              "x-go-name": "DeletedAt",
                              "x-oapi-codegen-extra-tags": {
                                "db": "deleted_at",
                                "yaml": "deleted_at"
                              },
                              "x-go-type-skip-optional-pointer": true
                            }
                          ],
                          "x-go-type": "core.NullTime",
                          "x-oapi-codegen-extra-tags": {
                            "db": "deleted_at",
                            "json": "deletedAt"
                          }
                        },
                        "metadata": {
                          "type": "object",
                          "description": "Additional metadata about the Curricula",
                          "additionalProperties": true,
                          "x-go-type": "core.Map",
                          "x-go-type-skip-optional-pointer": true,
                          "x-oapi-codegen-extra-tags": {
                            "db": "metadata",
                            "json": "metadata"
                          },
                          "oneOf": [
                            {
                              "x-go-type": "CurriculaMetadata",
                              "type": "object",
                              "properties": {
                                "title": {
                                  "type": "string",
                                  "description": "Title of the learning path",
                                  "example": "Mastering Kubernetes for Engineers",
                                  "maxLength": 500
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Short description of the curricula",
                                  "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                                  "maxLength": 5000
                                },
                                "detailedDescription": {
                                  "type": "string",
                                  "description": "Detailed description of the curricula",
                                  "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                                  "maxLength": 500
                                },
                                "banner": {
                                  "type": "string",
                                  "format": "uri",
                                  "nullable": true,
                                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                  "example": "kubernetes-icon.svg"
                                },
                                "permalink": {
                                  "type": "string",
                                  "format": "uri",
                                  "description": "Canonical URL for the learning path",
                                  "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                                },
                                "certificate": {
                                  "x-go-type": "Certificate",
                                  "type": "object",
                                  "required": [
                                    "id",
                                    "orgId",
                                    "title",
                                    "description",
                                    "issuingAuthorities",
                                    "issuedDate",
                                    "recipientId",
                                    "recipientName"
                                  ],
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "description": "Unique identifier for the certificate",
                                      "example": "550e8400-e29b-41d4-a716-446655440000",
                                      "x-go-name": "ID",
                                      "maxLength": 500,
                                      "format": "uuid"
                                    },
                                    "orgId": {
                                      "type": "string",
                                      "format": "uuid",
                                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                      "x-go-type": "uuid.UUID",
                                      "x-go-type-import": {
                                        "path": "github.com/gofrs/uuid"
                                      }
                                    },
                                    "recipientId": {
                                      "type": "string",
                                      "description": "ID of the recipient (user) who received the certificate",
                                      "example": "550e8400-e29b-41d4-a716-446655440001",
                                      "maxLength": 500,
                                      "format": "uuid"
                                    },
                                    "recipientName": {
                                      "type": "string",
                                      "description": "Name of the recipient (user) who received the certificate",
                                      "example": "John Doe",
                                      "maxLength": 500
                                    },
                                    "title": {
                                      "type": "string",
                                      "description": "Title of the certificate",
                                      "example": "Kubernetes Expert Certification",
                                      "maxLength": 500
                                    },
                                    "description": {
                                      "type": "string",
                                      "description": "Description of the certificate",
                                      "example": "Awarded for successfully completing the Kubernetes Expert course",
                                      "maxLength": 5000
                                    },
                                    "issuingAuthorities": {
                                      "type": "array",
                                      "items": {
                                        "x-go-type": "CertificateIssuingAuthority",
                                        "type": "object",
                                        "required": [
                                          "name",
                                          "url"
                                        ],
                                        "properties": {
                                          "name": {
                                            "type": "string",
                                            "description": "Name of the issuing authority",
                                            "example": "Cloud Native Foundation",
                                            "minLength": 1,
                                            "maxLength": 255
                                          },
                                          "role": {
                                            "type": "string",
                                            "description": "Role of the issuing authority",
                                            "example": "COO",
                                            "maxLength": 500
                                          },
                                          "signatureUrl": {
                                            "type": "string",
                                            "format": "uri",
                                            "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                            "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                          }
                                        }
                                      },
                                      "description": "List of issuing authorities for the certificate"
                                    },
                                    "issuedDate": {
                                      "type": "string",
                                      "format": "date-time",
                                      "description": "Date when the certificate was issued",
                                      "example": "2023-10-01 12:00:00+00:00"
                                    },
                                    "expirationDate": {
                                      "type": "string",
                                      "format": "date-time",
                                      "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                      "example": "2025-10-01 12:00:00+00:00"
                                    },
                                    "expiresIn": {
                                      "type": "integer",
                                      "description": "Number of months after which the certificate expires",
                                      "example": 24,
                                      "minimum": 0
                                    }
                                  }
                                },
                                "children": {
                                  "type": "array",
                                  "description": "List of children items in the top-level curricula",
                                  "items": {
                                    "x-go-type": "ChildNode",
                                    "type": "object",
                                    "properties": {
                                      "id": {
                                        "type": "string",
                                        "description": "Unique identifier for the course",
                                        "example": "550e8400-e29b-41d4-a716-446655440002",
                                        "x-go-name": "ID",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "id",
                                          "json": "id"
                                        },
                                        "maxLength": 500,
                                        "format": "uuid"
                                      },
                                      "title": {
                                        "type": "string",
                                        "description": "Title of the course",
                                        "example": "Kubernetes Basics",
                                        "maxLength": 500
                                      },
                                      "permalink": {
                                        "type": "string",
                                        "format": "uri",
                                        "description": "URL to the course content",
                                        "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                      },
                                      "description": {
                                        "type": "string",
                                        "description": "Course description",
                                        "example": "Learn the basics of Kubernetes",
                                        "maxLength": 5000
                                      },
                                      "weight": {
                                        "type": "number",
                                        "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                        "example": "eg 1 , 2",
                                        "minimum": 0
                                      },
                                      "banner": {
                                        "type": "string",
                                        "format": "uri",
                                        "nullable": true,
                                        "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                        "example": "kubernetes-icon.svg"
                                      },
                                      "type": {
                                        "x-go-type": "ContentType",
                                        "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                        "type": "string",
                                        "enum": [
                                          "learning-path",
                                          "challenge",
                                          "certification"
                                        ]
                                      },
                                      "children": {
                                        "type": "array",
                                        "description": "List of child nodes (sub-courses or modules)",
                                        "items": {
                                          "type": "object",
                                          "x-go-type": "ChildNode"
                                        }
                                      }
                                    },
                                    "required": [
                                      "title",
                                      "description",
                                      "id",
                                      "permalink"
                                    ]
                                  }
                                }
                              },
                              "required": [
                                "title",
                                "description",
                                "permalink"
                              ]
                            }
                          ]
                        }
                      }
                    },
                    {
                      "type": "object",
                      "required": [
                        "registrationCount"
                      ],
                      "properties": {
                        "registrationCount": {
                          "type": "number",
                          "description": "Number of registrations associated with this curriculum.",
                          "minimum": 0,
                          "x-oapi-codegen-extra-tags": {
                            "db": "registration_count,omitempty",
                            "json": "registrationCount,omitempty"
                          }
                        }
                      }
                    }
                  ]
                },
                "description": "The data of the academycurriculawithmetricslistresponse."
              }
            },
            "required": [
              "total",
              "data"
            ],
            "description": "Curricula with metrics for the organization."
          }
        }
      },
      "AcademyCurriculaWithMetricsListResponse": {
        "type": "object",
        "properties": {
          "total": {
            "type": "integer",
            "description": "Total number of Curricula",
            "example": 7,
            "minimum": 0
          },
          "data": {
            "type": "array",
            "items": {
              "x-go-type": "AcademyCurriculaWithMetrics",
              "x-go-type-skip-optional-pointer": true,
              "allOf": [
                {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "AcademyCurricula entity schema.",
                  "required": [
                    "id",
                    "type",
                    "orgId",
                    "visibility",
                    "status",
                    "slug",
                    "createdAt",
                    "updatedAt",
                    "deletedAt",
                    "metadata",
                    "level"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Id of the Curricula",
                      "example": "923458-3490394-934893",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "json": "id"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "type": {
                      "x-go-type": "ContentType",
                      "x-oapi-codegen-extra-tags": {
                        "db": "type"
                      },
                      "type": "string",
                      "enum": [
                        "learning-path",
                        "challenge",
                        "certification"
                      ]
                    },
                    "orgId": {
                      "type": "string",
                      "description": "Organization ID that owns this learning path",
                      "example": "meshery",
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      }
                    },
                    "visibility": {
                      "description": "Visibility of the Curricula",
                      "x-go-type": "Visibility",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility",
                        "json": "visibility"
                      },
                      "type": "string",
                      "enum": [
                        "public",
                        "private"
                      ]
                    },
                    "status": {
                      "example": "ready",
                      "description": "Status of the Curricula",
                      "x-go-type": "Status",
                      "x-oapi-codegen-extra-tags": {
                        "db": "status",
                        "json": "status"
                      },
                      "type": "string",
                      "enum": [
                        "ready",
                        "archived",
                        "not_ready"
                      ]
                    },
                    "slug": {
                      "type": "string",
                      "description": "slug of the Curricula",
                      "example": "intro-kubernetes-course",
                      "maxLength": 500
                    },
                    "level": {
                      "description": "Level of the Curricula",
                      "x-go-type": "Level",
                      "x-oapi-codegen-extra-tags": {
                        "db": "level",
                        "json": "level"
                      },
                      "type": "string",
                      "enum": [
                        "beginner",
                        "intermediate",
                        "advanced"
                      ]
                    },
                    "badgeId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of the badge to be awarded on completion of this curricula",
                      "x-go-type": "core.Uuid",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "badge_id",
                        "json": "badgeId"
                      }
                    },
                    "inviteId": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      ],
                      "description": "ID of the invite associated with this Curricula",
                      "x-oapi-codegen-extra-tags": {
                        "db": "invite_id",
                        "json": "inviteId"
                      }
                    },
                    "workspaceId": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        }
                      ],
                      "description": "ID of the workspace to which this Curricula belongs",
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId"
                      }
                    },
                    "createdAt": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "description": "When the Curricula item was created",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      }
                    },
                    "updatedAt": {
                      "allOf": [
                        {
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "description": "When the Curricula was last updated",
                      "x-go-type": "core.Time",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      }
                    },
                    "deletedAt": {
                      "allOf": [
                        {
                          "description": "Timestamp when the resource was deleted.",
                          "x-go-type": "NullTime",
                          "type": "string",
                          "format": "date-time",
                          "x-go-name": "DeletedAt",
                          "x-oapi-codegen-extra-tags": {
                            "db": "deleted_at",
                            "yaml": "deleted_at"
                          },
                          "x-go-type-skip-optional-pointer": true
                        }
                      ],
                      "x-go-type": "core.NullTime",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Additional metadata about the Curricula",
                      "additionalProperties": true,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      },
                      "oneOf": [
                        {
                          "x-go-type": "CurriculaMetadata",
                          "type": "object",
                          "properties": {
                            "title": {
                              "type": "string",
                              "description": "Title of the learning path",
                              "example": "Mastering Kubernetes for Engineers",
                              "maxLength": 500
                            },
                            "description": {
                              "type": "string",
                              "description": "Short description of the curricula",
                              "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
                              "maxLength": 5000
                            },
                            "detailedDescription": {
                              "type": "string",
                              "description": "Detailed description of the curricula",
                              "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
                              "maxLength": 500
                            },
                            "banner": {
                              "type": "string",
                              "format": "uri",
                              "nullable": true,
                              "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                              "example": "kubernetes-icon.svg"
                            },
                            "permalink": {
                              "type": "string",
                              "format": "uri",
                              "description": "Canonical URL for the learning path",
                              "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
                            },
                            "certificate": {
                              "x-go-type": "Certificate",
                              "type": "object",
                              "required": [
                                "id",
                                "orgId",
                                "title",
                                "description",
                                "issuingAuthorities",
                                "issuedDate",
                                "recipientId",
                                "recipientName"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "Unique identifier for the certificate",
                                  "example": "550e8400-e29b-41d4-a716-446655440000",
                                  "x-go-name": "ID",
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "orgId": {
                                  "type": "string",
                                  "format": "uuid",
                                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                  "x-go-type": "uuid.UUID",
                                  "x-go-type-import": {
                                    "path": "github.com/gofrs/uuid"
                                  }
                                },
                                "recipientId": {
                                  "type": "string",
                                  "description": "ID of the recipient (user) who received the certificate",
                                  "example": "550e8400-e29b-41d4-a716-446655440001",
                                  "maxLength": 500,
                                  "format": "uuid"
                                },
                                "recipientName": {
                                  "type": "string",
                                  "description": "Name of the recipient (user) who received the certificate",
                                  "example": "John Doe",
                                  "maxLength": 500
                                },
                                "title": {
                                  "type": "string",
                                  "description": "Title of the certificate",
                                  "example": "Kubernetes Expert Certification",
                                  "maxLength": 500
                                },
                                "description": {
                                  "type": "string",
                                  "description": "Description of the certificate",
                                  "example": "Awarded for successfully completing the Kubernetes Expert course",
                                  "maxLength": 5000
                                },
                                "issuingAuthorities": {
                                  "type": "array",
                                  "items": {
                                    "x-go-type": "CertificateIssuingAuthority",
                                    "type": "object",
                                    "required": [
                                      "name",
                                      "url"
                                    ],
                                    "properties": {
                                      "name": {
                                        "type": "string",
                                        "description": "Name of the issuing authority",
                                        "example": "Cloud Native Foundation",
                                        "minLength": 1,
                                        "maxLength": 255
                                      },
                                      "role": {
                                        "type": "string",
                                        "description": "Role of the issuing authority",
                                        "example": "COO",
                                        "maxLength": 500
                                      },
                                      "signatureUrl": {
                                        "type": "string",
                                        "format": "uri",
                                        "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                                        "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                                      }
                                    }
                                  },
                                  "description": "List of issuing authorities for the certificate"
                                },
                                "issuedDate": {
                                  "type": "string",
                                  "format": "date-time",
                                  "description": "Date when the certificate was issued",
                                  "example": "2023-10-01 12:00:00+00:00"
                                },
                                "expirationDate": {
                                  "type": "string",
                                  "format": "date-time",
                                  "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                                  "example": "2025-10-01 12:00:00+00:00"
                                },
                                "expiresIn": {
                                  "type": "integer",
                                  "description": "Number of months after which the certificate expires",
                                  "example": 24,
                                  "minimum": 0
                                }
                              }
                            },
                            "children": {
                              "type": "array",
                              "description": "List of children items in the top-level curricula",
                              "items": {
                                "x-go-type": "ChildNode",
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "description": "Unique identifier for the course",
                                    "example": "550e8400-e29b-41d4-a716-446655440002",
                                    "x-go-name": "ID",
                                    "x-oapi-codegen-extra-tags": {
                                      "db": "id",
                                      "json": "id"
                                    },
                                    "maxLength": 500,
                                    "format": "uuid"
                                  },
                                  "title": {
                                    "type": "string",
                                    "description": "Title of the course",
                                    "example": "Kubernetes Basics",
                                    "maxLength": 500
                                  },
                                  "permalink": {
                                    "type": "string",
                                    "format": "uri",
                                    "description": "URL to the course content",
                                    "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                                  },
                                  "description": {
                                    "type": "string",
                                    "description": "Course description",
                                    "example": "Learn the basics of Kubernetes",
                                    "maxLength": 5000
                                  },
                                  "weight": {
                                    "type": "number",
                                    "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                                    "example": "eg 1 , 2",
                                    "minimum": 0
                                  },
                                  "banner": {
                                    "type": "string",
                                    "format": "uri",
                                    "nullable": true,
                                    "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                                    "example": "kubernetes-icon.svg"
                                  },
                                  "type": {
                                    "x-go-type": "ContentType",
                                    "description": "Type of the content (e.g., learning-path, challenge, certification)",
                                    "type": "string",
                                    "enum": [
                                      "learning-path",
                                      "challenge",
                                      "certification"
                                    ]
                                  },
                                  "children": {
                                    "type": "array",
                                    "description": "List of child nodes (sub-courses or modules)",
                                    "items": {
                                      "type": "object",
                                      "x-go-type": "ChildNode"
                                    }
                                  }
                                },
                                "required": [
                                  "title",
                                  "description",
                                  "id",
                                  "permalink"
                                ]
                              }
                            }
                          },
                          "required": [
                            "title",
                            "description",
                            "permalink"
                          ]
                        }
                      ]
                    }
                  }
                },
                {
                  "type": "object",
                  "required": [
                    "registrationCount"
                  ],
                  "properties": {
                    "registrationCount": {
                      "type": "number",
                      "description": "Number of registrations associated with this curriculum.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "registration_count,omitempty",
                        "json": "registrationCount,omitempty"
                      }
                    }
                  }
                }
              ]
            },
            "description": "The data of the academycurriculawithmetricslistresponse."
          }
        },
        "required": [
          "total",
          "data"
        ]
      },
      "ChallengeMetadata": {
        "x-go-type": "CurriculaMetadata",
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "description": "Title of the learning path",
            "example": "Mastering Kubernetes for Engineers",
            "maxLength": 500
          },
          "description": {
            "type": "string",
            "description": "Short description of the curricula",
            "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
            "maxLength": 5000
          },
          "detailedDescription": {
            "type": "string",
            "description": "Detailed description of the curricula",
            "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
            "maxLength": 500
          },
          "banner": {
            "type": "string",
            "format": "uri",
            "nullable": true,
            "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
            "example": "kubernetes-icon.svg"
          },
          "permalink": {
            "type": "string",
            "format": "uri",
            "description": "Canonical URL for the learning path",
            "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
          },
          "certificate": {
            "x-go-type": "Certificate",
            "type": "object",
            "required": [
              "id",
              "orgId",
              "title",
              "description",
              "issuingAuthorities",
              "issuedDate",
              "recipientId",
              "recipientName"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Unique identifier for the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440000",
                "x-go-name": "ID",
                "maxLength": 500,
                "format": "uuid"
              },
              "orgId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "recipientId": {
                "type": "string",
                "description": "ID of the recipient (user) who received the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440001",
                "maxLength": 500,
                "format": "uuid"
              },
              "recipientName": {
                "type": "string",
                "description": "Name of the recipient (user) who received the certificate",
                "example": "John Doe",
                "maxLength": 500
              },
              "title": {
                "type": "string",
                "description": "Title of the certificate",
                "example": "Kubernetes Expert Certification",
                "maxLength": 500
              },
              "description": {
                "type": "string",
                "description": "Description of the certificate",
                "example": "Awarded for successfully completing the Kubernetes Expert course",
                "maxLength": 5000
              },
              "issuingAuthorities": {
                "type": "array",
                "items": {
                  "x-go-type": "CertificateIssuingAuthority",
                  "type": "object",
                  "required": [
                    "name",
                    "url"
                  ],
                  "properties": {
                    "name": {
                      "type": "string",
                      "description": "Name of the issuing authority",
                      "example": "Cloud Native Foundation",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "role": {
                      "type": "string",
                      "description": "Role of the issuing authority",
                      "example": "COO",
                      "maxLength": 500
                    },
                    "signatureUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                      "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                    }
                  }
                },
                "description": "List of issuing authorities for the certificate"
              },
              "issuedDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate was issued",
                "example": "2023-10-01 12:00:00+00:00"
              },
              "expirationDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                "example": "2025-10-01 12:00:00+00:00"
              },
              "expiresIn": {
                "type": "integer",
                "description": "Number of months after which the certificate expires",
                "example": 24,
                "minimum": 0
              }
            }
          },
          "children": {
            "type": "array",
            "description": "List of children items in the top-level curricula",
            "items": {
              "x-go-type": "ChildNode",
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique identifier for the course",
                  "example": "550e8400-e29b-41d4-a716-446655440002",
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id",
                    "json": "id"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "title": {
                  "type": "string",
                  "description": "Title of the course",
                  "example": "Kubernetes Basics",
                  "maxLength": 500
                },
                "permalink": {
                  "type": "string",
                  "format": "uri",
                  "description": "URL to the course content",
                  "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                },
                "description": {
                  "type": "string",
                  "description": "Course description",
                  "example": "Learn the basics of Kubernetes",
                  "maxLength": 5000
                },
                "weight": {
                  "type": "number",
                  "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                  "example": "eg 1 , 2",
                  "minimum": 0
                },
                "banner": {
                  "type": "string",
                  "format": "uri",
                  "nullable": true,
                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                  "example": "kubernetes-icon.svg"
                },
                "type": {
                  "x-go-type": "ContentType",
                  "description": "Type of the content (e.g., learning-path, challenge, certification)",
                  "type": "string",
                  "enum": [
                    "learning-path",
                    "challenge",
                    "certification"
                  ]
                },
                "children": {
                  "type": "array",
                  "description": "List of child nodes (sub-courses or modules)",
                  "items": {
                    "type": "object",
                    "x-go-type": "ChildNode"
                  }
                }
              },
              "required": [
                "title",
                "description",
                "id",
                "permalink"
              ]
            }
          }
        },
        "required": [
          "title",
          "description",
          "permalink"
        ]
      },
      "LearningPathMetadata": {
        "x-go-type": "CurriculaMetadata",
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "description": "Title of the learning path",
            "example": "Mastering Kubernetes for Engineers",
            "maxLength": 500
          },
          "description": {
            "type": "string",
            "description": "Short description of the curricula",
            "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
            "maxLength": 5000
          },
          "detailedDescription": {
            "type": "string",
            "description": "Detailed description of the curricula",
            "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
            "maxLength": 500
          },
          "banner": {
            "type": "string",
            "format": "uri",
            "nullable": true,
            "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
            "example": "kubernetes-icon.svg"
          },
          "permalink": {
            "type": "string",
            "format": "uri",
            "description": "Canonical URL for the learning path",
            "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
          },
          "certificate": {
            "x-go-type": "Certificate",
            "type": "object",
            "required": [
              "id",
              "orgId",
              "title",
              "description",
              "issuingAuthorities",
              "issuedDate",
              "recipientId",
              "recipientName"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Unique identifier for the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440000",
                "x-go-name": "ID",
                "maxLength": 500,
                "format": "uuid"
              },
              "orgId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "recipientId": {
                "type": "string",
                "description": "ID of the recipient (user) who received the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440001",
                "maxLength": 500,
                "format": "uuid"
              },
              "recipientName": {
                "type": "string",
                "description": "Name of the recipient (user) who received the certificate",
                "example": "John Doe",
                "maxLength": 500
              },
              "title": {
                "type": "string",
                "description": "Title of the certificate",
                "example": "Kubernetes Expert Certification",
                "maxLength": 500
              },
              "description": {
                "type": "string",
                "description": "Description of the certificate",
                "example": "Awarded for successfully completing the Kubernetes Expert course",
                "maxLength": 5000
              },
              "issuingAuthorities": {
                "type": "array",
                "items": {
                  "x-go-type": "CertificateIssuingAuthority",
                  "type": "object",
                  "required": [
                    "name",
                    "url"
                  ],
                  "properties": {
                    "name": {
                      "type": "string",
                      "description": "Name of the issuing authority",
                      "example": "Cloud Native Foundation",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "role": {
                      "type": "string",
                      "description": "Role of the issuing authority",
                      "example": "COO",
                      "maxLength": 500
                    },
                    "signatureUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                      "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                    }
                  }
                },
                "description": "List of issuing authorities for the certificate"
              },
              "issuedDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate was issued",
                "example": "2023-10-01 12:00:00+00:00"
              },
              "expirationDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                "example": "2025-10-01 12:00:00+00:00"
              },
              "expiresIn": {
                "type": "integer",
                "description": "Number of months after which the certificate expires",
                "example": 24,
                "minimum": 0
              }
            }
          },
          "children": {
            "type": "array",
            "description": "List of children items in the top-level curricula",
            "items": {
              "x-go-type": "ChildNode",
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique identifier for the course",
                  "example": "550e8400-e29b-41d4-a716-446655440002",
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id",
                    "json": "id"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "title": {
                  "type": "string",
                  "description": "Title of the course",
                  "example": "Kubernetes Basics",
                  "maxLength": 500
                },
                "permalink": {
                  "type": "string",
                  "format": "uri",
                  "description": "URL to the course content",
                  "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                },
                "description": {
                  "type": "string",
                  "description": "Course description",
                  "example": "Learn the basics of Kubernetes",
                  "maxLength": 5000
                },
                "weight": {
                  "type": "number",
                  "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                  "example": "eg 1 , 2",
                  "minimum": 0
                },
                "banner": {
                  "type": "string",
                  "format": "uri",
                  "nullable": true,
                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                  "example": "kubernetes-icon.svg"
                },
                "type": {
                  "x-go-type": "ContentType",
                  "description": "Type of the content (e.g., learning-path, challenge, certification)",
                  "type": "string",
                  "enum": [
                    "learning-path",
                    "challenge",
                    "certification"
                  ]
                },
                "children": {
                  "type": "array",
                  "description": "List of child nodes (sub-courses or modules)",
                  "items": {
                    "type": "object",
                    "x-go-type": "ChildNode"
                  }
                }
              },
              "required": [
                "title",
                "description",
                "id",
                "permalink"
              ]
            }
          }
        },
        "required": [
          "title",
          "description",
          "permalink"
        ]
      },
      "CertificateIssuingAuthority": {
        "type": "object",
        "required": [
          "name",
          "url"
        ],
        "properties": {
          "name": {
            "type": "string",
            "description": "Name of the issuing authority",
            "example": "Cloud Native Foundation",
            "minLength": 1,
            "maxLength": 255
          },
          "role": {
            "type": "string",
            "description": "Role of the issuing authority",
            "example": "COO",
            "maxLength": 500
          },
          "signatureUrl": {
            "type": "string",
            "format": "uri",
            "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
            "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
          }
        }
      },
      "Certificate": {
        "type": "object",
        "required": [
          "id",
          "orgId",
          "title",
          "description",
          "issuingAuthorities",
          "issuedDate",
          "recipientId",
          "recipientName"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Unique identifier for the certificate",
            "example": "550e8400-e29b-41d4-a716-446655440000",
            "x-go-name": "ID",
            "maxLength": 500,
            "format": "uuid"
          },
          "orgId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "recipientId": {
            "type": "string",
            "description": "ID of the recipient (user) who received the certificate",
            "example": "550e8400-e29b-41d4-a716-446655440001",
            "maxLength": 500,
            "format": "uuid"
          },
          "recipientName": {
            "type": "string",
            "description": "Name of the recipient (user) who received the certificate",
            "example": "John Doe",
            "maxLength": 500
          },
          "title": {
            "type": "string",
            "description": "Title of the certificate",
            "example": "Kubernetes Expert Certification",
            "maxLength": 500
          },
          "description": {
            "type": "string",
            "description": "Description of the certificate",
            "example": "Awarded for successfully completing the Kubernetes Expert course",
            "maxLength": 5000
          },
          "issuingAuthorities": {
            "type": "array",
            "items": {
              "x-go-type": "CertificateIssuingAuthority",
              "type": "object",
              "required": [
                "name",
                "url"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Name of the issuing authority",
                  "example": "Cloud Native Foundation",
                  "minLength": 1,
                  "maxLength": 255
                },
                "role": {
                  "type": "string",
                  "description": "Role of the issuing authority",
                  "example": "COO",
                  "maxLength": 500
                },
                "signatureUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                  "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                }
              }
            },
            "description": "List of issuing authorities for the certificate"
          },
          "issuedDate": {
            "type": "string",
            "format": "date-time",
            "description": "Date when the certificate was issued",
            "example": "2023-10-01 12:00:00+00:00"
          },
          "expirationDate": {
            "type": "string",
            "format": "date-time",
            "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
            "example": "2025-10-01 12:00:00+00:00"
          },
          "expiresIn": {
            "type": "integer",
            "description": "Number of months after which the certificate expires",
            "example": 24,
            "minimum": 0
          }
        }
      },
      "CurriculaMetadata": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "description": "Title of the learning path",
            "example": "Mastering Kubernetes for Engineers",
            "maxLength": 500
          },
          "description": {
            "type": "string",
            "description": "Short description of the curricula",
            "example": "Learn how to configure your Kubernetes clusters and manage the lifecycle of your workloads",
            "maxLength": 5000
          },
          "detailedDescription": {
            "type": "string",
            "description": "Detailed description of the curricula",
            "example": "This learning path covers everything from Kubernetes architecture to advanced deployment strategies, including hands-on labs and real-world scenarios.",
            "maxLength": 500
          },
          "banner": {
            "type": "string",
            "format": "uri",
            "nullable": true,
            "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
            "example": "kubernetes-icon.svg"
          },
          "permalink": {
            "type": "string",
            "format": "uri",
            "description": "Canonical URL for the learning path",
            "example": "http://localhost:9876/academy/learning-paths/meshery/mastering-kubernetes-for-engineers/"
          },
          "certificate": {
            "x-go-type": "Certificate",
            "type": "object",
            "required": [
              "id",
              "orgId",
              "title",
              "description",
              "issuingAuthorities",
              "issuedDate",
              "recipientId",
              "recipientName"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Unique identifier for the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440000",
                "x-go-name": "ID",
                "maxLength": 500,
                "format": "uuid"
              },
              "orgId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "recipientId": {
                "type": "string",
                "description": "ID of the recipient (user) who received the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440001",
                "maxLength": 500,
                "format": "uuid"
              },
              "recipientName": {
                "type": "string",
                "description": "Name of the recipient (user) who received the certificate",
                "example": "John Doe",
                "maxLength": 500
              },
              "title": {
                "type": "string",
                "description": "Title of the certificate",
                "example": "Kubernetes Expert Certification",
                "maxLength": 500
              },
              "description": {
                "type": "string",
                "description": "Description of the certificate",
                "example": "Awarded for successfully completing the Kubernetes Expert course",
                "maxLength": 5000
              },
              "issuingAuthorities": {
                "type": "array",
                "items": {
                  "x-go-type": "CertificateIssuingAuthority",
                  "type": "object",
                  "required": [
                    "name",
                    "url"
                  ],
                  "properties": {
                    "name": {
                      "type": "string",
                      "description": "Name of the issuing authority",
                      "example": "Cloud Native Foundation",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "role": {
                      "type": "string",
                      "description": "Role of the issuing authority",
                      "example": "COO",
                      "maxLength": 500
                    },
                    "signatureUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                      "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                    }
                  }
                },
                "description": "List of issuing authorities for the certificate"
              },
              "issuedDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate was issued",
                "example": "2023-10-01 12:00:00+00:00"
              },
              "expirationDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                "example": "2025-10-01 12:00:00+00:00"
              },
              "expiresIn": {
                "type": "integer",
                "description": "Number of months after which the certificate expires",
                "example": 24,
                "minimum": 0
              }
            }
          },
          "children": {
            "type": "array",
            "description": "List of children items in the top-level curricula",
            "items": {
              "x-go-type": "ChildNode",
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Unique identifier for the course",
                  "example": "550e8400-e29b-41d4-a716-446655440002",
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id",
                    "json": "id"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "title": {
                  "type": "string",
                  "description": "Title of the course",
                  "example": "Kubernetes Basics",
                  "maxLength": 500
                },
                "permalink": {
                  "type": "string",
                  "format": "uri",
                  "description": "URL to the course content",
                  "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
                },
                "description": {
                  "type": "string",
                  "description": "Course description",
                  "example": "Learn the basics of Kubernetes",
                  "maxLength": 5000
                },
                "weight": {
                  "type": "number",
                  "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
                  "example": "eg 1 , 2",
                  "minimum": 0
                },
                "banner": {
                  "type": "string",
                  "format": "uri",
                  "nullable": true,
                  "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
                  "example": "kubernetes-icon.svg"
                },
                "type": {
                  "x-go-type": "ContentType",
                  "description": "Type of the content (e.g., learning-path, challenge, certification)",
                  "type": "string",
                  "enum": [
                    "learning-path",
                    "challenge",
                    "certification"
                  ]
                },
                "children": {
                  "type": "array",
                  "description": "List of child nodes (sub-courses or modules)",
                  "items": {
                    "type": "object",
                    "x-go-type": "ChildNode"
                  }
                }
              },
              "required": [
                "title",
                "description",
                "id",
                "permalink"
              ]
            }
          }
        },
        "required": [
          "title",
          "description",
          "permalink"
        ]
      },
      "AcademyRegistrationStatus": {
        "type": "string",
        "enum": [
          "registered",
          "completed",
          "failed",
          "withdrawn"
        ],
        "description": "Status of the user's course registration",
        "x-oapi-codegen-extra-tags": {
          "db": "status"
        }
      },
      "AcademyRegistration": {
        "type": "object",
        "required": [
          "id",
          "orgId",
          "userId",
          "status",
          "createdAt",
          "updatedAt",
          "contentId",
          "certificate",
          "metadata"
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
            "x-oapi-codegen-extra-tags": {
              "db": "org_id"
            }
          },
          "contentId": {
            "type": "string",
            "description": "ID of the course content",
            "x-oapi-codegen-extra-tags": {
              "db": "content_id"
            },
            "maxLength": 500,
            "format": "uuid"
          },
          "userId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "owner"
            }
          },
          "status": {
            "x-go-type": "AcademyRegistrationStatus",
            "description": "Status of the user's course registration",
            "x-oapi-codegen-extra-tags": {
              "db": "status"
            },
            "type": "string",
            "enum": [
              "registered",
              "completed",
              "failed",
              "withdrawn"
            ]
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true,
            "description": "When the registration was updated",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            }
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true,
            "description": "When the registration was created",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            }
          },
          "deletedAt": {
            "description": "Timestamp when the resource was deleted.",
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "certificate": {
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "description": "Issued certificate for completing the curricula under registration",
            "x-oapi-codegen-extra-tags": {
              "db": "certificate"
            },
            "type": "object",
            "required": [
              "id",
              "orgId",
              "title",
              "description",
              "issuingAuthorities",
              "issuedDate",
              "recipientId",
              "recipientName"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Unique identifier for the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440000",
                "x-go-name": "ID",
                "maxLength": 500,
                "format": "uuid"
              },
              "orgId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "recipientId": {
                "type": "string",
                "description": "ID of the recipient (user) who received the certificate",
                "example": "550e8400-e29b-41d4-a716-446655440001",
                "maxLength": 500,
                "format": "uuid"
              },
              "recipientName": {
                "type": "string",
                "description": "Name of the recipient (user) who received the certificate",
                "example": "John Doe",
                "maxLength": 500
              },
              "title": {
                "type": "string",
                "description": "Title of the certificate",
                "example": "Kubernetes Expert Certification",
                "maxLength": 500
              },
              "description": {
                "type": "string",
                "description": "Description of the certificate",
                "example": "Awarded for successfully completing the Kubernetes Expert course",
                "maxLength": 5000
              },
              "issuingAuthorities": {
                "type": "array",
                "items": {
                  "x-go-type": "CertificateIssuingAuthority",
                  "type": "object",
                  "required": [
                    "name",
                    "url"
                  ],
                  "properties": {
                    "name": {
                      "type": "string",
                      "description": "Name of the issuing authority",
                      "example": "Cloud Native Foundation",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "role": {
                      "type": "string",
                      "description": "Role of the issuing authority",
                      "example": "COO",
                      "maxLength": 500
                    },
                    "signatureUrl": {
                      "type": "string",
                      "format": "uri",
                      "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                      "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                    }
                  }
                },
                "description": "List of issuing authorities for the certificate"
              },
              "issuedDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate was issued",
                "example": "2023-10-01 12:00:00+00:00"
              },
              "expirationDate": {
                "type": "string",
                "format": "date-time",
                "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                "example": "2025-10-01 12:00:00+00:00"
              },
              "expiresIn": {
                "type": "integer",
                "description": "Number of months after which the certificate expires",
                "example": 24,
                "minimum": 0
              }
            }
          },
          "metadata": {
            "type": "object",
            "description": "Additional metadata about the registration",
            "additionalProperties": true,
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata"
            }
          }
        }
      },
      "AllTestSubmissionsForCurricula": {
        "type": "object",
        "description": "Test submissions made by the user (map of test IDs to Submissions)",
        "additionalProperties": {
          "type": "array",
          "description": "Test submissions made by the user (array of QuizEvaluationResult)",
          "items": {
            "type": "object",
            "required": [
              "score",
              "passed",
              "totalMarks",
              "passPercentage",
              "quiz",
              "attemptedAt",
              "attempts",
              "percentageScored",
              "correctSubmissions"
            ],
            "properties": {
              "score": {
                "type": "integer",
                "description": "The score of the quizevaluationresult.",
                "minimum": 0
              },
              "passed": {
                "type": "boolean",
                "description": "The passed of the quizevaluationresult."
              },
              "percentageScored": {
                "type": "number",
                "format": "float",
                "description": "The percentage scored of the quizevaluationresult.",
                "minimum": 0
              },
              "totalMarks": {
                "type": "integer",
                "description": "The total marks of the quizevaluationresult.",
                "minimum": 0
              },
              "passPercentage": {
                "type": "number",
                "format": "float",
                "description": "The pass percentage of the quizevaluationresult.",
                "minimum": 0
              },
              "correctSubmissions": {
                "type": "object",
                "additionalProperties": {
                  "type": "boolean"
                },
                "description": "The correct submissions of the quizevaluationresult."
              },
              "quiz": {
                "x-go-type": "Quiz",
                "x-generate-db-helpers": true,
                "type": "object",
                "required": [
                  "id",
                  "title",
                  "orgId",
                  "description",
                  "slug",
                  "relPermalink",
                  "permalink",
                  "type",
                  "section",
                  "layout",
                  "date",
                  "final",
                  "lastmod",
                  "draft",
                  "filePath",
                  "passPercentage",
                  "timeLimit",
                  "maxAttempts",
                  "questions",
                  "totalQuestions",
                  "totalQuestionsInBank",
                  "totalQuestionSets",
                  "totalMarks",
                  "prerequisites",
                  "nextPage"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "x-go-name": "ID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id"
                    },
                    "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                    "example": "corporate-sustainability",
                    "maxLength": 500,
                    "x-id-format": "external"
                  },
                  "orgId": {
                    "type": "string",
                    "description": "Organization ID that owns this quiz",
                    "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                    "x-oapi-codegen-extra-tags": {
                      "db": "org_id",
                      "json": "orgId"
                    },
                    "maxLength": 500,
                    "format": "uuid"
                  },
                  "final": {
                    "type": "boolean",
                    "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                    "example": true
                  },
                  "title": {
                    "type": "string",
                    "description": "The title of the quiz.",
                    "maxLength": 500
                  },
                  "description": {
                    "type": "string",
                    "description": "Description of the quiz.",
                    "maxLength": 5000
                  },
                  "slug": {
                    "type": "string",
                    "description": "The slug of the quiz.",
                    "maxLength": 500
                  },
                  "relPermalink": {
                    "type": "string",
                    "description": "The rel permalink of the quiz.",
                    "maxLength": 500
                  },
                  "permalink": {
                    "type": "string",
                    "description": "The permalink of the quiz.",
                    "maxLength": 500
                  },
                  "type": {
                    "type": "string",
                    "description": "Type of the resource.",
                    "maxLength": 255
                  },
                  "section": {
                    "type": "string",
                    "description": "The section of the quiz.",
                    "maxLength": 500
                  },
                  "layout": {
                    "type": "string",
                    "description": "The layout of the quiz.",
                    "maxLength": 500
                  },
                  "date": {
                    "type": "string",
                    "format": "date",
                    "description": "The date of the quiz."
                  },
                  "lastmod": {
                    "type": "string",
                    "format": "date",
                    "description": "The lastmod of the quiz."
                  },
                  "draft": {
                    "type": "boolean",
                    "description": "The draft of the quiz."
                  },
                  "filePath": {
                    "type": "string",
                    "description": "The file path of the quiz.",
                    "maxLength": 500
                  },
                  "passPercentage": {
                    "type": "number",
                    "format": "float",
                    "description": "The pass percentage of the quiz.",
                    "minimum": 0
                  },
                  "timeLimit": {
                    "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                    "oneOf": [
                      {
                        "type": "integer",
                        "minimum": 0
                      },
                      {
                        "type": "string"
                      }
                    ],
                    "x-go-type": "QuizTimeLimit",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "maxAttempts": {
                    "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                    "type": "integer",
                    "minimum": 0
                  },
                  "questions": {
                    "type": "array",
                    "items": {
                      "x-go-type": "Question",
                      "type": "object",
                      "required": [
                        "id",
                        "text",
                        "type",
                        "marks",
                        "options",
                        "correctAnswer"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                          "example": "q1",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "text": {
                          "type": "string",
                          "description": "The text of the question.",
                          "maxLength": 500
                        },
                        "type": {
                          "x-go-type": "QuestionType",
                          "type": "string",
                          "x-enum-varnames": [
                            "QuestionTypeMultipleAnswers",
                            "QuestionTypeSingleAnswer",
                            "QuestionTypeShortAnswer",
                            "QuestionTypeEssay"
                          ],
                          "enum": [
                            "multiple-answers",
                            "single-answer",
                            "short-answer",
                            "essay"
                          ]
                        },
                        "marks": {
                          "type": "integer",
                          "description": "The marks of the question.",
                          "minimum": 0
                        },
                        "multipleAnswers": {
                          "type": "boolean",
                          "description": "The multiple answers of the question."
                        },
                        "options": {
                          "type": "array",
                          "items": {
                            "x-go-type": "QuestionOption",
                            "type": "object",
                            "required": [
                              "id",
                              "text",
                              "isCorrect"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                "example": "a",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "text": {
                                "type": "string",
                                "description": "The text of the questionoption.",
                                "maxLength": 500
                              },
                              "isCorrect": {
                                "type": "boolean",
                                "description": "The is correct of the questionoption."
                              }
                            }
                          },
                          "description": "The options of the question."
                        },
                        "correctAnswer": {
                          "type": "string",
                          "description": "The correct answer of the question.",
                          "maxLength": 500
                        }
                      }
                    },
                    "description": "The questions of the quiz."
                  },
                  "totalQuestions": {
                    "type": "integer",
                    "description": "The total questions of the quiz.",
                    "minimum": 0
                  },
                  "totalQuestionsInBank": {
                    "type": "integer",
                    "description": "The total questions in bank of the quiz.",
                    "minimum": 0
                  },
                  "totalQuestionSets": {
                    "type": "integer",
                    "description": "The total question sets of the quiz.",
                    "minimum": 0
                  },
                  "totalMarks": {
                    "type": "integer",
                    "description": "The total marks of the quiz.",
                    "minimum": 0
                  },
                  "prerequisites": {
                    "type": "array",
                    "items": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    },
                    "description": "The prerequisites of the quiz."
                  },
                  "parent": {
                    "x-go-type": "Parent",
                    "type": "object",
                    "required": [
                      "id",
                      "title",
                      "relPermalink",
                      "type"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                        "example": "introduction-to-devops-and-sre",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "title": {
                        "type": "string",
                        "description": "The title of the parent.",
                        "maxLength": 500
                      },
                      "relPermalink": {
                        "type": "string",
                        "description": "The rel permalink of the parent.",
                        "maxLength": 500
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of the resource.",
                        "maxLength": 255
                      }
                    }
                  },
                  "nextPage": {
                    "x-go-type": "Parent",
                    "type": "object",
                    "required": [
                      "id",
                      "title",
                      "relPermalink",
                      "type"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                        "example": "introduction-to-devops-and-sre",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "title": {
                        "type": "string",
                        "description": "The title of the parent.",
                        "maxLength": 500
                      },
                      "relPermalink": {
                        "type": "string",
                        "description": "The rel permalink of the parent.",
                        "maxLength": 500
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of the resource.",
                        "maxLength": 255
                      }
                    }
                  }
                }
              },
              "attemptedAt": {
                "type": "string",
                "format": "date-time",
                "description": "The attempted at of the quizevaluationresult."
              },
              "attempts": {
                "type": "integer",
                "description": "The attempts of the quizevaluationresult.",
                "minimum": 0
              }
            }
          },
          "x-go-type": "TestSubmissions"
        }
      },
      "TestSubmissions": {
        "type": "array",
        "description": "Test submissions made by the user (array of QuizEvaluationResult)",
        "items": {
          "type": "object",
          "required": [
            "score",
            "passed",
            "totalMarks",
            "passPercentage",
            "quiz",
            "attemptedAt",
            "attempts",
            "percentageScored",
            "correctSubmissions"
          ],
          "properties": {
            "score": {
              "type": "integer",
              "description": "The score of the quizevaluationresult.",
              "minimum": 0
            },
            "passed": {
              "type": "boolean",
              "description": "The passed of the quizevaluationresult."
            },
            "percentageScored": {
              "type": "number",
              "format": "float",
              "description": "The percentage scored of the quizevaluationresult.",
              "minimum": 0
            },
            "totalMarks": {
              "type": "integer",
              "description": "The total marks of the quizevaluationresult.",
              "minimum": 0
            },
            "passPercentage": {
              "type": "number",
              "format": "float",
              "description": "The pass percentage of the quizevaluationresult.",
              "minimum": 0
            },
            "correctSubmissions": {
              "type": "object",
              "additionalProperties": {
                "type": "boolean"
              },
              "description": "The correct submissions of the quizevaluationresult."
            },
            "quiz": {
              "x-go-type": "Quiz",
              "x-generate-db-helpers": true,
              "type": "object",
              "required": [
                "id",
                "title",
                "orgId",
                "description",
                "slug",
                "relPermalink",
                "permalink",
                "type",
                "section",
                "layout",
                "date",
                "final",
                "lastmod",
                "draft",
                "filePath",
                "passPercentage",
                "timeLimit",
                "maxAttempts",
                "questions",
                "totalQuestions",
                "totalQuestionsInBank",
                "totalQuestionSets",
                "totalMarks",
                "prerequisites",
                "nextPage"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "id"
                  },
                  "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                  "example": "corporate-sustainability",
                  "maxLength": 500,
                  "x-id-format": "external"
                },
                "orgId": {
                  "type": "string",
                  "description": "Organization ID that owns this quiz",
                  "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                  "x-oapi-codegen-extra-tags": {
                    "db": "org_id",
                    "json": "orgId"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "final": {
                  "type": "boolean",
                  "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                  "example": true
                },
                "title": {
                  "type": "string",
                  "description": "The title of the quiz.",
                  "maxLength": 500
                },
                "description": {
                  "type": "string",
                  "description": "Description of the quiz.",
                  "maxLength": 5000
                },
                "slug": {
                  "type": "string",
                  "description": "The slug of the quiz.",
                  "maxLength": 500
                },
                "relPermalink": {
                  "type": "string",
                  "description": "The rel permalink of the quiz.",
                  "maxLength": 500
                },
                "permalink": {
                  "type": "string",
                  "description": "The permalink of the quiz.",
                  "maxLength": 500
                },
                "type": {
                  "type": "string",
                  "description": "Type of the resource.",
                  "maxLength": 255
                },
                "section": {
                  "type": "string",
                  "description": "The section of the quiz.",
                  "maxLength": 500
                },
                "layout": {
                  "type": "string",
                  "description": "The layout of the quiz.",
                  "maxLength": 500
                },
                "date": {
                  "type": "string",
                  "format": "date",
                  "description": "The date of the quiz."
                },
                "lastmod": {
                  "type": "string",
                  "format": "date",
                  "description": "The lastmod of the quiz."
                },
                "draft": {
                  "type": "boolean",
                  "description": "The draft of the quiz."
                },
                "filePath": {
                  "type": "string",
                  "description": "The file path of the quiz.",
                  "maxLength": 500
                },
                "passPercentage": {
                  "type": "number",
                  "format": "float",
                  "description": "The pass percentage of the quiz.",
                  "minimum": 0
                },
                "timeLimit": {
                  "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                  "oneOf": [
                    {
                      "type": "integer",
                      "minimum": 0
                    },
                    {
                      "type": "string"
                    }
                  ],
                  "x-go-type": "QuizTimeLimit",
                  "x-go-type-skip-optional-pointer": true
                },
                "maxAttempts": {
                  "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                  "type": "integer",
                  "minimum": 0
                },
                "questions": {
                  "type": "array",
                  "items": {
                    "x-go-type": "Question",
                    "type": "object",
                    "required": [
                      "id",
                      "text",
                      "type",
                      "marks",
                      "options",
                      "correctAnswer"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                        "example": "q1",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "text": {
                        "type": "string",
                        "description": "The text of the question.",
                        "maxLength": 500
                      },
                      "type": {
                        "x-go-type": "QuestionType",
                        "type": "string",
                        "x-enum-varnames": [
                          "QuestionTypeMultipleAnswers",
                          "QuestionTypeSingleAnswer",
                          "QuestionTypeShortAnswer",
                          "QuestionTypeEssay"
                        ],
                        "enum": [
                          "multiple-answers",
                          "single-answer",
                          "short-answer",
                          "essay"
                        ]
                      },
                      "marks": {
                        "type": "integer",
                        "description": "The marks of the question.",
                        "minimum": 0
                      },
                      "multipleAnswers": {
                        "type": "boolean",
                        "description": "The multiple answers of the question."
                      },
                      "options": {
                        "type": "array",
                        "items": {
                          "x-go-type": "QuestionOption",
                          "type": "object",
                          "required": [
                            "id",
                            "text",
                            "isCorrect"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                              "example": "a",
                              "maxLength": 500,
                              "x-id-format": "external"
                            },
                            "text": {
                              "type": "string",
                              "description": "The text of the questionoption.",
                              "maxLength": 500
                            },
                            "isCorrect": {
                              "type": "boolean",
                              "description": "The is correct of the questionoption."
                            }
                          }
                        },
                        "description": "The options of the question."
                      },
                      "correctAnswer": {
                        "type": "string",
                        "description": "The correct answer of the question.",
                        "maxLength": 500
                      }
                    }
                  },
                  "description": "The questions of the quiz."
                },
                "totalQuestions": {
                  "type": "integer",
                  "description": "The total questions of the quiz.",
                  "minimum": 0
                },
                "totalQuestionsInBank": {
                  "type": "integer",
                  "description": "The total questions in bank of the quiz.",
                  "minimum": 0
                },
                "totalQuestionSets": {
                  "type": "integer",
                  "description": "The total question sets of the quiz.",
                  "minimum": 0
                },
                "totalMarks": {
                  "type": "integer",
                  "description": "The total marks of the quiz.",
                  "minimum": 0
                },
                "prerequisites": {
                  "type": "array",
                  "items": {
                    "x-go-type": "Parent",
                    "type": "object",
                    "required": [
                      "id",
                      "title",
                      "relPermalink",
                      "type"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                        "example": "introduction-to-devops-and-sre",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "title": {
                        "type": "string",
                        "description": "The title of the parent.",
                        "maxLength": 500
                      },
                      "relPermalink": {
                        "type": "string",
                        "description": "The rel permalink of the parent.",
                        "maxLength": 500
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of the resource.",
                        "maxLength": 255
                      }
                    }
                  },
                  "description": "The prerequisites of the quiz."
                },
                "parent": {
                  "x-go-type": "Parent",
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "relPermalink",
                    "type"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                      "example": "introduction-to-devops-and-sre",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the parent.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the parent.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    }
                  }
                },
                "nextPage": {
                  "x-go-type": "Parent",
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "relPermalink",
                    "type"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                      "example": "introduction-to-devops-and-sre",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the parent.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the parent.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    }
                  }
                }
              }
            },
            "attemptedAt": {
              "type": "string",
              "format": "date-time",
              "description": "The attempted at of the quizevaluationresult."
            },
            "attempts": {
              "type": "integer",
              "description": "The attempts of the quizevaluationresult.",
              "minimum": 0
            }
          }
        }
      },
      "ChildNode": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Unique identifier for the course",
            "example": "550e8400-e29b-41d4-a716-446655440002",
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "db": "id",
              "json": "id"
            },
            "maxLength": 500,
            "format": "uuid"
          },
          "title": {
            "type": "string",
            "description": "Title of the course",
            "example": "Kubernetes Basics",
            "maxLength": 500
          },
          "permalink": {
            "type": "string",
            "format": "uri",
            "description": "URL to the course content",
            "example": "http://localhost:9876/academy/learning-paths/meshery/intro-kubernetes-course/kubernetes/"
          },
          "description": {
            "type": "string",
            "description": "Course description",
            "example": "Learn the basics of Kubernetes",
            "maxLength": 5000
          },
          "weight": {
            "type": "number",
            "description": "A numeric value to determine the display order. A smaller number appears first. If not specified, items will be sorted alphabetically by title.",
            "example": "eg 1 , 2",
            "minimum": 0
          },
          "banner": {
            "type": "string",
            "format": "uri",
            "nullable": true,
            "description": "Filename of the banner image, which should be placed in the same directory as the _index.md file",
            "example": "kubernetes-icon.svg"
          },
          "type": {
            "x-go-type": "ContentType",
            "description": "Type of the content (e.g., learning-path, challenge, certification)",
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ]
          },
          "children": {
            "type": "array",
            "description": "List of child nodes (sub-courses or modules)",
            "items": {
              "type": "object",
              "x-go-type": "ChildNode"
            }
          }
        },
        "required": [
          "title",
          "description",
          "id",
          "permalink"
        ]
      },
      "AcademyRegistrationsListResponse": {
        "type": "object",
        "properties": {
          "total": {
            "type": "integer",
            "description": "Total number of learning paths",
            "example": 7,
            "minimum": 0
          },
          "data": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "id",
                "orgId",
                "userId",
                "status",
                "createdAt",
                "updatedAt",
                "contentId",
                "certificate",
                "metadata"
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
                  "x-oapi-codegen-extra-tags": {
                    "db": "org_id"
                  }
                },
                "contentId": {
                  "type": "string",
                  "description": "ID of the course content",
                  "x-oapi-codegen-extra-tags": {
                    "db": "content_id"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "userId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner"
                  }
                },
                "status": {
                  "x-go-type": "AcademyRegistrationStatus",
                  "description": "Status of the user's course registration",
                  "x-oapi-codegen-extra-tags": {
                    "db": "status"
                  },
                  "type": "string",
                  "enum": [
                    "registered",
                    "completed",
                    "failed",
                    "withdrawn"
                  ]
                },
                "updatedAt": {
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true,
                  "description": "When the registration was updated",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  }
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true,
                  "description": "When the registration was created",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  }
                },
                "deletedAt": {
                  "description": "Timestamp when the resource was deleted.",
                  "x-go-type": "NullTime",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "DeletedAt",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "yaml": "deleted_at"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "certificate": {
                  "x-go-type": "core.Map",
                  "x-go-type-skip-optional-pointer": true,
                  "description": "Issued certificate for completing the curricula under registration",
                  "x-oapi-codegen-extra-tags": {
                    "db": "certificate"
                  },
                  "type": "object",
                  "required": [
                    "id",
                    "orgId",
                    "title",
                    "description",
                    "issuingAuthorities",
                    "issuedDate",
                    "recipientId",
                    "recipientName"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Unique identifier for the certificate",
                      "example": "550e8400-e29b-41d4-a716-446655440000",
                      "x-go-name": "ID",
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "orgId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "recipientId": {
                      "type": "string",
                      "description": "ID of the recipient (user) who received the certificate",
                      "example": "550e8400-e29b-41d4-a716-446655440001",
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "recipientName": {
                      "type": "string",
                      "description": "Name of the recipient (user) who received the certificate",
                      "example": "John Doe",
                      "maxLength": 500
                    },
                    "title": {
                      "type": "string",
                      "description": "Title of the certificate",
                      "example": "Kubernetes Expert Certification",
                      "maxLength": 500
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the certificate",
                      "example": "Awarded for successfully completing the Kubernetes Expert course",
                      "maxLength": 5000
                    },
                    "issuingAuthorities": {
                      "type": "array",
                      "items": {
                        "x-go-type": "CertificateIssuingAuthority",
                        "type": "object",
                        "required": [
                          "name",
                          "url"
                        ],
                        "properties": {
                          "name": {
                            "type": "string",
                            "description": "Name of the issuing authority",
                            "example": "Cloud Native Foundation",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "role": {
                            "type": "string",
                            "description": "Role of the issuing authority",
                            "example": "COO",
                            "maxLength": 500
                          },
                          "signatureUrl": {
                            "type": "string",
                            "format": "uri",
                            "description": "URL to the signature image of the issuing authority should be a publicly accessible URL and transparent PNG or SVG format",
                            "example": "http://localhost:9876/signatures/cloud-native-foundation.png"
                          }
                        }
                      },
                      "description": "List of issuing authorities for the certificate"
                    },
                    "issuedDate": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Date when the certificate was issued",
                      "example": "2023-10-01 12:00:00+00:00"
                    },
                    "expirationDate": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Date when the certificate expires. Dynamically calculated from issued_date and expires_in; not specified by instructors.",
                      "example": "2025-10-01 12:00:00+00:00"
                    },
                    "expiresIn": {
                      "type": "integer",
                      "description": "Number of months after which the certificate expires",
                      "example": 24,
                      "minimum": 0
                    }
                  }
                },
                "metadata": {
                  "type": "object",
                  "description": "Additional metadata about the registration",
                  "additionalProperties": true,
                  "x-go-type": "core.Map",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "metadata"
                  }
                }
              },
              "x-go-type": "AcademyRegistration"
            },
            "description": "The data of the academyregistrationslistresponse."
          }
        },
        "required": [
          "total",
          "data"
        ]
      },
      "CurriculaCurrentItemData": {
        "type": "object",
        "required": [
          "id",
          "lastOpened",
          "contentType"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
            "example": "kubernetes-quickstart",
            "maxLength": 500,
            "x-id-format": "external"
          },
          "lastOpened": {
            "type": "string",
            "format": "date-time",
            "description": "The last opened of the curriculacurrentitemdata."
          },
          "contentType": {
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ],
            "x-go-type": "ContentType"
          }
        }
      },
      "CurriculaProgressTracker": {
        "type": "object",
        "required": [
          "currentItem",
          "grades",
          "timeSpent",
          "completed",
          "completedItems"
        ],
        "properties": {
          "currentItem": {
            "type": "object",
            "additionalProperties": {
              "x-go-type": "CurriculaCurrentItemData",
              "type": "object",
              "required": [
                "id",
                "lastOpened",
                "contentType"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
                  "example": "kubernetes-quickstart",
                  "maxLength": 500,
                  "x-id-format": "external"
                },
                "lastOpened": {
                  "type": "string",
                  "format": "date-time",
                  "description": "The last opened of the curriculacurrentitemdata."
                },
                "contentType": {
                  "type": "string",
                  "enum": [
                    "learning-path",
                    "challenge",
                    "certification"
                  ],
                  "x-go-type": "ContentType"
                }
              }
            },
            "description": "The current item of the curriculaprogresstracker."
          },
          "grades": {
            "type": "object",
            "additionalProperties": {
              "x-go-type": "QuizEvaluationResult",
              "type": "object",
              "required": [
                "score",
                "passed",
                "totalMarks",
                "passPercentage",
                "quiz",
                "attemptedAt",
                "attempts",
                "percentageScored",
                "correctSubmissions"
              ],
              "properties": {
                "score": {
                  "type": "integer",
                  "description": "The score of the quizevaluationresult.",
                  "minimum": 0
                },
                "passed": {
                  "type": "boolean",
                  "description": "The passed of the quizevaluationresult."
                },
                "percentageScored": {
                  "type": "number",
                  "format": "float",
                  "description": "The percentage scored of the quizevaluationresult.",
                  "minimum": 0
                },
                "totalMarks": {
                  "type": "integer",
                  "description": "The total marks of the quizevaluationresult.",
                  "minimum": 0
                },
                "passPercentage": {
                  "type": "number",
                  "format": "float",
                  "description": "The pass percentage of the quizevaluationresult.",
                  "minimum": 0
                },
                "correctSubmissions": {
                  "type": "object",
                  "additionalProperties": {
                    "type": "boolean"
                  },
                  "description": "The correct submissions of the quizevaluationresult."
                },
                "quiz": {
                  "x-go-type": "Quiz",
                  "x-generate-db-helpers": true,
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "orgId",
                    "description",
                    "slug",
                    "relPermalink",
                    "permalink",
                    "type",
                    "section",
                    "layout",
                    "date",
                    "final",
                    "lastmod",
                    "draft",
                    "filePath",
                    "passPercentage",
                    "timeLimit",
                    "maxAttempts",
                    "questions",
                    "totalQuestions",
                    "totalQuestionsInBank",
                    "totalQuestionSets",
                    "totalMarks",
                    "prerequisites",
                    "nextPage"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "json": "id"
                      },
                      "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                      "example": "corporate-sustainability",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "orgId": {
                      "type": "string",
                      "description": "Organization ID that owns this quiz",
                      "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                      "x-oapi-codegen-extra-tags": {
                        "db": "org_id",
                        "json": "orgId"
                      },
                      "maxLength": 500,
                      "format": "uuid"
                    },
                    "final": {
                      "type": "boolean",
                      "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                      "example": true
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the quiz.",
                      "maxLength": 500
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the quiz.",
                      "maxLength": 5000
                    },
                    "slug": {
                      "type": "string",
                      "description": "The slug of the quiz.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the quiz.",
                      "maxLength": 500
                    },
                    "permalink": {
                      "type": "string",
                      "description": "The permalink of the quiz.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    },
                    "section": {
                      "type": "string",
                      "description": "The section of the quiz.",
                      "maxLength": 500
                    },
                    "layout": {
                      "type": "string",
                      "description": "The layout of the quiz.",
                      "maxLength": 500
                    },
                    "date": {
                      "type": "string",
                      "format": "date",
                      "description": "The date of the quiz."
                    },
                    "lastmod": {
                      "type": "string",
                      "format": "date",
                      "description": "The lastmod of the quiz."
                    },
                    "draft": {
                      "type": "boolean",
                      "description": "The draft of the quiz."
                    },
                    "filePath": {
                      "type": "string",
                      "description": "The file path of the quiz.",
                      "maxLength": 500
                    },
                    "passPercentage": {
                      "type": "number",
                      "format": "float",
                      "description": "The pass percentage of the quiz.",
                      "minimum": 0
                    },
                    "timeLimit": {
                      "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                      "oneOf": [
                        {
                          "type": "integer",
                          "minimum": 0
                        },
                        {
                          "type": "string"
                        }
                      ],
                      "x-go-type": "QuizTimeLimit",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "maxAttempts": {
                      "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                      "type": "integer",
                      "minimum": 0
                    },
                    "questions": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Question",
                        "type": "object",
                        "required": [
                          "id",
                          "text",
                          "type",
                          "marks",
                          "options",
                          "correctAnswer"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                            "example": "q1",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "text": {
                            "type": "string",
                            "description": "The text of the question.",
                            "maxLength": 500
                          },
                          "type": {
                            "x-go-type": "QuestionType",
                            "type": "string",
                            "x-enum-varnames": [
                              "QuestionTypeMultipleAnswers",
                              "QuestionTypeSingleAnswer",
                              "QuestionTypeShortAnswer",
                              "QuestionTypeEssay"
                            ],
                            "enum": [
                              "multiple-answers",
                              "single-answer",
                              "short-answer",
                              "essay"
                            ]
                          },
                          "marks": {
                            "type": "integer",
                            "description": "The marks of the question.",
                            "minimum": 0
                          },
                          "multipleAnswers": {
                            "type": "boolean",
                            "description": "The multiple answers of the question."
                          },
                          "options": {
                            "type": "array",
                            "items": {
                              "x-go-type": "QuestionOption",
                              "type": "object",
                              "required": [
                                "id",
                                "text",
                                "isCorrect"
                              ],
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                  "example": "a",
                                  "maxLength": 500,
                                  "x-id-format": "external"
                                },
                                "text": {
                                  "type": "string",
                                  "description": "The text of the questionoption.",
                                  "maxLength": 500
                                },
                                "isCorrect": {
                                  "type": "boolean",
                                  "description": "The is correct of the questionoption."
                                }
                              }
                            },
                            "description": "The options of the question."
                          },
                          "correctAnswer": {
                            "type": "string",
                            "description": "The correct answer of the question.",
                            "maxLength": 500
                          }
                        }
                      },
                      "description": "The questions of the quiz."
                    },
                    "totalQuestions": {
                      "type": "integer",
                      "description": "The total questions of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionsInBank": {
                      "type": "integer",
                      "description": "The total questions in bank of the quiz.",
                      "minimum": 0
                    },
                    "totalQuestionSets": {
                      "type": "integer",
                      "description": "The total question sets of the quiz.",
                      "minimum": 0
                    },
                    "totalMarks": {
                      "type": "integer",
                      "description": "The total marks of the quiz.",
                      "minimum": 0
                    },
                    "prerequisites": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Parent",
                        "type": "object",
                        "required": [
                          "id",
                          "title",
                          "relPermalink",
                          "type"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                            "example": "introduction-to-devops-and-sre",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "title": {
                            "type": "string",
                            "description": "The title of the parent.",
                            "maxLength": 500
                          },
                          "relPermalink": {
                            "type": "string",
                            "description": "The rel permalink of the parent.",
                            "maxLength": 500
                          },
                          "type": {
                            "type": "string",
                            "description": "Type of the resource.",
                            "maxLength": 255
                          }
                        }
                      },
                      "description": "The prerequisites of the quiz."
                    },
                    "parent": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    },
                    "nextPage": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    }
                  }
                },
                "attemptedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "The attempted at of the quizevaluationresult."
                },
                "attempts": {
                  "type": "integer",
                  "description": "The attempts of the quizevaluationresult.",
                  "minimum": 0
                }
              }
            },
            "description": "The grades of the curriculaprogresstracker."
          },
          "timeSpent": {
            "type": "integer",
            "description": "Total time spent in seconds",
            "minimum": 0
          },
          "completedItems": {
            "type": "object",
            "description": "Items that have been completed (map of item IDs to item data)",
            "additionalProperties": {
              "x-go-type": "ProgressItemCompleted",
              "type": "object",
              "required": [
                "completedAt",
                "itemData"
              ],
              "properties": {
                "completedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the item was completed"
                },
                "itemData": {
                  "x-go-type": "Parent",
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "relPermalink",
                    "type"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                      "example": "introduction-to-devops-and-sre",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the parent.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the parent.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    }
                  }
                }
              }
            }
          },
          "completed": {
            "type": "string",
            "format": "date-time",
            "x-go-type": "core.NullTime",
            "description": "The completed of the curriculaprogresstracker."
          }
        }
      },
      "ProgressItemCompleted": {
        "type": "object",
        "required": [
          "completedAt",
          "itemData"
        ],
        "properties": {
          "completedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the item was completed"
          },
          "itemData": {
            "x-go-type": "Parent",
            "type": "object",
            "required": [
              "id",
              "title",
              "relPermalink",
              "type"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                "example": "introduction-to-devops-and-sre",
                "maxLength": 500,
                "x-id-format": "external"
              },
              "title": {
                "type": "string",
                "description": "The title of the parent.",
                "maxLength": 500
              },
              "relPermalink": {
                "type": "string",
                "description": "The rel permalink of the parent.",
                "maxLength": 500
              },
              "type": {
                "type": "string",
                "description": "Type of the resource.",
                "maxLength": 255
              }
            }
          }
        }
      },
      "UpdateCurrentItemRequest": {
        "type": "object",
        "properties": {
          "contentType": {
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ],
            "x-go-type": "ContentType"
          },
          "itemData": {
            "x-go-type": "CurriculaCurrentItemData",
            "type": "object",
            "required": [
              "id",
              "lastOpened",
              "contentType"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
                "example": "kubernetes-quickstart",
                "maxLength": 500,
                "x-id-format": "external"
              },
              "lastOpened": {
                "type": "string",
                "format": "date-time",
                "description": "The last opened of the curriculacurrentitemdata."
              },
              "contentType": {
                "type": "string",
                "enum": [
                  "learning-path",
                  "challenge",
                  "certification"
                ],
                "x-go-type": "ContentType"
              }
            }
          }
        },
        "required": [
          "contentType",
          "itemData"
        ]
      },
      "ErrorResponse": {
        "type": "object",
        "properties": {
          "error": {
            "type": "string",
            "description": "The error of the errorresponse.",
            "maxLength": 500
          },
          "details": {
            "type": "string",
            "description": "The details of the errorresponse.",
            "maxLength": 500
          }
        }
      },
      "Quiz": {
        "x-generate-db-helpers": true,
        "type": "object",
        "required": [
          "id",
          "title",
          "orgId",
          "description",
          "slug",
          "relPermalink",
          "permalink",
          "type",
          "section",
          "layout",
          "date",
          "final",
          "lastmod",
          "draft",
          "filePath",
          "passPercentage",
          "timeLimit",
          "maxAttempts",
          "questions",
          "totalQuestions",
          "totalQuestionsInBank",
          "totalQuestionSets",
          "totalMarks",
          "prerequisites",
          "nextPage"
        ],
        "properties": {
          "id": {
            "type": "string",
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "json": "id"
            },
            "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
            "example": "corporate-sustainability",
            "maxLength": 500,
            "x-id-format": "external"
          },
          "orgId": {
            "type": "string",
            "description": "Organization ID that owns this quiz",
            "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
            "x-oapi-codegen-extra-tags": {
              "db": "org_id",
              "json": "orgId"
            },
            "maxLength": 500,
            "format": "uuid"
          },
          "final": {
            "type": "boolean",
            "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
            "example": true
          },
          "title": {
            "type": "string",
            "description": "The title of the quiz.",
            "maxLength": 500
          },
          "description": {
            "type": "string",
            "description": "Description of the quiz.",
            "maxLength": 5000
          },
          "slug": {
            "type": "string",
            "description": "The slug of the quiz.",
            "maxLength": 500
          },
          "relPermalink": {
            "type": "string",
            "description": "The rel permalink of the quiz.",
            "maxLength": 500
          },
          "permalink": {
            "type": "string",
            "description": "The permalink of the quiz.",
            "maxLength": 500
          },
          "type": {
            "type": "string",
            "description": "Type of the resource.",
            "maxLength": 255
          },
          "section": {
            "type": "string",
            "description": "The section of the quiz.",
            "maxLength": 500
          },
          "layout": {
            "type": "string",
            "description": "The layout of the quiz.",
            "maxLength": 500
          },
          "date": {
            "type": "string",
            "format": "date",
            "description": "The date of the quiz."
          },
          "lastmod": {
            "type": "string",
            "format": "date",
            "description": "The lastmod of the quiz."
          },
          "draft": {
            "type": "boolean",
            "description": "The draft of the quiz."
          },
          "filePath": {
            "type": "string",
            "description": "The file path of the quiz.",
            "maxLength": 500
          },
          "passPercentage": {
            "type": "number",
            "format": "float",
            "description": "The pass percentage of the quiz.",
            "minimum": 0
          },
          "timeLimit": {
            "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
            "oneOf": [
              {
                "type": "integer",
                "minimum": 0
              },
              {
                "type": "string"
              }
            ],
            "x-go-type": "QuizTimeLimit",
            "x-go-type-skip-optional-pointer": true
          },
          "maxAttempts": {
            "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
            "type": "integer",
            "minimum": 0
          },
          "questions": {
            "type": "array",
            "items": {
              "x-go-type": "Question",
              "type": "object",
              "required": [
                "id",
                "text",
                "type",
                "marks",
                "options",
                "correctAnswer"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                  "example": "q1",
                  "maxLength": 500,
                  "x-id-format": "external"
                },
                "text": {
                  "type": "string",
                  "description": "The text of the question.",
                  "maxLength": 500
                },
                "type": {
                  "x-go-type": "QuestionType",
                  "type": "string",
                  "x-enum-varnames": [
                    "QuestionTypeMultipleAnswers",
                    "QuestionTypeSingleAnswer",
                    "QuestionTypeShortAnswer",
                    "QuestionTypeEssay"
                  ],
                  "enum": [
                    "multiple-answers",
                    "single-answer",
                    "short-answer",
                    "essay"
                  ]
                },
                "marks": {
                  "type": "integer",
                  "description": "The marks of the question.",
                  "minimum": 0
                },
                "multipleAnswers": {
                  "type": "boolean",
                  "description": "The multiple answers of the question."
                },
                "options": {
                  "type": "array",
                  "items": {
                    "x-go-type": "QuestionOption",
                    "type": "object",
                    "required": [
                      "id",
                      "text",
                      "isCorrect"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                        "example": "a",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "text": {
                        "type": "string",
                        "description": "The text of the questionoption.",
                        "maxLength": 500
                      },
                      "isCorrect": {
                        "type": "boolean",
                        "description": "The is correct of the questionoption."
                      }
                    }
                  },
                  "description": "The options of the question."
                },
                "correctAnswer": {
                  "type": "string",
                  "description": "The correct answer of the question.",
                  "maxLength": 500
                }
              }
            },
            "description": "The questions of the quiz."
          },
          "totalQuestions": {
            "type": "integer",
            "description": "The total questions of the quiz.",
            "minimum": 0
          },
          "totalQuestionsInBank": {
            "type": "integer",
            "description": "The total questions in bank of the quiz.",
            "minimum": 0
          },
          "totalQuestionSets": {
            "type": "integer",
            "description": "The total question sets of the quiz.",
            "minimum": 0
          },
          "totalMarks": {
            "type": "integer",
            "description": "The total marks of the quiz.",
            "minimum": 0
          },
          "prerequisites": {
            "type": "array",
            "items": {
              "x-go-type": "Parent",
              "type": "object",
              "required": [
                "id",
                "title",
                "relPermalink",
                "type"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                  "example": "introduction-to-devops-and-sre",
                  "maxLength": 500,
                  "x-id-format": "external"
                },
                "title": {
                  "type": "string",
                  "description": "The title of the parent.",
                  "maxLength": 500
                },
                "relPermalink": {
                  "type": "string",
                  "description": "The rel permalink of the parent.",
                  "maxLength": 500
                },
                "type": {
                  "type": "string",
                  "description": "Type of the resource.",
                  "maxLength": 255
                }
              }
            },
            "description": "The prerequisites of the quiz."
          },
          "parent": {
            "x-go-type": "Parent",
            "type": "object",
            "required": [
              "id",
              "title",
              "relPermalink",
              "type"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                "example": "introduction-to-devops-and-sre",
                "maxLength": 500,
                "x-id-format": "external"
              },
              "title": {
                "type": "string",
                "description": "The title of the parent.",
                "maxLength": 500
              },
              "relPermalink": {
                "type": "string",
                "description": "The rel permalink of the parent.",
                "maxLength": 500
              },
              "type": {
                "type": "string",
                "description": "Type of the resource.",
                "maxLength": 255
              }
            }
          },
          "nextPage": {
            "x-go-type": "Parent",
            "type": "object",
            "required": [
              "id",
              "title",
              "relPermalink",
              "type"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                "example": "introduction-to-devops-and-sre",
                "maxLength": 500,
                "x-id-format": "external"
              },
              "title": {
                "type": "string",
                "description": "The title of the parent.",
                "maxLength": 500
              },
              "relPermalink": {
                "type": "string",
                "description": "The rel permalink of the parent.",
                "maxLength": 500
              },
              "type": {
                "type": "string",
                "description": "Type of the resource.",
                "maxLength": 255
              }
            }
          }
        }
      },
      "Parent": {
        "type": "object",
        "required": [
          "id",
          "title",
          "relPermalink",
          "type"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
            "example": "introduction-to-devops-and-sre",
            "maxLength": 500,
            "x-id-format": "external"
          },
          "title": {
            "type": "string",
            "description": "The title of the parent.",
            "maxLength": 500
          },
          "relPermalink": {
            "type": "string",
            "description": "The rel permalink of the parent.",
            "maxLength": 500
          },
          "type": {
            "type": "string",
            "description": "Type of the resource.",
            "maxLength": 255
          }
        }
      },
      "QuestionType": {
        "type": "string",
        "x-enum-varnames": [
          "QuestionTypeMultipleAnswers",
          "QuestionTypeSingleAnswer",
          "QuestionTypeShortAnswer",
          "QuestionTypeEssay"
        ],
        "enum": [
          "multiple-answers",
          "single-answer",
          "short-answer",
          "essay"
        ]
      },
      "Question": {
        "type": "object",
        "required": [
          "id",
          "text",
          "type",
          "marks",
          "options",
          "correctAnswer"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
            "example": "q1",
            "maxLength": 500,
            "x-id-format": "external"
          },
          "text": {
            "type": "string",
            "description": "The text of the question.",
            "maxLength": 500
          },
          "type": {
            "x-go-type": "QuestionType",
            "type": "string",
            "x-enum-varnames": [
              "QuestionTypeMultipleAnswers",
              "QuestionTypeSingleAnswer",
              "QuestionTypeShortAnswer",
              "QuestionTypeEssay"
            ],
            "enum": [
              "multiple-answers",
              "single-answer",
              "short-answer",
              "essay"
            ]
          },
          "marks": {
            "type": "integer",
            "description": "The marks of the question.",
            "minimum": 0
          },
          "multipleAnswers": {
            "type": "boolean",
            "description": "The multiple answers of the question."
          },
          "options": {
            "type": "array",
            "items": {
              "x-go-type": "QuestionOption",
              "type": "object",
              "required": [
                "id",
                "text",
                "isCorrect"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                  "example": "a",
                  "maxLength": 500,
                  "x-id-format": "external"
                },
                "text": {
                  "type": "string",
                  "description": "The text of the questionoption.",
                  "maxLength": 500
                },
                "isCorrect": {
                  "type": "boolean",
                  "description": "The is correct of the questionoption."
                }
              }
            },
            "description": "The options of the question."
          },
          "correctAnswer": {
            "type": "string",
            "description": "The correct answer of the question.",
            "maxLength": 500
          }
        }
      },
      "QuestionOption": {
        "type": "object",
        "required": [
          "id",
          "text",
          "isCorrect"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
            "example": "a",
            "maxLength": 500,
            "x-id-format": "external"
          },
          "text": {
            "type": "string",
            "description": "The text of the questionoption.",
            "maxLength": 500
          },
          "isCorrect": {
            "type": "boolean",
            "description": "The is correct of the questionoption."
          }
        }
      },
      "StartTestRequest": {
        "type": "object",
        "required": [
          "testAbsPath",
          "registrationId"
        ],
        "properties": {
          "testAbsPath": {
            "type": "string",
            "description": "The test abs path of the starttestrequest.",
            "maxLength": 500
          },
          "registrationId": {
            "type": "string",
            "description": "ID of the associated registration.",
            "maxLength": 500,
            "format": "uuid"
          }
        }
      },
      "QuizSubmission": {
        "type": "object",
        "description": "A learner's answers to a quiz. Submitted as the `submitQuiz` request body and persisted verbatim as `TestSubmission.submissionData`. `registrationId` and `userId` are a convenience echo of the authoritative values on the enclosing `TestSubmission` (`registrationId` / `userId`, backed by the `registration_id` and `owner` `uuid NOT NULL` columns); read them from the enclosing submission, not from here.",
        "required": [
          "quizAbsPath",
          "testSessionId",
          "answers"
        ],
        "properties": {
          "testSessionId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "quizAbsPath": {
            "type": "string",
            "description": "The quiz abs path of the quizsubmission.",
            "maxLength": 500
          },
          "registrationId": {
            "type": "string",
            "description": "ID of the associated registration. Optional, because a submission may not carry this echo; when it is absent the authoritative value is `TestSubmission.registrationId`. Absence MUST be expressed as `null` or an omitted property - the empty string is not a valid identifier.",
            "maxLength": 500,
            "format": "uuid",
            "nullable": true,
            "x-oapi-codegen-extra-tags": {
              "json": "registrationId,omitempty"
            }
          },
          "userId": {
            "type": "string",
            "description": "ID of the user who owns or created this resource. Optional, because a submission may not carry this echo; when it is absent the authoritative value is `TestSubmission.userId`. Absence MUST be expressed as `null` or an omitted property - the empty string is not a valid identifier.",
            "maxLength": 500,
            "format": "uuid",
            "nullable": true,
            "x-oapi-codegen-extra-tags": {
              "json": "userId,omitempty"
            }
          },
          "answers": {
            "type": "array",
            "items": {
              "x-go-type": "SubmittedAnswer",
              "type": "object",
              "required": [
                "questionId",
                "selectedOptionId",
                "answerText"
              ],
              "properties": {
                "questionId": {
                  "type": "string",
                  "description": "ID of the associated question. Mirrors `Question.id`, a content-authored string rather than a database row identifier, so it is not a UUID.",
                  "example": "q1",
                  "maxLength": 500,
                  "x-id-format": "external"
                },
                "selectedOptionId": {
                  "type": "object",
                  "additionalProperties": {
                    "type": "boolean"
                  },
                  "description": "Map of selected option IDs to a boolean value indicating if it was selected."
                },
                "answerText": {
                  "type": "string",
                  "description": "The answer text of the submittedanswer.",
                  "maxLength": 500
                }
              }
            },
            "description": "The answers of the quizsubmission."
          }
        }
      },
      "SubmittedAnswer": {
        "type": "object",
        "required": [
          "questionId",
          "selectedOptionId",
          "answerText"
        ],
        "properties": {
          "questionId": {
            "type": "string",
            "description": "ID of the associated question. Mirrors `Question.id`, a content-authored string rather than a database row identifier, so it is not a UUID.",
            "example": "q1",
            "maxLength": 500,
            "x-id-format": "external"
          },
          "selectedOptionId": {
            "type": "object",
            "additionalProperties": {
              "type": "boolean"
            },
            "description": "Map of selected option IDs to a boolean value indicating if it was selected."
          },
          "answerText": {
            "type": "string",
            "description": "The answer text of the submittedanswer.",
            "maxLength": 500
          }
        }
      },
      "TestSubmissionStatus": {
        "type": "string",
        "enum": [
          "not-attempted",
          "failed",
          "passed"
        ],
        "x-enum-varnames": [
          "TestSubmissionStatusNotAttempted",
          "TestSubmissionStatusFailed",
          "TestSubmissionStatusPassed"
        ]
      },
      "TestSubmission": {
        "type": "object",
        "required": [
          "id",
          "registrationId",
          "testAbsPath",
          "userId",
          "createdAt",
          "status",
          "test"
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
            "x-oapi-codegen-extra-tags": {
              "db": "id",
              "json": "id"
            }
          },
          "registrationId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "registration_id",
              "json": "registrationId"
            }
          },
          "testAbsPath": {
            "type": "string",
            "x-oapi-codegen-extra-tags": {
              "db": "test_abs_path"
            },
            "description": "The test abs path of the testsubmission.",
            "maxLength": 500
          },
          "userId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "owner"
            }
          },
          "createdAt": {
            "description": "When the submission was created or started",
            "type": "string",
            "format": "date-time",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            }
          },
          "updatedAt": {
            "description": "When the submission was last updated",
            "type": "string",
            "format": "date-time",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            }
          },
          "deletedAt": {
            "description": "Timestamp when the resource was deleted.",
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "submittedAt": {
            "type": "string",
            "format": "date-time",
            "x-oapi-codegen-extra-tags": {
              "db": "submitted_at"
            },
            "description": "The submitted at of the testsubmission."
          },
          "submissionData": {
            "type": "object",
            "description": "A learner's answers to a quiz. Submitted as the `submitQuiz` request body and persisted verbatim as `TestSubmission.submissionData`. `registrationId` and `userId` are a convenience echo of the authoritative values on the enclosing `TestSubmission` (`registrationId` / `userId`, backed by the `registration_id` and `owner` `uuid NOT NULL` columns); read them from the enclosing submission, not from here.",
            "required": [
              "quizAbsPath",
              "testSessionId",
              "answers"
            ],
            "properties": {
              "testSessionId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "quizAbsPath": {
                "type": "string",
                "description": "The quiz abs path of the quizsubmission.",
                "maxLength": 500
              },
              "registrationId": {
                "type": "string",
                "description": "ID of the associated registration. Optional, because a submission may not carry this echo; when it is absent the authoritative value is `TestSubmission.registrationId`. Absence MUST be expressed as `null` or an omitted property - the empty string is not a valid identifier.",
                "maxLength": 500,
                "format": "uuid",
                "nullable": true,
                "x-oapi-codegen-extra-tags": {
                  "json": "registrationId,omitempty"
                }
              },
              "userId": {
                "type": "string",
                "description": "ID of the user who owns or created this resource. Optional, because a submission may not carry this echo; when it is absent the authoritative value is `TestSubmission.userId`. Absence MUST be expressed as `null` or an omitted property - the empty string is not a valid identifier.",
                "maxLength": 500,
                "format": "uuid",
                "nullable": true,
                "x-oapi-codegen-extra-tags": {
                  "json": "userId,omitempty"
                }
              },
              "answers": {
                "type": "array",
                "items": {
                  "x-go-type": "SubmittedAnswer",
                  "type": "object",
                  "required": [
                    "questionId",
                    "selectedOptionId",
                    "answerText"
                  ],
                  "properties": {
                    "questionId": {
                      "type": "string",
                      "description": "ID of the associated question. Mirrors `Question.id`, a content-authored string rather than a database row identifier, so it is not a UUID.",
                      "example": "q1",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "selectedOptionId": {
                      "type": "object",
                      "additionalProperties": {
                        "type": "boolean"
                      },
                      "description": "Map of selected option IDs to a boolean value indicating if it was selected."
                    },
                    "answerText": {
                      "type": "string",
                      "description": "The answer text of the submittedanswer.",
                      "maxLength": 500
                    }
                  }
                },
                "description": "The answers of the quizsubmission."
              }
            },
            "x-go-type": "QuizSubmission",
            "x-oapi-codegen-extra-tags": {
              "db": "submission_data"
            }
          },
          "expiresAt": {
            "type": "string",
            "description": "Expiry time for the test submission ( based on the time limit of the test )",
            "format": "date-time",
            "x-oapi-codegen-extra-tags": {
              "db": "expires_at"
            }
          },
          "status": {
            "x-go-type": "TestSubmissionStatus",
            "type": "string",
            "enum": [
              "not-attempted",
              "failed",
              "passed"
            ],
            "x-enum-varnames": [
              "TestSubmissionStatusNotAttempted",
              "TestSubmissionStatusFailed",
              "TestSubmissionStatusPassed"
            ]
          },
          "result": {
            "type": "object",
            "required": [
              "score",
              "passed",
              "totalMarks",
              "passPercentage",
              "quiz",
              "attemptedAt",
              "attempts",
              "percentageScored",
              "correctSubmissions"
            ],
            "properties": {
              "score": {
                "type": "integer",
                "description": "The score of the quizevaluationresult.",
                "minimum": 0
              },
              "passed": {
                "type": "boolean",
                "description": "The passed of the quizevaluationresult."
              },
              "percentageScored": {
                "type": "number",
                "format": "float",
                "description": "The percentage scored of the quizevaluationresult.",
                "minimum": 0
              },
              "totalMarks": {
                "type": "integer",
                "description": "The total marks of the quizevaluationresult.",
                "minimum": 0
              },
              "passPercentage": {
                "type": "number",
                "format": "float",
                "description": "The pass percentage of the quizevaluationresult.",
                "minimum": 0
              },
              "correctSubmissions": {
                "type": "object",
                "additionalProperties": {
                  "type": "boolean"
                },
                "description": "The correct submissions of the quizevaluationresult."
              },
              "quiz": {
                "x-go-type": "Quiz",
                "x-generate-db-helpers": true,
                "type": "object",
                "required": [
                  "id",
                  "title",
                  "orgId",
                  "description",
                  "slug",
                  "relPermalink",
                  "permalink",
                  "type",
                  "section",
                  "layout",
                  "date",
                  "final",
                  "lastmod",
                  "draft",
                  "filePath",
                  "passPercentage",
                  "timeLimit",
                  "maxAttempts",
                  "questions",
                  "totalQuestions",
                  "totalQuestionsInBank",
                  "totalQuestionSets",
                  "totalMarks",
                  "prerequisites",
                  "nextPage"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "x-go-name": "ID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id"
                    },
                    "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                    "example": "corporate-sustainability",
                    "maxLength": 500,
                    "x-id-format": "external"
                  },
                  "orgId": {
                    "type": "string",
                    "description": "Organization ID that owns this quiz",
                    "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                    "x-oapi-codegen-extra-tags": {
                      "db": "org_id",
                      "json": "orgId"
                    },
                    "maxLength": 500,
                    "format": "uuid"
                  },
                  "final": {
                    "type": "boolean",
                    "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                    "example": true
                  },
                  "title": {
                    "type": "string",
                    "description": "The title of the quiz.",
                    "maxLength": 500
                  },
                  "description": {
                    "type": "string",
                    "description": "Description of the quiz.",
                    "maxLength": 5000
                  },
                  "slug": {
                    "type": "string",
                    "description": "The slug of the quiz.",
                    "maxLength": 500
                  },
                  "relPermalink": {
                    "type": "string",
                    "description": "The rel permalink of the quiz.",
                    "maxLength": 500
                  },
                  "permalink": {
                    "type": "string",
                    "description": "The permalink of the quiz.",
                    "maxLength": 500
                  },
                  "type": {
                    "type": "string",
                    "description": "Type of the resource.",
                    "maxLength": 255
                  },
                  "section": {
                    "type": "string",
                    "description": "The section of the quiz.",
                    "maxLength": 500
                  },
                  "layout": {
                    "type": "string",
                    "description": "The layout of the quiz.",
                    "maxLength": 500
                  },
                  "date": {
                    "type": "string",
                    "format": "date",
                    "description": "The date of the quiz."
                  },
                  "lastmod": {
                    "type": "string",
                    "format": "date",
                    "description": "The lastmod of the quiz."
                  },
                  "draft": {
                    "type": "boolean",
                    "description": "The draft of the quiz."
                  },
                  "filePath": {
                    "type": "string",
                    "description": "The file path of the quiz.",
                    "maxLength": 500
                  },
                  "passPercentage": {
                    "type": "number",
                    "format": "float",
                    "description": "The pass percentage of the quiz.",
                    "minimum": 0
                  },
                  "timeLimit": {
                    "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                    "oneOf": [
                      {
                        "type": "integer",
                        "minimum": 0
                      },
                      {
                        "type": "string"
                      }
                    ],
                    "x-go-type": "QuizTimeLimit",
                    "x-go-type-skip-optional-pointer": true
                  },
                  "maxAttempts": {
                    "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                    "type": "integer",
                    "minimum": 0
                  },
                  "questions": {
                    "type": "array",
                    "items": {
                      "x-go-type": "Question",
                      "type": "object",
                      "required": [
                        "id",
                        "text",
                        "type",
                        "marks",
                        "options",
                        "correctAnswer"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                          "example": "q1",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "text": {
                          "type": "string",
                          "description": "The text of the question.",
                          "maxLength": 500
                        },
                        "type": {
                          "x-go-type": "QuestionType",
                          "type": "string",
                          "x-enum-varnames": [
                            "QuestionTypeMultipleAnswers",
                            "QuestionTypeSingleAnswer",
                            "QuestionTypeShortAnswer",
                            "QuestionTypeEssay"
                          ],
                          "enum": [
                            "multiple-answers",
                            "single-answer",
                            "short-answer",
                            "essay"
                          ]
                        },
                        "marks": {
                          "type": "integer",
                          "description": "The marks of the question.",
                          "minimum": 0
                        },
                        "multipleAnswers": {
                          "type": "boolean",
                          "description": "The multiple answers of the question."
                        },
                        "options": {
                          "type": "array",
                          "items": {
                            "x-go-type": "QuestionOption",
                            "type": "object",
                            "required": [
                              "id",
                              "text",
                              "isCorrect"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                "example": "a",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "text": {
                                "type": "string",
                                "description": "The text of the questionoption.",
                                "maxLength": 500
                              },
                              "isCorrect": {
                                "type": "boolean",
                                "description": "The is correct of the questionoption."
                              }
                            }
                          },
                          "description": "The options of the question."
                        },
                        "correctAnswer": {
                          "type": "string",
                          "description": "The correct answer of the question.",
                          "maxLength": 500
                        }
                      }
                    },
                    "description": "The questions of the quiz."
                  },
                  "totalQuestions": {
                    "type": "integer",
                    "description": "The total questions of the quiz.",
                    "minimum": 0
                  },
                  "totalQuestionsInBank": {
                    "type": "integer",
                    "description": "The total questions in bank of the quiz.",
                    "minimum": 0
                  },
                  "totalQuestionSets": {
                    "type": "integer",
                    "description": "The total question sets of the quiz.",
                    "minimum": 0
                  },
                  "totalMarks": {
                    "type": "integer",
                    "description": "The total marks of the quiz.",
                    "minimum": 0
                  },
                  "prerequisites": {
                    "type": "array",
                    "items": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    },
                    "description": "The prerequisites of the quiz."
                  },
                  "parent": {
                    "x-go-type": "Parent",
                    "type": "object",
                    "required": [
                      "id",
                      "title",
                      "relPermalink",
                      "type"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                        "example": "introduction-to-devops-and-sre",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "title": {
                        "type": "string",
                        "description": "The title of the parent.",
                        "maxLength": 500
                      },
                      "relPermalink": {
                        "type": "string",
                        "description": "The rel permalink of the parent.",
                        "maxLength": 500
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of the resource.",
                        "maxLength": 255
                      }
                    }
                  },
                  "nextPage": {
                    "x-go-type": "Parent",
                    "type": "object",
                    "required": [
                      "id",
                      "title",
                      "relPermalink",
                      "type"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                        "example": "introduction-to-devops-and-sre",
                        "maxLength": 500,
                        "x-id-format": "external"
                      },
                      "title": {
                        "type": "string",
                        "description": "The title of the parent.",
                        "maxLength": 500
                      },
                      "relPermalink": {
                        "type": "string",
                        "description": "The rel permalink of the parent.",
                        "maxLength": 500
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of the resource.",
                        "maxLength": 255
                      }
                    }
                  }
                }
              },
              "attemptedAt": {
                "type": "string",
                "format": "date-time",
                "description": "The attempted at of the quizevaluationresult."
              },
              "attempts": {
                "type": "integer",
                "description": "The attempts of the quizevaluationresult.",
                "minimum": 0
              }
            },
            "x-go-type": "QuizEvaluationResult",
            "x-oapi-codegen-extra-tags": {
              "db": "result"
            }
          },
          "test": {
            "x-generate-db-helpers": true,
            "type": "object",
            "required": [
              "id",
              "title",
              "orgId",
              "description",
              "slug",
              "relPermalink",
              "permalink",
              "type",
              "section",
              "layout",
              "date",
              "final",
              "lastmod",
              "draft",
              "filePath",
              "passPercentage",
              "timeLimit",
              "maxAttempts",
              "questions",
              "totalQuestions",
              "totalQuestionsInBank",
              "totalQuestionSets",
              "totalMarks",
              "prerequisites",
              "nextPage"
            ],
            "properties": {
              "id": {
                "type": "string",
                "x-go-name": "ID",
                "x-oapi-codegen-extra-tags": {
                  "json": "id"
                },
                "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                "example": "corporate-sustainability",
                "maxLength": 500,
                "x-id-format": "external"
              },
              "orgId": {
                "type": "string",
                "description": "Organization ID that owns this quiz",
                "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                "x-oapi-codegen-extra-tags": {
                  "db": "org_id",
                  "json": "orgId"
                },
                "maxLength": 500,
                "format": "uuid"
              },
              "final": {
                "type": "boolean",
                "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                "example": true
              },
              "title": {
                "type": "string",
                "description": "The title of the quiz.",
                "maxLength": 500
              },
              "description": {
                "type": "string",
                "description": "Description of the quiz.",
                "maxLength": 5000
              },
              "slug": {
                "type": "string",
                "description": "The slug of the quiz.",
                "maxLength": 500
              },
              "relPermalink": {
                "type": "string",
                "description": "The rel permalink of the quiz.",
                "maxLength": 500
              },
              "permalink": {
                "type": "string",
                "description": "The permalink of the quiz.",
                "maxLength": 500
              },
              "type": {
                "type": "string",
                "description": "Type of the resource.",
                "maxLength": 255
              },
              "section": {
                "type": "string",
                "description": "The section of the quiz.",
                "maxLength": 500
              },
              "layout": {
                "type": "string",
                "description": "The layout of the quiz.",
                "maxLength": 500
              },
              "date": {
                "type": "string",
                "format": "date",
                "description": "The date of the quiz."
              },
              "lastmod": {
                "type": "string",
                "format": "date",
                "description": "The lastmod of the quiz."
              },
              "draft": {
                "type": "boolean",
                "description": "The draft of the quiz."
              },
              "filePath": {
                "type": "string",
                "description": "The file path of the quiz.",
                "maxLength": 500
              },
              "passPercentage": {
                "type": "number",
                "format": "float",
                "description": "The pass percentage of the quiz.",
                "minimum": 0
              },
              "timeLimit": {
                "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                "oneOf": [
                  {
                    "type": "integer",
                    "minimum": 0
                  },
                  {
                    "type": "string"
                  }
                ],
                "x-go-type": "QuizTimeLimit",
                "x-go-type-skip-optional-pointer": true
              },
              "maxAttempts": {
                "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                "type": "integer",
                "minimum": 0
              },
              "questions": {
                "type": "array",
                "items": {
                  "x-go-type": "Question",
                  "type": "object",
                  "required": [
                    "id",
                    "text",
                    "type",
                    "marks",
                    "options",
                    "correctAnswer"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                      "example": "q1",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "text": {
                      "type": "string",
                      "description": "The text of the question.",
                      "maxLength": 500
                    },
                    "type": {
                      "x-go-type": "QuestionType",
                      "type": "string",
                      "x-enum-varnames": [
                        "QuestionTypeMultipleAnswers",
                        "QuestionTypeSingleAnswer",
                        "QuestionTypeShortAnswer",
                        "QuestionTypeEssay"
                      ],
                      "enum": [
                        "multiple-answers",
                        "single-answer",
                        "short-answer",
                        "essay"
                      ]
                    },
                    "marks": {
                      "type": "integer",
                      "description": "The marks of the question.",
                      "minimum": 0
                    },
                    "multipleAnswers": {
                      "type": "boolean",
                      "description": "The multiple answers of the question."
                    },
                    "options": {
                      "type": "array",
                      "items": {
                        "x-go-type": "QuestionOption",
                        "type": "object",
                        "required": [
                          "id",
                          "text",
                          "isCorrect"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                            "example": "a",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "text": {
                            "type": "string",
                            "description": "The text of the questionoption.",
                            "maxLength": 500
                          },
                          "isCorrect": {
                            "type": "boolean",
                            "description": "The is correct of the questionoption."
                          }
                        }
                      },
                      "description": "The options of the question."
                    },
                    "correctAnswer": {
                      "type": "string",
                      "description": "The correct answer of the question.",
                      "maxLength": 500
                    }
                  }
                },
                "description": "The questions of the quiz."
              },
              "totalQuestions": {
                "type": "integer",
                "description": "The total questions of the quiz.",
                "minimum": 0
              },
              "totalQuestionsInBank": {
                "type": "integer",
                "description": "The total questions in bank of the quiz.",
                "minimum": 0
              },
              "totalQuestionSets": {
                "type": "integer",
                "description": "The total question sets of the quiz.",
                "minimum": 0
              },
              "totalMarks": {
                "type": "integer",
                "description": "The total marks of the quiz.",
                "minimum": 0
              },
              "prerequisites": {
                "type": "array",
                "items": {
                  "x-go-type": "Parent",
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "relPermalink",
                    "type"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                      "example": "introduction-to-devops-and-sre",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the parent.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the parent.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    }
                  }
                },
                "description": "The prerequisites of the quiz."
              },
              "parent": {
                "x-go-type": "Parent",
                "type": "object",
                "required": [
                  "id",
                  "title",
                  "relPermalink",
                  "type"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                    "example": "introduction-to-devops-and-sre",
                    "maxLength": 500,
                    "x-id-format": "external"
                  },
                  "title": {
                    "type": "string",
                    "description": "The title of the parent.",
                    "maxLength": 500
                  },
                  "relPermalink": {
                    "type": "string",
                    "description": "The rel permalink of the parent.",
                    "maxLength": 500
                  },
                  "type": {
                    "type": "string",
                    "description": "Type of the resource.",
                    "maxLength": 255
                  }
                }
              },
              "nextPage": {
                "x-go-type": "Parent",
                "type": "object",
                "required": [
                  "id",
                  "title",
                  "relPermalink",
                  "type"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                    "example": "introduction-to-devops-and-sre",
                    "maxLength": 500,
                    "x-id-format": "external"
                  },
                  "title": {
                    "type": "string",
                    "description": "The title of the parent.",
                    "maxLength": 500
                  },
                  "relPermalink": {
                    "type": "string",
                    "description": "The rel permalink of the parent.",
                    "maxLength": 500
                  },
                  "type": {
                    "type": "string",
                    "description": "Type of the resource.",
                    "maxLength": 255
                  }
                }
              }
            },
            "x-go-type": "Quiz"
          }
        }
      },
      "QuizEvaluationResult": {
        "type": "object",
        "required": [
          "score",
          "passed",
          "totalMarks",
          "passPercentage",
          "quiz",
          "attemptedAt",
          "attempts",
          "percentageScored",
          "correctSubmissions"
        ],
        "properties": {
          "score": {
            "type": "integer",
            "description": "The score of the quizevaluationresult.",
            "minimum": 0
          },
          "passed": {
            "type": "boolean",
            "description": "The passed of the quizevaluationresult."
          },
          "percentageScored": {
            "type": "number",
            "format": "float",
            "description": "The percentage scored of the quizevaluationresult.",
            "minimum": 0
          },
          "totalMarks": {
            "type": "integer",
            "description": "The total marks of the quizevaluationresult.",
            "minimum": 0
          },
          "passPercentage": {
            "type": "number",
            "format": "float",
            "description": "The pass percentage of the quizevaluationresult.",
            "minimum": 0
          },
          "correctSubmissions": {
            "type": "object",
            "additionalProperties": {
              "type": "boolean"
            },
            "description": "The correct submissions of the quizevaluationresult."
          },
          "quiz": {
            "x-go-type": "Quiz",
            "x-generate-db-helpers": true,
            "type": "object",
            "required": [
              "id",
              "title",
              "orgId",
              "description",
              "slug",
              "relPermalink",
              "permalink",
              "type",
              "section",
              "layout",
              "date",
              "final",
              "lastmod",
              "draft",
              "filePath",
              "passPercentage",
              "timeLimit",
              "maxAttempts",
              "questions",
              "totalQuestions",
              "totalQuestionsInBank",
              "totalQuestionSets",
              "totalMarks",
              "prerequisites",
              "nextPage"
            ],
            "properties": {
              "id": {
                "type": "string",
                "x-go-name": "ID",
                "x-oapi-codegen-extra-tags": {
                  "json": "id"
                },
                "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                "example": "corporate-sustainability",
                "maxLength": 500,
                "x-id-format": "external"
              },
              "orgId": {
                "type": "string",
                "description": "Organization ID that owns this quiz",
                "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                "x-oapi-codegen-extra-tags": {
                  "db": "org_id",
                  "json": "orgId"
                },
                "maxLength": 500,
                "format": "uuid"
              },
              "final": {
                "type": "boolean",
                "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                "example": true
              },
              "title": {
                "type": "string",
                "description": "The title of the quiz.",
                "maxLength": 500
              },
              "description": {
                "type": "string",
                "description": "Description of the quiz.",
                "maxLength": 5000
              },
              "slug": {
                "type": "string",
                "description": "The slug of the quiz.",
                "maxLength": 500
              },
              "relPermalink": {
                "type": "string",
                "description": "The rel permalink of the quiz.",
                "maxLength": 500
              },
              "permalink": {
                "type": "string",
                "description": "The permalink of the quiz.",
                "maxLength": 500
              },
              "type": {
                "type": "string",
                "description": "Type of the resource.",
                "maxLength": 255
              },
              "section": {
                "type": "string",
                "description": "The section of the quiz.",
                "maxLength": 500
              },
              "layout": {
                "type": "string",
                "description": "The layout of the quiz.",
                "maxLength": 500
              },
              "date": {
                "type": "string",
                "format": "date",
                "description": "The date of the quiz."
              },
              "lastmod": {
                "type": "string",
                "format": "date",
                "description": "The lastmod of the quiz."
              },
              "draft": {
                "type": "boolean",
                "description": "The draft of the quiz."
              },
              "filePath": {
                "type": "string",
                "description": "The file path of the quiz.",
                "maxLength": 500
              },
              "passPercentage": {
                "type": "number",
                "format": "float",
                "description": "The pass percentage of the quiz.",
                "minimum": 0
              },
              "timeLimit": {
                "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                "oneOf": [
                  {
                    "type": "integer",
                    "minimum": 0
                  },
                  {
                    "type": "string"
                  }
                ],
                "x-go-type": "QuizTimeLimit",
                "x-go-type-skip-optional-pointer": true
              },
              "maxAttempts": {
                "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                "type": "integer",
                "minimum": 0
              },
              "questions": {
                "type": "array",
                "items": {
                  "x-go-type": "Question",
                  "type": "object",
                  "required": [
                    "id",
                    "text",
                    "type",
                    "marks",
                    "options",
                    "correctAnswer"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                      "example": "q1",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "text": {
                      "type": "string",
                      "description": "The text of the question.",
                      "maxLength": 500
                    },
                    "type": {
                      "x-go-type": "QuestionType",
                      "type": "string",
                      "x-enum-varnames": [
                        "QuestionTypeMultipleAnswers",
                        "QuestionTypeSingleAnswer",
                        "QuestionTypeShortAnswer",
                        "QuestionTypeEssay"
                      ],
                      "enum": [
                        "multiple-answers",
                        "single-answer",
                        "short-answer",
                        "essay"
                      ]
                    },
                    "marks": {
                      "type": "integer",
                      "description": "The marks of the question.",
                      "minimum": 0
                    },
                    "multipleAnswers": {
                      "type": "boolean",
                      "description": "The multiple answers of the question."
                    },
                    "options": {
                      "type": "array",
                      "items": {
                        "x-go-type": "QuestionOption",
                        "type": "object",
                        "required": [
                          "id",
                          "text",
                          "isCorrect"
                        ],
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                            "example": "a",
                            "maxLength": 500,
                            "x-id-format": "external"
                          },
                          "text": {
                            "type": "string",
                            "description": "The text of the questionoption.",
                            "maxLength": 500
                          },
                          "isCorrect": {
                            "type": "boolean",
                            "description": "The is correct of the questionoption."
                          }
                        }
                      },
                      "description": "The options of the question."
                    },
                    "correctAnswer": {
                      "type": "string",
                      "description": "The correct answer of the question.",
                      "maxLength": 500
                    }
                  }
                },
                "description": "The questions of the quiz."
              },
              "totalQuestions": {
                "type": "integer",
                "description": "The total questions of the quiz.",
                "minimum": 0
              },
              "totalQuestionsInBank": {
                "type": "integer",
                "description": "The total questions in bank of the quiz.",
                "minimum": 0
              },
              "totalQuestionSets": {
                "type": "integer",
                "description": "The total question sets of the quiz.",
                "minimum": 0
              },
              "totalMarks": {
                "type": "integer",
                "description": "The total marks of the quiz.",
                "minimum": 0
              },
              "prerequisites": {
                "type": "array",
                "items": {
                  "x-go-type": "Parent",
                  "type": "object",
                  "required": [
                    "id",
                    "title",
                    "relPermalink",
                    "type"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                      "example": "introduction-to-devops-and-sre",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "title": {
                      "type": "string",
                      "description": "The title of the parent.",
                      "maxLength": 500
                    },
                    "relPermalink": {
                      "type": "string",
                      "description": "The rel permalink of the parent.",
                      "maxLength": 500
                    },
                    "type": {
                      "type": "string",
                      "description": "Type of the resource.",
                      "maxLength": 255
                    }
                  }
                },
                "description": "The prerequisites of the quiz."
              },
              "parent": {
                "x-go-type": "Parent",
                "type": "object",
                "required": [
                  "id",
                  "title",
                  "relPermalink",
                  "type"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                    "example": "introduction-to-devops-and-sre",
                    "maxLength": 500,
                    "x-id-format": "external"
                  },
                  "title": {
                    "type": "string",
                    "description": "The title of the parent.",
                    "maxLength": 500
                  },
                  "relPermalink": {
                    "type": "string",
                    "description": "The rel permalink of the parent.",
                    "maxLength": 500
                  },
                  "type": {
                    "type": "string",
                    "description": "Type of the resource.",
                    "maxLength": 255
                  }
                }
              },
              "nextPage": {
                "x-go-type": "Parent",
                "type": "object",
                "required": [
                  "id",
                  "title",
                  "relPermalink",
                  "type"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                    "example": "introduction-to-devops-and-sre",
                    "maxLength": 500,
                    "x-id-format": "external"
                  },
                  "title": {
                    "type": "string",
                    "description": "The title of the parent.",
                    "maxLength": 500
                  },
                  "relPermalink": {
                    "type": "string",
                    "description": "The rel permalink of the parent.",
                    "maxLength": 500
                  },
                  "type": {
                    "type": "string",
                    "description": "Type of the resource.",
                    "maxLength": 255
                  }
                }
              }
            }
          },
          "attemptedAt": {
            "type": "string",
            "format": "date-time",
            "description": "The attempted at of the quizevaluationresult."
          },
          "attempts": {
            "type": "integer",
            "description": "The attempts of the quizevaluationresult.",
            "minimum": 0
          }
        }
      },
      "UserRegistration": {
        "type": "object",
        "required": [
          "curriculaTitle",
          "curriculaType",
          "curriculaPermalink",
          "registrationId",
          "status",
          "userId",
          "userEmail",
          "userLastName",
          "userFirstName",
          "userAvatarUrl",
          "totalCount"
        ],
        "properties": {
          "curriculaTitle": {
            "type": "string",
            "description": "Title of the curricula",
            "x-oapi-codegen-extra-tags": {
              "db": "curricula_title"
            },
            "maxLength": 500
          },
          "curriculaType": {
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ],
            "description": "Type of the curricula",
            "x-go-type": "ContentType",
            "x-oapi-codegen-extra-tags": {
              "db": "curricula_type"
            }
          },
          "curriculaPermalink": {
            "type": "string",
            "description": "Permalink of the curricula",
            "x-oapi-codegen-extra-tags": {
              "db": "curricula_permalink"
            },
            "maxLength": 500
          },
          "registrationId": {
            "type": "string",
            "format": "uuid",
            "description": "Unique ID of the registration",
            "x-oapi-codegen-extra-tags": {
              "db": "registration_id"
            }
          },
          "status": {
            "description": "Registration status",
            "x-go-type": "AcademyRegistrationStatus",
            "x-oapi-codegen-extra-tags": {
              "db": "status"
            },
            "type": "string",
            "enum": [
              "registered",
              "completed",
              "failed",
              "withdrawn"
            ]
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the registration was created",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            }
          },
          "userId": {
            "type": "string",
            "format": "uuid",
            "description": "ID of the user",
            "x-oapi-codegen-extra-tags": {
              "db": "user_id"
            }
          },
          "userFirstName": {
            "type": "string",
            "description": "First name of the user",
            "x-oapi-codegen-extra-tags": {
              "db": "user_first_name"
            },
            "maxLength": 500
          },
          "userLastName": {
            "type": "string",
            "description": "Last name of the user",
            "x-oapi-codegen-extra-tags": {
              "db": "user_last_name"
            },
            "maxLength": 500
          },
          "userEmail": {
            "type": "string",
            "format": "email",
            "description": "Email of the user",
            "x-oapi-codegen-extra-tags": {
              "db": "user_email"
            }
          },
          "userAvatarUrl": {
            "type": "string",
            "format": "uri",
            "description": "Avatar URL of the user",
            "x-oapi-codegen-extra-tags": {
              "db": "user_avatar_url"
            }
          },
          "totalCount": {
            "type": "integer",
            "format": "int64",
            "description": "Total count for pagination",
            "x-oapi-codegen-extra-tags": {
              "db": "total_count"
            },
            "minimum": 0
          }
        }
      },
      "CurriculaRegistrationsFilter": {
        "type": "object",
        "required": [
          "pageSize",
          "page",
          "contentType",
          "status"
        ],
        "properties": {
          "pageSize": {
            "type": "integer",
            "description": "The pageSize of the curricularegistrationsfilter.",
            "minimum": 1
          },
          "page": {
            "type": "integer",
            "description": "Current page number of the result set.",
            "minimum": 0
          },
          "contentType": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "The content type of the curricularegistrationsfilter."
          },
          "status": {
            "type": "array",
            "items": {
              "type": "string"
            },
            "description": "Current status of the resource."
          }
        }
      },
      "CurriculaRegistrationsResponse": {
        "type": "object",
        "required": [
          "data",
          "totalCount",
          "pageSize",
          "page"
        ],
        "properties": {
          "data": {
            "type": "array",
            "items": {
              "x-go-type": "UserRegistration",
              "type": "object",
              "required": [
                "curriculaTitle",
                "curriculaType",
                "curriculaPermalink",
                "registrationId",
                "status",
                "userId",
                "userEmail",
                "userLastName",
                "userFirstName",
                "userAvatarUrl",
                "totalCount"
              ],
              "properties": {
                "curriculaTitle": {
                  "type": "string",
                  "description": "Title of the curricula",
                  "x-oapi-codegen-extra-tags": {
                    "db": "curricula_title"
                  },
                  "maxLength": 500
                },
                "curriculaType": {
                  "type": "string",
                  "enum": [
                    "learning-path",
                    "challenge",
                    "certification"
                  ],
                  "description": "Type of the curricula",
                  "x-go-type": "ContentType",
                  "x-oapi-codegen-extra-tags": {
                    "db": "curricula_type"
                  }
                },
                "curriculaPermalink": {
                  "type": "string",
                  "description": "Permalink of the curricula",
                  "x-oapi-codegen-extra-tags": {
                    "db": "curricula_permalink"
                  },
                  "maxLength": 500
                },
                "registrationId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "Unique ID of the registration",
                  "x-oapi-codegen-extra-tags": {
                    "db": "registration_id"
                  }
                },
                "status": {
                  "description": "Registration status",
                  "x-go-type": "AcademyRegistrationStatus",
                  "x-oapi-codegen-extra-tags": {
                    "db": "status"
                  },
                  "type": "string",
                  "enum": [
                    "registered",
                    "completed",
                    "failed",
                    "withdrawn"
                  ]
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "When the registration was created",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  }
                },
                "userId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "ID of the user",
                  "x-oapi-codegen-extra-tags": {
                    "db": "user_id"
                  }
                },
                "userFirstName": {
                  "type": "string",
                  "description": "First name of the user",
                  "x-oapi-codegen-extra-tags": {
                    "db": "user_first_name"
                  },
                  "maxLength": 500
                },
                "userLastName": {
                  "type": "string",
                  "description": "Last name of the user",
                  "x-oapi-codegen-extra-tags": {
                    "db": "user_last_name"
                  },
                  "maxLength": 500
                },
                "userEmail": {
                  "type": "string",
                  "format": "email",
                  "description": "Email of the user",
                  "x-oapi-codegen-extra-tags": {
                    "db": "user_email"
                  }
                },
                "userAvatarUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "Avatar URL of the user",
                  "x-oapi-codegen-extra-tags": {
                    "db": "user_avatar_url"
                  }
                },
                "totalCount": {
                  "type": "integer",
                  "format": "int64",
                  "description": "Total count for pagination",
                  "x-oapi-codegen-extra-tags": {
                    "db": "total_count"
                  },
                  "minimum": 0
                }
              }
            },
            "description": "The data of the curricularegistrationsresponse."
          },
          "totalCount": {
            "type": "integer",
            "format": "int64",
            "description": "Total number of items available.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page.",
            "minimum": 1
          },
          "page": {
            "type": "integer",
            "description": "Current page number of the result set.",
            "minimum": 0
          }
        }
      },
      "UpdateCurrentItemProgressResponse": {
        "type": "object",
        "properties": {
          "message": {
            "type": "string",
            "description": "The message of the updatecurrentitemprogressresponse.",
            "maxLength": 500
          },
          "progressTracker": {
            "type": "object",
            "required": [
              "currentItem",
              "grades",
              "timeSpent",
              "completed",
              "completedItems"
            ],
            "properties": {
              "currentItem": {
                "type": "object",
                "additionalProperties": {
                  "x-go-type": "CurriculaCurrentItemData",
                  "type": "object",
                  "required": [
                    "id",
                    "lastOpened",
                    "contentType"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
                      "example": "kubernetes-quickstart",
                      "maxLength": 500,
                      "x-id-format": "external"
                    },
                    "lastOpened": {
                      "type": "string",
                      "format": "date-time",
                      "description": "The last opened of the curriculacurrentitemdata."
                    },
                    "contentType": {
                      "type": "string",
                      "enum": [
                        "learning-path",
                        "challenge",
                        "certification"
                      ],
                      "x-go-type": "ContentType"
                    }
                  }
                },
                "description": "The current item of the curriculaprogresstracker."
              },
              "grades": {
                "type": "object",
                "additionalProperties": {
                  "x-go-type": "QuizEvaluationResult",
                  "type": "object",
                  "required": [
                    "score",
                    "passed",
                    "totalMarks",
                    "passPercentage",
                    "quiz",
                    "attemptedAt",
                    "attempts",
                    "percentageScored",
                    "correctSubmissions"
                  ],
                  "properties": {
                    "score": {
                      "type": "integer",
                      "description": "The score of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "passed": {
                      "type": "boolean",
                      "description": "The passed of the quizevaluationresult."
                    },
                    "percentageScored": {
                      "type": "number",
                      "format": "float",
                      "description": "The percentage scored of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "totalMarks": {
                      "type": "integer",
                      "description": "The total marks of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "passPercentage": {
                      "type": "number",
                      "format": "float",
                      "description": "The pass percentage of the quizevaluationresult.",
                      "minimum": 0
                    },
                    "correctSubmissions": {
                      "type": "object",
                      "additionalProperties": {
                        "type": "boolean"
                      },
                      "description": "The correct submissions of the quizevaluationresult."
                    },
                    "quiz": {
                      "x-go-type": "Quiz",
                      "x-generate-db-helpers": true,
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "orgId",
                        "description",
                        "slug",
                        "relPermalink",
                        "permalink",
                        "type",
                        "section",
                        "layout",
                        "date",
                        "final",
                        "lastmod",
                        "draft",
                        "filePath",
                        "passPercentage",
                        "timeLimit",
                        "maxAttempts",
                        "questions",
                        "totalQuestions",
                        "totalQuestionsInBank",
                        "totalQuestionSets",
                        "totalMarks",
                        "prerequisites",
                        "nextPage"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "x-go-name": "ID",
                          "x-oapi-codegen-extra-tags": {
                            "json": "id"
                          },
                          "description": "Quiz ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID - stored records carry authored slugs.",
                          "example": "corporate-sustainability",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "orgId": {
                          "type": "string",
                          "description": "Organization ID that owns this quiz",
                          "example": "d011fd20-a3f5-4480-883b-dfb34321d168",
                          "x-oapi-codegen-extra-tags": {
                            "db": "org_id",
                            "json": "orgId"
                          },
                          "maxLength": 500,
                          "format": "uuid"
                        },
                        "final": {
                          "type": "boolean",
                          "description": "Indicates if the quiz is final . i.e this quiz will used to evaluate the completion of parent section eg course , module , learning path",
                          "example": true
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the quiz.",
                          "maxLength": 500
                        },
                        "description": {
                          "type": "string",
                          "description": "Description of the quiz.",
                          "maxLength": 5000
                        },
                        "slug": {
                          "type": "string",
                          "description": "The slug of the quiz.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the quiz.",
                          "maxLength": 500
                        },
                        "permalink": {
                          "type": "string",
                          "description": "The permalink of the quiz.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        },
                        "section": {
                          "type": "string",
                          "description": "The section of the quiz.",
                          "maxLength": 500
                        },
                        "layout": {
                          "type": "string",
                          "description": "The layout of the quiz.",
                          "maxLength": 500
                        },
                        "date": {
                          "type": "string",
                          "format": "date",
                          "description": "The date of the quiz."
                        },
                        "lastmod": {
                          "type": "string",
                          "format": "date",
                          "description": "The lastmod of the quiz."
                        },
                        "draft": {
                          "type": "boolean",
                          "description": "The draft of the quiz."
                        },
                        "filePath": {
                          "type": "string",
                          "description": "The file path of the quiz.",
                          "maxLength": 500
                        },
                        "passPercentage": {
                          "type": "number",
                          "format": "float",
                          "description": "The pass percentage of the quiz.",
                          "minimum": 0
                        },
                        "timeLimit": {
                          "description": "Time limit for the quiz in minutes. A value of 0 indicates no time limit. Accepts a number or a string because both forms are real production data - the Hugo theme emits a JSON number, while payloads persisted by earlier revisions hold a string such as \"25\" or the non-numeric sentinel \"infinite\". A string that does not parse to a positive number means \"no time limit\" and normalizes to 0.",
                          "oneOf": [
                            {
                              "type": "integer",
                              "minimum": 0
                            },
                            {
                              "type": "string"
                            }
                          ],
                          "x-go-type": "QuizTimeLimit",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "maxAttempts": {
                          "description": "Maximum number of attempts allowed for the quiz. A value of 0 indicates unlimited attempts.",
                          "type": "integer",
                          "minimum": 0
                        },
                        "questions": {
                          "type": "array",
                          "items": {
                            "x-go-type": "Question",
                            "type": "object",
                            "required": [
                              "id",
                              "text",
                              "type",
                              "marks",
                              "options",
                              "correctAnswer"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Question ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                "example": "q1",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "text": {
                                "type": "string",
                                "description": "The text of the question.",
                                "maxLength": 500
                              },
                              "type": {
                                "x-go-type": "QuestionType",
                                "type": "string",
                                "x-enum-varnames": [
                                  "QuestionTypeMultipleAnswers",
                                  "QuestionTypeSingleAnswer",
                                  "QuestionTypeShortAnswer",
                                  "QuestionTypeEssay"
                                ],
                                "enum": [
                                  "multiple-answers",
                                  "single-answer",
                                  "short-answer",
                                  "essay"
                                ]
                              },
                              "marks": {
                                "type": "integer",
                                "description": "The marks of the question.",
                                "minimum": 0
                              },
                              "multipleAnswers": {
                                "type": "boolean",
                                "description": "The multiple answers of the question."
                              },
                              "options": {
                                "type": "array",
                                "items": {
                                  "x-go-type": "QuestionOption",
                                  "type": "object",
                                  "required": [
                                    "id",
                                    "text",
                                    "isCorrect"
                                  ],
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "description": "QuestionOption ID. Authored in the quiz's Hugo front matter, not a database row, so it is an opaque content-scoped string. Not a UUID.",
                                      "example": "a",
                                      "maxLength": 500,
                                      "x-id-format": "external"
                                    },
                                    "text": {
                                      "type": "string",
                                      "description": "The text of the questionoption.",
                                      "maxLength": 500
                                    },
                                    "isCorrect": {
                                      "type": "boolean",
                                      "description": "The is correct of the questionoption."
                                    }
                                  }
                                },
                                "description": "The options of the question."
                              },
                              "correctAnswer": {
                                "type": "string",
                                "description": "The correct answer of the question.",
                                "maxLength": 500
                              }
                            }
                          },
                          "description": "The questions of the quiz."
                        },
                        "totalQuestions": {
                          "type": "integer",
                          "description": "The total questions of the quiz.",
                          "minimum": 0
                        },
                        "totalQuestionsInBank": {
                          "type": "integer",
                          "description": "The total questions in bank of the quiz.",
                          "minimum": 0
                        },
                        "totalQuestionSets": {
                          "type": "integer",
                          "description": "The total question sets of the quiz.",
                          "minimum": 0
                        },
                        "totalMarks": {
                          "type": "integer",
                          "description": "The total marks of the quiz.",
                          "minimum": 0
                        },
                        "prerequisites": {
                          "type": "array",
                          "items": {
                            "x-go-type": "Parent",
                            "type": "object",
                            "required": [
                              "id",
                              "title",
                              "relPermalink",
                              "type"
                            ],
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                                "example": "introduction-to-devops-and-sre",
                                "maxLength": 500,
                                "x-id-format": "external"
                              },
                              "title": {
                                "type": "string",
                                "description": "The title of the parent.",
                                "maxLength": 500
                              },
                              "relPermalink": {
                                "type": "string",
                                "description": "The rel permalink of the parent.",
                                "maxLength": 500
                              },
                              "type": {
                                "type": "string",
                                "description": "Type of the resource.",
                                "maxLength": 255
                              }
                            }
                          },
                          "description": "The prerequisites of the quiz."
                        },
                        "parent": {
                          "x-go-type": "Parent",
                          "type": "object",
                          "required": [
                            "id",
                            "title",
                            "relPermalink",
                            "type"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                              "example": "introduction-to-devops-and-sre",
                              "maxLength": 500,
                              "x-id-format": "external"
                            },
                            "title": {
                              "type": "string",
                              "description": "The title of the parent.",
                              "maxLength": 500
                            },
                            "relPermalink": {
                              "type": "string",
                              "description": "The rel permalink of the parent.",
                              "maxLength": 500
                            },
                            "type": {
                              "type": "string",
                              "description": "Type of the resource.",
                              "maxLength": 255
                            }
                          }
                        },
                        "nextPage": {
                          "x-go-type": "Parent",
                          "type": "object",
                          "required": [
                            "id",
                            "title",
                            "relPermalink",
                            "type"
                          ],
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                              "example": "introduction-to-devops-and-sre",
                              "maxLength": 500,
                              "x-id-format": "external"
                            },
                            "title": {
                              "type": "string",
                              "description": "The title of the parent.",
                              "maxLength": 500
                            },
                            "relPermalink": {
                              "type": "string",
                              "description": "The rel permalink of the parent.",
                              "maxLength": 500
                            },
                            "type": {
                              "type": "string",
                              "description": "Type of the resource.",
                              "maxLength": 255
                            }
                          }
                        }
                      }
                    },
                    "attemptedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "The attempted at of the quizevaluationresult."
                    },
                    "attempts": {
                      "type": "integer",
                      "description": "The attempts of the quizevaluationresult.",
                      "minimum": 0
                    }
                  }
                },
                "description": "The grades of the curriculaprogresstracker."
              },
              "timeSpent": {
                "type": "integer",
                "description": "Total time spent in seconds",
                "minimum": 0
              },
              "completedItems": {
                "type": "object",
                "description": "Items that have been completed (map of item IDs to item data)",
                "additionalProperties": {
                  "x-go-type": "ProgressItemCompleted",
                  "type": "object",
                  "required": [
                    "completedAt",
                    "itemData"
                  ],
                  "properties": {
                    "completedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the item was completed"
                    },
                    "itemData": {
                      "x-go-type": "Parent",
                      "type": "object",
                      "required": [
                        "id",
                        "title",
                        "relPermalink",
                        "type"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Parent ID. Identifies a Hugo content page, not a database row, so it is an opaque content-scoped string. Not a UUID. See `Quiz.id`.",
                          "example": "introduction-to-devops-and-sre",
                          "maxLength": 500,
                          "x-id-format": "external"
                        },
                        "title": {
                          "type": "string",
                          "description": "The title of the parent.",
                          "maxLength": 500
                        },
                        "relPermalink": {
                          "type": "string",
                          "description": "The rel permalink of the parent.",
                          "maxLength": 500
                        },
                        "type": {
                          "type": "string",
                          "description": "Type of the resource.",
                          "maxLength": 255
                        }
                      }
                    }
                  }
                }
              },
              "completed": {
                "type": "string",
                "format": "date-time",
                "x-go-type": "core.NullTime",
                "description": "The completed of the curriculaprogresstracker."
              }
            }
          },
          "registrationId": {
            "type": "string",
            "description": "ID of the associated registration.",
            "maxLength": 500,
            "format": "uuid"
          },
          "contentType": {
            "type": "string",
            "enum": [
              "learning-path",
              "challenge",
              "certification"
            ]
          },
          "itemData": {
            "type": "object",
            "required": [
              "id",
              "lastOpened",
              "contentType"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "CurriculaCurrentItemData ID. Identifies the Hugo content page the learner currently has open, not a database row, so it is an opaque content-scoped string. Not a UUID - production values include slugs, full permalink URLs and the empty string.",
                "example": "kubernetes-quickstart",
                "maxLength": 500,
                "x-id-format": "external"
              },
              "lastOpened": {
                "type": "string",
                "format": "date-time",
                "description": "The last opened of the curriculacurrentitemdata."
              },
              "contentType": {
                "type": "string",
                "enum": [
                  "learning-path",
                  "challenge",
                  "certification"
                ],
                "x-go-type": "ContentType"
              }
            }
          }
        }
      }
    }
  }
};

export default AcademySchema;
