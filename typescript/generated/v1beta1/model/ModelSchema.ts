/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ModelSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Model",
    "description": "OpenAPI schema for Meshery model registration and management.",
    "x-deprecated": true,
    "x-superseded-by": "v1beta2",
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
      "name": "Models",
      "description": "Operations related to mesh models"
    }
  ],
  "paths": {
    "/api/meshmodels/register": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Models"
        ],
        "summary": "Register mesh models",
        "operationId": "registerMeshmodels",
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "importBody",
                  "uploadType",
                  "register"
                ],
                "properties": {
                  "importBody": {
                    "oneOf": [
                      {
                        "title": "File Import",
                        "type": "object",
                        "required": [
                          "fileName",
                          "modelFile"
                        ],
                        "properties": {
                          "fileName": {
                            "type": "string",
                            "description": "Name of the file being uploaded.",
                            "maxLength": 255
                          },
                          "modelFile": {
                            "type": "string",
                            "description": "Supported model file formats are: .tar, .tar.gz, and .tgz. See [Import Models Documentation](https://docs.meshery.io/guides/configuration-management/importing-models#import-models-using-meshery-ui) for details"
                          }
                        }
                      },
                      {
                        "title": "URL Import",
                        "type": "object",
                        "required": [
                          "url"
                        ],
                        "properties": {
                          "url": {
                            "type": "string",
                            "format": "uri",
                            "description": "A direct URL to a single model file, for example: https://raw.github.com/your-model-file.tar. Supported model file formats are: .tar, .tar.gz, and .tgz. \\n\\nFor bulk import of your model use the GitHub connection or CSV files. See [Import Models Documentation](https://docs.meshery.io/guides/configuration-management/importing-models#import-models-using-meshery-ui) for details"
                          }
                        }
                      },
                      {
                        "title": "CSV Import",
                        "type": "object",
                        "required": [
                          "modelCsv",
                          "componentCsv",
                          "relationshipCsv"
                        ],
                        "properties": {
                          "modelCsv": {
                            "type": "string",
                            "format": "binary",
                            "description": "Upload a CSV file containing model definitions"
                          },
                          "componentCsv": {
                            "type": "string",
                            "format": "binary",
                            "description": "Upload a CSV file containing component definitions"
                          },
                          "relationshipCsv": {
                            "type": "string",
                            "format": "binary",
                            "description": "Upload a CSV file containing relationship definitions"
                          }
                        }
                      },
                      {
                        "title": "Model Create",
                        "type": "object",
                        "required": [
                          "model",
                          "url"
                        ],
                        "properties": {
                          "model": {
                            "type": "object",
                            "description": "The model to create from the source at url.",
                            "required": [
                              "model"
                            ],
                            "properties": {
                              "model": {
                                "type": "string",
                                "description": "Name of the model to create, in lowercase.",
                                "minLength": 1,
                                "maxLength": 255
                              },
                              "modelDisplayName": {
                                "type": "string",
                                "description": "Name of the model as shown in the UI.",
                                "maxLength": 255
                              },
                              "registrant": {
                                "type": "string",
                                "description": "Source the model is generated from, for example \"github\" or \"artifacthub\".",
                                "maxLength": 255
                              },
                              "category": {
                                "type": "string",
                                "description": "Category the model belongs to.",
                                "maxLength": 255
                              },
                              "subCategory": {
                                "type": "string",
                                "description": "Subcategory the model belongs to.",
                                "maxLength": 255
                              },
                              "primaryColor": {
                                "type": "string",
                                "description": "Primary color of the model's components, as a hex value.",
                                "maxLength": 255
                              },
                              "secondaryColor": {
                                "type": "string",
                                "description": "Secondary color of the model's components, as a hex value.",
                                "maxLength": 255
                              },
                              "shape": {
                                "type": "string",
                                "description": "Shape of the model's components on the canvas.",
                                "maxLength": 255
                              },
                              "svgColor": {
                                "type": "string",
                                "description": "Colored SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                                "maxLength": 1048576
                              },
                              "svgWhite": {
                                "type": "string",
                                "description": "White SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                                "maxLength": 1048576
                              },
                              "svgComplete": {
                                "type": "string",
                                "description": "Complete SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                                "maxLength": 1048576
                              },
                              "isAnnotation": {
                                "type": "boolean",
                                "description": "Whether the model's components are annotations only and are never deployed."
                              },
                              "publishToRegistry": {
                                "type": "boolean",
                                "description": "Whether the model is published to the registry."
                              }
                            }
                          },
                          "url": {
                            "type": "string",
                            "description": "URI to the source code or package of the model.",
                            "format": "uri",
                            "oneOf": [
                              {
                                "title": "GitHub",
                                "type": "string",
                                "pattern": "^git://github\\.com/[\\w.-]+/[\\w.-]+(/[\\w.-]+/[\\w/-]+)?$",
                                "description": "Git protocol URL for GitHub repository or specific resource path",
                                "example": "git://github.com/cert-manager/cert-manager/master/deploy/crds",
                                "x-metadata": {
                                  "uiType": "url",
                                  "validationHint": "Enter a git protocol URL (e.g., git://github.com/owner/repo)"
                                }
                              },
                              {
                                "title": "Artifact Hub",
                                "type": "string",
                                "pattern": "^https:\\/\\/artifacthub\\.io\\/packages\\/(search\\?ts_query_web=[\\w.-]+|[\\w.-]+\\/[\\w.-]+\\/[\\w.-]+)$",
                                "description": "Artifact Hub package URL or search query URL with model name parameter",
                                "example": "https://artifacthub.io/packages/search?ts_query_web={model-name}",
                                "x-metadata": {
                                  "uiType": "url",
                                  "validationHint": "Enter an Artifact Hub URL (e.g., https://artifacthub.io/packages/search?ts_query_web={meshery-operator})"
                                }
                              }
                            ]
                          }
                        }
                      }
                    ]
                  },
                  "uploadType": {
                    "type": "string",
                    "title": "Upload method",
                    "x-enum-casing-exempt": true,
                    "enum": [
                      "file",
                      "urlImport",
                      "csv",
                      "url"
                    ],
                    "enumDescriptions": [
                      "Upload a model file (.tar, .tar.gz, .tgz) from your local system",
                      "Import a model file using a direct URL to the source",
                      "Upload separate CSV files for model definitions, components, and their relationships"
                    ],
                    "description": "Choose the method you prefer to upload your model file. Select 'File Import' or 'CSV Import' if you have the file on your local system or 'URL Import' if you have the file hosted online."
                  },
                  "register": {
                    "type": "boolean",
                    "nullable": false,
                    "description": "The register of the importrequest."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Successful registration",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "message": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request format"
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
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/integrations/meshmodels/models": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Models"
        ],
        "summary": "Get mesh model models",
        "operationId": "getMeshModelModels",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "pagesize",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "order",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Model and capabilities registry entries retrieved.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number of the result set.",
                      "minimum": 0
                    },
                    "page_size": {
                      "type": "integer",
                      "description": "Number of items per page.",
                      "minimum": 1
                    },
                    "total_count": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0
                    },
                    "models": {
                      "type": "array",
                      "items": {
                        "$id": "https://schemas.meshery.io/model.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "description": "Meshery Models serve as a portable unit of packaging to define managed entities, their relationships, and capabilities.",
                        "additionalProperties": false,
                        "type": "object",
                        "properties": {
                          "id": {
                            "description": "Uniquely identifies the entity (i.e. component) as defined in a declaration (i.e. design).",
                            "x-order": 1,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "id",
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
                            "description": "Specifies the version of the schema used for the definition.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "schemaVersion",
                              "json": "schemaVersion"
                            },
                            "default": "models.meshery.io/v1beta1",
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
                          "version": {
                            "description": "Version of the model definition.",
                            "type": "string",
                            "x-order": 3,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "version",
                              "json": "version"
                            },
                            "minLength": 5,
                            "maxLength": 100,
                            "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                          },
                          "name": {
                            "type": "string",
                            "description": "The unique name for the model within the scope of a registrant.",
                            "helperText": "Model name should be in lowercase with hyphens, not whitespaces.",
                            "pattern": "^[a-z0-9-]+$",
                            "examples": [
                              "cert-manager"
                            ],
                            "x-order": 4,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "name",
                              "json": "name"
                            },
                            "default": "untitled-model"
                          },
                          "displayName": {
                            "description": "Human-readable name for the model.",
                            "helperText": "Model display name may include letters, numbers, and spaces. Special characters are not allowed.",
                            "minLength": 1,
                            "maxLength": 100,
                            "type": "string",
                            "pattern": "^[a-zA-Z0-9 ]+$",
                            "examples": [
                              "Cert Manager"
                            ],
                            "x-order": 5,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "displayName",
                              "json": "displayName"
                            },
                            "default": "Untitled Model"
                          },
                          "description": {
                            "type": "string",
                            "default": "A new Meshery model.",
                            "description": "Description of the model.",
                            "minLength": 1,
                            "maxLength": 1000,
                            "x-order": 6,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "description,omitempty",
                              "json": "description,omitempty"
                            }
                          },
                          "status": {
                            "type": "string",
                            "description": "Status of model, including:\n- duplicate: this component is a duplicate of another. The component that is to be the canonical reference and that is duplicated by other components should not be assigned the 'duplicate' status.\n- maintenance: model is unavailable for a period of time.\n- enabled: model is available for use for all users of this Meshery Server.\n- ignored: model is unavailable for use for all users of this Meshery Server.",
                            "enum": [
                              "ignored",
                              "enabled",
                              "duplicate"
                            ],
                            "x-order": 7,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "status",
                              "json": "status"
                            },
                            "default": "enabled"
                          },
                          "registrant": {
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "registrant",
                              "json": "registrant",
                              "gorm": "foreignKey:RegistrantId;references:ID"
                            },
                            "x-order": 8,
                            "x-go-type": "connectionv1beta1.Connection",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta1/connection",
                              "name": "connectionv1beta1"
                            },
                            "$id": "https://schemas.meshery.io/connection.yaml",
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "description": "Meshery Connections are managed and unmanaged resources that either through discovery or manual entry are tracked by Meshery. Learn more at https://docs.meshery.io/concepts/logical/connections",
                            "additionalProperties": false,
                            "type": "object",
                            "required": [
                              "id",
                              "schemaVersion",
                              "name",
                              "type",
                              "subType",
                              "kind",
                              "status"
                            ],
                            "properties": {
                              "id": {
                                "description": "Connection ID",
                                "x-order": 1,
                                "x-go-name": "ID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "id",
                                  "yaml": "id"
                                },
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "name": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "name",
                                  "yaml": "name"
                                },
                                "x-order": 2,
                                "type": "string",
                                "description": "Connection Name"
                              },
                              "credentialId": {
                                "x-go-name": "CredentialID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "credential_id",
                                  "yaml": "credentialId"
                                },
                                "x-order": 3,
                                "description": "Associated Credential ID",
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "type": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "type",
                                  "yaml": "type"
                                },
                                "x-order": 4,
                                "type": "string",
                                "description": "Connection Type (platform, telemetry, collaboration)"
                              },
                              "subType": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "sub_type",
                                  "yaml": "subType"
                                },
                                "x-order": 5,
                                "type": "string",
                                "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)"
                              },
                              "kind": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "kind",
                                  "yaml": "kind"
                                },
                                "x-order": 6,
                                "type": "string",
                                "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github)"
                              },
                              "metadata": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "metadata",
                                  "yaml": "metadata"
                                },
                                "x-order": 7,
                                "x-go-type": "core.Map",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "type": "object",
                                "description": "Additional connection metadata"
                              },
                              "status": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "status",
                                  "yaml": "status"
                                },
                                "x-order": 8,
                                "description": "Connection Status",
                                "type": "string",
                                "enum": [
                                  "discovered",
                                  "registered",
                                  "connected",
                                  "ignored",
                                  "maintenance",
                                  "disconnected",
                                  "deleted",
                                  "not found"
                                ]
                              },
                              "user_id": {
                                "x-go-name": "UserID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "owner",
                                  "yaml": "user_id"
                                },
                                "x-order": 9,
                                "description": "User ID who owns this connection",
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "created_at": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at",
                                  "yaml": "created_at"
                                },
                                "x-order": 10,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updated_at": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at",
                                  "yaml": "updated_at"
                                },
                                "x-order": 11,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "deleted_at": {
                                "x-oapi-codegen-extra-tags": {
                                  "db": "deleted_at",
                                  "yaml": "deleted_at"
                                },
                                "x-order": 12,
                                "description": "SQL null Timestamp to handle null values of time.",
                                "x-go-type": "meshcore.NullTime",
                                "x-go-type-import": {
                                  "name": "meshcore",
                                  "path": "github.com/meshery/schemas/models/core"
                                },
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "organizationId": {
                                "description": "The organization the connection belongs to. The server sets it from the session organization. A client-supplied value is ignored. Optional on this superseded shape, which live model responses still embed as `registrant` (`additionalProperties: false`, so the field has to be declared for the server to return it). v1beta3 Connection requires it. Not marked readOnly: this connection is inlined into `POST /api/registry/relationships/evaluate` through a component model's registrant, and readOnly there drops the design field from the generated RTK client.\n",
                                "x-go-name": "OrganizationID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "organization_id",
                                  "json": "organizationId,omitempty",
                                  "yaml": "organizationId"
                                },
                                "x-order": 15,
                                "type": "string",
                                "format": "uuid",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "environments": {
                                "type": "array",
                                "description": "Associated environments for this connection",
                                "items": {
                                  "x-go-type": "*environmentv1beta1.Environment",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta1/environment",
                                    "name": "environmentv1beta1"
                                  },
                                  "$id": "https://schemas.meshery.io/environment.yaml",
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "title": "Environment",
                                  "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                                  "additionalProperties": false,
                                  "type": "object",
                                  "example": {
                                    "id": "00000000-0000-0000-0000-000000000000",
                                    "schemaVersion": "environments.meshery.io/v1beta1",
                                    "name": "Production Environment",
                                    "description": "Connections and credentials for the production cluster.",
                                    "organization_id": "00000000-0000-0000-0000-000000000000",
                                    "owner": "00000000-0000-0000-0000-000000000000",
                                    "created_at": "0001-01-01T00:00:00Z",
                                    "metadata": {},
                                    "updated_at": "0001-01-01T00:00:00Z",
                                    "deleted_at": null
                                  },
                                  "required": [
                                    "id",
                                    "schemaVersion",
                                    "name",
                                    "description",
                                    "organization_id"
                                  ],
                                  "properties": {
                                    "id": {
                                      "description": "ID",
                                      "x-order": 1,
                                      "x-go-name": "ID",
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "id",
                                        "yaml": "id"
                                      },
                                      "type": "string",
                                      "format": "uuid",
                                      "x-go-type": "uuid.UUID",
                                      "x-go-type-import": {
                                        "path": "github.com/gofrs/uuid"
                                      }
                                    },
                                    "schemaVersion": {
                                      "description": "Specifies the version of the schema to which the environment conforms.",
                                      "x-order": 2,
                                      "x-oapi-codegen-extra-tags": {
                                        "yaml": "schemaVersion",
                                        "db": "-",
                                        "gorm": "-"
                                      },
                                      "default": "environments.meshery.io/v1beta1",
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
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "name",
                                        "yaml": "name"
                                      },
                                      "x-order": 3,
                                      "type": "string",
                                      "maxLength": 100,
                                      "description": "Environment name"
                                    },
                                    "description": {
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "description",
                                        "yaml": "description"
                                      },
                                      "x-order": 4,
                                      "type": "string",
                                      "maxLength": 1000,
                                      "description": "Environment description"
                                    },
                                    "organization_id": {
                                      "x-go-name": "OrganizationID",
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "organization_id",
                                        "yaml": "organization_id"
                                      },
                                      "x-order": 5,
                                      "description": "Environment organization ID",
                                      "type": "string",
                                      "format": "uuid",
                                      "x-go-type": "uuid.UUID",
                                      "x-go-type-import": {
                                        "path": "github.com/gofrs/uuid"
                                      }
                                    },
                                    "owner": {
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "owner",
                                        "yaml": "owner"
                                      },
                                      "x-order": 6,
                                      "description": "Environment owner",
                                      "type": "string",
                                      "format": "uuid",
                                      "x-go-type": "uuid.UUID",
                                      "x-go-type-import": {
                                        "path": "github.com/gofrs/uuid"
                                      }
                                    },
                                    "created_at": {
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "created_at",
                                        "yaml": "created_at"
                                      },
                                      "x-order": 7,
                                      "description": "Timestamp when the resource was created.",
                                      "x-go-type": "time.Time",
                                      "type": "string",
                                      "format": "date-time",
                                      "x-go-name": "CreatedAt",
                                      "x-go-type-skip-optional-pointer": true
                                    },
                                    "metadata": {
                                      "description": "Additional metadata associated with the environment.",
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "metadata",
                                        "yaml": "metadata"
                                      },
                                      "x-order": 8,
                                      "x-go-type": "core.Map",
                                      "x-go-type-skip-optional-pointer": true,
                                      "type": "object"
                                    },
                                    "updated_at": {
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "updated_at",
                                        "yaml": "updated_at"
                                      },
                                      "x-order": 9,
                                      "description": "Timestamp when the resource was updated.",
                                      "x-go-type": "time.Time",
                                      "type": "string",
                                      "format": "date-time",
                                      "x-go-name": "UpdatedAt",
                                      "x-go-type-skip-optional-pointer": true
                                    },
                                    "deleted_at": {
                                      "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                                      "nullable": true,
                                      "x-oapi-codegen-extra-tags": {
                                        "db": "deleted_at",
                                        "yaml": "deleted_at"
                                      },
                                      "x-go-type": "core.NullTime",
                                      "x-go-import": "database/sql",
                                      "x-order": 10,
                                      "x-go-type-import": {
                                        "name": "meshcore",
                                        "path": "github.com/meshery/schemas/models/core"
                                      },
                                      "type": "string",
                                      "format": "date-time",
                                      "x-go-type-skip-optional-pointer": true
                                    }
                                  }
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "-",
                                  "yaml": "environments",
                                  "gorm": "-"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "x-order": 13
                              },
                              "schemaVersion": {
                                "description": "Specifies the version of the schema used for the definition.",
                                "x-order": 14,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "schemaVersion",
                                  "db": "-",
                                  "gorm": "-"
                                },
                                "default": "connections.meshery.io/v1beta1",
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
                              }
                            }
                          },
                          "registrantId": {
                            "description": "ID of the registrant.",
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "connection_id",
                              "json": "connection_id",
                              "gorm": "column:connection_id"
                            },
                            "x-order": 8,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "categoryId": {
                            "description": "ID of the category.",
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "-",
                              "json": "-",
                              "gorm": "categoryID"
                            },
                            "x-order": 8,
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "category": {
                            "x-order": 9,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "category",
                              "json": "category",
                              "gorm": "foreignKey:CategoryId;references:ID"
                            },
                            "x-go-type": "categoryv1beta1.CategoryDefinition",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta1/category",
                              "name": "categoryv1beta1"
                            },
                            "$id": "https://schemas.meshery.io/category.yaml",
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "type": "object",
                            "additionalProperties": false,
                            "description": "Category of the model.",
                            "required": [
                              "id",
                              "name",
                              "metadata"
                            ],
                            "properties": {
                              "id": {
                                "x-order": 1,
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                }
                              },
                              "name": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 100,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "name",
                                  "json": "name",
                                  "gorm": "name"
                                },
                                "default": "Uncategorized",
                                "description": "The category of the model that determines the main grouping.",
                                "helperText": "Select a model category",
                                "enum": [
                                  "Analytics",
                                  "App Definition and Development",
                                  "Cloud Native Network",
                                  "Cloud Native Storage",
                                  "Database",
                                  "Machine Learning",
                                  "Observability and Analysis",
                                  "Orchestration & Management",
                                  "Platform",
                                  "Provisioning",
                                  "Runtime",
                                  "Security & Compliance",
                                  "Serverless",
                                  "Tools",
                                  "Uncategorized"
                                ],
                                "x-order": 2
                              },
                              "metadata": {
                                "description": "Additional metadata associated with the category.",
                                "type": "object",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "metadata,omitempty",
                                  "json": "metadata,omitempty",
                                  "gorm": "type:bytes;serializer:json"
                                },
                                "x-order": 3
                              }
                            }
                          },
                          "subCategory": {
                            "x-order": 10,
                            "x-go-type": "subcategoryv1beta1.SubCategoryDefinition",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta1/subcategory",
                              "name": "subcategoryv1beta1"
                            },
                            "$id": "https://schemas.meshery.io/category.yaml",
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "type": "string",
                            "title": "SubCategory",
                            "description": "Sub category of the model determines the secondary grouping.",
                            "default": "Uncategorized",
                            "enum": [
                              "API Gateway",
                              "API Integration",
                              "Application Definition & Image Build",
                              "Automation & Configuration",
                              "Certified Kubernetes - Distribution",
                              "Chaos Engineering",
                              "Cloud Native Storage",
                              "Cloud Provider",
                              "CNI",
                              "Compute",
                              "Container Registry",
                              "Container Runtime",
                              "Container Security",
                              "Container",
                              "Content Delivery Network",
                              "Continuous Integration & Delivery",
                              "Coordination & Service Discovery",
                              "Database",
                              "Flowchart",
                              "Framework",
                              "Installable Platform",
                              "Key Management",
                              "Key Management Service",
                              "Kubernetes",
                              "Logging",
                              "Machine Learning",
                              "Management Governance",
                              "Metrics",
                              "Monitoring",
                              "Networking Content Delivery",
                              "Operating System",
                              "Query",
                              "Remote Procedure Call",
                              "Scheduling & Orchestration",
                              "Secrets Management",
                              "Security Identity & Compliance",
                              "Service Mesh",
                              "Service Proxy",
                              "Source Version Control",
                              "Storage",
                              "Specifications",
                              "Streaming & Messaging",
                              "Tools",
                              "Tracing",
                              "Uncategorized",
                              "Video Conferencing"
                            ],
                            "minLength": 1,
                            "maxLength": 100,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "subCategory",
                              "json": "subCategory"
                            }
                          },
                          "metadata": {
                            "type": "object",
                            "description": "Metadata containing additional information associated with the model.",
                            "required": [
                              "svgWhite",
                              "svgColor"
                            ],
                            "properties": {
                              "capabilities": {
                                "type": "array",
                                "description": "Capabilities associated with the model",
                                "items": {
                                  "x-go-type": "capabilityv1alpha1.Capability",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1alpha1/capability",
                                    "name": "capabilityv1alpha1"
                                  },
                                  "$id": "https://schemas.meshery.io/capability.yaml",
                                  "$schema": "http://json-schema.org/draft-07/schema#",
                                  "description": "Meshery manages entities in accordance with their specific capabilities. This field explicitly identifies those capabilities largely by what actions a given component supports; e.g. metric-scrape, sub-interface, and so on. This field is extensible. Entities may define a broad array of capabilities, which are in-turn dynamically interpretted by Meshery for full lifecycle management.",
                                  "additionalProperties": false,
                                  "type": "object",
                                  "required": [
                                    "description",
                                    "schemaVersion",
                                    "version",
                                    "displayName",
                                    "kind",
                                    "type",
                                    "subType",
                                    "entityState",
                                    "key",
                                    "status"
                                  ],
                                  "x-oapi-codegen-extra-tags": {
                                    "gorm": "type:bytes;serializer:json"
                                  },
                                  "properties": {
                                    "schemaVersion": {
                                      "description": "Specifies the version of the schema to which the capability definition conforms.",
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
                                    "version": {
                                      "description": "Version of the capability definition.",
                                      "type": "string",
                                      "minLength": 5,
                                      "maxLength": 100,
                                      "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                                    },
                                    "displayName": {
                                      "description": "Name of the capability in human-readible format.",
                                      "type": "string",
                                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                                    },
                                    "description": {
                                      "type": "string",
                                      "description": "A written representation of the purpose and characteristics of the capability.",
                                      "maxLength": 5000
                                    },
                                    "kind": {
                                      "description": "Top-level categorization of the capability",
                                      "additionalProperties": false,
                                      "anyOf": [
                                        {
                                          "const": "action",
                                          "description": "For capabilities related to executing actions on entities. Example: initiate log streaming on a Pod. Example: initiate deployment of a component."
                                        },
                                        {
                                          "const": "mutate",
                                          "description": "For capabilities related to mutating an entity. Example: the ability to change the configuration of a component."
                                        },
                                        {
                                          "const": "view",
                                          "description": "For capabilities related to viewing an entity. Example: the ability to view a components configuration."
                                        },
                                        {
                                          "const": "interaction",
                                          "description": "Catch all for capabilities related to interaction with entities. Example: the ability for a component to be dragged and dropped. Example: supports event bubbling to parent components. "
                                        }
                                      ],
                                      "type": "string",
                                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                                    },
                                    "type": {
                                      "description": "Classification of capabilities. Used to group capabilities similar in nature.",
                                      "type": "string",
                                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                                    },
                                    "subType": {
                                      "description": "Most granular unit of capability classification. The combination of Kind, Type and SubType together uniquely identify a Capability.",
                                      "type": "string",
                                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                                    },
                                    "key": {
                                      "description": "Key that backs the capability.",
                                      "type": "string",
                                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                                    },
                                    "entityState": {
                                      "description": "State of the entity in which the capability is applicable.",
                                      "type": "array",
                                      "items": {
                                        "type": "string",
                                        "enum": [
                                          "declaration",
                                          "instance"
                                        ],
                                        "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$",
                                        "description": "A string starting with an alphanumeric character. Spaces and hyphens allowed."
                                      }
                                    },
                                    "status": {
                                      "type": "string",
                                      "description": "Status of the capability",
                                      "default": "enabled",
                                      "enum": [
                                        "enabled",
                                        "disabled"
                                      ]
                                    },
                                    "metadata": {
                                      "type": "object",
                                      "description": "Metadata contains additional information associated with the capability. Extension point.",
                                      "additionalProperties": true
                                    }
                                  }
                                },
                                "x-order": 1
                              },
                              "isAnnotation": {
                                "type": "boolean",
                                "description": "Indicates whether the model and its entities should be treated as deployable entities or as logical representations.",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "isAnnotation",
                                  "json": "isAnnotation"
                                },
                                "x-order": 2,
                                "default": false
                              },
                              "primaryColor": {
                                "type": "string",
                                "description": "Primary color associated with the model.",
                                "minLength": 1,
                                "maxLength": 50,
                                "default": "#00b39f",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "primaryColor",
                                  "json": "primaryColor"
                                },
                                "x-order": 3
                              },
                              "secondaryColor": {
                                "type": "string",
                                "description": "Secondary color associated with the model.",
                                "minLength": 1,
                                "maxLength": 50,
                                "default": "#00D3A9",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "secondaryColor",
                                  "json": "secondaryColor"
                                },
                                "x-order": 4
                              },
                              "svgWhite": {
                                "type": "string",
                                "description": "SVG representation of the model in white color.",
                                "minLength": 1,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "svgWhite",
                                  "json": "svgWhite"
                                },
                                "x-order": 5,
                                "default": "<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M16.405 8.732v6.57l5.694-3.297-5.694-3.273Zm0 7.942v6.602l5.747-3.285-5.747-3.317Z\" fill=\"#fff\"/><path d=\"M15.586 15.256v-6.47l-5.622 3.225 5.622 3.245ZM4.307 23.252a13.809 13.809 0 0 0 4.362 4.39v-6.914l-4.362 2.524Zm11.279-.008v-6.52L9.95 19.985l5.636 3.258Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"m9.49 27.23 5.707-3.263-5.707-3.3v6.563Z\" fill=\"#fff\"/><path d=\"M22.54 27.265v-6.553l-5.699 3.259 5.7 3.294Zm5.58-4.773a13.697 13.697 0 0 0 1.612-5.895l-5.934 3.397 4.323 2.498Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"m23.362 19.298 5.728-3.276-5.728-3.291v6.567Z\" fill=\"#fff\"/><path d=\"M22.541 11.315V4.8l-5.673 3.253 5.673 3.262Zm0 7.955v-6.574l-5.685 3.292 5.685 3.281Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M9.49 12.684v6.622l5.728-3.316-5.728-3.306Z\" fill=\"#fff\"/><path d=\"M15.586 2.25a13.69 13.69 0 0 0-6.037 1.595l6.037 3.463V2.25Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M9.49 4.756v6.583l5.732-3.288L9.49 4.756Z\" fill=\"#fff\"/><path d=\"M8.669 4.356a13.83 13.83 0 0 0-4.362 4.39l4.362 2.518V4.356Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M22.504 3.88a13.695 13.695 0 0 0-6.099-1.63v5.123l6.1-3.493ZM2.25 16.483c.071 2.12.634 4.196 1.644 6.062l4.418-2.559-6.062-3.503Zm1.644-7.028a13.68 13.68 0 0 0-1.644 6.036l6.068-3.482-4.424-2.554Z\" fill=\"#fff\"/><path d=\"M9.539 28.147a13.673 13.673 0 0 0 6.047 1.603v-5.062L9.54 28.147Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M27.697 8.768a13.83 13.83 0 0 0-4.335-4.383v6.889l4.335-2.506ZM23.362 27.62a13.851 13.851 0 0 0 4.351-4.417l-4.351-2.514v6.93Z\" fill=\"#fff\"/><path d=\"M29.75 15.452a13.659 13.659 0 0 0-1.63-5.979l-4.381 2.53 6.011 3.45Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M16.405 29.75a13.673 13.673 0 0 0 6.036-1.595l-6.036-3.498v5.093Z\" fill=\"#fff\"/><path d=\"M8.669 19.247v-6.494L3.03 15.986l5.639 3.261Z\" fill=\"#fff\" fill-opacity=\".8\"/></svg>"
                              },
                              "svgColor": {
                                "type": "string",
                                "description": "SVG representation of the model in colored format.",
                                "minLength": 1,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "svgColor",
                                  "json": "svgColor"
                                },
                                "x-order": 6,
                                "default": "<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"Layer_1\" data-name=\"Layer 1\" viewBox=\"0 0 134.95 135.02\"><defs><style>.cls-1{fill:#00d3a9}.cls-2{fill:#00b39f}</style></defs><title>meshery-logo-light</title><polygon points=\"69.49 31.82 69.49 64.07 97.44 47.89 69.49 31.82\" class=\"cls-1\"/><polygon points=\"69.49 70.81 69.49 103.22 97.7 87.09 69.49 70.81\" class=\"cls-1\"/><polygon points=\"65.47 63.85 65.47 32.09 37.87 47.92 65.47 63.85\" class=\"cls-2\"/><path d=\"M10.1,103.1a67.79,67.79,0,0,0,21.41,21.55V90.71Z\" class=\"cls-2\"/><polygon points=\"65.47 103.06 65.47 71.05 37.8 87.07 65.47 103.06\" class=\"cls-2\"/><polygon points=\"35.54 122.63 63.56 106.61 35.54 90.41 35.54 122.63\" class=\"cls-1\"/><polygon points=\"99.61 122.8 99.61 90.63 71.63 106.63 99.61 122.8\" class=\"cls-2\"/><path d=\"M127,99.37a67.22,67.22,0,0,0,7.91-28.94L105.78,87.11Z\" class=\"cls-2\"/><polygon points=\"103.64 83.69 131.76 67.61 103.64 51.45 103.64 83.69\" class=\"cls-1\"/><polygon points=\"99.61 44.5 99.61 12.52 71.76 28.49 99.61 44.5\" class=\"cls-2\"/><polygon points=\"99.61 83.55 99.61 51.28 71.7 67.44 99.61 83.55\" class=\"cls-2\"/><polygon points=\"67.48 135.02 67.49 135.02 67.48 135.02 67.48 135.02\" class=\"cls-2\"/><polygon points=\"35.54 51.22 35.54 83.73 63.66 67.45 35.54 51.22\" class=\"cls-1\"/><path d=\"M65.47,0A67.2,67.2,0,0,0,35.83,7.83l29.64,17Z\" class=\"cls-2\"/><polygon points=\"35.54 12.3 35.54 44.62 63.68 28.48 35.54 12.3\" class=\"cls-1\"/><path d=\"M31.51,10.34A67.89,67.89,0,0,0,10.1,31.89L31.51,44.25Z\" class=\"cls-2\"/><path d=\"M99.43,8A67.23,67.23,0,0,0,69.49,0V25.15Z\" class=\"cls-1\"/><path d=\"M0,69.87A67.27,67.27,0,0,0,8.07,99.63L29.76,87.07Z\" class=\"cls-1\"/><path d=\"M8.07,35.37A67.16,67.16,0,0,0,0,65L29.79,47.91Z\" class=\"cls-1\"/><path d=\"M35.78,127.13A67.13,67.13,0,0,0,65.47,135V110.15Z\" class=\"cls-2\"/><path d=\"M124.92,32a67.9,67.9,0,0,0-21.28-21.52V44.3Z\" class=\"cls-1\"/><path d=\"M103.64,124.54A68,68,0,0,0,125,102.86L103.64,90.52Z\" class=\"cls-1\"/><path d=\"M135,64.81a67.06,67.06,0,0,0-8-29.35L105.49,47.88Z\" class=\"cls-2\"/><path d=\"M69.49,135a67.12,67.12,0,0,0,29.63-7.83L69.49,110Z\" class=\"cls-1\"/><polygon points=\"31.51 83.44 31.51 51.56 3.83 67.43 31.51 83.44\" class=\"cls-2\"/></svg>"
                              },
                              "svgComplete": {
                                "type": "string",
                                "description": "SVG representation of the complete model.",
                                "minLength": 1,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "svgComplete",
                                  "json": "svgComplete"
                                },
                                "x-order": 7
                              },
                              "shape": {
                                "x-order": 8,
                                "type": "string",
                                "description": "The shape of the node's body. Note that each shape fits within the specified width and height, and so you may have to adjust width and height if you desire an equilateral shape (i.e. width !== height for several equilateral shapes)",
                                "enum": [
                                  "ellipse",
                                  "triangle",
                                  "round-triangle",
                                  "rectangle",
                                  "round-rectangle",
                                  "bottom-round-rectangle",
                                  "cut-rectangle",
                                  "barrel",
                                  "rhomboid",
                                  "diamond",
                                  "round-diamond",
                                  "pentagon",
                                  "round-pentagon",
                                  "hexagon",
                                  "round-hexagon",
                                  "concave-hexagon",
                                  "heptagon",
                                  "round-heptagon",
                                  "octagon",
                                  "round-octagon",
                                  "star",
                                  "tag",
                                  "round-tag",
                                  "vee",
                                  "polygon"
                                ]
                              }
                            },
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "type:bytes;serializer:json",
                              "json": "metadata",
                              "yaml": "metadata"
                            },
                            "x-order": 11,
                            "additionalProperties": true
                          },
                          "model": {
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "type:bytes;serializer:json"
                            },
                            "x-order": 12,
                            "type": "object",
                            "description": "Registrant-defined data associated with the model. Properties pertain to the software being managed (e.g. Kubernetes v1.31).",
                            "required": [
                              "version"
                            ],
                            "properties": {
                              "version": {
                                "description": "Version of the model as defined by the registrant.",
                                "x-oapi-codegen-extra-tags": {
                                  "json": "version"
                                },
                                "x-order": 1,
                                "type": "string",
                                "minLength": 5,
                                "maxLength": 100,
                                "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                              }
                            }
                          },
                          "relationships": {
                            "type": "array",
                            "items": {},
                            "x-go-type": "interface{}",
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "-",
                              "json": "relationships",
                              "yaml": "relationships"
                            },
                            "description": "The relationships of the model."
                          },
                          "components": {
                            "type": "array",
                            "items": {},
                            "x-go-type": "interface{}",
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "-",
                              "json": "components",
                              "yaml": "components"
                            },
                            "description": "The components of the model."
                          },
                          "componentsCount": {
                            "type": "integer",
                            "description": "Number of components associated with the model.",
                            "x-order": 13,
                            "x-oapi-codegen-extra-tags": {
                              "json": "components_count",
                              "yaml": "components_count",
                              "gorm": "-"
                            },
                            "default": 0,
                            "minimum": 0
                          },
                          "relationshipsCount": {
                            "type": "integer",
                            "description": "Number of relationships associated with the model.",
                            "x-order": 13,
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "-",
                              "json": "relationships_count",
                              "yaml": "relationships_count"
                            },
                            "default": 0,
                            "minimum": 0
                          },
                          "created_at": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at"
                            },
                            "x-order": 14,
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
                            "x-order": 15,
                            "description": "Timestamp when the resource was updated.",
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          }
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "displayName",
                          "status",
                          "subCategory",
                          "model",
                          "name",
                          "description",
                          "version",
                          "registrant",
                          "category",
                          "categoryId",
                          "registrantId",
                          "relationshipsCount",
                          "componentsCount",
                          "components",
                          "relationships"
                        ]
                      },
                      "description": "The models matching the list-endpoint query."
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
          "500": {
            "description": "Internal server error"
          }
        }
      }
    }
  },
  "components": {
    "responses": {
      "401": {
        "description": "Expired JWT token used or insufficient privilege",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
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
      "Model": {
        "type": "object",
        "description": "Registrant-defined data associated with the model. Properties pertain to the software being managed (e.g. Kubernetes v1.31).",
        "required": [
          "version"
        ],
        "properties": {
          "version": {
            "description": "Version of the model as defined by the registrant.",
            "x-oapi-codegen-extra-tags": {
              "json": "version"
            },
            "x-order": 1,
            "type": "string",
            "minLength": 5,
            "maxLength": 100,
            "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
          }
        }
      },
      "ModelDefinition": {
        "$id": "https://schemas.meshery.io/model.yaml",
        "$schema": "http://json-schema.org/draft-07/schema#",
        "description": "Meshery Models serve as a portable unit of packaging to define managed entities, their relationships, and capabilities.",
        "additionalProperties": false,
        "type": "object",
        "properties": {
          "id": {
            "description": "Uniquely identifies the entity (i.e. component) as defined in a declaration (i.e. design).",
            "x-order": 1,
            "x-oapi-codegen-extra-tags": {
              "yaml": "id",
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
            "description": "Specifies the version of the schema used for the definition.",
            "x-order": 2,
            "x-oapi-codegen-extra-tags": {
              "yaml": "schemaVersion",
              "json": "schemaVersion"
            },
            "default": "models.meshery.io/v1beta1",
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
          "version": {
            "description": "Version of the model definition.",
            "type": "string",
            "x-order": 3,
            "x-oapi-codegen-extra-tags": {
              "yaml": "version",
              "json": "version"
            },
            "minLength": 5,
            "maxLength": 100,
            "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
          },
          "name": {
            "type": "string",
            "description": "The unique name for the model within the scope of a registrant.",
            "helperText": "Model name should be in lowercase with hyphens, not whitespaces.",
            "pattern": "^[a-z0-9-]+$",
            "examples": [
              "cert-manager"
            ],
            "x-order": 4,
            "x-oapi-codegen-extra-tags": {
              "yaml": "name",
              "json": "name"
            },
            "default": "untitled-model"
          },
          "displayName": {
            "description": "Human-readable name for the model.",
            "helperText": "Model display name may include letters, numbers, and spaces. Special characters are not allowed.",
            "minLength": 1,
            "maxLength": 100,
            "type": "string",
            "pattern": "^[a-zA-Z0-9 ]+$",
            "examples": [
              "Cert Manager"
            ],
            "x-order": 5,
            "x-oapi-codegen-extra-tags": {
              "yaml": "displayName",
              "json": "displayName"
            },
            "default": "Untitled Model"
          },
          "description": {
            "type": "string",
            "default": "A new Meshery model.",
            "description": "Description of the model.",
            "minLength": 1,
            "maxLength": 1000,
            "x-order": 6,
            "x-oapi-codegen-extra-tags": {
              "yaml": "description,omitempty",
              "json": "description,omitempty"
            }
          },
          "status": {
            "type": "string",
            "description": "Status of model, including:\n- duplicate: this component is a duplicate of another. The component that is to be the canonical reference and that is duplicated by other components should not be assigned the 'duplicate' status.\n- maintenance: model is unavailable for a period of time.\n- enabled: model is available for use for all users of this Meshery Server.\n- ignored: model is unavailable for use for all users of this Meshery Server.",
            "enum": [
              "ignored",
              "enabled",
              "duplicate"
            ],
            "x-order": 7,
            "x-oapi-codegen-extra-tags": {
              "yaml": "status",
              "json": "status"
            },
            "default": "enabled"
          },
          "registrant": {
            "x-oapi-codegen-extra-tags": {
              "yaml": "registrant",
              "json": "registrant",
              "gorm": "foreignKey:RegistrantId;references:ID"
            },
            "x-order": 8,
            "x-go-type": "connectionv1beta1.Connection",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta1/connection",
              "name": "connectionv1beta1"
            },
            "$id": "https://schemas.meshery.io/connection.yaml",
            "$schema": "http://json-schema.org/draft-07/schema#",
            "description": "Meshery Connections are managed and unmanaged resources that either through discovery or manual entry are tracked by Meshery. Learn more at https://docs.meshery.io/concepts/logical/connections",
            "additionalProperties": false,
            "type": "object",
            "required": [
              "id",
              "schemaVersion",
              "name",
              "type",
              "subType",
              "kind",
              "status"
            ],
            "properties": {
              "id": {
                "description": "Connection ID",
                "x-order": 1,
                "x-go-name": "ID",
                "x-oapi-codegen-extra-tags": {
                  "db": "id",
                  "yaml": "id"
                },
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "name": {
                "x-oapi-codegen-extra-tags": {
                  "db": "name",
                  "yaml": "name"
                },
                "x-order": 2,
                "type": "string",
                "description": "Connection Name"
              },
              "credentialId": {
                "x-go-name": "CredentialID",
                "x-oapi-codegen-extra-tags": {
                  "db": "credential_id",
                  "yaml": "credentialId"
                },
                "x-order": 3,
                "description": "Associated Credential ID",
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "type": {
                "x-oapi-codegen-extra-tags": {
                  "db": "type",
                  "yaml": "type"
                },
                "x-order": 4,
                "type": "string",
                "description": "Connection Type (platform, telemetry, collaboration)"
              },
              "subType": {
                "x-oapi-codegen-extra-tags": {
                  "db": "sub_type",
                  "yaml": "subType"
                },
                "x-order": 5,
                "type": "string",
                "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)"
              },
              "kind": {
                "x-oapi-codegen-extra-tags": {
                  "db": "kind",
                  "yaml": "kind"
                },
                "x-order": 6,
                "type": "string",
                "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github)"
              },
              "metadata": {
                "x-oapi-codegen-extra-tags": {
                  "db": "metadata",
                  "yaml": "metadata"
                },
                "x-order": 7,
                "x-go-type": "core.Map",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core"
                },
                "x-go-type-skip-optional-pointer": true,
                "type": "object",
                "description": "Additional connection metadata"
              },
              "status": {
                "x-oapi-codegen-extra-tags": {
                  "db": "status",
                  "yaml": "status"
                },
                "x-order": 8,
                "description": "Connection Status",
                "type": "string",
                "enum": [
                  "discovered",
                  "registered",
                  "connected",
                  "ignored",
                  "maintenance",
                  "disconnected",
                  "deleted",
                  "not found"
                ]
              },
              "user_id": {
                "x-go-name": "UserID",
                "x-oapi-codegen-extra-tags": {
                  "db": "owner",
                  "yaml": "user_id"
                },
                "x-order": 9,
                "description": "User ID who owns this connection",
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "created_at": {
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at",
                  "yaml": "created_at"
                },
                "x-order": 10,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "updated_at": {
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at",
                  "yaml": "updated_at"
                },
                "x-order": 11,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "deleted_at": {
                "x-oapi-codegen-extra-tags": {
                  "db": "deleted_at",
                  "yaml": "deleted_at"
                },
                "x-order": 12,
                "description": "SQL null Timestamp to handle null values of time.",
                "x-go-type": "meshcore.NullTime",
                "x-go-type-import": {
                  "name": "meshcore",
                  "path": "github.com/meshery/schemas/models/core"
                },
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "organizationId": {
                "description": "The organization the connection belongs to. The server sets it from the session organization. A client-supplied value is ignored. Optional on this superseded shape, which live model responses still embed as `registrant` (`additionalProperties: false`, so the field has to be declared for the server to return it). v1beta3 Connection requires it. Not marked readOnly: this connection is inlined into `POST /api/registry/relationships/evaluate` through a component model's registrant, and readOnly there drops the design field from the generated RTK client.\n",
                "x-go-name": "OrganizationID",
                "x-oapi-codegen-extra-tags": {
                  "db": "organization_id",
                  "json": "organizationId,omitempty",
                  "yaml": "organizationId"
                },
                "x-order": 15,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "environments": {
                "type": "array",
                "description": "Associated environments for this connection",
                "items": {
                  "x-go-type": "*environmentv1beta1.Environment",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta1/environment",
                    "name": "environmentv1beta1"
                  },
                  "$id": "https://schemas.meshery.io/environment.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Environment",
                  "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                  "additionalProperties": false,
                  "type": "object",
                  "example": {
                    "id": "00000000-0000-0000-0000-000000000000",
                    "schemaVersion": "environments.meshery.io/v1beta1",
                    "name": "Production Environment",
                    "description": "Connections and credentials for the production cluster.",
                    "organization_id": "00000000-0000-0000-0000-000000000000",
                    "owner": "00000000-0000-0000-0000-000000000000",
                    "created_at": "0001-01-01T00:00:00Z",
                    "metadata": {},
                    "updated_at": "0001-01-01T00:00:00Z",
                    "deleted_at": null
                  },
                  "required": [
                    "id",
                    "schemaVersion",
                    "name",
                    "description",
                    "organization_id"
                  ],
                  "properties": {
                    "id": {
                      "description": "ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "yaml": "id"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema to which the environment conforms.",
                      "x-order": 2,
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "schemaVersion",
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "environments.meshery.io/v1beta1",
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
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "yaml": "name"
                      },
                      "x-order": 3,
                      "type": "string",
                      "maxLength": 100,
                      "description": "Environment name"
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "yaml": "description"
                      },
                      "x-order": 4,
                      "type": "string",
                      "maxLength": 1000,
                      "description": "Environment description"
                    },
                    "organization_id": {
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "yaml": "organization_id"
                      },
                      "x-order": 5,
                      "description": "Environment organization ID",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "owner": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "yaml": "owner"
                      },
                      "x-order": 6,
                      "description": "Environment owner",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "created_at": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at"
                      },
                      "x-order": 7,
                      "description": "Timestamp when the resource was created.",
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "metadata": {
                      "description": "Additional metadata associated with the environment.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "yaml": "metadata"
                      },
                      "x-order": 8,
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object"
                    },
                    "updated_at": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at"
                      },
                      "x-order": 9,
                      "description": "Timestamp when the resource was updated.",
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deleted_at": {
                      "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                      "nullable": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at"
                      },
                      "x-go-type": "core.NullTime",
                      "x-go-import": "database/sql",
                      "x-order": 10,
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  }
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "-",
                  "yaml": "environments",
                  "gorm": "-"
                },
                "x-go-type-skip-optional-pointer": true,
                "x-order": 13
              },
              "schemaVersion": {
                "description": "Specifies the version of the schema used for the definition.",
                "x-order": 14,
                "x-oapi-codegen-extra-tags": {
                  "yaml": "schemaVersion",
                  "db": "-",
                  "gorm": "-"
                },
                "default": "connections.meshery.io/v1beta1",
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
              }
            }
          },
          "registrantId": {
            "description": "ID of the registrant.",
            "x-oapi-codegen-extra-tags": {
              "yaml": "connection_id",
              "json": "connection_id",
              "gorm": "column:connection_id"
            },
            "x-order": 8,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "categoryId": {
            "description": "ID of the category.",
            "x-oapi-codegen-extra-tags": {
              "yaml": "-",
              "json": "-",
              "gorm": "categoryID"
            },
            "x-order": 8,
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "category": {
            "x-order": 9,
            "x-oapi-codegen-extra-tags": {
              "yaml": "category",
              "json": "category",
              "gorm": "foreignKey:CategoryId;references:ID"
            },
            "x-go-type": "categoryv1beta1.CategoryDefinition",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta1/category",
              "name": "categoryv1beta1"
            },
            "$id": "https://schemas.meshery.io/category.yaml",
            "$schema": "http://json-schema.org/draft-07/schema#",
            "type": "object",
            "additionalProperties": false,
            "description": "Category of the model.",
            "required": [
              "id",
              "name",
              "metadata"
            ],
            "properties": {
              "id": {
                "x-order": 1,
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "name": {
                "type": "string",
                "minLength": 1,
                "maxLength": 100,
                "x-oapi-codegen-extra-tags": {
                  "yaml": "name",
                  "json": "name",
                  "gorm": "name"
                },
                "default": "Uncategorized",
                "description": "The category of the model that determines the main grouping.",
                "helperText": "Select a model category",
                "enum": [
                  "Analytics",
                  "App Definition and Development",
                  "Cloud Native Network",
                  "Cloud Native Storage",
                  "Database",
                  "Machine Learning",
                  "Observability and Analysis",
                  "Orchestration & Management",
                  "Platform",
                  "Provisioning",
                  "Runtime",
                  "Security & Compliance",
                  "Serverless",
                  "Tools",
                  "Uncategorized"
                ],
                "x-order": 2
              },
              "metadata": {
                "description": "Additional metadata associated with the category.",
                "type": "object",
                "x-oapi-codegen-extra-tags": {
                  "yaml": "metadata,omitempty",
                  "json": "metadata,omitempty",
                  "gorm": "type:bytes;serializer:json"
                },
                "x-order": 3
              }
            }
          },
          "subCategory": {
            "x-order": 10,
            "x-go-type": "subcategoryv1beta1.SubCategoryDefinition",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta1/subcategory",
              "name": "subcategoryv1beta1"
            },
            "$id": "https://schemas.meshery.io/category.yaml",
            "$schema": "http://json-schema.org/draft-07/schema#",
            "type": "string",
            "title": "SubCategory",
            "description": "Sub category of the model determines the secondary grouping.",
            "default": "Uncategorized",
            "enum": [
              "API Gateway",
              "API Integration",
              "Application Definition & Image Build",
              "Automation & Configuration",
              "Certified Kubernetes - Distribution",
              "Chaos Engineering",
              "Cloud Native Storage",
              "Cloud Provider",
              "CNI",
              "Compute",
              "Container Registry",
              "Container Runtime",
              "Container Security",
              "Container",
              "Content Delivery Network",
              "Continuous Integration & Delivery",
              "Coordination & Service Discovery",
              "Database",
              "Flowchart",
              "Framework",
              "Installable Platform",
              "Key Management",
              "Key Management Service",
              "Kubernetes",
              "Logging",
              "Machine Learning",
              "Management Governance",
              "Metrics",
              "Monitoring",
              "Networking Content Delivery",
              "Operating System",
              "Query",
              "Remote Procedure Call",
              "Scheduling & Orchestration",
              "Secrets Management",
              "Security Identity & Compliance",
              "Service Mesh",
              "Service Proxy",
              "Source Version Control",
              "Storage",
              "Specifications",
              "Streaming & Messaging",
              "Tools",
              "Tracing",
              "Uncategorized",
              "Video Conferencing"
            ],
            "minLength": 1,
            "maxLength": 100,
            "x-oapi-codegen-extra-tags": {
              "yaml": "subCategory",
              "json": "subCategory"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Metadata containing additional information associated with the model.",
            "required": [
              "svgWhite",
              "svgColor"
            ],
            "properties": {
              "capabilities": {
                "type": "array",
                "description": "Capabilities associated with the model",
                "items": {
                  "x-go-type": "capabilityv1alpha1.Capability",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1alpha1/capability",
                    "name": "capabilityv1alpha1"
                  },
                  "$id": "https://schemas.meshery.io/capability.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "description": "Meshery manages entities in accordance with their specific capabilities. This field explicitly identifies those capabilities largely by what actions a given component supports; e.g. metric-scrape, sub-interface, and so on. This field is extensible. Entities may define a broad array of capabilities, which are in-turn dynamically interpretted by Meshery for full lifecycle management.",
                  "additionalProperties": false,
                  "type": "object",
                  "required": [
                    "description",
                    "schemaVersion",
                    "version",
                    "displayName",
                    "kind",
                    "type",
                    "subType",
                    "entityState",
                    "key",
                    "status"
                  ],
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "type:bytes;serializer:json"
                  },
                  "properties": {
                    "schemaVersion": {
                      "description": "Specifies the version of the schema to which the capability definition conforms.",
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
                    "version": {
                      "description": "Version of the capability definition.",
                      "type": "string",
                      "minLength": 5,
                      "maxLength": 100,
                      "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                    },
                    "displayName": {
                      "description": "Name of the capability in human-readible format.",
                      "type": "string",
                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                    },
                    "description": {
                      "type": "string",
                      "description": "A written representation of the purpose and characteristics of the capability.",
                      "maxLength": 5000
                    },
                    "kind": {
                      "description": "Top-level categorization of the capability",
                      "additionalProperties": false,
                      "anyOf": [
                        {
                          "const": "action",
                          "description": "For capabilities related to executing actions on entities. Example: initiate log streaming on a Pod. Example: initiate deployment of a component."
                        },
                        {
                          "const": "mutate",
                          "description": "For capabilities related to mutating an entity. Example: the ability to change the configuration of a component."
                        },
                        {
                          "const": "view",
                          "description": "For capabilities related to viewing an entity. Example: the ability to view a components configuration."
                        },
                        {
                          "const": "interaction",
                          "description": "Catch all for capabilities related to interaction with entities. Example: the ability for a component to be dragged and dropped. Example: supports event bubbling to parent components. "
                        }
                      ],
                      "type": "string",
                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                    },
                    "type": {
                      "description": "Classification of capabilities. Used to group capabilities similar in nature.",
                      "type": "string",
                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                    },
                    "subType": {
                      "description": "Most granular unit of capability classification. The combination of Kind, Type and SubType together uniquely identify a Capability.",
                      "type": "string",
                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                    },
                    "key": {
                      "description": "Key that backs the capability.",
                      "type": "string",
                      "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                    },
                    "entityState": {
                      "description": "State of the entity in which the capability is applicable.",
                      "type": "array",
                      "items": {
                        "type": "string",
                        "enum": [
                          "declaration",
                          "instance"
                        ],
                        "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$",
                        "description": "A string starting with an alphanumeric character. Spaces and hyphens allowed."
                      }
                    },
                    "status": {
                      "type": "string",
                      "description": "Status of the capability",
                      "default": "enabled",
                      "enum": [
                        "enabled",
                        "disabled"
                      ]
                    },
                    "metadata": {
                      "type": "object",
                      "description": "Metadata contains additional information associated with the capability. Extension point.",
                      "additionalProperties": true
                    }
                  }
                },
                "x-order": 1
              },
              "isAnnotation": {
                "type": "boolean",
                "description": "Indicates whether the model and its entities should be treated as deployable entities or as logical representations.",
                "x-oapi-codegen-extra-tags": {
                  "yaml": "isAnnotation",
                  "json": "isAnnotation"
                },
                "x-order": 2,
                "default": false
              },
              "primaryColor": {
                "type": "string",
                "description": "Primary color associated with the model.",
                "minLength": 1,
                "maxLength": 50,
                "default": "#00b39f",
                "x-oapi-codegen-extra-tags": {
                  "yaml": "primaryColor",
                  "json": "primaryColor"
                },
                "x-order": 3
              },
              "secondaryColor": {
                "type": "string",
                "description": "Secondary color associated with the model.",
                "minLength": 1,
                "maxLength": 50,
                "default": "#00D3A9",
                "x-oapi-codegen-extra-tags": {
                  "yaml": "secondaryColor",
                  "json": "secondaryColor"
                },
                "x-order": 4
              },
              "svgWhite": {
                "type": "string",
                "description": "SVG representation of the model in white color.",
                "minLength": 1,
                "x-oapi-codegen-extra-tags": {
                  "yaml": "svgWhite",
                  "json": "svgWhite"
                },
                "x-order": 5,
                "default": "<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M16.405 8.732v6.57l5.694-3.297-5.694-3.273Zm0 7.942v6.602l5.747-3.285-5.747-3.317Z\" fill=\"#fff\"/><path d=\"M15.586 15.256v-6.47l-5.622 3.225 5.622 3.245ZM4.307 23.252a13.809 13.809 0 0 0 4.362 4.39v-6.914l-4.362 2.524Zm11.279-.008v-6.52L9.95 19.985l5.636 3.258Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"m9.49 27.23 5.707-3.263-5.707-3.3v6.563Z\" fill=\"#fff\"/><path d=\"M22.54 27.265v-6.553l-5.699 3.259 5.7 3.294Zm5.58-4.773a13.697 13.697 0 0 0 1.612-5.895l-5.934 3.397 4.323 2.498Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"m23.362 19.298 5.728-3.276-5.728-3.291v6.567Z\" fill=\"#fff\"/><path d=\"M22.541 11.315V4.8l-5.673 3.253 5.673 3.262Zm0 7.955v-6.574l-5.685 3.292 5.685 3.281Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M9.49 12.684v6.622l5.728-3.316-5.728-3.306Z\" fill=\"#fff\"/><path d=\"M15.586 2.25a13.69 13.69 0 0 0-6.037 1.595l6.037 3.463V2.25Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M9.49 4.756v6.583l5.732-3.288L9.49 4.756Z\" fill=\"#fff\"/><path d=\"M8.669 4.356a13.83 13.83 0 0 0-4.362 4.39l4.362 2.518V4.356Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M22.504 3.88a13.695 13.695 0 0 0-6.099-1.63v5.123l6.1-3.493ZM2.25 16.483c.071 2.12.634 4.196 1.644 6.062l4.418-2.559-6.062-3.503Zm1.644-7.028a13.68 13.68 0 0 0-1.644 6.036l6.068-3.482-4.424-2.554Z\" fill=\"#fff\"/><path d=\"M9.539 28.147a13.673 13.673 0 0 0 6.047 1.603v-5.062L9.54 28.147Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M27.697 8.768a13.83 13.83 0 0 0-4.335-4.383v6.889l4.335-2.506ZM23.362 27.62a13.851 13.851 0 0 0 4.351-4.417l-4.351-2.514v6.93Z\" fill=\"#fff\"/><path d=\"M29.75 15.452a13.659 13.659 0 0 0-1.63-5.979l-4.381 2.53 6.011 3.45Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M16.405 29.75a13.673 13.673 0 0 0 6.036-1.595l-6.036-3.498v5.093Z\" fill=\"#fff\"/><path d=\"M8.669 19.247v-6.494L3.03 15.986l5.639 3.261Z\" fill=\"#fff\" fill-opacity=\".8\"/></svg>"
              },
              "svgColor": {
                "type": "string",
                "description": "SVG representation of the model in colored format.",
                "minLength": 1,
                "x-oapi-codegen-extra-tags": {
                  "yaml": "svgColor",
                  "json": "svgColor"
                },
                "x-order": 6,
                "default": "<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"Layer_1\" data-name=\"Layer 1\" viewBox=\"0 0 134.95 135.02\"><defs><style>.cls-1{fill:#00d3a9}.cls-2{fill:#00b39f}</style></defs><title>meshery-logo-light</title><polygon points=\"69.49 31.82 69.49 64.07 97.44 47.89 69.49 31.82\" class=\"cls-1\"/><polygon points=\"69.49 70.81 69.49 103.22 97.7 87.09 69.49 70.81\" class=\"cls-1\"/><polygon points=\"65.47 63.85 65.47 32.09 37.87 47.92 65.47 63.85\" class=\"cls-2\"/><path d=\"M10.1,103.1a67.79,67.79,0,0,0,21.41,21.55V90.71Z\" class=\"cls-2\"/><polygon points=\"65.47 103.06 65.47 71.05 37.8 87.07 65.47 103.06\" class=\"cls-2\"/><polygon points=\"35.54 122.63 63.56 106.61 35.54 90.41 35.54 122.63\" class=\"cls-1\"/><polygon points=\"99.61 122.8 99.61 90.63 71.63 106.63 99.61 122.8\" class=\"cls-2\"/><path d=\"M127,99.37a67.22,67.22,0,0,0,7.91-28.94L105.78,87.11Z\" class=\"cls-2\"/><polygon points=\"103.64 83.69 131.76 67.61 103.64 51.45 103.64 83.69\" class=\"cls-1\"/><polygon points=\"99.61 44.5 99.61 12.52 71.76 28.49 99.61 44.5\" class=\"cls-2\"/><polygon points=\"99.61 83.55 99.61 51.28 71.7 67.44 99.61 83.55\" class=\"cls-2\"/><polygon points=\"67.48 135.02 67.49 135.02 67.48 135.02 67.48 135.02\" class=\"cls-2\"/><polygon points=\"35.54 51.22 35.54 83.73 63.66 67.45 35.54 51.22\" class=\"cls-1\"/><path d=\"M65.47,0A67.2,67.2,0,0,0,35.83,7.83l29.64,17Z\" class=\"cls-2\"/><polygon points=\"35.54 12.3 35.54 44.62 63.68 28.48 35.54 12.3\" class=\"cls-1\"/><path d=\"M31.51,10.34A67.89,67.89,0,0,0,10.1,31.89L31.51,44.25Z\" class=\"cls-2\"/><path d=\"M99.43,8A67.23,67.23,0,0,0,69.49,0V25.15Z\" class=\"cls-1\"/><path d=\"M0,69.87A67.27,67.27,0,0,0,8.07,99.63L29.76,87.07Z\" class=\"cls-1\"/><path d=\"M8.07,35.37A67.16,67.16,0,0,0,0,65L29.79,47.91Z\" class=\"cls-1\"/><path d=\"M35.78,127.13A67.13,67.13,0,0,0,65.47,135V110.15Z\" class=\"cls-2\"/><path d=\"M124.92,32a67.9,67.9,0,0,0-21.28-21.52V44.3Z\" class=\"cls-1\"/><path d=\"M103.64,124.54A68,68,0,0,0,125,102.86L103.64,90.52Z\" class=\"cls-1\"/><path d=\"M135,64.81a67.06,67.06,0,0,0-8-29.35L105.49,47.88Z\" class=\"cls-2\"/><path d=\"M69.49,135a67.12,67.12,0,0,0,29.63-7.83L69.49,110Z\" class=\"cls-1\"/><polygon points=\"31.51 83.44 31.51 51.56 3.83 67.43 31.51 83.44\" class=\"cls-2\"/></svg>"
              },
              "svgComplete": {
                "type": "string",
                "description": "SVG representation of the complete model.",
                "minLength": 1,
                "x-oapi-codegen-extra-tags": {
                  "yaml": "svgComplete",
                  "json": "svgComplete"
                },
                "x-order": 7
              },
              "shape": {
                "x-order": 8,
                "type": "string",
                "description": "The shape of the node's body. Note that each shape fits within the specified width and height, and so you may have to adjust width and height if you desire an equilateral shape (i.e. width !== height for several equilateral shapes)",
                "enum": [
                  "ellipse",
                  "triangle",
                  "round-triangle",
                  "rectangle",
                  "round-rectangle",
                  "bottom-round-rectangle",
                  "cut-rectangle",
                  "barrel",
                  "rhomboid",
                  "diamond",
                  "round-diamond",
                  "pentagon",
                  "round-pentagon",
                  "hexagon",
                  "round-hexagon",
                  "concave-hexagon",
                  "heptagon",
                  "round-heptagon",
                  "octagon",
                  "round-octagon",
                  "star",
                  "tag",
                  "round-tag",
                  "vee",
                  "polygon"
                ]
              }
            },
            "x-oapi-codegen-extra-tags": {
              "gorm": "type:bytes;serializer:json",
              "json": "metadata",
              "yaml": "metadata"
            },
            "x-order": 11,
            "additionalProperties": true
          },
          "model": {
            "x-oapi-codegen-extra-tags": {
              "gorm": "type:bytes;serializer:json"
            },
            "x-order": 12,
            "type": "object",
            "description": "Registrant-defined data associated with the model. Properties pertain to the software being managed (e.g. Kubernetes v1.31).",
            "required": [
              "version"
            ],
            "properties": {
              "version": {
                "description": "Version of the model as defined by the registrant.",
                "x-oapi-codegen-extra-tags": {
                  "json": "version"
                },
                "x-order": 1,
                "type": "string",
                "minLength": 5,
                "maxLength": 100,
                "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
              }
            }
          },
          "relationships": {
            "type": "array",
            "items": {},
            "x-go-type": "interface{}",
            "x-oapi-codegen-extra-tags": {
              "gorm": "-",
              "json": "relationships",
              "yaml": "relationships"
            },
            "description": "The relationships of the model."
          },
          "components": {
            "type": "array",
            "items": {},
            "x-go-type": "interface{}",
            "x-oapi-codegen-extra-tags": {
              "gorm": "-",
              "json": "components",
              "yaml": "components"
            },
            "description": "The components of the model."
          },
          "componentsCount": {
            "type": "integer",
            "description": "Number of components associated with the model.",
            "x-order": 13,
            "x-oapi-codegen-extra-tags": {
              "json": "components_count",
              "yaml": "components_count",
              "gorm": "-"
            },
            "default": 0,
            "minimum": 0
          },
          "relationshipsCount": {
            "type": "integer",
            "description": "Number of relationships associated with the model.",
            "x-order": 13,
            "x-oapi-codegen-extra-tags": {
              "gorm": "-",
              "json": "relationships_count",
              "yaml": "relationships_count"
            },
            "default": 0,
            "minimum": 0
          },
          "created_at": {
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "yaml": "created_at"
            },
            "x-order": 14,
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
            "x-order": 15,
            "description": "Timestamp when the resource was updated.",
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true
          }
        },
        "required": [
          "id",
          "schemaVersion",
          "displayName",
          "status",
          "subCategory",
          "model",
          "name",
          "description",
          "version",
          "registrant",
          "category",
          "categoryId",
          "registrantId",
          "relationshipsCount",
          "componentsCount",
          "components",
          "relationships"
        ]
      },
      "RegistrantReference": {
        "type": "object",
        "required": [
          "kind"
        ],
        "properties": {
          "kind": {
            "type": "string",
            "description": "Kind of the registrant.",
            "maxLength": 255
          }
        }
      },
      "ModelReference": {
        "x-generate-db-helpers": true,
        "type": "object",
        "required": [
          "id",
          "name",
          "version",
          "displayName",
          "model",
          "registrant"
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
          "name": {
            "type": "string",
            "description": "The unique name for the model within the scope of a registrant.",
            "pattern": "^[a-z0-9-]+$",
            "examples": [
              "cert-manager"
            ]
          },
          "version": {
            "description": "Version of the model definition.",
            "type": "string",
            "minLength": 5,
            "maxLength": 100,
            "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
          },
          "displayName": {
            "type": "string",
            "description": "Human-readable name for the model.",
            "minLength": 1,
            "maxLength": 100,
            "pattern": "^[a-zA-Z0-9 ]+$",
            "examples": [
              "Cert Manager"
            ]
          },
          "model": {
            "type": "object",
            "description": "Registrant-defined data associated with the model. Properties pertain to the software being managed (e.g. Kubernetes v1.31).",
            "required": [
              "version"
            ],
            "properties": {
              "version": {
                "description": "Version of the model as defined by the registrant.",
                "x-oapi-codegen-extra-tags": {
                  "json": "version"
                },
                "x-order": 1,
                "type": "string",
                "minLength": 5,
                "maxLength": 100,
                "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
              }
            }
          },
          "registrant": {
            "x-go-type": "RegistrantReference",
            "x-oapi-codegen-extra-tags": {
              "json": "registrant"
            },
            "type": "object",
            "required": [
              "kind"
            ],
            "properties": {
              "kind": {
                "type": "string",
                "description": "Kind of the registrant.",
                "maxLength": 255
              }
            }
          }
        },
        "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models"
      },
      "ImportRequest": {
        "type": "object",
        "required": [
          "importBody",
          "uploadType",
          "register"
        ],
        "properties": {
          "importBody": {
            "oneOf": [
              {
                "title": "File Import",
                "type": "object",
                "required": [
                  "fileName",
                  "modelFile"
                ],
                "properties": {
                  "fileName": {
                    "type": "string",
                    "description": "Name of the file being uploaded.",
                    "maxLength": 255
                  },
                  "modelFile": {
                    "type": "string",
                    "description": "Supported model file formats are: .tar, .tar.gz, and .tgz. See [Import Models Documentation](https://docs.meshery.io/guides/configuration-management/importing-models#import-models-using-meshery-ui) for details"
                  }
                }
              },
              {
                "title": "URL Import",
                "type": "object",
                "required": [
                  "url"
                ],
                "properties": {
                  "url": {
                    "type": "string",
                    "format": "uri",
                    "description": "A direct URL to a single model file, for example: https://raw.github.com/your-model-file.tar. Supported model file formats are: .tar, .tar.gz, and .tgz. \\n\\nFor bulk import of your model use the GitHub connection or CSV files. See [Import Models Documentation](https://docs.meshery.io/guides/configuration-management/importing-models#import-models-using-meshery-ui) for details"
                  }
                }
              },
              {
                "title": "CSV Import",
                "type": "object",
                "required": [
                  "modelCsv",
                  "componentCsv",
                  "relationshipCsv"
                ],
                "properties": {
                  "modelCsv": {
                    "type": "string",
                    "format": "binary",
                    "description": "Upload a CSV file containing model definitions"
                  },
                  "componentCsv": {
                    "type": "string",
                    "format": "binary",
                    "description": "Upload a CSV file containing component definitions"
                  },
                  "relationshipCsv": {
                    "type": "string",
                    "format": "binary",
                    "description": "Upload a CSV file containing relationship definitions"
                  }
                }
              },
              {
                "title": "Model Create",
                "type": "object",
                "required": [
                  "model",
                  "url"
                ],
                "properties": {
                  "model": {
                    "type": "object",
                    "description": "The model to create from the source at url.",
                    "required": [
                      "model"
                    ],
                    "properties": {
                      "model": {
                        "type": "string",
                        "description": "Name of the model to create, in lowercase.",
                        "minLength": 1,
                        "maxLength": 255
                      },
                      "modelDisplayName": {
                        "type": "string",
                        "description": "Name of the model as shown in the UI.",
                        "maxLength": 255
                      },
                      "registrant": {
                        "type": "string",
                        "description": "Source the model is generated from, for example \"github\" or \"artifacthub\".",
                        "maxLength": 255
                      },
                      "category": {
                        "type": "string",
                        "description": "Category the model belongs to.",
                        "maxLength": 255
                      },
                      "subCategory": {
                        "type": "string",
                        "description": "Subcategory the model belongs to.",
                        "maxLength": 255
                      },
                      "primaryColor": {
                        "type": "string",
                        "description": "Primary color of the model's components, as a hex value.",
                        "maxLength": 255
                      },
                      "secondaryColor": {
                        "type": "string",
                        "description": "Secondary color of the model's components, as a hex value.",
                        "maxLength": 255
                      },
                      "shape": {
                        "type": "string",
                        "description": "Shape of the model's components on the canvas.",
                        "maxLength": 255
                      },
                      "svgColor": {
                        "type": "string",
                        "description": "Colored SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                        "maxLength": 1048576
                      },
                      "svgWhite": {
                        "type": "string",
                        "description": "White SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                        "maxLength": 1048576
                      },
                      "svgComplete": {
                        "type": "string",
                        "description": "Complete SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                        "maxLength": 1048576
                      },
                      "isAnnotation": {
                        "type": "boolean",
                        "description": "Whether the model's components are annotations only and are never deployed."
                      },
                      "publishToRegistry": {
                        "type": "boolean",
                        "description": "Whether the model is published to the registry."
                      }
                    }
                  },
                  "url": {
                    "type": "string",
                    "description": "URI to the source code or package of the model.",
                    "format": "uri",
                    "oneOf": [
                      {
                        "title": "GitHub",
                        "type": "string",
                        "pattern": "^git://github\\.com/[\\w.-]+/[\\w.-]+(/[\\w.-]+/[\\w/-]+)?$",
                        "description": "Git protocol URL for GitHub repository or specific resource path",
                        "example": "git://github.com/cert-manager/cert-manager/master/deploy/crds",
                        "x-metadata": {
                          "uiType": "url",
                          "validationHint": "Enter a git protocol URL (e.g., git://github.com/owner/repo)"
                        }
                      },
                      {
                        "title": "Artifact Hub",
                        "type": "string",
                        "pattern": "^https:\\/\\/artifacthub\\.io\\/packages\\/(search\\?ts_query_web=[\\w.-]+|[\\w.-]+\\/[\\w.-]+\\/[\\w.-]+)$",
                        "description": "Artifact Hub package URL or search query URL with model name parameter",
                        "example": "https://artifacthub.io/packages/search?ts_query_web={model-name}",
                        "x-metadata": {
                          "uiType": "url",
                          "validationHint": "Enter an Artifact Hub URL (e.g., https://artifacthub.io/packages/search?ts_query_web={meshery-operator})"
                        }
                      }
                    ]
                  }
                }
              }
            ]
          },
          "uploadType": {
            "type": "string",
            "title": "Upload method",
            "x-enum-casing-exempt": true,
            "enum": [
              "file",
              "urlImport",
              "csv",
              "url"
            ],
            "enumDescriptions": [
              "Upload a model file (.tar, .tar.gz, .tgz) from your local system",
              "Import a model file using a direct URL to the source",
              "Upload separate CSV files for model definitions, components, and their relationships"
            ],
            "description": "Choose the method you prefer to upload your model file. Select 'File Import' or 'CSV Import' if you have the file on your local system or 'URL Import' if you have the file hosted online."
          },
          "register": {
            "type": "boolean",
            "nullable": false,
            "description": "The register of the importrequest."
          }
        }
      },
      "ImportBody": {
        "oneOf": [
          {
            "title": "File Import",
            "type": "object",
            "required": [
              "fileName",
              "modelFile"
            ],
            "properties": {
              "fileName": {
                "type": "string",
                "description": "Name of the file being uploaded.",
                "maxLength": 255
              },
              "modelFile": {
                "type": "string",
                "description": "Supported model file formats are: .tar, .tar.gz, and .tgz. See [Import Models Documentation](https://docs.meshery.io/guides/configuration-management/importing-models#import-models-using-meshery-ui) for details"
              }
            }
          },
          {
            "title": "URL Import",
            "type": "object",
            "required": [
              "url"
            ],
            "properties": {
              "url": {
                "type": "string",
                "format": "uri",
                "description": "A direct URL to a single model file, for example: https://raw.github.com/your-model-file.tar. Supported model file formats are: .tar, .tar.gz, and .tgz. \\n\\nFor bulk import of your model use the GitHub connection or CSV files. See [Import Models Documentation](https://docs.meshery.io/guides/configuration-management/importing-models#import-models-using-meshery-ui) for details"
              }
            }
          },
          {
            "title": "CSV Import",
            "type": "object",
            "required": [
              "modelCsv",
              "componentCsv",
              "relationshipCsv"
            ],
            "properties": {
              "modelCsv": {
                "type": "string",
                "format": "binary",
                "description": "Upload a CSV file containing model definitions"
              },
              "componentCsv": {
                "type": "string",
                "format": "binary",
                "description": "Upload a CSV file containing component definitions"
              },
              "relationshipCsv": {
                "type": "string",
                "format": "binary",
                "description": "Upload a CSV file containing relationship definitions"
              }
            }
          },
          {
            "title": "Model Create",
            "type": "object",
            "required": [
              "model",
              "url"
            ],
            "properties": {
              "model": {
                "type": "object",
                "description": "The model to create from the source at url.",
                "required": [
                  "model"
                ],
                "properties": {
                  "model": {
                    "type": "string",
                    "description": "Name of the model to create, in lowercase.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "modelDisplayName": {
                    "type": "string",
                    "description": "Name of the model as shown in the UI.",
                    "maxLength": 255
                  },
                  "registrant": {
                    "type": "string",
                    "description": "Source the model is generated from, for example \"github\" or \"artifacthub\".",
                    "maxLength": 255
                  },
                  "category": {
                    "type": "string",
                    "description": "Category the model belongs to.",
                    "maxLength": 255
                  },
                  "subCategory": {
                    "type": "string",
                    "description": "Subcategory the model belongs to.",
                    "maxLength": 255
                  },
                  "primaryColor": {
                    "type": "string",
                    "description": "Primary color of the model's components, as a hex value.",
                    "maxLength": 255
                  },
                  "secondaryColor": {
                    "type": "string",
                    "description": "Secondary color of the model's components, as a hex value.",
                    "maxLength": 255
                  },
                  "shape": {
                    "type": "string",
                    "description": "Shape of the model's components on the canvas.",
                    "maxLength": 255
                  },
                  "svgColor": {
                    "type": "string",
                    "description": "Colored SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                    "maxLength": 1048576
                  },
                  "svgWhite": {
                    "type": "string",
                    "description": "White SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                    "maxLength": 1048576
                  },
                  "svgComplete": {
                    "type": "string",
                    "description": "Complete SVG icon of the model, as inline SVG markup or a path to an SVG file.",
                    "maxLength": 1048576
                  },
                  "isAnnotation": {
                    "type": "boolean",
                    "description": "Whether the model's components are annotations only and are never deployed."
                  },
                  "publishToRegistry": {
                    "type": "boolean",
                    "description": "Whether the model is published to the registry."
                  }
                }
              },
              "url": {
                "type": "string",
                "description": "URI to the source code or package of the model.",
                "format": "uri",
                "oneOf": [
                  {
                    "title": "GitHub",
                    "type": "string",
                    "pattern": "^git://github\\.com/[\\w.-]+/[\\w.-]+(/[\\w.-]+/[\\w/-]+)?$",
                    "description": "Git protocol URL for GitHub repository or specific resource path",
                    "example": "git://github.com/cert-manager/cert-manager/master/deploy/crds",
                    "x-metadata": {
                      "uiType": "url",
                      "validationHint": "Enter a git protocol URL (e.g., git://github.com/owner/repo)"
                    }
                  },
                  {
                    "title": "Artifact Hub",
                    "type": "string",
                    "pattern": "^https:\\/\\/artifacthub\\.io\\/packages\\/(search\\?ts_query_web=[\\w.-]+|[\\w.-]+\\/[\\w.-]+\\/[\\w.-]+)$",
                    "description": "Artifact Hub package URL or search query URL with model name parameter",
                    "example": "https://artifacthub.io/packages/search?ts_query_web={model-name}",
                    "x-metadata": {
                      "uiType": "url",
                      "validationHint": "Enter an Artifact Hub URL (e.g., https://artifacthub.io/packages/search?ts_query_web={meshery-operator})"
                    }
                  }
                ]
              }
            }
          }
        ]
      },
      "MeshModelModelsPage": {
        "type": "object",
        "properties": {
          "page": {
            "type": "integer",
            "description": "Current page number of the result set.",
            "minimum": 0
          },
          "page_size": {
            "type": "integer",
            "description": "Number of items per page.",
            "minimum": 1
          },
          "total_count": {
            "type": "integer",
            "description": "Total number of items available.",
            "minimum": 0
          },
          "models": {
            "type": "array",
            "items": {
              "$id": "https://schemas.meshery.io/model.yaml",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "description": "Meshery Models serve as a portable unit of packaging to define managed entities, their relationships, and capabilities.",
              "additionalProperties": false,
              "type": "object",
              "properties": {
                "id": {
                  "description": "Uniquely identifies the entity (i.e. component) as defined in a declaration (i.e. design).",
                  "x-order": 1,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "id",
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
                  "description": "Specifies the version of the schema used for the definition.",
                  "x-order": 2,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "schemaVersion",
                    "json": "schemaVersion"
                  },
                  "default": "models.meshery.io/v1beta1",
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
                "version": {
                  "description": "Version of the model definition.",
                  "type": "string",
                  "x-order": 3,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "version",
                    "json": "version"
                  },
                  "minLength": 5,
                  "maxLength": 100,
                  "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                },
                "name": {
                  "type": "string",
                  "description": "The unique name for the model within the scope of a registrant.",
                  "helperText": "Model name should be in lowercase with hyphens, not whitespaces.",
                  "pattern": "^[a-z0-9-]+$",
                  "examples": [
                    "cert-manager"
                  ],
                  "x-order": 4,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "name",
                    "json": "name"
                  },
                  "default": "untitled-model"
                },
                "displayName": {
                  "description": "Human-readable name for the model.",
                  "helperText": "Model display name may include letters, numbers, and spaces. Special characters are not allowed.",
                  "minLength": 1,
                  "maxLength": 100,
                  "type": "string",
                  "pattern": "^[a-zA-Z0-9 ]+$",
                  "examples": [
                    "Cert Manager"
                  ],
                  "x-order": 5,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "displayName",
                    "json": "displayName"
                  },
                  "default": "Untitled Model"
                },
                "description": {
                  "type": "string",
                  "default": "A new Meshery model.",
                  "description": "Description of the model.",
                  "minLength": 1,
                  "maxLength": 1000,
                  "x-order": 6,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "description,omitempty",
                    "json": "description,omitempty"
                  }
                },
                "status": {
                  "type": "string",
                  "description": "Status of model, including:\n- duplicate: this component is a duplicate of another. The component that is to be the canonical reference and that is duplicated by other components should not be assigned the 'duplicate' status.\n- maintenance: model is unavailable for a period of time.\n- enabled: model is available for use for all users of this Meshery Server.\n- ignored: model is unavailable for use for all users of this Meshery Server.",
                  "enum": [
                    "ignored",
                    "enabled",
                    "duplicate"
                  ],
                  "x-order": 7,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "status",
                    "json": "status"
                  },
                  "default": "enabled"
                },
                "registrant": {
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "registrant",
                    "json": "registrant",
                    "gorm": "foreignKey:RegistrantId;references:ID"
                  },
                  "x-order": 8,
                  "x-go-type": "connectionv1beta1.Connection",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta1/connection",
                    "name": "connectionv1beta1"
                  },
                  "$id": "https://schemas.meshery.io/connection.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "description": "Meshery Connections are managed and unmanaged resources that either through discovery or manual entry are tracked by Meshery. Learn more at https://docs.meshery.io/concepts/logical/connections",
                  "additionalProperties": false,
                  "type": "object",
                  "required": [
                    "id",
                    "schemaVersion",
                    "name",
                    "type",
                    "subType",
                    "kind",
                    "status"
                  ],
                  "properties": {
                    "id": {
                      "description": "Connection ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id",
                        "yaml": "id"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "name": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "yaml": "name"
                      },
                      "x-order": 2,
                      "type": "string",
                      "description": "Connection Name"
                    },
                    "credentialId": {
                      "x-go-name": "CredentialID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_id",
                        "yaml": "credentialId"
                      },
                      "x-order": 3,
                      "description": "Associated Credential ID",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "type": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "type",
                        "yaml": "type"
                      },
                      "x-order": 4,
                      "type": "string",
                      "description": "Connection Type (platform, telemetry, collaboration)"
                    },
                    "subType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "sub_type",
                        "yaml": "subType"
                      },
                      "x-order": 5,
                      "type": "string",
                      "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)"
                    },
                    "kind": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind",
                        "yaml": "kind"
                      },
                      "x-order": 6,
                      "type": "string",
                      "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github)"
                    },
                    "metadata": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "yaml": "metadata"
                      },
                      "x-order": 7,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Additional connection metadata"
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status",
                        "yaml": "status"
                      },
                      "x-order": 8,
                      "description": "Connection Status",
                      "type": "string",
                      "enum": [
                        "discovered",
                        "registered",
                        "connected",
                        "ignored",
                        "maintenance",
                        "disconnected",
                        "deleted",
                        "not found"
                      ]
                    },
                    "user_id": {
                      "x-go-name": "UserID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "yaml": "user_id"
                      },
                      "x-order": 9,
                      "description": "User ID who owns this connection",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "created_at": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at"
                      },
                      "x-order": 10,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updated_at": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at"
                      },
                      "x-order": 11,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deleted_at": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at"
                      },
                      "x-order": 12,
                      "description": "SQL null Timestamp to handle null values of time.",
                      "x-go-type": "meshcore.NullTime",
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "organizationId": {
                      "description": "The organization the connection belongs to. The server sets it from the session organization. A client-supplied value is ignored. Optional on this superseded shape, which live model responses still embed as `registrant` (`additionalProperties: false`, so the field has to be declared for the server to return it). v1beta3 Connection requires it. Not marked readOnly: this connection is inlined into `POST /api/registry/relationships/evaluate` through a component model's registrant, and readOnly there drops the design field from the generated RTK client.\n",
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId,omitempty",
                        "yaml": "organizationId"
                      },
                      "x-order": 15,
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "environments": {
                      "type": "array",
                      "description": "Associated environments for this connection",
                      "items": {
                        "x-go-type": "*environmentv1beta1.Environment",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta1/environment",
                          "name": "environmentv1beta1"
                        },
                        "$id": "https://schemas.meshery.io/environment.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Environment",
                        "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                        "additionalProperties": false,
                        "type": "object",
                        "example": {
                          "id": "00000000-0000-0000-0000-000000000000",
                          "schemaVersion": "environments.meshery.io/v1beta1",
                          "name": "Production Environment",
                          "description": "Connections and credentials for the production cluster.",
                          "organization_id": "00000000-0000-0000-0000-000000000000",
                          "owner": "00000000-0000-0000-0000-000000000000",
                          "created_at": "0001-01-01T00:00:00Z",
                          "metadata": {},
                          "updated_at": "0001-01-01T00:00:00Z",
                          "deleted_at": null
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "name",
                          "description",
                          "organization_id"
                        ],
                        "properties": {
                          "id": {
                            "description": "ID",
                            "x-order": 1,
                            "x-go-name": "ID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id",
                              "yaml": "id"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "schemaVersion": {
                            "description": "Specifies the version of the schema to which the environment conforms.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "yaml": "schemaVersion",
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "environments.meshery.io/v1beta1",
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
                            "x-oapi-codegen-extra-tags": {
                              "db": "name",
                              "yaml": "name"
                            },
                            "x-order": 3,
                            "type": "string",
                            "maxLength": 100,
                            "description": "Environment name"
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "yaml": "description"
                            },
                            "x-order": 4,
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Environment description"
                          },
                          "organization_id": {
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "yaml": "organization_id"
                            },
                            "x-order": 5,
                            "description": "Environment organization ID",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "owner": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner",
                              "yaml": "owner"
                            },
                            "x-order": 6,
                            "description": "Environment owner",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "created_at": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at"
                            },
                            "x-order": 7,
                            "description": "Timestamp when the resource was created.",
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "CreatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "metadata": {
                            "description": "Additional metadata associated with the environment.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "metadata",
                              "yaml": "metadata"
                            },
                            "x-order": 8,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object"
                          },
                          "updated_at": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at"
                            },
                            "x-order": 9,
                            "description": "Timestamp when the resource was updated.",
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deleted_at": {
                            "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                            "nullable": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "yaml": "deleted_at"
                            },
                            "x-go-type": "core.NullTime",
                            "x-go-import": "database/sql",
                            "x-order": 10,
                            "x-go-type-import": {
                              "name": "meshcore",
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "yaml": "environments",
                        "gorm": "-"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 13
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema used for the definition.",
                      "x-order": 14,
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "schemaVersion",
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "connections.meshery.io/v1beta1",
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
                    }
                  }
                },
                "registrantId": {
                  "description": "ID of the registrant.",
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "connection_id",
                    "json": "connection_id",
                    "gorm": "column:connection_id"
                  },
                  "x-order": 8,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "categoryId": {
                  "description": "ID of the category.",
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "-",
                    "json": "-",
                    "gorm": "categoryID"
                  },
                  "x-order": 8,
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "category": {
                  "x-order": 9,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "category",
                    "json": "category",
                    "gorm": "foreignKey:CategoryId;references:ID"
                  },
                  "x-go-type": "categoryv1beta1.CategoryDefinition",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta1/category",
                    "name": "categoryv1beta1"
                  },
                  "$id": "https://schemas.meshery.io/category.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "type": "object",
                  "additionalProperties": false,
                  "description": "Category of the model.",
                  "required": [
                    "id",
                    "name",
                    "metadata"
                  ],
                  "properties": {
                    "id": {
                      "x-order": 1,
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "name": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 100,
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "name",
                        "json": "name",
                        "gorm": "name"
                      },
                      "default": "Uncategorized",
                      "description": "The category of the model that determines the main grouping.",
                      "helperText": "Select a model category",
                      "enum": [
                        "Analytics",
                        "App Definition and Development",
                        "Cloud Native Network",
                        "Cloud Native Storage",
                        "Database",
                        "Machine Learning",
                        "Observability and Analysis",
                        "Orchestration & Management",
                        "Platform",
                        "Provisioning",
                        "Runtime",
                        "Security & Compliance",
                        "Serverless",
                        "Tools",
                        "Uncategorized"
                      ],
                      "x-order": 2
                    },
                    "metadata": {
                      "description": "Additional metadata associated with the category.",
                      "type": "object",
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "metadata,omitempty",
                        "json": "metadata,omitempty",
                        "gorm": "type:bytes;serializer:json"
                      },
                      "x-order": 3
                    }
                  }
                },
                "subCategory": {
                  "x-order": 10,
                  "x-go-type": "subcategoryv1beta1.SubCategoryDefinition",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta1/subcategory",
                    "name": "subcategoryv1beta1"
                  },
                  "$id": "https://schemas.meshery.io/category.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "type": "string",
                  "title": "SubCategory",
                  "description": "Sub category of the model determines the secondary grouping.",
                  "default": "Uncategorized",
                  "enum": [
                    "API Gateway",
                    "API Integration",
                    "Application Definition & Image Build",
                    "Automation & Configuration",
                    "Certified Kubernetes - Distribution",
                    "Chaos Engineering",
                    "Cloud Native Storage",
                    "Cloud Provider",
                    "CNI",
                    "Compute",
                    "Container Registry",
                    "Container Runtime",
                    "Container Security",
                    "Container",
                    "Content Delivery Network",
                    "Continuous Integration & Delivery",
                    "Coordination & Service Discovery",
                    "Database",
                    "Flowchart",
                    "Framework",
                    "Installable Platform",
                    "Key Management",
                    "Key Management Service",
                    "Kubernetes",
                    "Logging",
                    "Machine Learning",
                    "Management Governance",
                    "Metrics",
                    "Monitoring",
                    "Networking Content Delivery",
                    "Operating System",
                    "Query",
                    "Remote Procedure Call",
                    "Scheduling & Orchestration",
                    "Secrets Management",
                    "Security Identity & Compliance",
                    "Service Mesh",
                    "Service Proxy",
                    "Source Version Control",
                    "Storage",
                    "Specifications",
                    "Streaming & Messaging",
                    "Tools",
                    "Tracing",
                    "Uncategorized",
                    "Video Conferencing"
                  ],
                  "minLength": 1,
                  "maxLength": 100,
                  "x-oapi-codegen-extra-tags": {
                    "yaml": "subCategory",
                    "json": "subCategory"
                  }
                },
                "metadata": {
                  "type": "object",
                  "description": "Metadata containing additional information associated with the model.",
                  "required": [
                    "svgWhite",
                    "svgColor"
                  ],
                  "properties": {
                    "capabilities": {
                      "type": "array",
                      "description": "Capabilities associated with the model",
                      "items": {
                        "x-go-type": "capabilityv1alpha1.Capability",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1alpha1/capability",
                          "name": "capabilityv1alpha1"
                        },
                        "$id": "https://schemas.meshery.io/capability.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "description": "Meshery manages entities in accordance with their specific capabilities. This field explicitly identifies those capabilities largely by what actions a given component supports; e.g. metric-scrape, sub-interface, and so on. This field is extensible. Entities may define a broad array of capabilities, which are in-turn dynamically interpretted by Meshery for full lifecycle management.",
                        "additionalProperties": false,
                        "type": "object",
                        "required": [
                          "description",
                          "schemaVersion",
                          "version",
                          "displayName",
                          "kind",
                          "type",
                          "subType",
                          "entityState",
                          "key",
                          "status"
                        ],
                        "x-oapi-codegen-extra-tags": {
                          "gorm": "type:bytes;serializer:json"
                        },
                        "properties": {
                          "schemaVersion": {
                            "description": "Specifies the version of the schema to which the capability definition conforms.",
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
                          "version": {
                            "description": "Version of the capability definition.",
                            "type": "string",
                            "minLength": 5,
                            "maxLength": 100,
                            "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                          },
                          "displayName": {
                            "description": "Name of the capability in human-readible format.",
                            "type": "string",
                            "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                          },
                          "description": {
                            "type": "string",
                            "description": "A written representation of the purpose and characteristics of the capability.",
                            "maxLength": 5000
                          },
                          "kind": {
                            "description": "Top-level categorization of the capability",
                            "additionalProperties": false,
                            "anyOf": [
                              {
                                "const": "action",
                                "description": "For capabilities related to executing actions on entities. Example: initiate log streaming on a Pod. Example: initiate deployment of a component."
                              },
                              {
                                "const": "mutate",
                                "description": "For capabilities related to mutating an entity. Example: the ability to change the configuration of a component."
                              },
                              {
                                "const": "view",
                                "description": "For capabilities related to viewing an entity. Example: the ability to view a components configuration."
                              },
                              {
                                "const": "interaction",
                                "description": "Catch all for capabilities related to interaction with entities. Example: the ability for a component to be dragged and dropped. Example: supports event bubbling to parent components. "
                              }
                            ],
                            "type": "string",
                            "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                          },
                          "type": {
                            "description": "Classification of capabilities. Used to group capabilities similar in nature.",
                            "type": "string",
                            "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                          },
                          "subType": {
                            "description": "Most granular unit of capability classification. The combination of Kind, Type and SubType together uniquely identify a Capability.",
                            "type": "string",
                            "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                          },
                          "key": {
                            "description": "Key that backs the capability.",
                            "type": "string",
                            "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                          },
                          "entityState": {
                            "description": "State of the entity in which the capability is applicable.",
                            "type": "array",
                            "items": {
                              "type": "string",
                              "enum": [
                                "declaration",
                                "instance"
                              ],
                              "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$",
                              "description": "A string starting with an alphanumeric character. Spaces and hyphens allowed."
                            }
                          },
                          "status": {
                            "type": "string",
                            "description": "Status of the capability",
                            "default": "enabled",
                            "enum": [
                              "enabled",
                              "disabled"
                            ]
                          },
                          "metadata": {
                            "type": "object",
                            "description": "Metadata contains additional information associated with the capability. Extension point.",
                            "additionalProperties": true
                          }
                        }
                      },
                      "x-order": 1
                    },
                    "isAnnotation": {
                      "type": "boolean",
                      "description": "Indicates whether the model and its entities should be treated as deployable entities or as logical representations.",
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "isAnnotation",
                        "json": "isAnnotation"
                      },
                      "x-order": 2,
                      "default": false
                    },
                    "primaryColor": {
                      "type": "string",
                      "description": "Primary color associated with the model.",
                      "minLength": 1,
                      "maxLength": 50,
                      "default": "#00b39f",
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "primaryColor",
                        "json": "primaryColor"
                      },
                      "x-order": 3
                    },
                    "secondaryColor": {
                      "type": "string",
                      "description": "Secondary color associated with the model.",
                      "minLength": 1,
                      "maxLength": 50,
                      "default": "#00D3A9",
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "secondaryColor",
                        "json": "secondaryColor"
                      },
                      "x-order": 4
                    },
                    "svgWhite": {
                      "type": "string",
                      "description": "SVG representation of the model in white color.",
                      "minLength": 1,
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "svgWhite",
                        "json": "svgWhite"
                      },
                      "x-order": 5,
                      "default": "<svg width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M16.405 8.732v6.57l5.694-3.297-5.694-3.273Zm0 7.942v6.602l5.747-3.285-5.747-3.317Z\" fill=\"#fff\"/><path d=\"M15.586 15.256v-6.47l-5.622 3.225 5.622 3.245ZM4.307 23.252a13.809 13.809 0 0 0 4.362 4.39v-6.914l-4.362 2.524Zm11.279-.008v-6.52L9.95 19.985l5.636 3.258Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"m9.49 27.23 5.707-3.263-5.707-3.3v6.563Z\" fill=\"#fff\"/><path d=\"M22.54 27.265v-6.553l-5.699 3.259 5.7 3.294Zm5.58-4.773a13.697 13.697 0 0 0 1.612-5.895l-5.934 3.397 4.323 2.498Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"m23.362 19.298 5.728-3.276-5.728-3.291v6.567Z\" fill=\"#fff\"/><path d=\"M22.541 11.315V4.8l-5.673 3.253 5.673 3.262Zm0 7.955v-6.574l-5.685 3.292 5.685 3.281Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M9.49 12.684v6.622l5.728-3.316-5.728-3.306Z\" fill=\"#fff\"/><path d=\"M15.586 2.25a13.69 13.69 0 0 0-6.037 1.595l6.037 3.463V2.25Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M9.49 4.756v6.583l5.732-3.288L9.49 4.756Z\" fill=\"#fff\"/><path d=\"M8.669 4.356a13.83 13.83 0 0 0-4.362 4.39l4.362 2.518V4.356Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M22.504 3.88a13.695 13.695 0 0 0-6.099-1.63v5.123l6.1-3.493ZM2.25 16.483c.071 2.12.634 4.196 1.644 6.062l4.418-2.559-6.062-3.503Zm1.644-7.028a13.68 13.68 0 0 0-1.644 6.036l6.068-3.482-4.424-2.554Z\" fill=\"#fff\"/><path d=\"M9.539 28.147a13.673 13.673 0 0 0 6.047 1.603v-5.062L9.54 28.147Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M27.697 8.768a13.83 13.83 0 0 0-4.335-4.383v6.889l4.335-2.506ZM23.362 27.62a13.851 13.851 0 0 0 4.351-4.417l-4.351-2.514v6.93Z\" fill=\"#fff\"/><path d=\"M29.75 15.452a13.659 13.659 0 0 0-1.63-5.979l-4.381 2.53 6.011 3.45Z\" fill=\"#fff\" fill-opacity=\".8\"/><path d=\"M16.405 29.75a13.673 13.673 0 0 0 6.036-1.595l-6.036-3.498v5.093Z\" fill=\"#fff\"/><path d=\"M8.669 19.247v-6.494L3.03 15.986l5.639 3.261Z\" fill=\"#fff\" fill-opacity=\".8\"/></svg>"
                    },
                    "svgColor": {
                      "type": "string",
                      "description": "SVG representation of the model in colored format.",
                      "minLength": 1,
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "svgColor",
                        "json": "svgColor"
                      },
                      "x-order": 6,
                      "default": "<svg xmlns=\"http://www.w3.org/2000/svg\" id=\"Layer_1\" data-name=\"Layer 1\" viewBox=\"0 0 134.95 135.02\"><defs><style>.cls-1{fill:#00d3a9}.cls-2{fill:#00b39f}</style></defs><title>meshery-logo-light</title><polygon points=\"69.49 31.82 69.49 64.07 97.44 47.89 69.49 31.82\" class=\"cls-1\"/><polygon points=\"69.49 70.81 69.49 103.22 97.7 87.09 69.49 70.81\" class=\"cls-1\"/><polygon points=\"65.47 63.85 65.47 32.09 37.87 47.92 65.47 63.85\" class=\"cls-2\"/><path d=\"M10.1,103.1a67.79,67.79,0,0,0,21.41,21.55V90.71Z\" class=\"cls-2\"/><polygon points=\"65.47 103.06 65.47 71.05 37.8 87.07 65.47 103.06\" class=\"cls-2\"/><polygon points=\"35.54 122.63 63.56 106.61 35.54 90.41 35.54 122.63\" class=\"cls-1\"/><polygon points=\"99.61 122.8 99.61 90.63 71.63 106.63 99.61 122.8\" class=\"cls-2\"/><path d=\"M127,99.37a67.22,67.22,0,0,0,7.91-28.94L105.78,87.11Z\" class=\"cls-2\"/><polygon points=\"103.64 83.69 131.76 67.61 103.64 51.45 103.64 83.69\" class=\"cls-1\"/><polygon points=\"99.61 44.5 99.61 12.52 71.76 28.49 99.61 44.5\" class=\"cls-2\"/><polygon points=\"99.61 83.55 99.61 51.28 71.7 67.44 99.61 83.55\" class=\"cls-2\"/><polygon points=\"67.48 135.02 67.49 135.02 67.48 135.02 67.48 135.02\" class=\"cls-2\"/><polygon points=\"35.54 51.22 35.54 83.73 63.66 67.45 35.54 51.22\" class=\"cls-1\"/><path d=\"M65.47,0A67.2,67.2,0,0,0,35.83,7.83l29.64,17Z\" class=\"cls-2\"/><polygon points=\"35.54 12.3 35.54 44.62 63.68 28.48 35.54 12.3\" class=\"cls-1\"/><path d=\"M31.51,10.34A67.89,67.89,0,0,0,10.1,31.89L31.51,44.25Z\" class=\"cls-2\"/><path d=\"M99.43,8A67.23,67.23,0,0,0,69.49,0V25.15Z\" class=\"cls-1\"/><path d=\"M0,69.87A67.27,67.27,0,0,0,8.07,99.63L29.76,87.07Z\" class=\"cls-1\"/><path d=\"M8.07,35.37A67.16,67.16,0,0,0,0,65L29.79,47.91Z\" class=\"cls-1\"/><path d=\"M35.78,127.13A67.13,67.13,0,0,0,65.47,135V110.15Z\" class=\"cls-2\"/><path d=\"M124.92,32a67.9,67.9,0,0,0-21.28-21.52V44.3Z\" class=\"cls-1\"/><path d=\"M103.64,124.54A68,68,0,0,0,125,102.86L103.64,90.52Z\" class=\"cls-1\"/><path d=\"M135,64.81a67.06,67.06,0,0,0-8-29.35L105.49,47.88Z\" class=\"cls-2\"/><path d=\"M69.49,135a67.12,67.12,0,0,0,29.63-7.83L69.49,110Z\" class=\"cls-1\"/><polygon points=\"31.51 83.44 31.51 51.56 3.83 67.43 31.51 83.44\" class=\"cls-2\"/></svg>"
                    },
                    "svgComplete": {
                      "type": "string",
                      "description": "SVG representation of the complete model.",
                      "minLength": 1,
                      "x-oapi-codegen-extra-tags": {
                        "yaml": "svgComplete",
                        "json": "svgComplete"
                      },
                      "x-order": 7
                    },
                    "shape": {
                      "x-order": 8,
                      "type": "string",
                      "description": "The shape of the node's body. Note that each shape fits within the specified width and height, and so you may have to adjust width and height if you desire an equilateral shape (i.e. width !== height for several equilateral shapes)",
                      "enum": [
                        "ellipse",
                        "triangle",
                        "round-triangle",
                        "rectangle",
                        "round-rectangle",
                        "bottom-round-rectangle",
                        "cut-rectangle",
                        "barrel",
                        "rhomboid",
                        "diamond",
                        "round-diamond",
                        "pentagon",
                        "round-pentagon",
                        "hexagon",
                        "round-hexagon",
                        "concave-hexagon",
                        "heptagon",
                        "round-heptagon",
                        "octagon",
                        "round-octagon",
                        "star",
                        "tag",
                        "round-tag",
                        "vee",
                        "polygon"
                      ]
                    }
                  },
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "type:bytes;serializer:json",
                    "json": "metadata",
                    "yaml": "metadata"
                  },
                  "x-order": 11,
                  "additionalProperties": true
                },
                "model": {
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "type:bytes;serializer:json"
                  },
                  "x-order": 12,
                  "type": "object",
                  "description": "Registrant-defined data associated with the model. Properties pertain to the software being managed (e.g. Kubernetes v1.31).",
                  "required": [
                    "version"
                  ],
                  "properties": {
                    "version": {
                      "description": "Version of the model as defined by the registrant.",
                      "x-oapi-codegen-extra-tags": {
                        "json": "version"
                      },
                      "x-order": 1,
                      "type": "string",
                      "minLength": 5,
                      "maxLength": 100,
                      "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                    }
                  }
                },
                "relationships": {
                  "type": "array",
                  "items": {},
                  "x-go-type": "interface{}",
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "-",
                    "json": "relationships",
                    "yaml": "relationships"
                  },
                  "description": "The relationships of the model."
                },
                "components": {
                  "type": "array",
                  "items": {},
                  "x-go-type": "interface{}",
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "-",
                    "json": "components",
                    "yaml": "components"
                  },
                  "description": "The components of the model."
                },
                "componentsCount": {
                  "type": "integer",
                  "description": "Number of components associated with the model.",
                  "x-order": 13,
                  "x-oapi-codegen-extra-tags": {
                    "json": "components_count",
                    "yaml": "components_count",
                    "gorm": "-"
                  },
                  "default": 0,
                  "minimum": 0
                },
                "relationshipsCount": {
                  "type": "integer",
                  "description": "Number of relationships associated with the model.",
                  "x-order": 13,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "-",
                    "json": "relationships_count",
                    "yaml": "relationships_count"
                  },
                  "default": 0,
                  "minimum": 0
                },
                "created_at": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "yaml": "created_at"
                  },
                  "x-order": 14,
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
                  "x-order": 15,
                  "description": "Timestamp when the resource was updated.",
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-go-type-skip-optional-pointer": true
                }
              },
              "required": [
                "id",
                "schemaVersion",
                "displayName",
                "status",
                "subCategory",
                "model",
                "name",
                "description",
                "version",
                "registrant",
                "category",
                "categoryId",
                "registrantId",
                "relationshipsCount",
                "componentsCount",
                "components",
                "relationships"
              ]
            },
            "description": "The models matching the list-endpoint query."
          }
        }
      }
    }
  }
};

export default ModelSchema;
