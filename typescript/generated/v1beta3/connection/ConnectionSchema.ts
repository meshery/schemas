/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ConnectionSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Connection API",
    "description": "API for managing Meshery connections - managed and unmanaged resources tracked by Meshery.",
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
  "paths": {
    "/api/integrations/connections": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "getConnections",
        "x-mcp": {
          "expose": true,
          "title": "Get connections",
          "scope": "connections:read",
          "description": "Read-only. Returns a paginated list of connections for the authenticated user with filtering, sorting and pagination support. When `X-Current-Orgid` is also sent, it must name the same organization as the `orgId` query; a mismatch is refused with a 400 (the organization selector in docs/mcp-operation-contract.md). When `X-Current-Orgid` is omitted, a sent `orgId` query names the acting organization (subject to the live-membership rule) and does not have to equal a selected organization."
        },
        "summary": "Get all connections",
        "description": "Returns a paginated list of connections for the authenticated user with filtering, sorting and pagination support. When `X-Current-Orgid` is also sent, it must name the same organization as the `orgId` query; a mismatch is refused with a 400 (the organization selector in docs/mcp-operation-contract.md). When `X-Current-Orgid` is omitted, a sent `orgId` query names the acting organization (subject to the live-membership rule) and does not have to equal a selected organization.\n",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "Page number",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 0,
              "default": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of items per page",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 10
            }
          },
          {
            "name": "search",
            "in": "query",
            "description": "Search term",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 500
            }
          },
          {
            "name": "order",
            "in": "query",
            "description": "Sort order",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 500
            }
          },
          {
            "name": "orgId",
            "in": "query",
            "description": "Organization ID to scope the request.",
            "required": false,
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "Filter connections (general filter string)",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 500
            }
          },
          {
            "name": "kind",
            "in": "query",
            "description": "Filter by connection kind (e.g., kubernetes, prometheus, grafana)",
            "required": false,
            "schema": {
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 255
              }
            }
          },
          {
            "name": "status",
            "in": "query",
            "description": "Filter by connection status",
            "required": false,
            "schema": {
              "type": "array",
              "items": {
                "type": "string",
                "description": "Connection Status Value",
                "x-go-name": "ConnectionStatusValue",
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
              }
            }
          },
          {
            "name": "type",
            "in": "query",
            "description": "Filter by connection type",
            "required": false,
            "schema": {
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 255
              }
            }
          },
          {
            "name": "name",
            "in": "query",
            "description": "Filter by connection name (partial match supported)",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 255
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Paginated list of connections with summary information",
            "content": {
              "application/json": {
                "schema": {
                  "description": "Represents a page of connections with meta information about connections count",
                  "additionalProperties": false,
                  "type": "object",
                  "required": [
                    "connections",
                    "totalCount",
                    "page",
                    "pageSize"
                  ],
                  "properties": {
                    "connections": {
                      "type": "array",
                      "description": "List of connections on this page",
                      "x-go-type": "[]*Connection",
                      "items": {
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
                          "status",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "description": "Connection ID",
                            "x-order": 1,
                            "x-go-name": "ID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "id"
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
                              "db": "name"
                            },
                            "x-order": 2,
                            "type": "string",
                            "description": "Connection Name",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description,omitempty"
                            },
                            "x-order": 3,
                            "type": "string",
                            "description": "Human-readable description of the connection and its purpose.",
                            "maxLength": 1000
                          },
                          "url": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "url",
                              "json": "url,omitempty"
                            },
                            "x-order": 4,
                            "type": "string",
                            "format": "uri",
                            "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                            "maxLength": 2048
                          },
                          "credentialId": {
                            "x-go-name": "CredentialID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "credential_id",
                              "json": "credentialId"
                            },
                            "x-order": 5,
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
                              "gorm": "column:type",
                              "json": "type",
                              "yaml": "type"
                            },
                            "x-go-name": "ConnectionType",
                            "x-order": 6,
                            "type": "string",
                            "description": "Connection Type (platform, telemetry, collaboration)",
                            "maxLength": 255
                          },
                          "subType": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "sub_type",
                              "json": "subType"
                            },
                            "x-order": 7,
                            "type": "string",
                            "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                            "maxLength": 255
                          },
                          "kind": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 8,
                            "type": "string",
                            "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                            "maxLength": 255
                          },
                          "modelReference": {
                            "x-go-type": "modelv1beta1.ModelReference",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta1/model",
                              "name": "modelv1beta1"
                            },
                            "x-order": 8,
                            "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "model_reference",
                              "db": "model_reference",
                              "json": "modelReference",
                              "yaml": "modelReference"
                            },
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
                            }
                          },
                          "metadata": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "metadata"
                            },
                            "x-order": 9,
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object",
                            "description": "Additional connection metadata"
                          },
                          "credentialSchema": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "credential_schema"
                            },
                            "x-order": 9,
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object",
                            "description": "Schema for the credential Associated with the connection"
                          },
                          "connectionSchema": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "connection_schema"
                            },
                            "x-order": 9,
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object",
                            "description": "Schema for the connection"
                          },
                          "styles": {
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "type:bytes;serializer:json",
                              "db": "-",
                              "yaml": "styles",
                              "json": "styles"
                            },
                            "x-go-type": "core.ComponentStyles",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-order": 17,
                            "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                            "type": "object",
                            "required": [
                              "shape",
                              "primaryColor",
                              "svgColor",
                              "svgWhite",
                              "svgComplete"
                            ],
                            "allOf": [
                              {
                                "type": "object",
                                "description": "Common styles for all entities",
                                "additionalProperties": true,
                                "required": [
                                  "primaryColor",
                                  "svgColor",
                                  "svgWhite",
                                  "svgComplete"
                                ],
                                "properties": {
                                  "primaryColor": {
                                    "type": "string",
                                    "description": "Primary color of the component used for UI representation.",
                                    "maxLength": 500
                                  },
                                  "secondaryColor": {
                                    "type": "string",
                                    "description": "Secondary color of the entity used for UI representation.",
                                    "maxLength": 500
                                  },
                                  "svgWhite": {
                                    "type": "string",
                                    "description": "White SVG of the entity used for UI representation on dark background.",
                                    "maxLength": 500
                                  },
                                  "svgColor": {
                                    "type": "string",
                                    "description": "Colored SVG of the entity used for UI representation on light background.",
                                    "maxLength": 500
                                  },
                                  "svgComplete": {
                                    "type": "string",
                                    "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                                    "maxLength": 500
                                  },
                                  "color": {
                                    "type": "string",
                                    "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 500
                                  },
                                  "textOpacity": {
                                    "type": "number",
                                    "description": "The opacity of the label text, including its outline.",
                                    "minimum": 0,
                                    "maximum": 1
                                  },
                                  "fontFamily": {
                                    "type": "string",
                                    "description": "A comma-separated list of font names to use on the label text.",
                                    "maxLength": 500
                                  },
                                  "fontSize": {
                                    "type": "string",
                                    "description": "The size of the label text.",
                                    "maxLength": 500
                                  },
                                  "fontStyle": {
                                    "type": "string",
                                    "description": "A CSS font style to be applied to the label text.",
                                    "maxLength": 500
                                  },
                                  "fontWeight": {
                                    "type": "string",
                                    "description": "A CSS font weight to be applied to the label text.",
                                    "maxLength": 500
                                  },
                                  "textTransform": {
                                    "type": "string",
                                    "description": "A transformation to apply to the label text",
                                    "enum": [
                                      "none",
                                      "uppercase",
                                      "lowercase"
                                    ]
                                  },
                                  "opacity": {
                                    "type": "number",
                                    "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                                    "minimum": 0,
                                    "maximum": 1
                                  },
                                  "zIndex": {
                                    "type": "integer",
                                    "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                                    "minimum": 0
                                  },
                                  "label": {
                                    "type": "string",
                                    "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                                    "maxLength": 500
                                  },
                                  "animation": {
                                    "type": "object",
                                    "description": "The animation to apply to the element. example ripple,bounce,etc"
                                  }
                                }
                              },
                              {
                                "type": "object",
                                "properties": {
                                  "shape": {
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
                                  },
                                  "position": {
                                    "type": "object",
                                    "additionalProperties": false,
                                    "required": [
                                      "x",
                                      "y"
                                    ],
                                    "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                                    "properties": {
                                      "x": {
                                        "type": "number",
                                        "description": "The x-coordinate of the node.",
                                        "minimum": -1000000,
                                        "maximum": 1000000,
                                        "x-go-type": "float64"
                                      },
                                      "y": {
                                        "type": "number",
                                        "description": "The y-coordinate of the node.",
                                        "minimum": -1000000,
                                        "maximum": 1000000,
                                        "x-go-type": "float64"
                                      }
                                    }
                                  },
                                  "bodyText": {
                                    "type": "string",
                                    "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                                    "maxLength": 500
                                  },
                                  "bodyTextWrap": {
                                    "type": "string",
                                    "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                                    "enum": [
                                      "none",
                                      "wrap",
                                      "ellipsis"
                                    ]
                                  },
                                  "bodyTextMaxWidth": {
                                    "type": "string",
                                    "description": "The maximum width for wrapping text in the node.",
                                    "maxLength": 50
                                  },
                                  "bodyTextOpacity": {
                                    "type": "number",
                                    "description": "The opacity of the node's body text, including its outline.",
                                    "minimum": 0,
                                    "maximum": 1
                                  },
                                  "bodyTextBackgroundColor": {
                                    "type": "string",
                                    "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "bodyTextFontSize": {
                                    "type": "number",
                                    "description": "The size of the node's body text.",
                                    "minimum": 0
                                  },
                                  "bodyTextColor": {
                                    "type": "string",
                                    "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "bodyTextFontWeight": {
                                    "type": "string",
                                    "description": "A CSS font weight to be applied to the node's body text.",
                                    "maxLength": 50
                                  },
                                  "bodyTextHorizontalAlign": {
                                    "type": "string",
                                    "description": "A CSS horizontal alignment to be applied to the node's body text.",
                                    "maxLength": 50
                                  },
                                  "bodyTextDecoration": {
                                    "type": "string",
                                    "description": "A CSS text decoration to be applied to the node's body text.",
                                    "maxLength": 100
                                  },
                                  "bodyTextVerticalAlign": {
                                    "type": "string",
                                    "description": "A CSS vertical alignment to be applied to the node's body text.",
                                    "maxLength": 50
                                  },
                                  "width": {
                                    "type": "number",
                                    "description": "The width of the node's body or the width of an edge's line.",
                                    "minimum": 0
                                  },
                                  "height": {
                                    "type": "number",
                                    "description": "The height of the node's body",
                                    "minimum": 0
                                  },
                                  "backgroundImage": {
                                    "type": "string",
                                    "format": "uri",
                                    "description": "The URL that points to the image to show in the node.",
                                    "maxLength": 2048
                                  },
                                  "backgroundColor": {
                                    "type": "string",
                                    "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "backgroundBlacken": {
                                    "type": "number",
                                    "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                                    "maximum": 1,
                                    "minimum": -1
                                  },
                                  "backgroundOpacity": {
                                    "type": "number",
                                    "description": "The opacity level of the node's background colour",
                                    "maximum": 1,
                                    "minimum": 0
                                  },
                                  "backgroundPositionX": {
                                    "type": "string",
                                    "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                                    "maxLength": 50
                                  },
                                  "backgroundPositionY": {
                                    "type": "string",
                                    "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                                    "maxLength": 50
                                  },
                                  "backgroundOffsetX": {
                                    "type": "string",
                                    "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                                    "maxLength": 50
                                  },
                                  "backgroundOffsetY": {
                                    "type": "string",
                                    "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                                    "maxLength": 50
                                  },
                                  "backgroundFit": {
                                    "type": "string",
                                    "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                                    "enum": [
                                      "none",
                                      "contain",
                                      "cover"
                                    ]
                                  },
                                  "backgroundClip": {
                                    "type": "string",
                                    "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                                    "enum": [
                                      "none",
                                      "node",
                                      "node-border"
                                    ]
                                  },
                                  "backgroundWidthRelativeTo": {
                                    "type": "string",
                                    "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                                    "enum": [
                                      "none",
                                      "inner",
                                      "outer"
                                    ]
                                  },
                                  "backgroundHeightRelativeTo": {
                                    "type": "string",
                                    "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                                    "enum": [
                                      "none",
                                      "inner",
                                      "outer"
                                    ]
                                  },
                                  "borderWidth": {
                                    "type": "number",
                                    "description": "The size of the node's border.",
                                    "minimum": 0
                                  },
                                  "borderStyle": {
                                    "type": "string",
                                    "description": "The style of the node's border",
                                    "enum": [
                                      "solid",
                                      "dotted",
                                      "dashed",
                                      "double"
                                    ]
                                  },
                                  "borderColor": {
                                    "type": "string",
                                    "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "borderOpacity": {
                                    "type": "number",
                                    "description": "The opacity of the node's border",
                                    "minimum": 0,
                                    "maximum": 1
                                  },
                                  "padding": {
                                    "type": "number",
                                    "description": "The amount of padding around all sides of the node.",
                                    "minimum": 0
                                  },
                                  "textHalign": {
                                    "type": "string",
                                    "description": "The horizontal alignment of a node's label",
                                    "enum": [
                                      "left",
                                      "center",
                                      "right"
                                    ]
                                  },
                                  "textValign": {
                                    "type": "string",
                                    "description": "The vertical alignment of a node's label",
                                    "enum": [
                                      "top",
                                      "center",
                                      "bottom"
                                    ]
                                  },
                                  "ghost": {
                                    "type": "string",
                                    "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                                    "default": "no",
                                    "enum": [
                                      "yes",
                                      "no"
                                    ]
                                  },
                                  "activeBgColor": {
                                    "type": "string",
                                    "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "activeBgOpacity": {
                                    "type": "string",
                                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                                    "maxLength": 50
                                  },
                                  "activeBgSize": {
                                    "type": "string",
                                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                                    "maxLength": 50
                                  },
                                  "selectionBoxColor": {
                                    "type": "string",
                                    "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "selectionBoxBorderWidth": {
                                    "type": "number",
                                    "description": "The size of the border on the selection box. Selector needs to be *core*",
                                    "minimum": 0
                                  },
                                  "selectionBoxOpacity": {
                                    "type": "number",
                                    "description": "The opacity of the selection box. Selector needs to be *core*",
                                    "minimum": 0,
                                    "maximum": 1
                                  },
                                  "outsideTextureBgColor": {
                                    "type": "string",
                                    "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "outsideTextureBgOpacity": {
                                    "type": "number",
                                    "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                                    "minimum": 0,
                                    "maximum": 1
                                  },
                                  "shapePolygonPoints": {
                                    "type": "string",
                                    "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                                    "maxLength": 2000
                                  },
                                  "menuBackgroundColor": {
                                    "type": "string",
                                    "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  },
                                  "menuBackgroundOpacity": {
                                    "type": "number",
                                    "description": "The opacity of the background of the component menu.",
                                    "minimum": 0,
                                    "maximum": 1
                                  },
                                  "menuForgroundColor": {
                                    "type": "string",
                                    "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                                    "maxLength": 100
                                  }
                                }
                              }
                            ]
                          },
                          "status": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "status"
                            },
                            "x-order": 10,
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
                          "transitionMap": {
                            "type": "object",
                            "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                            "additionalProperties": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "additionalProperties": false,
                                "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                                "required": [
                                  "nextState"
                                ],
                                "properties": {
                                  "nextState": {
                                    "type": "string",
                                    "description": "Connection Status Value",
                                    "x-go-name": "ConnectionStatusValue",
                                    "enum": [
                                      "discovered",
                                      "registered",
                                      "connected",
                                      "ignored",
                                      "maintenance",
                                      "disconnected",
                                      "deleted",
                                      "not found"
                                    ],
                                    "x-order": 1
                                  },
                                  "description": {
                                    "type": "string",
                                    "description": "Human-readable explanation of when or why this transition occurs.",
                                    "maxLength": 1000,
                                    "x-oapi-codegen-extra-tags": {
                                      "json": "description,omitempty"
                                    },
                                    "x-order": 2
                                  }
                                }
                              }
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "gorm": "type:bytes;serializer:json",
                              "db": "-",
                              "json": "transitionMap,omitempty"
                            },
                            "x-order": 18
                          },
                          "owner": {
                            "x-go-name": "Owner",
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner",
                              "json": "owner"
                            },
                            "x-order": 11,
                            "description": "User ID who owns this connection",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the connection was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 12,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the connection was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 13,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the connection was soft-deleted, if applicable.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-order": 14,
                            "x-go-type": "meshcore.NullTime",
                            "x-go-type-import": {
                              "name": "meshcore",
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "type": "string",
                            "format": "date-time",
                            "nullable": true,
                            "x-go-type-skip-optional-pointer": true
                          },
                          "organizationId": {
                            "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                            "x-go-name": "OrganizationID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
                            },
                            "x-order": 19,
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
                              "x-go-type": "*environmentv1beta3.Environment",
                              "x-go-type-import": {
                                "path": "github.com/meshery/schemas/models/v1beta3/environment",
                                "name": "environmentv1beta3"
                              },
                              "$id": "https://schemas.meshery.io/environment.yaml",
                              "$schema": "http://json-schema.org/draft-07/schema#",
                              "title": "Environment",
                              "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                              "additionalProperties": false,
                              "type": "object",
                              "example": {
                                "id": "00000000-0000-0000-0000-000000000000",
                                "schemaVersion": "environments.meshery.io/v1beta3",
                                "name": "Production Environment",
                                "description": "Connections and credentials for the production cluster.",
                                "purpose": "user",
                                "organizationId": "00000000-0000-0000-0000-000000000000",
                                "owner": "00000000-0000-0000-0000-000000000000",
                                "createdAt": "0001-01-01T00:00:00Z",
                                "metadata": {},
                                "updatedAt": "0001-01-01T00:00:00Z",
                                "deletedAt": null
                              },
                              "required": [
                                "id",
                                "schemaVersion",
                                "name",
                                "description",
                                "organizationId"
                              ],
                              "properties": {
                                "id": {
                                  "description": "ID",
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
                                  "description": "Specifies the version of the schema to which the environment conforms.",
                                  "x-order": 2,
                                  "x-oapi-codegen-extra-tags": {
                                    "json": "schemaVersion",
                                    "db": "-",
                                    "gorm": "-"
                                  },
                                  "default": "environments.meshery.io/v1beta3",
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
                                    "json": "name"
                                  },
                                  "x-order": 3,
                                  "type": "string",
                                  "maxLength": 100,
                                  "description": "Environment name"
                                },
                                "description": {
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "description",
                                    "json": "description"
                                  },
                                  "x-order": 4,
                                  "type": "string",
                                  "maxLength": 1000,
                                  "description": "Environment description"
                                },
                                "organizationId": {
                                  "x-go-name": "OrganizationID",
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "organization_id",
                                    "json": "organizationId"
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
                                    "json": "owner"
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
                                "createdAt": {
                                  "description": "Timestamp when the environment was created.",
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "created_at",
                                    "yaml": "created_at",
                                    "json": "createdAt"
                                  },
                                  "x-order": 7,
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
                                    "json": "metadata"
                                  },
                                  "x-order": 8,
                                  "x-go-type": "core.Map",
                                  "x-go-type-skip-optional-pointer": true,
                                  "type": "object"
                                },
                                "updatedAt": {
                                  "description": "Timestamp when the environment was last updated.",
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "updated_at",
                                    "yaml": "updated_at",
                                    "json": "updatedAt"
                                  },
                                  "x-order": 9,
                                  "x-go-type": "time.Time",
                                  "type": "string",
                                  "format": "date-time",
                                  "x-go-name": "UpdatedAt",
                                  "x-go-type-skip-optional-pointer": true
                                },
                                "deletedAt": {
                                  "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                                  "nullable": true,
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "deleted_at",
                                    "json": "deletedAt"
                                  },
                                  "x-go-type": "core.NullTime",
                                  "x-go-import": "database/sql",
                                  "x-order": 10,
                                  "type": "string",
                                  "format": "date-time",
                                  "x-go-type-skip-optional-pointer": true
                                },
                                "purpose": {
                                  "type": "string",
                                  "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                                  "enum": [
                                    "user",
                                    "administrative"
                                  ],
                                  "x-enum-varnames": [
                                    "EnvironmentPurposeUser",
                                    "EnvironmentPurposeAdministrative"
                                  ],
                                  "x-go-type-skip-optional-pointer": true,
                                  "x-oapi-codegen-extra-tags": {
                                    "db": "purpose",
                                    "gorm": "not null;default:user",
                                    "json": "purpose,omitempty"
                                  },
                                  "x-order": 11
                                }
                              }
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "-",
                              "gorm": "-"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-order": 15
                          },
                          "schemaVersion": {
                            "description": "Specifies the version of the schema used for the definition.",
                            "x-order": 16,
                            "x-oapi-codegen-extra-tags": {
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "connections.meshery.io/v1beta3",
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
                      "x-order": 1
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of connections on all pages",
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      },
                      "x-order": 2,
                      "minimum": 0
                    },
                    "page": {
                      "type": "integer",
                      "description": "Current page number",
                      "x-order": 3,
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of elements per page",
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      },
                      "x-order": 4,
                      "minimum": 1
                    },
                    "statusSummary": {
                      "type": "object",
                      "description": "Aggregate count of connections grouped by status",
                      "additionalProperties": {
                        "type": "integer"
                      },
                      "x-go-type": "map[ConnectionStatusValue]int",
                      "x-oapi-codegen-extra-tags": {
                        "json": "statusSummary,omitempty"
                      },
                      "x-order": 5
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
          "Connections"
        ],
        "operationId": "registerConnection",
        "summary": "Register a new connection",
        "description": "Register a new connection with credentials. Meshery Cloud reserves the GitHub App connection's identity (name `GitHub App`, sub_type `git`): only its GitHub authorization flow creates that connection, so a request naming it is refused with a `409` MeshKit error that names the reserved GitHub App connection identity.\n\nEvery connection belongs to exactly one organization. The server assigns `organizationId` from the session (`X-Current-Orgid`, then the caller's selected organization) and does not accept it in the body. When the session names none, the server may use the caller's only organization (Meshery Cloud: the only live organization the caller belongs to, else the only one of those the caller owns); it must not guess between several, and answers 400 instead.\n\nDesktop registration uses this shared operation, but kind `desktop` is implemented by Cloud: a server that does not support it rejects a `desktop` body with `400`. The heartbeat and deregistration routes are Cloud-only. A client desktop app install registers itself on every connect to Cloud, sign-in included, with kind `desktop`, type `platform`, sub_type `management`, status `connected`, and `metadata` matching `DesktopConnectionMetadata`. Servers implementing this contract must take the organization from the `X-Current-Orgid` header, refuse a `desktop` registration without it with `400`, and refuse a caller who is not a live member of that organization with `403`. They must deduplicate on (organization, owner, `metadata.installationId`): registering the same install again updates that connection and returns `200`, while a new connection returns `201`. A repeat registration carries the stored `metadata.platformSessions` and `metadata.platformSessionsReportedAt` forward from the stored row: it can neither set nor erase them. A `desktop` body whose metadata lacks `installationId` is refused with `400`. Installs on one computer share `metadata.computerId`, so a server can group them by computer. The kind names the connection type, never the product that runs on the machine.\n\nA `desktop` registration whose `metadata.clientName` and `metadata.appVersion` fall below the server's minimum version for that client is refused with `426` and a `ClientUpgradeRequiredError` body; the connection, when it exists, is set to `maintenance`. Servers must link the API token that authenticated the registration to the connection (`metadata.tokenId`, server-written) and revoke that token when the connection is deregistered or deleted. When a later registration of the same connection authenticates with a different token, the server revokes the token previously linked to it. One sign-in can back one install's connections in several organizations, so a token is revoked only once no live connection of the same owner still links it: removing or superseding one organization's connection must not sign the install out of another. Registrations beyond the organization's device limit are accepted; the organization is flagged through the capabilities document's `session.deviceUsage` instead.\n",
        "parameters": [
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Session organization. The server assigns `Connection.organizationId` from this header when it is present, and from the caller's selected organization when it is absent. Kind `desktop` requires the header: a desktop registration without it is refused with 400.\n",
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
                "description": "Payload for creating or updating a connection. `organizationId` is not a client field. The server assigns it from the session organization.\n",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "description": "Connection ID",
                    "x-go-name": "ConnectionID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id,omitempty"
                    }
                  },
                  "name": {
                    "type": "string",
                    "description": "Connection name",
                    "x-oapi-codegen-extra-tags": {
                      "json": "name"
                    },
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "kind": {
                    "type": "string",
                    "description": "Connection kind",
                    "x-oapi-codegen-extra-tags": {
                      "json": "kind"
                    },
                    "maxLength": 255
                  },
                  "type": {
                    "type": "string",
                    "description": "Connection type",
                    "x-oapi-codegen-extra-tags": {
                      "json": "type"
                    },
                    "maxLength": 255
                  },
                  "subType": {
                    "type": "string",
                    "description": "Connection sub-type",
                    "x-oapi-codegen-extra-tags": {
                      "json": "subType"
                    },
                    "maxLength": 255
                  },
                  "credentialSecret": {
                    "type": "object",
                    "description": "Credential secret data",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialSecret"
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Connection metadata",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata"
                    }
                  },
                  "styles": {
                    "x-go-type": "core.ComponentStyles",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "json": "styles,omitempty"
                    },
                    "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                    "type": "object",
                    "required": [
                      "shape",
                      "primaryColor",
                      "svgColor",
                      "svgWhite",
                      "svgComplete"
                    ],
                    "allOf": [
                      {
                        "type": "object",
                        "description": "Common styles for all entities",
                        "additionalProperties": true,
                        "required": [
                          "primaryColor",
                          "svgColor",
                          "svgWhite",
                          "svgComplete"
                        ],
                        "properties": {
                          "primaryColor": {
                            "type": "string",
                            "description": "Primary color of the component used for UI representation.",
                            "maxLength": 500
                          },
                          "secondaryColor": {
                            "type": "string",
                            "description": "Secondary color of the entity used for UI representation.",
                            "maxLength": 500
                          },
                          "svgWhite": {
                            "type": "string",
                            "description": "White SVG of the entity used for UI representation on dark background.",
                            "maxLength": 500
                          },
                          "svgColor": {
                            "type": "string",
                            "description": "Colored SVG of the entity used for UI representation on light background.",
                            "maxLength": 500
                          },
                          "svgComplete": {
                            "type": "string",
                            "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                            "maxLength": 500
                          },
                          "color": {
                            "type": "string",
                            "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 500
                          },
                          "textOpacity": {
                            "type": "number",
                            "description": "The opacity of the label text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "fontFamily": {
                            "type": "string",
                            "description": "A comma-separated list of font names to use on the label text.",
                            "maxLength": 500
                          },
                          "fontSize": {
                            "type": "string",
                            "description": "The size of the label text.",
                            "maxLength": 500
                          },
                          "fontStyle": {
                            "type": "string",
                            "description": "A CSS font style to be applied to the label text.",
                            "maxLength": 500
                          },
                          "fontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the label text.",
                            "maxLength": 500
                          },
                          "textTransform": {
                            "type": "string",
                            "description": "A transformation to apply to the label text",
                            "enum": [
                              "none",
                              "uppercase",
                              "lowercase"
                            ]
                          },
                          "opacity": {
                            "type": "number",
                            "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "zIndex": {
                            "type": "integer",
                            "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                            "minimum": 0
                          },
                          "label": {
                            "type": "string",
                            "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "animation": {
                            "type": "object",
                            "description": "The animation to apply to the element. example ripple,bounce,etc"
                          }
                        }
                      },
                      {
                        "type": "object",
                        "properties": {
                          "shape": {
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
                          },
                          "position": {
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "x",
                              "y"
                            ],
                            "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                            "properties": {
                              "x": {
                                "type": "number",
                                "description": "The x-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              },
                              "y": {
                                "type": "number",
                                "description": "The y-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              }
                            }
                          },
                          "bodyText": {
                            "type": "string",
                            "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "bodyTextWrap": {
                            "type": "string",
                            "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                            "enum": [
                              "none",
                              "wrap",
                              "ellipsis"
                            ]
                          },
                          "bodyTextMaxWidth": {
                            "type": "string",
                            "description": "The maximum width for wrapping text in the node.",
                            "maxLength": 50
                          },
                          "bodyTextOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's body text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "bodyTextBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontSize": {
                            "type": "number",
                            "description": "The size of the node's body text.",
                            "minimum": 0
                          },
                          "bodyTextColor": {
                            "type": "string",
                            "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextHorizontalAlign": {
                            "type": "string",
                            "description": "A CSS horizontal alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextDecoration": {
                            "type": "string",
                            "description": "A CSS text decoration to be applied to the node's body text.",
                            "maxLength": 100
                          },
                          "bodyTextVerticalAlign": {
                            "type": "string",
                            "description": "A CSS vertical alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "width": {
                            "type": "number",
                            "description": "The width of the node's body or the width of an edge's line.",
                            "minimum": 0
                          },
                          "height": {
                            "type": "number",
                            "description": "The height of the node's body",
                            "minimum": 0
                          },
                          "backgroundImage": {
                            "type": "string",
                            "format": "uri",
                            "description": "The URL that points to the image to show in the node.",
                            "maxLength": 2048
                          },
                          "backgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "backgroundBlacken": {
                            "type": "number",
                            "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                            "maximum": 1,
                            "minimum": -1
                          },
                          "backgroundOpacity": {
                            "type": "number",
                            "description": "The opacity level of the node's background colour",
                            "maximum": 1,
                            "minimum": 0
                          },
                          "backgroundPositionX": {
                            "type": "string",
                            "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundPositionY": {
                            "type": "string",
                            "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetX": {
                            "type": "string",
                            "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetY": {
                            "type": "string",
                            "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundFit": {
                            "type": "string",
                            "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                            "enum": [
                              "none",
                              "contain",
                              "cover"
                            ]
                          },
                          "backgroundClip": {
                            "type": "string",
                            "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                            "enum": [
                              "none",
                              "node",
                              "node-border"
                            ]
                          },
                          "backgroundWidthRelativeTo": {
                            "type": "string",
                            "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "backgroundHeightRelativeTo": {
                            "type": "string",
                            "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "borderWidth": {
                            "type": "number",
                            "description": "The size of the node's border.",
                            "minimum": 0
                          },
                          "borderStyle": {
                            "type": "string",
                            "description": "The style of the node's border",
                            "enum": [
                              "solid",
                              "dotted",
                              "dashed",
                              "double"
                            ]
                          },
                          "borderColor": {
                            "type": "string",
                            "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "borderOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's border",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "padding": {
                            "type": "number",
                            "description": "The amount of padding around all sides of the node.",
                            "minimum": 0
                          },
                          "textHalign": {
                            "type": "string",
                            "description": "The horizontal alignment of a node's label",
                            "enum": [
                              "left",
                              "center",
                              "right"
                            ]
                          },
                          "textValign": {
                            "type": "string",
                            "description": "The vertical alignment of a node's label",
                            "enum": [
                              "top",
                              "center",
                              "bottom"
                            ]
                          },
                          "ghost": {
                            "type": "string",
                            "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                            "default": "no",
                            "enum": [
                              "yes",
                              "no"
                            ]
                          },
                          "activeBgColor": {
                            "type": "string",
                            "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "activeBgOpacity": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "activeBgSize": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "selectionBoxColor": {
                            "type": "string",
                            "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "selectionBoxBorderWidth": {
                            "type": "number",
                            "description": "The size of the border on the selection box. Selector needs to be *core*",
                            "minimum": 0
                          },
                          "selectionBoxOpacity": {
                            "type": "number",
                            "description": "The opacity of the selection box. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "outsideTextureBgColor": {
                            "type": "string",
                            "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "outsideTextureBgOpacity": {
                            "type": "number",
                            "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "shapePolygonPoints": {
                            "type": "string",
                            "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                            "maxLength": 2000
                          },
                          "menuBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "menuBackgroundOpacity": {
                            "type": "number",
                            "description": "The opacity of the background of the component menu.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "menuForgroundColor": {
                            "type": "string",
                            "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          }
                        }
                      }
                    ]
                  },
                  "status": {
                    "type": "string",
                    "description": "Connection status",
                    "x-oapi-codegen-extra-tags": {
                      "json": "status"
                    },
                    "maxLength": 255
                  },
                  "credentialId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "Associated credential ID",
                    "x-go-name": "CredentialID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialId,omitempty"
                    }
                  }
                },
                "required": [
                  "name",
                  "kind",
                  "type",
                  "subType",
                  "status"
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Existing desktop connection for this machine updated",
            "content": {
              "application/json": {
                "schema": {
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
                    "status",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "Connection ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                        "db": "name"
                      },
                      "x-order": 2,
                      "type": "string",
                      "description": "Connection Name",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "description": "Human-readable description of the connection and its purpose.",
                      "maxLength": 1000
                    },
                    "url": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "url",
                        "json": "url,omitempty"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uri",
                      "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                      "maxLength": 2048
                    },
                    "credentialId": {
                      "x-go-name": "CredentialID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_id",
                        "json": "credentialId"
                      },
                      "x-order": 5,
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
                        "gorm": "column:type",
                        "json": "type",
                        "yaml": "type"
                      },
                      "x-go-name": "ConnectionType",
                      "x-order": 6,
                      "type": "string",
                      "description": "Connection Type (platform, telemetry, collaboration)",
                      "maxLength": 255
                    },
                    "subType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "sub_type",
                        "json": "subType"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                      "maxLength": 255
                    },
                    "kind": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 8,
                      "type": "string",
                      "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                      "maxLength": 255
                    },
                    "modelReference": {
                      "x-go-type": "modelv1beta1.ModelReference",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta1/model",
                        "name": "modelv1beta1"
                      },
                      "x-order": 8,
                      "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "model_reference",
                        "db": "model_reference",
                        "json": "modelReference",
                        "yaml": "modelReference"
                      },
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
                      }
                    },
                    "metadata": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Additional connection metadata"
                    },
                    "credentialSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the credential Associated with the connection"
                    },
                    "connectionSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the connection"
                    },
                    "styles": {
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "yaml": "styles",
                        "json": "styles"
                      },
                      "x-go-type": "core.ComponentStyles",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-order": 17,
                      "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                      "type": "object",
                      "required": [
                        "shape",
                        "primaryColor",
                        "svgColor",
                        "svgWhite",
                        "svgComplete"
                      ],
                      "allOf": [
                        {
                          "type": "object",
                          "description": "Common styles for all entities",
                          "additionalProperties": true,
                          "required": [
                            "primaryColor",
                            "svgColor",
                            "svgWhite",
                            "svgComplete"
                          ],
                          "properties": {
                            "primaryColor": {
                              "type": "string",
                              "description": "Primary color of the component used for UI representation.",
                              "maxLength": 500
                            },
                            "secondaryColor": {
                              "type": "string",
                              "description": "Secondary color of the entity used for UI representation.",
                              "maxLength": 500
                            },
                            "svgWhite": {
                              "type": "string",
                              "description": "White SVG of the entity used for UI representation on dark background.",
                              "maxLength": 500
                            },
                            "svgColor": {
                              "type": "string",
                              "description": "Colored SVG of the entity used for UI representation on light background.",
                              "maxLength": 500
                            },
                            "svgComplete": {
                              "type": "string",
                              "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                              "maxLength": 500
                            },
                            "color": {
                              "type": "string",
                              "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 500
                            },
                            "textOpacity": {
                              "type": "number",
                              "description": "The opacity of the label text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "fontFamily": {
                              "type": "string",
                              "description": "A comma-separated list of font names to use on the label text.",
                              "maxLength": 500
                            },
                            "fontSize": {
                              "type": "string",
                              "description": "The size of the label text.",
                              "maxLength": 500
                            },
                            "fontStyle": {
                              "type": "string",
                              "description": "A CSS font style to be applied to the label text.",
                              "maxLength": 500
                            },
                            "fontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the label text.",
                              "maxLength": 500
                            },
                            "textTransform": {
                              "type": "string",
                              "description": "A transformation to apply to the label text",
                              "enum": [
                                "none",
                                "uppercase",
                                "lowercase"
                              ]
                            },
                            "opacity": {
                              "type": "number",
                              "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "zIndex": {
                              "type": "integer",
                              "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                              "minimum": 0
                            },
                            "label": {
                              "type": "string",
                              "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "animation": {
                              "type": "object",
                              "description": "The animation to apply to the element. example ripple,bounce,etc"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "properties": {
                            "shape": {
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
                            },
                            "position": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "x",
                                "y"
                              ],
                              "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                              "properties": {
                                "x": {
                                  "type": "number",
                                  "description": "The x-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                },
                                "y": {
                                  "type": "number",
                                  "description": "The y-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                }
                              }
                            },
                            "bodyText": {
                              "type": "string",
                              "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "bodyTextWrap": {
                              "type": "string",
                              "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                              "enum": [
                                "none",
                                "wrap",
                                "ellipsis"
                              ]
                            },
                            "bodyTextMaxWidth": {
                              "type": "string",
                              "description": "The maximum width for wrapping text in the node.",
                              "maxLength": 50
                            },
                            "bodyTextOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's body text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "bodyTextBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontSize": {
                              "type": "number",
                              "description": "The size of the node's body text.",
                              "minimum": 0
                            },
                            "bodyTextColor": {
                              "type": "string",
                              "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextHorizontalAlign": {
                              "type": "string",
                              "description": "A CSS horizontal alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextDecoration": {
                              "type": "string",
                              "description": "A CSS text decoration to be applied to the node's body text.",
                              "maxLength": 100
                            },
                            "bodyTextVerticalAlign": {
                              "type": "string",
                              "description": "A CSS vertical alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "width": {
                              "type": "number",
                              "description": "The width of the node's body or the width of an edge's line.",
                              "minimum": 0
                            },
                            "height": {
                              "type": "number",
                              "description": "The height of the node's body",
                              "minimum": 0
                            },
                            "backgroundImage": {
                              "type": "string",
                              "format": "uri",
                              "description": "The URL that points to the image to show in the node.",
                              "maxLength": 2048
                            },
                            "backgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "backgroundBlacken": {
                              "type": "number",
                              "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                              "maximum": 1,
                              "minimum": -1
                            },
                            "backgroundOpacity": {
                              "type": "number",
                              "description": "The opacity level of the node's background colour",
                              "maximum": 1,
                              "minimum": 0
                            },
                            "backgroundPositionX": {
                              "type": "string",
                              "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundPositionY": {
                              "type": "string",
                              "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetX": {
                              "type": "string",
                              "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetY": {
                              "type": "string",
                              "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundFit": {
                              "type": "string",
                              "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                              "enum": [
                                "none",
                                "contain",
                                "cover"
                              ]
                            },
                            "backgroundClip": {
                              "type": "string",
                              "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                              "enum": [
                                "none",
                                "node",
                                "node-border"
                              ]
                            },
                            "backgroundWidthRelativeTo": {
                              "type": "string",
                              "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "backgroundHeightRelativeTo": {
                              "type": "string",
                              "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "borderWidth": {
                              "type": "number",
                              "description": "The size of the node's border.",
                              "minimum": 0
                            },
                            "borderStyle": {
                              "type": "string",
                              "description": "The style of the node's border",
                              "enum": [
                                "solid",
                                "dotted",
                                "dashed",
                                "double"
                              ]
                            },
                            "borderColor": {
                              "type": "string",
                              "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "borderOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's border",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "padding": {
                              "type": "number",
                              "description": "The amount of padding around all sides of the node.",
                              "minimum": 0
                            },
                            "textHalign": {
                              "type": "string",
                              "description": "The horizontal alignment of a node's label",
                              "enum": [
                                "left",
                                "center",
                                "right"
                              ]
                            },
                            "textValign": {
                              "type": "string",
                              "description": "The vertical alignment of a node's label",
                              "enum": [
                                "top",
                                "center",
                                "bottom"
                              ]
                            },
                            "ghost": {
                              "type": "string",
                              "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                              "default": "no",
                              "enum": [
                                "yes",
                                "no"
                              ]
                            },
                            "activeBgColor": {
                              "type": "string",
                              "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "activeBgOpacity": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "activeBgSize": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "selectionBoxColor": {
                              "type": "string",
                              "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "selectionBoxBorderWidth": {
                              "type": "number",
                              "description": "The size of the border on the selection box. Selector needs to be *core*",
                              "minimum": 0
                            },
                            "selectionBoxOpacity": {
                              "type": "number",
                              "description": "The opacity of the selection box. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "outsideTextureBgColor": {
                              "type": "string",
                              "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "outsideTextureBgOpacity": {
                              "type": "number",
                              "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "shapePolygonPoints": {
                              "type": "string",
                              "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                              "maxLength": 2000
                            },
                            "menuBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "menuBackgroundOpacity": {
                              "type": "number",
                              "description": "The opacity of the background of the component menu.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "menuForgroundColor": {
                              "type": "string",
                              "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            }
                          }
                        }
                      ]
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 10,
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
                    "transitionMap": {
                      "type": "object",
                      "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                          "required": [
                            "nextState"
                          ],
                          "properties": {
                            "nextState": {
                              "type": "string",
                              "description": "Connection Status Value",
                              "x-go-name": "ConnectionStatusValue",
                              "enum": [
                                "discovered",
                                "registered",
                                "connected",
                                "ignored",
                                "maintenance",
                                "disconnected",
                                "deleted",
                                "not found"
                              ],
                              "x-order": 1
                            },
                            "description": {
                              "type": "string",
                              "description": "Human-readable explanation of when or why this transition occurs.",
                              "maxLength": 1000,
                              "x-oapi-codegen-extra-tags": {
                                "json": "description,omitempty"
                              },
                              "x-order": 2
                            }
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "json": "transitionMap,omitempty"
                      },
                      "x-order": 18
                    },
                    "owner": {
                      "x-go-name": "Owner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 11,
                      "description": "User ID who owns this connection",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the connection was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 12,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the connection was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 13,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the connection was soft-deleted, if applicable.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-order": 14,
                      "x-go-type": "meshcore.NullTime",
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "organizationId": {
                      "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 19,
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
                        "x-go-type": "*environmentv1beta3.Environment",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/environment",
                          "name": "environmentv1beta3"
                        },
                        "$id": "https://schemas.meshery.io/environment.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Environment",
                        "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                        "additionalProperties": false,
                        "type": "object",
                        "example": {
                          "id": "00000000-0000-0000-0000-000000000000",
                          "schemaVersion": "environments.meshery.io/v1beta3",
                          "name": "Production Environment",
                          "description": "Connections and credentials for the production cluster.",
                          "purpose": "user",
                          "organizationId": "00000000-0000-0000-0000-000000000000",
                          "owner": "00000000-0000-0000-0000-000000000000",
                          "createdAt": "0001-01-01T00:00:00Z",
                          "metadata": {},
                          "updatedAt": "0001-01-01T00:00:00Z",
                          "deletedAt": null
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "name",
                          "description",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "description": "ID",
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
                            "description": "Specifies the version of the schema to which the environment conforms.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "json": "schemaVersion",
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "environments.meshery.io/v1beta3",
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
                              "json": "name"
                            },
                            "x-order": 3,
                            "type": "string",
                            "maxLength": 100,
                            "description": "Environment name"
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description"
                            },
                            "x-order": 4,
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Environment description"
                          },
                          "organizationId": {
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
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
                              "json": "owner"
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
                          "createdAt": {
                            "description": "Timestamp when the environment was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 7,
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
                              "json": "metadata"
                            },
                            "x-order": 8,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object"
                          },
                          "updatedAt": {
                            "description": "Timestamp when the environment was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 9,
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                            "nullable": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-go-type": "core.NullTime",
                            "x-go-import": "database/sql",
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "purpose": {
                            "type": "string",
                            "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                            "enum": [
                              "user",
                              "administrative"
                            ],
                            "x-enum-varnames": [
                              "EnvironmentPurposeUser",
                              "EnvironmentPurposeAdministrative"
                            ],
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "purpose",
                              "gorm": "not null;default:user",
                              "json": "purpose,omitempty"
                            },
                            "x-order": 11
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 15
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema used for the definition.",
                      "x-order": 16,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "connections.meshery.io/v1beta3",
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
                }
              }
            }
          },
          "201": {
            "description": "Connection registered",
            "content": {
              "application/json": {
                "schema": {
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
                    "status",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "Connection ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                        "db": "name"
                      },
                      "x-order": 2,
                      "type": "string",
                      "description": "Connection Name",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "description": "Human-readable description of the connection and its purpose.",
                      "maxLength": 1000
                    },
                    "url": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "url",
                        "json": "url,omitempty"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uri",
                      "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                      "maxLength": 2048
                    },
                    "credentialId": {
                      "x-go-name": "CredentialID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_id",
                        "json": "credentialId"
                      },
                      "x-order": 5,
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
                        "gorm": "column:type",
                        "json": "type",
                        "yaml": "type"
                      },
                      "x-go-name": "ConnectionType",
                      "x-order": 6,
                      "type": "string",
                      "description": "Connection Type (platform, telemetry, collaboration)",
                      "maxLength": 255
                    },
                    "subType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "sub_type",
                        "json": "subType"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                      "maxLength": 255
                    },
                    "kind": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 8,
                      "type": "string",
                      "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                      "maxLength": 255
                    },
                    "modelReference": {
                      "x-go-type": "modelv1beta1.ModelReference",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta1/model",
                        "name": "modelv1beta1"
                      },
                      "x-order": 8,
                      "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "model_reference",
                        "db": "model_reference",
                        "json": "modelReference",
                        "yaml": "modelReference"
                      },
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
                      }
                    },
                    "metadata": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Additional connection metadata"
                    },
                    "credentialSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the credential Associated with the connection"
                    },
                    "connectionSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the connection"
                    },
                    "styles": {
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "yaml": "styles",
                        "json": "styles"
                      },
                      "x-go-type": "core.ComponentStyles",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-order": 17,
                      "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                      "type": "object",
                      "required": [
                        "shape",
                        "primaryColor",
                        "svgColor",
                        "svgWhite",
                        "svgComplete"
                      ],
                      "allOf": [
                        {
                          "type": "object",
                          "description": "Common styles for all entities",
                          "additionalProperties": true,
                          "required": [
                            "primaryColor",
                            "svgColor",
                            "svgWhite",
                            "svgComplete"
                          ],
                          "properties": {
                            "primaryColor": {
                              "type": "string",
                              "description": "Primary color of the component used for UI representation.",
                              "maxLength": 500
                            },
                            "secondaryColor": {
                              "type": "string",
                              "description": "Secondary color of the entity used for UI representation.",
                              "maxLength": 500
                            },
                            "svgWhite": {
                              "type": "string",
                              "description": "White SVG of the entity used for UI representation on dark background.",
                              "maxLength": 500
                            },
                            "svgColor": {
                              "type": "string",
                              "description": "Colored SVG of the entity used for UI representation on light background.",
                              "maxLength": 500
                            },
                            "svgComplete": {
                              "type": "string",
                              "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                              "maxLength": 500
                            },
                            "color": {
                              "type": "string",
                              "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 500
                            },
                            "textOpacity": {
                              "type": "number",
                              "description": "The opacity of the label text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "fontFamily": {
                              "type": "string",
                              "description": "A comma-separated list of font names to use on the label text.",
                              "maxLength": 500
                            },
                            "fontSize": {
                              "type": "string",
                              "description": "The size of the label text.",
                              "maxLength": 500
                            },
                            "fontStyle": {
                              "type": "string",
                              "description": "A CSS font style to be applied to the label text.",
                              "maxLength": 500
                            },
                            "fontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the label text.",
                              "maxLength": 500
                            },
                            "textTransform": {
                              "type": "string",
                              "description": "A transformation to apply to the label text",
                              "enum": [
                                "none",
                                "uppercase",
                                "lowercase"
                              ]
                            },
                            "opacity": {
                              "type": "number",
                              "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "zIndex": {
                              "type": "integer",
                              "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                              "minimum": 0
                            },
                            "label": {
                              "type": "string",
                              "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "animation": {
                              "type": "object",
                              "description": "The animation to apply to the element. example ripple,bounce,etc"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "properties": {
                            "shape": {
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
                            },
                            "position": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "x",
                                "y"
                              ],
                              "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                              "properties": {
                                "x": {
                                  "type": "number",
                                  "description": "The x-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                },
                                "y": {
                                  "type": "number",
                                  "description": "The y-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                }
                              }
                            },
                            "bodyText": {
                              "type": "string",
                              "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "bodyTextWrap": {
                              "type": "string",
                              "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                              "enum": [
                                "none",
                                "wrap",
                                "ellipsis"
                              ]
                            },
                            "bodyTextMaxWidth": {
                              "type": "string",
                              "description": "The maximum width for wrapping text in the node.",
                              "maxLength": 50
                            },
                            "bodyTextOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's body text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "bodyTextBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontSize": {
                              "type": "number",
                              "description": "The size of the node's body text.",
                              "minimum": 0
                            },
                            "bodyTextColor": {
                              "type": "string",
                              "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextHorizontalAlign": {
                              "type": "string",
                              "description": "A CSS horizontal alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextDecoration": {
                              "type": "string",
                              "description": "A CSS text decoration to be applied to the node's body text.",
                              "maxLength": 100
                            },
                            "bodyTextVerticalAlign": {
                              "type": "string",
                              "description": "A CSS vertical alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "width": {
                              "type": "number",
                              "description": "The width of the node's body or the width of an edge's line.",
                              "minimum": 0
                            },
                            "height": {
                              "type": "number",
                              "description": "The height of the node's body",
                              "minimum": 0
                            },
                            "backgroundImage": {
                              "type": "string",
                              "format": "uri",
                              "description": "The URL that points to the image to show in the node.",
                              "maxLength": 2048
                            },
                            "backgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "backgroundBlacken": {
                              "type": "number",
                              "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                              "maximum": 1,
                              "minimum": -1
                            },
                            "backgroundOpacity": {
                              "type": "number",
                              "description": "The opacity level of the node's background colour",
                              "maximum": 1,
                              "minimum": 0
                            },
                            "backgroundPositionX": {
                              "type": "string",
                              "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundPositionY": {
                              "type": "string",
                              "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetX": {
                              "type": "string",
                              "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetY": {
                              "type": "string",
                              "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundFit": {
                              "type": "string",
                              "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                              "enum": [
                                "none",
                                "contain",
                                "cover"
                              ]
                            },
                            "backgroundClip": {
                              "type": "string",
                              "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                              "enum": [
                                "none",
                                "node",
                                "node-border"
                              ]
                            },
                            "backgroundWidthRelativeTo": {
                              "type": "string",
                              "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "backgroundHeightRelativeTo": {
                              "type": "string",
                              "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "borderWidth": {
                              "type": "number",
                              "description": "The size of the node's border.",
                              "minimum": 0
                            },
                            "borderStyle": {
                              "type": "string",
                              "description": "The style of the node's border",
                              "enum": [
                                "solid",
                                "dotted",
                                "dashed",
                                "double"
                              ]
                            },
                            "borderColor": {
                              "type": "string",
                              "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "borderOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's border",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "padding": {
                              "type": "number",
                              "description": "The amount of padding around all sides of the node.",
                              "minimum": 0
                            },
                            "textHalign": {
                              "type": "string",
                              "description": "The horizontal alignment of a node's label",
                              "enum": [
                                "left",
                                "center",
                                "right"
                              ]
                            },
                            "textValign": {
                              "type": "string",
                              "description": "The vertical alignment of a node's label",
                              "enum": [
                                "top",
                                "center",
                                "bottom"
                              ]
                            },
                            "ghost": {
                              "type": "string",
                              "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                              "default": "no",
                              "enum": [
                                "yes",
                                "no"
                              ]
                            },
                            "activeBgColor": {
                              "type": "string",
                              "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "activeBgOpacity": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "activeBgSize": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "selectionBoxColor": {
                              "type": "string",
                              "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "selectionBoxBorderWidth": {
                              "type": "number",
                              "description": "The size of the border on the selection box. Selector needs to be *core*",
                              "minimum": 0
                            },
                            "selectionBoxOpacity": {
                              "type": "number",
                              "description": "The opacity of the selection box. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "outsideTextureBgColor": {
                              "type": "string",
                              "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "outsideTextureBgOpacity": {
                              "type": "number",
                              "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "shapePolygonPoints": {
                              "type": "string",
                              "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                              "maxLength": 2000
                            },
                            "menuBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "menuBackgroundOpacity": {
                              "type": "number",
                              "description": "The opacity of the background of the component menu.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "menuForgroundColor": {
                              "type": "string",
                              "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            }
                          }
                        }
                      ]
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 10,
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
                    "transitionMap": {
                      "type": "object",
                      "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                          "required": [
                            "nextState"
                          ],
                          "properties": {
                            "nextState": {
                              "type": "string",
                              "description": "Connection Status Value",
                              "x-go-name": "ConnectionStatusValue",
                              "enum": [
                                "discovered",
                                "registered",
                                "connected",
                                "ignored",
                                "maintenance",
                                "disconnected",
                                "deleted",
                                "not found"
                              ],
                              "x-order": 1
                            },
                            "description": {
                              "type": "string",
                              "description": "Human-readable explanation of when or why this transition occurs.",
                              "maxLength": 1000,
                              "x-oapi-codegen-extra-tags": {
                                "json": "description,omitempty"
                              },
                              "x-order": 2
                            }
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "json": "transitionMap,omitempty"
                      },
                      "x-order": 18
                    },
                    "owner": {
                      "x-go-name": "Owner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 11,
                      "description": "User ID who owns this connection",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the connection was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 12,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the connection was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 13,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the connection was soft-deleted, if applicable.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-order": 14,
                      "x-go-type": "meshcore.NullTime",
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "organizationId": {
                      "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 19,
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
                        "x-go-type": "*environmentv1beta3.Environment",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/environment",
                          "name": "environmentv1beta3"
                        },
                        "$id": "https://schemas.meshery.io/environment.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Environment",
                        "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                        "additionalProperties": false,
                        "type": "object",
                        "example": {
                          "id": "00000000-0000-0000-0000-000000000000",
                          "schemaVersion": "environments.meshery.io/v1beta3",
                          "name": "Production Environment",
                          "description": "Connections and credentials for the production cluster.",
                          "purpose": "user",
                          "organizationId": "00000000-0000-0000-0000-000000000000",
                          "owner": "00000000-0000-0000-0000-000000000000",
                          "createdAt": "0001-01-01T00:00:00Z",
                          "metadata": {},
                          "updatedAt": "0001-01-01T00:00:00Z",
                          "deletedAt": null
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "name",
                          "description",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "description": "ID",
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
                            "description": "Specifies the version of the schema to which the environment conforms.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "json": "schemaVersion",
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "environments.meshery.io/v1beta3",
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
                              "json": "name"
                            },
                            "x-order": 3,
                            "type": "string",
                            "maxLength": 100,
                            "description": "Environment name"
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description"
                            },
                            "x-order": 4,
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Environment description"
                          },
                          "organizationId": {
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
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
                              "json": "owner"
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
                          "createdAt": {
                            "description": "Timestamp when the environment was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 7,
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
                              "json": "metadata"
                            },
                            "x-order": 8,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object"
                          },
                          "updatedAt": {
                            "description": "Timestamp when the environment was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 9,
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                            "nullable": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-go-type": "core.NullTime",
                            "x-go-import": "database/sql",
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "purpose": {
                            "type": "string",
                            "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                            "enum": [
                              "user",
                              "administrative"
                            ],
                            "x-enum-varnames": [
                              "EnvironmentPurposeUser",
                              "EnvironmentPurposeAdministrative"
                            ],
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "purpose",
                              "gorm": "not null;default:user",
                              "json": "purpose,omitempty"
                            },
                            "x-order": 11
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 15
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema used for the definition.",
                      "x-order": 16,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "connections.meshery.io/v1beta3",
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
          "409": {
            "description": "Conflict",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
                    }
                  }
                }
              }
            }
          },
          "426": {
            "description": "The client's version is below the provider's minimum for that client. The client must update before it can register or keep a connection alive; the body names the minimum and where to get an update.\n",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Body of a 426 answer: a MeshKit error sentence plus the client's compatibility, so the client can show the minimum and where to update.\n",
                  "additionalProperties": false,
                  "required": [
                    "error",
                    "compatibility"
                  ],
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code allocated by the emitting service; not a stable part of this contract."
                    },
                    "compatibility": {
                      "type": "object",
                      "description": "Whether a client application's version meets the provider's minimum for that client. A client whose `compatible` is false must update before it registers or keeps a connection alive; the provider answers those calls with 426. A client the provider has no minimum for is compatible and has no `minimumVersion`.\n",
                      "additionalProperties": false,
                      "required": [
                        "clientName",
                        "clientVersion",
                        "compatible"
                      ],
                      "properties": {
                        "clientName": {
                          "type": "string",
                          "description": "Identifier of a client application, for example the product name of a desktop app, lowercase. It is a value chosen by the client; the provider keys its minimum client versions by it.\n",
                          "minLength": 1,
                          "maxLength": 64,
                          "pattern": "^[a-z0-9][a-z0-9-]*$"
                        },
                        "clientVersion": {
                          "type": "string",
                          "description": "The client's version as it reported it, as `MAJOR.MINOR.PATCH` with an optional leading `v`, for example `v1.25.0`. Versions are ordered by their numeric parts, so `v1.9.0` is older than `v1.25.0`.",
                          "maxLength": 64
                        },
                        "minimumVersion": {
                          "type": "string",
                          "description": "Oldest client version the provider accepts for this client. Absent when the provider sets no minimum.",
                          "maxLength": 64
                        },
                        "compatible": {
                          "type": "boolean",
                          "description": "True when `clientVersion` is at or above `minimumVersion`, or when there is no minimum."
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "description": "Where the client can get an update, when the provider knows one.",
                          "maxLength": 2048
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
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
    "/api/integrations/connections/register": {
      "post": {
        "x-internal": [
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "summary": "Drive the connection registration state machine",
        "description": "Dispatches a lifecycle event for an in-progress connection registration. With status `initialize`, responds with the registration bootstrap - the kind's connection (and credential, when one exists) registry component definitions plus a tracker `id` the client echoes on subsequent events. Every other status is forwarded to the tracked registration's state machine and the response body is empty.",
        "operationId": "processConnectionRegistration",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Lifecycle event for the connection registration state machine (POST /api/integrations/connections/register). Unlike `ConnectionPayload`, only `kind` and `status` are always present: an `initialize` event carries just the kind, while `register` / `connect` events carry the connection details assembled so far.",
                "additionalProperties": false,
                "required": [
                  "kind",
                  "status"
                ],
                "properties": {
                  "id": {
                    "description": "Registration process tracker. Returned by the `initialize` bootstrap or minted client-side; echoed on every subsequent event for the same registration.",
                    "x-go-name": "ID",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "id,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "kind": {
                    "type": "string",
                    "description": "Connection kind (e.g. `kubernetes`, `grafana`, `prometheus`).",
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "kind"
                    }
                  },
                  "status": {
                    "type": "string",
                    "description": "State-machine event to dispatch. `initialize` returns the registration bootstrap; every other event advances the tracked registration. `not found` is the machine's literal event name.",
                    "enum": [
                      "initialize",
                      "discovery",
                      "register",
                      "connect",
                      "disconnect",
                      "ignore",
                      "delete",
                      "not found",
                      "noop",
                      "exit"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "json": "status"
                    }
                  },
                  "name": {
                    "type": "string",
                    "description": "Connection name.",
                    "maxLength": 255,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "name,omitempty"
                    }
                  },
                  "type": {
                    "type": "string",
                    "description": "Connection type.",
                    "maxLength": 255,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "type,omitempty"
                    }
                  },
                  "subType": {
                    "type": "string",
                    "description": "Connection sub-type.",
                    "maxLength": 255,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "subType,omitempty"
                    }
                  },
                  "model": {
                    "type": "string",
                    "description": "Registry model the connection's definition belongs to.",
                    "maxLength": 255,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "model,omitempty"
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Connection metadata gathered so far in the flow.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata,omitempty"
                    }
                  },
                  "credentialSecret": {
                    "type": "object",
                    "description": "Credential secret material for the connection.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialSecret,omitempty"
                    }
                  },
                  "credentialId": {
                    "description": "Existing credential to associate instead of a new secret.",
                    "x-go-name": "CredentialID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialId,omitempty"
                    },
                    "type": "string",
                    "format": "uuid",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    }
                  },
                  "skipCredentialVerification": {
                    "type": "boolean",
                    "description": "When true the server registers the connection without verifying the supplied credential first.",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "skipCredentialVerification"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Registration bootstrap for status `initialize`; empty body for every other status.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Response to an `initialize` registration event: the registry component definitions describing the kind's connection and credential, plus the tracker id for the registration process. Component definitions carry their RJSF form schema as a JSON-encoded string under `schema`.",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "connection"
                  ],
                  "properties": {
                    "id": {
                      "description": "Registration process tracker to echo on subsequent events.",
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "json": "id"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "connection": {
                      "type": "object",
                      "description": "Registry component definition (`{Kind}Connection`) describing the connection, including its JSON-encoded `schema`.",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "connection"
                      }
                    },
                    "credential": {
                      "type": "object",
                      "description": "Registry component definition (`{Kind}Credential`) describing the credential, including its JSON-encoded `schema`. Absent when the kind defines no credential component.",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "json": "credential,omitempty"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Malformed payload, or no connection component is registered for the requested kind."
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
            "description": "Failed to resolve the provider token, or to initialize / signal the registration state machine."
          }
        }
      }
    },
    "/api/integrations/connections/register/{registrationId}": {
      "delete": {
        "x-internal": [
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "summary": "Cancel a connection registration",
        "description": "Discards the in-progress registration state machine tracked by `registrationId`. Nothing is persisted for the abandoned process. Idempotent: unknown ids are ignored.",
        "operationId": "cancelConnectionRegister",
        "parameters": [
          {
            "name": "registrationId",
            "in": "path",
            "required": true,
            "description": "Registration process tracker id to discard.",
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
            "description": "Registration process discarded."
          },
          "400": {
            "description": "registrationId is not a valid UUID."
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
    },
    "/api/integrations/connections/{connectionId}": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "getConnectionById",
        "summary": "Get connection by ID",
        "description": "Returns a specific connection by its ID",
        "parameters": [
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Connection details",
            "content": {
              "application/json": {
                "schema": {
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
                    "status",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "Connection ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                        "db": "name"
                      },
                      "x-order": 2,
                      "type": "string",
                      "description": "Connection Name",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "description": "Human-readable description of the connection and its purpose.",
                      "maxLength": 1000
                    },
                    "url": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "url",
                        "json": "url,omitempty"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uri",
                      "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                      "maxLength": 2048
                    },
                    "credentialId": {
                      "x-go-name": "CredentialID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_id",
                        "json": "credentialId"
                      },
                      "x-order": 5,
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
                        "gorm": "column:type",
                        "json": "type",
                        "yaml": "type"
                      },
                      "x-go-name": "ConnectionType",
                      "x-order": 6,
                      "type": "string",
                      "description": "Connection Type (platform, telemetry, collaboration)",
                      "maxLength": 255
                    },
                    "subType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "sub_type",
                        "json": "subType"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                      "maxLength": 255
                    },
                    "kind": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 8,
                      "type": "string",
                      "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                      "maxLength": 255
                    },
                    "modelReference": {
                      "x-go-type": "modelv1beta1.ModelReference",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta1/model",
                        "name": "modelv1beta1"
                      },
                      "x-order": 8,
                      "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "model_reference",
                        "db": "model_reference",
                        "json": "modelReference",
                        "yaml": "modelReference"
                      },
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
                      }
                    },
                    "metadata": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Additional connection metadata"
                    },
                    "credentialSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the credential Associated with the connection"
                    },
                    "connectionSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the connection"
                    },
                    "styles": {
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "yaml": "styles",
                        "json": "styles"
                      },
                      "x-go-type": "core.ComponentStyles",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-order": 17,
                      "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                      "type": "object",
                      "required": [
                        "shape",
                        "primaryColor",
                        "svgColor",
                        "svgWhite",
                        "svgComplete"
                      ],
                      "allOf": [
                        {
                          "type": "object",
                          "description": "Common styles for all entities",
                          "additionalProperties": true,
                          "required": [
                            "primaryColor",
                            "svgColor",
                            "svgWhite",
                            "svgComplete"
                          ],
                          "properties": {
                            "primaryColor": {
                              "type": "string",
                              "description": "Primary color of the component used for UI representation.",
                              "maxLength": 500
                            },
                            "secondaryColor": {
                              "type": "string",
                              "description": "Secondary color of the entity used for UI representation.",
                              "maxLength": 500
                            },
                            "svgWhite": {
                              "type": "string",
                              "description": "White SVG of the entity used for UI representation on dark background.",
                              "maxLength": 500
                            },
                            "svgColor": {
                              "type": "string",
                              "description": "Colored SVG of the entity used for UI representation on light background.",
                              "maxLength": 500
                            },
                            "svgComplete": {
                              "type": "string",
                              "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                              "maxLength": 500
                            },
                            "color": {
                              "type": "string",
                              "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 500
                            },
                            "textOpacity": {
                              "type": "number",
                              "description": "The opacity of the label text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "fontFamily": {
                              "type": "string",
                              "description": "A comma-separated list of font names to use on the label text.",
                              "maxLength": 500
                            },
                            "fontSize": {
                              "type": "string",
                              "description": "The size of the label text.",
                              "maxLength": 500
                            },
                            "fontStyle": {
                              "type": "string",
                              "description": "A CSS font style to be applied to the label text.",
                              "maxLength": 500
                            },
                            "fontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the label text.",
                              "maxLength": 500
                            },
                            "textTransform": {
                              "type": "string",
                              "description": "A transformation to apply to the label text",
                              "enum": [
                                "none",
                                "uppercase",
                                "lowercase"
                              ]
                            },
                            "opacity": {
                              "type": "number",
                              "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "zIndex": {
                              "type": "integer",
                              "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                              "minimum": 0
                            },
                            "label": {
                              "type": "string",
                              "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "animation": {
                              "type": "object",
                              "description": "The animation to apply to the element. example ripple,bounce,etc"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "properties": {
                            "shape": {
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
                            },
                            "position": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "x",
                                "y"
                              ],
                              "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                              "properties": {
                                "x": {
                                  "type": "number",
                                  "description": "The x-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                },
                                "y": {
                                  "type": "number",
                                  "description": "The y-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                }
                              }
                            },
                            "bodyText": {
                              "type": "string",
                              "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "bodyTextWrap": {
                              "type": "string",
                              "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                              "enum": [
                                "none",
                                "wrap",
                                "ellipsis"
                              ]
                            },
                            "bodyTextMaxWidth": {
                              "type": "string",
                              "description": "The maximum width for wrapping text in the node.",
                              "maxLength": 50
                            },
                            "bodyTextOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's body text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "bodyTextBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontSize": {
                              "type": "number",
                              "description": "The size of the node's body text.",
                              "minimum": 0
                            },
                            "bodyTextColor": {
                              "type": "string",
                              "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextHorizontalAlign": {
                              "type": "string",
                              "description": "A CSS horizontal alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextDecoration": {
                              "type": "string",
                              "description": "A CSS text decoration to be applied to the node's body text.",
                              "maxLength": 100
                            },
                            "bodyTextVerticalAlign": {
                              "type": "string",
                              "description": "A CSS vertical alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "width": {
                              "type": "number",
                              "description": "The width of the node's body or the width of an edge's line.",
                              "minimum": 0
                            },
                            "height": {
                              "type": "number",
                              "description": "The height of the node's body",
                              "minimum": 0
                            },
                            "backgroundImage": {
                              "type": "string",
                              "format": "uri",
                              "description": "The URL that points to the image to show in the node.",
                              "maxLength": 2048
                            },
                            "backgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "backgroundBlacken": {
                              "type": "number",
                              "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                              "maximum": 1,
                              "minimum": -1
                            },
                            "backgroundOpacity": {
                              "type": "number",
                              "description": "The opacity level of the node's background colour",
                              "maximum": 1,
                              "minimum": 0
                            },
                            "backgroundPositionX": {
                              "type": "string",
                              "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundPositionY": {
                              "type": "string",
                              "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetX": {
                              "type": "string",
                              "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetY": {
                              "type": "string",
                              "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundFit": {
                              "type": "string",
                              "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                              "enum": [
                                "none",
                                "contain",
                                "cover"
                              ]
                            },
                            "backgroundClip": {
                              "type": "string",
                              "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                              "enum": [
                                "none",
                                "node",
                                "node-border"
                              ]
                            },
                            "backgroundWidthRelativeTo": {
                              "type": "string",
                              "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "backgroundHeightRelativeTo": {
                              "type": "string",
                              "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "borderWidth": {
                              "type": "number",
                              "description": "The size of the node's border.",
                              "minimum": 0
                            },
                            "borderStyle": {
                              "type": "string",
                              "description": "The style of the node's border",
                              "enum": [
                                "solid",
                                "dotted",
                                "dashed",
                                "double"
                              ]
                            },
                            "borderColor": {
                              "type": "string",
                              "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "borderOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's border",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "padding": {
                              "type": "number",
                              "description": "The amount of padding around all sides of the node.",
                              "minimum": 0
                            },
                            "textHalign": {
                              "type": "string",
                              "description": "The horizontal alignment of a node's label",
                              "enum": [
                                "left",
                                "center",
                                "right"
                              ]
                            },
                            "textValign": {
                              "type": "string",
                              "description": "The vertical alignment of a node's label",
                              "enum": [
                                "top",
                                "center",
                                "bottom"
                              ]
                            },
                            "ghost": {
                              "type": "string",
                              "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                              "default": "no",
                              "enum": [
                                "yes",
                                "no"
                              ]
                            },
                            "activeBgColor": {
                              "type": "string",
                              "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "activeBgOpacity": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "activeBgSize": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "selectionBoxColor": {
                              "type": "string",
                              "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "selectionBoxBorderWidth": {
                              "type": "number",
                              "description": "The size of the border on the selection box. Selector needs to be *core*",
                              "minimum": 0
                            },
                            "selectionBoxOpacity": {
                              "type": "number",
                              "description": "The opacity of the selection box. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "outsideTextureBgColor": {
                              "type": "string",
                              "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "outsideTextureBgOpacity": {
                              "type": "number",
                              "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "shapePolygonPoints": {
                              "type": "string",
                              "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                              "maxLength": 2000
                            },
                            "menuBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "menuBackgroundOpacity": {
                              "type": "number",
                              "description": "The opacity of the background of the component menu.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "menuForgroundColor": {
                              "type": "string",
                              "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            }
                          }
                        }
                      ]
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 10,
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
                    "transitionMap": {
                      "type": "object",
                      "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                          "required": [
                            "nextState"
                          ],
                          "properties": {
                            "nextState": {
                              "type": "string",
                              "description": "Connection Status Value",
                              "x-go-name": "ConnectionStatusValue",
                              "enum": [
                                "discovered",
                                "registered",
                                "connected",
                                "ignored",
                                "maintenance",
                                "disconnected",
                                "deleted",
                                "not found"
                              ],
                              "x-order": 1
                            },
                            "description": {
                              "type": "string",
                              "description": "Human-readable explanation of when or why this transition occurs.",
                              "maxLength": 1000,
                              "x-oapi-codegen-extra-tags": {
                                "json": "description,omitempty"
                              },
                              "x-order": 2
                            }
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "json": "transitionMap,omitempty"
                      },
                      "x-order": 18
                    },
                    "owner": {
                      "x-go-name": "Owner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 11,
                      "description": "User ID who owns this connection",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the connection was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 12,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the connection was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 13,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the connection was soft-deleted, if applicable.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-order": 14,
                      "x-go-type": "meshcore.NullTime",
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "organizationId": {
                      "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 19,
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
                        "x-go-type": "*environmentv1beta3.Environment",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/environment",
                          "name": "environmentv1beta3"
                        },
                        "$id": "https://schemas.meshery.io/environment.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Environment",
                        "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                        "additionalProperties": false,
                        "type": "object",
                        "example": {
                          "id": "00000000-0000-0000-0000-000000000000",
                          "schemaVersion": "environments.meshery.io/v1beta3",
                          "name": "Production Environment",
                          "description": "Connections and credentials for the production cluster.",
                          "purpose": "user",
                          "organizationId": "00000000-0000-0000-0000-000000000000",
                          "owner": "00000000-0000-0000-0000-000000000000",
                          "createdAt": "0001-01-01T00:00:00Z",
                          "metadata": {},
                          "updatedAt": "0001-01-01T00:00:00Z",
                          "deletedAt": null
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "name",
                          "description",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "description": "ID",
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
                            "description": "Specifies the version of the schema to which the environment conforms.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "json": "schemaVersion",
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "environments.meshery.io/v1beta3",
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
                              "json": "name"
                            },
                            "x-order": 3,
                            "type": "string",
                            "maxLength": 100,
                            "description": "Environment name"
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description"
                            },
                            "x-order": 4,
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Environment description"
                          },
                          "organizationId": {
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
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
                              "json": "owner"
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
                          "createdAt": {
                            "description": "Timestamp when the environment was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 7,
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
                              "json": "metadata"
                            },
                            "x-order": 8,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object"
                          },
                          "updatedAt": {
                            "description": "Timestamp when the environment was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 9,
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                            "nullable": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-go-type": "core.NullTime",
                            "x-go-import": "database/sql",
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "purpose": {
                            "type": "string",
                            "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                            "enum": [
                              "user",
                              "administrative"
                            ],
                            "x-enum-varnames": [
                              "EnvironmentPurposeUser",
                              "EnvironmentPurposeAdministrative"
                            ],
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "purpose",
                              "gorm": "not null;default:user",
                              "json": "purpose,omitempty"
                            },
                            "x-order": 11
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 15
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema used for the definition.",
                      "x-order": 16,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "connections.meshery.io/v1beta3",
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
        }
      },
      "put": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "updateConnection",
        "summary": "Update a connection",
        "description": "Update an existing connection. Meshery Cloud refuses, with a `409` MeshKit error naming the reserved identity, an edit that would give a connection the GitHub App connection's identity (name `GitHub App`, sub_type `git`). On the GitHub App connection itself, the server-written metadata keys `installations`, `installationId` and `installationsVerifiedAt` are carried forward from the stored row: a client edit can neither set nor erase them (other metadata keys are written as sent). Their shape is `GithubConnectionMetadata` in the v1beta3 `github` construct. On a `desktop` connection the server-written metadata keys `tokenId`, `lastSeenAt`, `platformSessions` and `platformSessionsReportedAt` are likewise carried forward from the stored row: an edit can neither set nor erase them, so a report can only be written through `reportDesktopPlatformSessions`. `organizationId` is not in the body. The server keeps the organization assigned at registration.\n",
        "parameters": [
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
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
                "description": "Payload for creating or updating a connection. `organizationId` is not a client field. The server assigns it from the session organization.\n",
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "description": "Connection ID",
                    "x-go-name": "ConnectionID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id,omitempty"
                    }
                  },
                  "name": {
                    "type": "string",
                    "description": "Connection name",
                    "x-oapi-codegen-extra-tags": {
                      "json": "name"
                    },
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "kind": {
                    "type": "string",
                    "description": "Connection kind",
                    "x-oapi-codegen-extra-tags": {
                      "json": "kind"
                    },
                    "maxLength": 255
                  },
                  "type": {
                    "type": "string",
                    "description": "Connection type",
                    "x-oapi-codegen-extra-tags": {
                      "json": "type"
                    },
                    "maxLength": 255
                  },
                  "subType": {
                    "type": "string",
                    "description": "Connection sub-type",
                    "x-oapi-codegen-extra-tags": {
                      "json": "subType"
                    },
                    "maxLength": 255
                  },
                  "credentialSecret": {
                    "type": "object",
                    "description": "Credential secret data",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialSecret"
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Connection metadata",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata"
                    }
                  },
                  "styles": {
                    "x-go-type": "core.ComponentStyles",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "x-oapi-codegen-extra-tags": {
                      "json": "styles,omitempty"
                    },
                    "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                    "type": "object",
                    "required": [
                      "shape",
                      "primaryColor",
                      "svgColor",
                      "svgWhite",
                      "svgComplete"
                    ],
                    "allOf": [
                      {
                        "type": "object",
                        "description": "Common styles for all entities",
                        "additionalProperties": true,
                        "required": [
                          "primaryColor",
                          "svgColor",
                          "svgWhite",
                          "svgComplete"
                        ],
                        "properties": {
                          "primaryColor": {
                            "type": "string",
                            "description": "Primary color of the component used for UI representation.",
                            "maxLength": 500
                          },
                          "secondaryColor": {
                            "type": "string",
                            "description": "Secondary color of the entity used for UI representation.",
                            "maxLength": 500
                          },
                          "svgWhite": {
                            "type": "string",
                            "description": "White SVG of the entity used for UI representation on dark background.",
                            "maxLength": 500
                          },
                          "svgColor": {
                            "type": "string",
                            "description": "Colored SVG of the entity used for UI representation on light background.",
                            "maxLength": 500
                          },
                          "svgComplete": {
                            "type": "string",
                            "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                            "maxLength": 500
                          },
                          "color": {
                            "type": "string",
                            "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 500
                          },
                          "textOpacity": {
                            "type": "number",
                            "description": "The opacity of the label text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "fontFamily": {
                            "type": "string",
                            "description": "A comma-separated list of font names to use on the label text.",
                            "maxLength": 500
                          },
                          "fontSize": {
                            "type": "string",
                            "description": "The size of the label text.",
                            "maxLength": 500
                          },
                          "fontStyle": {
                            "type": "string",
                            "description": "A CSS font style to be applied to the label text.",
                            "maxLength": 500
                          },
                          "fontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the label text.",
                            "maxLength": 500
                          },
                          "textTransform": {
                            "type": "string",
                            "description": "A transformation to apply to the label text",
                            "enum": [
                              "none",
                              "uppercase",
                              "lowercase"
                            ]
                          },
                          "opacity": {
                            "type": "number",
                            "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "zIndex": {
                            "type": "integer",
                            "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                            "minimum": 0
                          },
                          "label": {
                            "type": "string",
                            "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "animation": {
                            "type": "object",
                            "description": "The animation to apply to the element. example ripple,bounce,etc"
                          }
                        }
                      },
                      {
                        "type": "object",
                        "properties": {
                          "shape": {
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
                          },
                          "position": {
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "x",
                              "y"
                            ],
                            "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                            "properties": {
                              "x": {
                                "type": "number",
                                "description": "The x-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              },
                              "y": {
                                "type": "number",
                                "description": "The y-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              }
                            }
                          },
                          "bodyText": {
                            "type": "string",
                            "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "bodyTextWrap": {
                            "type": "string",
                            "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                            "enum": [
                              "none",
                              "wrap",
                              "ellipsis"
                            ]
                          },
                          "bodyTextMaxWidth": {
                            "type": "string",
                            "description": "The maximum width for wrapping text in the node.",
                            "maxLength": 50
                          },
                          "bodyTextOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's body text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "bodyTextBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontSize": {
                            "type": "number",
                            "description": "The size of the node's body text.",
                            "minimum": 0
                          },
                          "bodyTextColor": {
                            "type": "string",
                            "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextHorizontalAlign": {
                            "type": "string",
                            "description": "A CSS horizontal alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextDecoration": {
                            "type": "string",
                            "description": "A CSS text decoration to be applied to the node's body text.",
                            "maxLength": 100
                          },
                          "bodyTextVerticalAlign": {
                            "type": "string",
                            "description": "A CSS vertical alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "width": {
                            "type": "number",
                            "description": "The width of the node's body or the width of an edge's line.",
                            "minimum": 0
                          },
                          "height": {
                            "type": "number",
                            "description": "The height of the node's body",
                            "minimum": 0
                          },
                          "backgroundImage": {
                            "type": "string",
                            "format": "uri",
                            "description": "The URL that points to the image to show in the node.",
                            "maxLength": 2048
                          },
                          "backgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "backgroundBlacken": {
                            "type": "number",
                            "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                            "maximum": 1,
                            "minimum": -1
                          },
                          "backgroundOpacity": {
                            "type": "number",
                            "description": "The opacity level of the node's background colour",
                            "maximum": 1,
                            "minimum": 0
                          },
                          "backgroundPositionX": {
                            "type": "string",
                            "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundPositionY": {
                            "type": "string",
                            "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetX": {
                            "type": "string",
                            "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetY": {
                            "type": "string",
                            "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundFit": {
                            "type": "string",
                            "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                            "enum": [
                              "none",
                              "contain",
                              "cover"
                            ]
                          },
                          "backgroundClip": {
                            "type": "string",
                            "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                            "enum": [
                              "none",
                              "node",
                              "node-border"
                            ]
                          },
                          "backgroundWidthRelativeTo": {
                            "type": "string",
                            "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "backgroundHeightRelativeTo": {
                            "type": "string",
                            "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "borderWidth": {
                            "type": "number",
                            "description": "The size of the node's border.",
                            "minimum": 0
                          },
                          "borderStyle": {
                            "type": "string",
                            "description": "The style of the node's border",
                            "enum": [
                              "solid",
                              "dotted",
                              "dashed",
                              "double"
                            ]
                          },
                          "borderColor": {
                            "type": "string",
                            "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "borderOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's border",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "padding": {
                            "type": "number",
                            "description": "The amount of padding around all sides of the node.",
                            "minimum": 0
                          },
                          "textHalign": {
                            "type": "string",
                            "description": "The horizontal alignment of a node's label",
                            "enum": [
                              "left",
                              "center",
                              "right"
                            ]
                          },
                          "textValign": {
                            "type": "string",
                            "description": "The vertical alignment of a node's label",
                            "enum": [
                              "top",
                              "center",
                              "bottom"
                            ]
                          },
                          "ghost": {
                            "type": "string",
                            "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                            "default": "no",
                            "enum": [
                              "yes",
                              "no"
                            ]
                          },
                          "activeBgColor": {
                            "type": "string",
                            "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "activeBgOpacity": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "activeBgSize": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "selectionBoxColor": {
                            "type": "string",
                            "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "selectionBoxBorderWidth": {
                            "type": "number",
                            "description": "The size of the border on the selection box. Selector needs to be *core*",
                            "minimum": 0
                          },
                          "selectionBoxOpacity": {
                            "type": "number",
                            "description": "The opacity of the selection box. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "outsideTextureBgColor": {
                            "type": "string",
                            "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "outsideTextureBgOpacity": {
                            "type": "number",
                            "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "shapePolygonPoints": {
                            "type": "string",
                            "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                            "maxLength": 2000
                          },
                          "menuBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "menuBackgroundOpacity": {
                            "type": "number",
                            "description": "The opacity of the background of the component menu.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "menuForgroundColor": {
                            "type": "string",
                            "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          }
                        }
                      }
                    ]
                  },
                  "status": {
                    "type": "string",
                    "description": "Connection status",
                    "x-oapi-codegen-extra-tags": {
                      "json": "status"
                    },
                    "maxLength": 255
                  },
                  "credentialId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "Associated credential ID",
                    "x-go-name": "CredentialID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialId,omitempty"
                    }
                  }
                },
                "required": [
                  "name",
                  "kind",
                  "type",
                  "subType",
                  "status"
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Connection updated",
            "content": {
              "application/json": {
                "schema": {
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
                    "status",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "Connection ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                        "db": "name"
                      },
                      "x-order": 2,
                      "type": "string",
                      "description": "Connection Name",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "description": "Human-readable description of the connection and its purpose.",
                      "maxLength": 1000
                    },
                    "url": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "url",
                        "json": "url,omitempty"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uri",
                      "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                      "maxLength": 2048
                    },
                    "credentialId": {
                      "x-go-name": "CredentialID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_id",
                        "json": "credentialId"
                      },
                      "x-order": 5,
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
                        "gorm": "column:type",
                        "json": "type",
                        "yaml": "type"
                      },
                      "x-go-name": "ConnectionType",
                      "x-order": 6,
                      "type": "string",
                      "description": "Connection Type (platform, telemetry, collaboration)",
                      "maxLength": 255
                    },
                    "subType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "sub_type",
                        "json": "subType"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                      "maxLength": 255
                    },
                    "kind": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 8,
                      "type": "string",
                      "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                      "maxLength": 255
                    },
                    "modelReference": {
                      "x-go-type": "modelv1beta1.ModelReference",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta1/model",
                        "name": "modelv1beta1"
                      },
                      "x-order": 8,
                      "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "model_reference",
                        "db": "model_reference",
                        "json": "modelReference",
                        "yaml": "modelReference"
                      },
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
                      }
                    },
                    "metadata": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Additional connection metadata"
                    },
                    "credentialSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the credential Associated with the connection"
                    },
                    "connectionSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the connection"
                    },
                    "styles": {
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "yaml": "styles",
                        "json": "styles"
                      },
                      "x-go-type": "core.ComponentStyles",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-order": 17,
                      "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                      "type": "object",
                      "required": [
                        "shape",
                        "primaryColor",
                        "svgColor",
                        "svgWhite",
                        "svgComplete"
                      ],
                      "allOf": [
                        {
                          "type": "object",
                          "description": "Common styles for all entities",
                          "additionalProperties": true,
                          "required": [
                            "primaryColor",
                            "svgColor",
                            "svgWhite",
                            "svgComplete"
                          ],
                          "properties": {
                            "primaryColor": {
                              "type": "string",
                              "description": "Primary color of the component used for UI representation.",
                              "maxLength": 500
                            },
                            "secondaryColor": {
                              "type": "string",
                              "description": "Secondary color of the entity used for UI representation.",
                              "maxLength": 500
                            },
                            "svgWhite": {
                              "type": "string",
                              "description": "White SVG of the entity used for UI representation on dark background.",
                              "maxLength": 500
                            },
                            "svgColor": {
                              "type": "string",
                              "description": "Colored SVG of the entity used for UI representation on light background.",
                              "maxLength": 500
                            },
                            "svgComplete": {
                              "type": "string",
                              "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                              "maxLength": 500
                            },
                            "color": {
                              "type": "string",
                              "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 500
                            },
                            "textOpacity": {
                              "type": "number",
                              "description": "The opacity of the label text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "fontFamily": {
                              "type": "string",
                              "description": "A comma-separated list of font names to use on the label text.",
                              "maxLength": 500
                            },
                            "fontSize": {
                              "type": "string",
                              "description": "The size of the label text.",
                              "maxLength": 500
                            },
                            "fontStyle": {
                              "type": "string",
                              "description": "A CSS font style to be applied to the label text.",
                              "maxLength": 500
                            },
                            "fontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the label text.",
                              "maxLength": 500
                            },
                            "textTransform": {
                              "type": "string",
                              "description": "A transformation to apply to the label text",
                              "enum": [
                                "none",
                                "uppercase",
                                "lowercase"
                              ]
                            },
                            "opacity": {
                              "type": "number",
                              "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "zIndex": {
                              "type": "integer",
                              "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                              "minimum": 0
                            },
                            "label": {
                              "type": "string",
                              "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "animation": {
                              "type": "object",
                              "description": "The animation to apply to the element. example ripple,bounce,etc"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "properties": {
                            "shape": {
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
                            },
                            "position": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "x",
                                "y"
                              ],
                              "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                              "properties": {
                                "x": {
                                  "type": "number",
                                  "description": "The x-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                },
                                "y": {
                                  "type": "number",
                                  "description": "The y-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                }
                              }
                            },
                            "bodyText": {
                              "type": "string",
                              "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "bodyTextWrap": {
                              "type": "string",
                              "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                              "enum": [
                                "none",
                                "wrap",
                                "ellipsis"
                              ]
                            },
                            "bodyTextMaxWidth": {
                              "type": "string",
                              "description": "The maximum width for wrapping text in the node.",
                              "maxLength": 50
                            },
                            "bodyTextOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's body text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "bodyTextBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontSize": {
                              "type": "number",
                              "description": "The size of the node's body text.",
                              "minimum": 0
                            },
                            "bodyTextColor": {
                              "type": "string",
                              "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextHorizontalAlign": {
                              "type": "string",
                              "description": "A CSS horizontal alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextDecoration": {
                              "type": "string",
                              "description": "A CSS text decoration to be applied to the node's body text.",
                              "maxLength": 100
                            },
                            "bodyTextVerticalAlign": {
                              "type": "string",
                              "description": "A CSS vertical alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "width": {
                              "type": "number",
                              "description": "The width of the node's body or the width of an edge's line.",
                              "minimum": 0
                            },
                            "height": {
                              "type": "number",
                              "description": "The height of the node's body",
                              "minimum": 0
                            },
                            "backgroundImage": {
                              "type": "string",
                              "format": "uri",
                              "description": "The URL that points to the image to show in the node.",
                              "maxLength": 2048
                            },
                            "backgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "backgroundBlacken": {
                              "type": "number",
                              "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                              "maximum": 1,
                              "minimum": -1
                            },
                            "backgroundOpacity": {
                              "type": "number",
                              "description": "The opacity level of the node's background colour",
                              "maximum": 1,
                              "minimum": 0
                            },
                            "backgroundPositionX": {
                              "type": "string",
                              "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundPositionY": {
                              "type": "string",
                              "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetX": {
                              "type": "string",
                              "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetY": {
                              "type": "string",
                              "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundFit": {
                              "type": "string",
                              "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                              "enum": [
                                "none",
                                "contain",
                                "cover"
                              ]
                            },
                            "backgroundClip": {
                              "type": "string",
                              "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                              "enum": [
                                "none",
                                "node",
                                "node-border"
                              ]
                            },
                            "backgroundWidthRelativeTo": {
                              "type": "string",
                              "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "backgroundHeightRelativeTo": {
                              "type": "string",
                              "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "borderWidth": {
                              "type": "number",
                              "description": "The size of the node's border.",
                              "minimum": 0
                            },
                            "borderStyle": {
                              "type": "string",
                              "description": "The style of the node's border",
                              "enum": [
                                "solid",
                                "dotted",
                                "dashed",
                                "double"
                              ]
                            },
                            "borderColor": {
                              "type": "string",
                              "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "borderOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's border",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "padding": {
                              "type": "number",
                              "description": "The amount of padding around all sides of the node.",
                              "minimum": 0
                            },
                            "textHalign": {
                              "type": "string",
                              "description": "The horizontal alignment of a node's label",
                              "enum": [
                                "left",
                                "center",
                                "right"
                              ]
                            },
                            "textValign": {
                              "type": "string",
                              "description": "The vertical alignment of a node's label",
                              "enum": [
                                "top",
                                "center",
                                "bottom"
                              ]
                            },
                            "ghost": {
                              "type": "string",
                              "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                              "default": "no",
                              "enum": [
                                "yes",
                                "no"
                              ]
                            },
                            "activeBgColor": {
                              "type": "string",
                              "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "activeBgOpacity": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "activeBgSize": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "selectionBoxColor": {
                              "type": "string",
                              "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "selectionBoxBorderWidth": {
                              "type": "number",
                              "description": "The size of the border on the selection box. Selector needs to be *core*",
                              "minimum": 0
                            },
                            "selectionBoxOpacity": {
                              "type": "number",
                              "description": "The opacity of the selection box. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "outsideTextureBgColor": {
                              "type": "string",
                              "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "outsideTextureBgOpacity": {
                              "type": "number",
                              "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "shapePolygonPoints": {
                              "type": "string",
                              "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                              "maxLength": 2000
                            },
                            "menuBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "menuBackgroundOpacity": {
                              "type": "number",
                              "description": "The opacity of the background of the component menu.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "menuForgroundColor": {
                              "type": "string",
                              "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            }
                          }
                        }
                      ]
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 10,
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
                    "transitionMap": {
                      "type": "object",
                      "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                          "required": [
                            "nextState"
                          ],
                          "properties": {
                            "nextState": {
                              "type": "string",
                              "description": "Connection Status Value",
                              "x-go-name": "ConnectionStatusValue",
                              "enum": [
                                "discovered",
                                "registered",
                                "connected",
                                "ignored",
                                "maintenance",
                                "disconnected",
                                "deleted",
                                "not found"
                              ],
                              "x-order": 1
                            },
                            "description": {
                              "type": "string",
                              "description": "Human-readable explanation of when or why this transition occurs.",
                              "maxLength": 1000,
                              "x-oapi-codegen-extra-tags": {
                                "json": "description,omitempty"
                              },
                              "x-order": 2
                            }
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "json": "transitionMap,omitempty"
                      },
                      "x-order": 18
                    },
                    "owner": {
                      "x-go-name": "Owner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 11,
                      "description": "User ID who owns this connection",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the connection was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 12,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the connection was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 13,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the connection was soft-deleted, if applicable.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-order": 14,
                      "x-go-type": "meshcore.NullTime",
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "organizationId": {
                      "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 19,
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
                        "x-go-type": "*environmentv1beta3.Environment",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/environment",
                          "name": "environmentv1beta3"
                        },
                        "$id": "https://schemas.meshery.io/environment.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Environment",
                        "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                        "additionalProperties": false,
                        "type": "object",
                        "example": {
                          "id": "00000000-0000-0000-0000-000000000000",
                          "schemaVersion": "environments.meshery.io/v1beta3",
                          "name": "Production Environment",
                          "description": "Connections and credentials for the production cluster.",
                          "purpose": "user",
                          "organizationId": "00000000-0000-0000-0000-000000000000",
                          "owner": "00000000-0000-0000-0000-000000000000",
                          "createdAt": "0001-01-01T00:00:00Z",
                          "metadata": {},
                          "updatedAt": "0001-01-01T00:00:00Z",
                          "deletedAt": null
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "name",
                          "description",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "description": "ID",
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
                            "description": "Specifies the version of the schema to which the environment conforms.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "json": "schemaVersion",
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "environments.meshery.io/v1beta3",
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
                              "json": "name"
                            },
                            "x-order": 3,
                            "type": "string",
                            "maxLength": 100,
                            "description": "Environment name"
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description"
                            },
                            "x-order": 4,
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Environment description"
                          },
                          "organizationId": {
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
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
                              "json": "owner"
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
                          "createdAt": {
                            "description": "Timestamp when the environment was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 7,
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
                              "json": "metadata"
                            },
                            "x-order": 8,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object"
                          },
                          "updatedAt": {
                            "description": "Timestamp when the environment was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 9,
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                            "nullable": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-go-type": "core.NullTime",
                            "x-go-import": "database/sql",
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "purpose": {
                            "type": "string",
                            "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                            "enum": [
                              "user",
                              "administrative"
                            ],
                            "x-enum-varnames": [
                              "EnvironmentPurposeUser",
                              "EnvironmentPurposeAdministrative"
                            ],
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "purpose",
                              "gorm": "not null;default:user",
                              "json": "purpose,omitempty"
                            },
                            "x-order": 11
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 15
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema used for the definition.",
                      "x-order": 16,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "connections.meshery.io/v1beta3",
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
          "409": {
            "description": "Conflict",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
      "delete": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "deleteConnection",
        "summary": "Delete a connection",
        "description": "Delete a specific connection. Deleting a connection that has a `metadata.tokenId` revokes that token, unless another live connection of the same owner still links it.",
        "parameters": [
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Connection deleted"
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
        }
      }
    },
    "/api/integrations/connections/{connectionId}/actions": {
      "post": {
        "x-internal": [
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "performConnectionAction",
        "summary": "Perform an action on a connection",
        "description": "Perform a side-effecting operation on a connection (as opposed to a field update via PUT). The action is selected by the `action` discriminator in the request body. Currently supports switching the MeshSync deployment mode for a kubernetes connection, which redeploys MeshSync (operator vs embedded) for the connection's cluster; the server owns the connection metadata merge so callers only send the intent.",
        "parameters": [
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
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
                "description": "A side-effecting operation to perform on a connection via POST /api/integrations/connections/{connectionId}/actions. The `action` field selects the operation; operation-specific fields carry its parameters. Unlike PUT (which updates resource fields), the server owns any resulting metadata merge and cluster-side effects.",
                "additionalProperties": false,
                "required": [
                  "action"
                ],
                "properties": {
                  "action": {
                    "type": "string",
                    "description": "The operation to perform on the connection.",
                    "enum": [
                      "setMeshsyncMode"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "json": "action"
                    }
                  },
                  "mode": {
                    "type": "string",
                    "description": "Target MeshSync deployment mode. Required when `action` is `setMeshsyncMode`; the server redeploys MeshSync (operator vs embedded) for the connection's cluster.",
                    "enum": [
                      "operator",
                      "embedded"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "json": "mode,omitempty"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The updated connection after the action was applied.",
            "content": {
              "application/json": {
                "schema": {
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
                    "status",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "Connection ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                        "db": "name"
                      },
                      "x-order": 2,
                      "type": "string",
                      "description": "Connection Name",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "description": "Human-readable description of the connection and its purpose.",
                      "maxLength": 1000
                    },
                    "url": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "url",
                        "json": "url,omitempty"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uri",
                      "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                      "maxLength": 2048
                    },
                    "credentialId": {
                      "x-go-name": "CredentialID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_id",
                        "json": "credentialId"
                      },
                      "x-order": 5,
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
                        "gorm": "column:type",
                        "json": "type",
                        "yaml": "type"
                      },
                      "x-go-name": "ConnectionType",
                      "x-order": 6,
                      "type": "string",
                      "description": "Connection Type (platform, telemetry, collaboration)",
                      "maxLength": 255
                    },
                    "subType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "sub_type",
                        "json": "subType"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                      "maxLength": 255
                    },
                    "kind": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 8,
                      "type": "string",
                      "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                      "maxLength": 255
                    },
                    "modelReference": {
                      "x-go-type": "modelv1beta1.ModelReference",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta1/model",
                        "name": "modelv1beta1"
                      },
                      "x-order": 8,
                      "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "model_reference",
                        "db": "model_reference",
                        "json": "modelReference",
                        "yaml": "modelReference"
                      },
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
                      }
                    },
                    "metadata": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Additional connection metadata"
                    },
                    "credentialSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the credential Associated with the connection"
                    },
                    "connectionSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the connection"
                    },
                    "styles": {
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "yaml": "styles",
                        "json": "styles"
                      },
                      "x-go-type": "core.ComponentStyles",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-order": 17,
                      "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                      "type": "object",
                      "required": [
                        "shape",
                        "primaryColor",
                        "svgColor",
                        "svgWhite",
                        "svgComplete"
                      ],
                      "allOf": [
                        {
                          "type": "object",
                          "description": "Common styles for all entities",
                          "additionalProperties": true,
                          "required": [
                            "primaryColor",
                            "svgColor",
                            "svgWhite",
                            "svgComplete"
                          ],
                          "properties": {
                            "primaryColor": {
                              "type": "string",
                              "description": "Primary color of the component used for UI representation.",
                              "maxLength": 500
                            },
                            "secondaryColor": {
                              "type": "string",
                              "description": "Secondary color of the entity used for UI representation.",
                              "maxLength": 500
                            },
                            "svgWhite": {
                              "type": "string",
                              "description": "White SVG of the entity used for UI representation on dark background.",
                              "maxLength": 500
                            },
                            "svgColor": {
                              "type": "string",
                              "description": "Colored SVG of the entity used for UI representation on light background.",
                              "maxLength": 500
                            },
                            "svgComplete": {
                              "type": "string",
                              "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                              "maxLength": 500
                            },
                            "color": {
                              "type": "string",
                              "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 500
                            },
                            "textOpacity": {
                              "type": "number",
                              "description": "The opacity of the label text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "fontFamily": {
                              "type": "string",
                              "description": "A comma-separated list of font names to use on the label text.",
                              "maxLength": 500
                            },
                            "fontSize": {
                              "type": "string",
                              "description": "The size of the label text.",
                              "maxLength": 500
                            },
                            "fontStyle": {
                              "type": "string",
                              "description": "A CSS font style to be applied to the label text.",
                              "maxLength": 500
                            },
                            "fontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the label text.",
                              "maxLength": 500
                            },
                            "textTransform": {
                              "type": "string",
                              "description": "A transformation to apply to the label text",
                              "enum": [
                                "none",
                                "uppercase",
                                "lowercase"
                              ]
                            },
                            "opacity": {
                              "type": "number",
                              "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "zIndex": {
                              "type": "integer",
                              "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                              "minimum": 0
                            },
                            "label": {
                              "type": "string",
                              "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "animation": {
                              "type": "object",
                              "description": "The animation to apply to the element. example ripple,bounce,etc"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "properties": {
                            "shape": {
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
                            },
                            "position": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "x",
                                "y"
                              ],
                              "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                              "properties": {
                                "x": {
                                  "type": "number",
                                  "description": "The x-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                },
                                "y": {
                                  "type": "number",
                                  "description": "The y-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                }
                              }
                            },
                            "bodyText": {
                              "type": "string",
                              "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "bodyTextWrap": {
                              "type": "string",
                              "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                              "enum": [
                                "none",
                                "wrap",
                                "ellipsis"
                              ]
                            },
                            "bodyTextMaxWidth": {
                              "type": "string",
                              "description": "The maximum width for wrapping text in the node.",
                              "maxLength": 50
                            },
                            "bodyTextOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's body text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "bodyTextBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontSize": {
                              "type": "number",
                              "description": "The size of the node's body text.",
                              "minimum": 0
                            },
                            "bodyTextColor": {
                              "type": "string",
                              "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextHorizontalAlign": {
                              "type": "string",
                              "description": "A CSS horizontal alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextDecoration": {
                              "type": "string",
                              "description": "A CSS text decoration to be applied to the node's body text.",
                              "maxLength": 100
                            },
                            "bodyTextVerticalAlign": {
                              "type": "string",
                              "description": "A CSS vertical alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "width": {
                              "type": "number",
                              "description": "The width of the node's body or the width of an edge's line.",
                              "minimum": 0
                            },
                            "height": {
                              "type": "number",
                              "description": "The height of the node's body",
                              "minimum": 0
                            },
                            "backgroundImage": {
                              "type": "string",
                              "format": "uri",
                              "description": "The URL that points to the image to show in the node.",
                              "maxLength": 2048
                            },
                            "backgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "backgroundBlacken": {
                              "type": "number",
                              "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                              "maximum": 1,
                              "minimum": -1
                            },
                            "backgroundOpacity": {
                              "type": "number",
                              "description": "The opacity level of the node's background colour",
                              "maximum": 1,
                              "minimum": 0
                            },
                            "backgroundPositionX": {
                              "type": "string",
                              "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundPositionY": {
                              "type": "string",
                              "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetX": {
                              "type": "string",
                              "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetY": {
                              "type": "string",
                              "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundFit": {
                              "type": "string",
                              "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                              "enum": [
                                "none",
                                "contain",
                                "cover"
                              ]
                            },
                            "backgroundClip": {
                              "type": "string",
                              "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                              "enum": [
                                "none",
                                "node",
                                "node-border"
                              ]
                            },
                            "backgroundWidthRelativeTo": {
                              "type": "string",
                              "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "backgroundHeightRelativeTo": {
                              "type": "string",
                              "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "borderWidth": {
                              "type": "number",
                              "description": "The size of the node's border.",
                              "minimum": 0
                            },
                            "borderStyle": {
                              "type": "string",
                              "description": "The style of the node's border",
                              "enum": [
                                "solid",
                                "dotted",
                                "dashed",
                                "double"
                              ]
                            },
                            "borderColor": {
                              "type": "string",
                              "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "borderOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's border",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "padding": {
                              "type": "number",
                              "description": "The amount of padding around all sides of the node.",
                              "minimum": 0
                            },
                            "textHalign": {
                              "type": "string",
                              "description": "The horizontal alignment of a node's label",
                              "enum": [
                                "left",
                                "center",
                                "right"
                              ]
                            },
                            "textValign": {
                              "type": "string",
                              "description": "The vertical alignment of a node's label",
                              "enum": [
                                "top",
                                "center",
                                "bottom"
                              ]
                            },
                            "ghost": {
                              "type": "string",
                              "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                              "default": "no",
                              "enum": [
                                "yes",
                                "no"
                              ]
                            },
                            "activeBgColor": {
                              "type": "string",
                              "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "activeBgOpacity": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "activeBgSize": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "selectionBoxColor": {
                              "type": "string",
                              "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "selectionBoxBorderWidth": {
                              "type": "number",
                              "description": "The size of the border on the selection box. Selector needs to be *core*",
                              "minimum": 0
                            },
                            "selectionBoxOpacity": {
                              "type": "number",
                              "description": "The opacity of the selection box. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "outsideTextureBgColor": {
                              "type": "string",
                              "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "outsideTextureBgOpacity": {
                              "type": "number",
                              "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "shapePolygonPoints": {
                              "type": "string",
                              "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                              "maxLength": 2000
                            },
                            "menuBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "menuBackgroundOpacity": {
                              "type": "number",
                              "description": "The opacity of the background of the component menu.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "menuForgroundColor": {
                              "type": "string",
                              "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            }
                          }
                        }
                      ]
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 10,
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
                    "transitionMap": {
                      "type": "object",
                      "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                          "required": [
                            "nextState"
                          ],
                          "properties": {
                            "nextState": {
                              "type": "string",
                              "description": "Connection Status Value",
                              "x-go-name": "ConnectionStatusValue",
                              "enum": [
                                "discovered",
                                "registered",
                                "connected",
                                "ignored",
                                "maintenance",
                                "disconnected",
                                "deleted",
                                "not found"
                              ],
                              "x-order": 1
                            },
                            "description": {
                              "type": "string",
                              "description": "Human-readable explanation of when or why this transition occurs.",
                              "maxLength": 1000,
                              "x-oapi-codegen-extra-tags": {
                                "json": "description,omitempty"
                              },
                              "x-order": 2
                            }
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "json": "transitionMap,omitempty"
                      },
                      "x-order": 18
                    },
                    "owner": {
                      "x-go-name": "Owner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 11,
                      "description": "User ID who owns this connection",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the connection was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 12,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the connection was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 13,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the connection was soft-deleted, if applicable.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-order": 14,
                      "x-go-type": "meshcore.NullTime",
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "organizationId": {
                      "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 19,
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
                        "x-go-type": "*environmentv1beta3.Environment",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/environment",
                          "name": "environmentv1beta3"
                        },
                        "$id": "https://schemas.meshery.io/environment.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Environment",
                        "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                        "additionalProperties": false,
                        "type": "object",
                        "example": {
                          "id": "00000000-0000-0000-0000-000000000000",
                          "schemaVersion": "environments.meshery.io/v1beta3",
                          "name": "Production Environment",
                          "description": "Connections and credentials for the production cluster.",
                          "purpose": "user",
                          "organizationId": "00000000-0000-0000-0000-000000000000",
                          "owner": "00000000-0000-0000-0000-000000000000",
                          "createdAt": "0001-01-01T00:00:00Z",
                          "metadata": {},
                          "updatedAt": "0001-01-01T00:00:00Z",
                          "deletedAt": null
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "name",
                          "description",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "description": "ID",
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
                            "description": "Specifies the version of the schema to which the environment conforms.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "json": "schemaVersion",
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "environments.meshery.io/v1beta3",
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
                              "json": "name"
                            },
                            "x-order": 3,
                            "type": "string",
                            "maxLength": 100,
                            "description": "Environment name"
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description"
                            },
                            "x-order": 4,
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Environment description"
                          },
                          "organizationId": {
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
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
                              "json": "owner"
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
                          "createdAt": {
                            "description": "Timestamp when the environment was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 7,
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
                              "json": "metadata"
                            },
                            "x-order": 8,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object"
                          },
                          "updatedAt": {
                            "description": "Timestamp when the environment was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 9,
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                            "nullable": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-go-type": "core.NullTime",
                            "x-go-import": "database/sql",
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "purpose": {
                            "type": "string",
                            "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                            "enum": [
                              "user",
                              "administrative"
                            ],
                            "x-enum-varnames": [
                              "EnvironmentPurposeUser",
                              "EnvironmentPurposeAdministrative"
                            ],
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "purpose",
                              "gorm": "not null;default:user",
                              "json": "purpose,omitempty"
                            },
                            "x-order": 11
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 15
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema used for the definition.",
                      "x-order": 16,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "connections.meshery.io/v1beta3",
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
        }
      }
    },
    "/api/integrations/connections/meshery/{mesheryServerId}": {
      "delete": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "deleteMesheryConnection",
        "summary": "Delete Meshery instance connection",
        "description": "Delete a Meshery server connection by server ID",
        "parameters": [
          {
            "name": "mesheryServerId",
            "in": "path",
            "required": true,
            "description": "Meshery server ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Meshery connection deleted"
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
        }
      }
    },
    "/api/integrations/connections/desktop": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "getDesktopConnectionsOfOrganization",
        "summary": "List the organization's desktop connections",
        "description": "Returns every live `desktop` connection in the session organization, whoever registered it, as a summary: `id`, `name`, `kind`, `owner`, `status`, `organizationId` and `lastSeenAt` only. Any live member of the organization may read it, so members can see which computers share its work; a guest session cannot. Servers must never include the connection's credential, metadata (beyond `lastSeenAt`), URL or description here: the full connection stays readable only by its owner through `getConnections`. `status` follows the heartbeat rule of `recordConnectionHeartbeat` (a desktop connection silent for 3 minutes reads `disconnected`). A caller who is not a live member of the session organization receives `404`.\n",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "Page number",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 0,
              "default": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of items per page",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 10
            }
          },
          {
            "name": "owner",
            "in": "query",
            "required": false,
            "description": "Only connections registered by this user.",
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
          "200": {
            "description": "Desktop connections of the organization",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Page of connection summaries.",
                  "additionalProperties": false,
                  "required": [
                    "connections",
                    "totalCount",
                    "page",
                    "pageSize"
                  ],
                  "properties": {
                    "connections": {
                      "type": "array",
                      "description": "Connection summaries on this page.",
                      "items": {
                        "x-go-type": "ConnectionSummary",
                        "type": "object",
                        "description": "Member-visible summary of a connection. Carries no credential, URL, description or metadata other than `lastSeenAt`.\n",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "name",
                          "kind",
                          "status",
                          "organizationId"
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
                            "x-order": 1
                          },
                          "name": {
                            "type": "string",
                            "description": "Connection name.",
                            "maxLength": 255,
                            "x-order": 2
                          },
                          "kind": {
                            "type": "string",
                            "description": "Connection kind, for example `desktop`.",
                            "maxLength": 255,
                            "x-order": 3
                          },
                          "owner": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "json": "owner,omitempty"
                            },
                            "x-order": 4
                          },
                          "status": {
                            "type": "string",
                            "description": "Connection status as read, for example `connected` or `disconnected`.",
                            "maxLength": 255,
                            "x-order": 5
                          },
                          "lastSeenAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time of the connection's last heartbeat (`metadata.lastSeenAt`). Null when it never sent one.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-order": 6
                          },
                          "organizationId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "readOnly": true,
                            "x-go-name": "OrganizationID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "organizationId"
                            },
                            "x-order": 7
                          }
                        }
                      },
                      "x-order": 1
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of connections on all pages.",
                      "minimum": 0,
                      "x-order": 2
                    },
                    "page": {
                      "type": "integer",
                      "description": "Current page number.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of elements per page.",
                      "minimum": 1,
                      "x-order": 4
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
      }
    },
    "/api/integrations/connections/desktop/{installationId}": {
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "deregisterDesktopConnection",
        "summary": "Deregister a desktop app install",
        "description": "Delete the caller's `desktop` connection whose `metadata.installationId` matches, as a desktop app install does on sign-out or uninstall. Servers implementing this contract must scope the deletion to the caller: a connection registered by another user is not found. An install registers one connection per organization, so with `X-Current-Orgid` naming an organization the server must delete only the install's connection in that organization and leave its connections in other organizations live; this is how an install releases the organization it is leaving when it switches to another. Without the header (or with the all-organizations value `all`) the server deletes the install's connections in every organization. When nothing matches, the server answers 404 and revokes nothing. Servers must revoke the API token linked to each deleted connection (`metadata.tokenId`) unless a live connection of the same owner still links it: the token still authenticates that connection.\n",
        "parameters": [
          {
            "name": "installationId",
            "in": "path",
            "description": "Installation identifier from `metadata.installationId`.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization whose connection for this install is deleted. Absent, or `all`, deletes the install's connections in every organization. A value that is neither an organization id nor `all` is refused with 400. An organization id where the caller has no connection for this install deletes nothing and is 404. Membership is not checked: a non-member with no connection there gets the same 404, so the response does not disclose membership, and a connection the caller still owns in an organization it has left is deleted (204). The schema is a plain string, not `format: uuid` as on `registerConnection`, because `all` is a legal value here.\n",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Desktop connection deleted"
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
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
    "/api/integrations/connections/desktop/{installationId}/platform-sessions": {
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "reportDesktopPlatformSessions",
        "summary": "Report which social accounts a desktop install is signed in to",
        "description": "A desktop app install reports, for the computer it runs on, each browser sign-in it has checked: the platform, the account handle, the Blowhorn profile and Chrome profile that hold it, and when the sign-in was last verified. Servers implementing this contract must store the report as `metadata.platformSessions` of the caller's `desktop` connection whose `metadata.installationId` matches, replace any earlier report in full (an empty `sessions` array clears it), and set `metadata.platformSessionsReportedAt` to the current time. The report is the only writer of those two fields: a `desktop` registration ignores a value for either, as it ignores `tokenId`. Servers must scope the write to the caller: a connection registered by another user is not found. An install registers one connection per organization, so the report applies to the install's connection in the session organization (`X-Current-Orgid`, then the caller's selected organization), and the caller must be a live member of it: a caller who is not, or who has no such connection there, receives `404` and nothing is stored. A token bound only to the hosted MCP resource (scope `connections:read`) is refused with `403`: no tool writes. The report carries no cookie, token, credential or Google account email, and servers must refuse a body that carries any key the schema does not name. Servers must also refuse with `400` a report that lists two sessions with the same `platform` and `handle`, handles compared case-insensitively (or two without a `handle` on one platform), and a `socialConnectionId` that does not name a connection of the session organization the caller may see. When nothing matches, the server answers 404 and stores nothing.\n",
        "parameters": [
          {
            "name": "installationId",
            "in": "path",
            "description": "Installation identifier from `metadata.installationId`.",
            "required": true,
            "schema": {
              "type": "string",
              "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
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
                "description": "The body a desktop install sends to report its browser sign-ins. It replaces the earlier report in full.",
                "additionalProperties": false,
                "required": [
                  "sessions"
                ],
                "properties": {
                  "sessions": {
                    "type": "array",
                    "description": "Browser sign-ins of one install, at most one per platform and handle, handles compared case-insensitively.",
                    "maxItems": 64,
                    "items": {
                      "type": "object",
                      "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
                      "additionalProperties": false,
                      "required": [
                        "platform",
                        "state",
                        "lastVerifiedAt"
                      ],
                      "properties": {
                        "platform": {
                          "type": "string",
                          "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                          "minLength": 1,
                          "maxLength": 64,
                          "pattern": "^[a-z0-9][a-z0-9-]*$"
                        },
                        "handle": {
                          "type": "string",
                          "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                          "minLength": 1,
                          "maxLength": 255,
                          "pattern": "^[^@\\s]+$"
                        },
                        "state": {
                          "type": "string",
                          "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                          "enum": [
                            "signed_in",
                            "signed_out",
                            "unknown"
                          ]
                        },
                        "lastVerifiedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "When the install last checked this sign-in, as the install read it."
                        },
                        "blowhornProfile": {
                          "type": "string",
                          "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                          "minLength": 1,
                          "maxLength": 255,
                          "pattern": "^[^@]+$"
                        },
                        "chromeProfile": {
                          "type": "object",
                          "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                          "additionalProperties": false,
                          "required": [
                            "directory"
                          ],
                          "properties": {
                            "directory": {
                              "type": "string",
                              "description": "Chrome's profile directory name, for example `Profile 1`.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "displayName": {
                              "type": "string",
                              "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                              "maxLength": 255,
                              "pattern": "^[^@]*$"
                            }
                          }
                        },
                        "identity": {
                          "type": "string",
                          "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                          "enum": [
                            "ok",
                            "drift",
                            "missing",
                            "unknown"
                          ]
                        },
                        "socialConnectionId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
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
            "description": "The stored report",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The report stored for one desktop install.",
                  "additionalProperties": false,
                  "required": [
                    "installationId",
                    "reportedAt",
                    "sessions"
                  ],
                  "properties": {
                    "installationId": {
                      "type": "string",
                      "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-go-type": "string"
                    },
                    "reportedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Server time the report was stored."
                    },
                    "sessions": {
                      "type": "array",
                      "description": "Browser sign-ins of one install, at most one per platform and handle, handles compared case-insensitively.",
                      "maxItems": 64,
                      "items": {
                        "type": "object",
                        "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
                        "additionalProperties": false,
                        "required": [
                          "platform",
                          "state",
                          "lastVerifiedAt"
                        ],
                        "properties": {
                          "platform": {
                            "type": "string",
                            "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                            "minLength": 1,
                            "maxLength": 64,
                            "pattern": "^[a-z0-9][a-z0-9-]*$"
                          },
                          "handle": {
                            "type": "string",
                            "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                            "minLength": 1,
                            "maxLength": 255,
                            "pattern": "^[^@\\s]+$"
                          },
                          "state": {
                            "type": "string",
                            "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                            "enum": [
                              "signed_in",
                              "signed_out",
                              "unknown"
                            ]
                          },
                          "lastVerifiedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "When the install last checked this sign-in, as the install read it."
                          },
                          "blowhornProfile": {
                            "type": "string",
                            "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                            "minLength": 1,
                            "maxLength": 255,
                            "pattern": "^[^@]+$"
                          },
                          "chromeProfile": {
                            "type": "object",
                            "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                            "additionalProperties": false,
                            "required": [
                              "directory"
                            ],
                            "properties": {
                              "directory": {
                                "type": "string",
                                "description": "Chrome's profile directory name, for example `Profile 1`.",
                                "minLength": 1,
                                "maxLength": 255
                              },
                              "displayName": {
                                "type": "string",
                                "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                                "maxLength": 255,
                                "pattern": "^[^@]*$"
                              }
                            }
                          },
                          "identity": {
                            "type": "string",
                            "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                            "enum": [
                              "ok",
                              "drift",
                              "missing",
                              "unknown"
                            ]
                          },
                          "socialConnectionId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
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
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
    "/api/integrations/platform-sessions": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "getPlatformSessions",
        "x-mcp": {
          "expose": true,
          "title": "Where accounts are signed in",
          "scope": "connections:read",
          "description": "Read-only. Returns a page of matching social account sessions reported by visible desktop installations in the selected organization, including the computer and session details. Filters never broaden the caller's access. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "summary": "Find where a social account is signed in",
        "description": "Answers \"where is this social account signed in?\": for each desktop install that reported a browser sign-in matching the filters, returns the computer (connection id, install id, host name, status and last heartbeat) and the session it reported (platform, handle, state, when it was last verified, the Blowhorn profile and the Chrome profile that hold it, and the connection of the account itself). Servers implementing this contract read `metadata.platformSessions` of the session organization's live `desktop` connections and return of their metadata only those sessions, `platformSessionsReportedAt`, `hostname`, `os` and `lastSeenAt`, never any other part of it, a credential, a cookie, a token or a Google account email. The `status` and `lastSeenAt` of the computer follow the heartbeat rule of `recordConnectionHeartbeat`, so a client can tell a session reported by a computer that is offline now. A caller sees the connections it owns and, when it is an organization admin, every connection in the organization: the visibility rule of `DesktopConnectionMetadata`. Rows are ordered by `lastVerifiedAt` (a time the install reported, by its own clock), newest first, then by `connectionId`, `platform` and `handle`, so pages are stable.\n\nTenancy is enforced by the server that implements this contract (Blowhorn Cloud), never by a client, a gateway or an MCP tool, which pass the caller's identity and the organization selector through unchanged. The server runs the same organization membership and permission checks as `getConnections`, keyed by the permission `View Connections` (Workspace Management), the one behind the `connections:read` scope, for the organization named by `X-Current-Orgid` (for the hosted MCP tool, the optional `organizationId` argument), else the caller's selected organization: a caller who is not a live member of that organization receives `404`, the same answer as for an unknown organization, and a member without that permission is refused with `403`. It returns only sessions reported by `desktop` connections of that organization that the caller may see, and never one of another user's installs unless the caller administers the organization. A filter never widens the scope: `installationId` naming an install the caller may not see matches nothing. `totalCount` counts only rows the caller may see, after that scoping and every filter, so it never reveals another user's installs.\n",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "Page number",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 0,
              "default": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of items per page",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 10
            }
          },
          {
            "name": "X-Current-Orgid",
            "in": "header",
            "required": false,
            "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
            "schema": {
              "type": "string",
              "minLength": 36,
              "maxLength": 36,
              "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
            }
          },
          {
            "name": "platform",
            "in": "query",
            "required": false,
            "description": "Only sessions on this platform, for example `x`, `linkedin` or `reddit`.",
            "schema": {
              "type": "string",
              "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
              "minLength": 1,
              "maxLength": 64,
              "pattern": "^[a-z0-9][a-z0-9-]*$"
            }
          },
          {
            "name": "handle",
            "in": "query",
            "required": false,
            "description": "Only sessions of this account handle, compared case-insensitively and without a leading `@`, for example `blowhorn_ai`.\n",
            "schema": {
              "type": "string",
              "maxLength": 255
            }
          },
          {
            "name": "state",
            "in": "query",
            "required": false,
            "description": "Only sessions in this state, for example `signed_in`.",
            "schema": {
              "type": "string",
              "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
              "enum": [
                "signed_in",
                "signed_out",
                "unknown"
              ]
            }
          },
          {
            "name": "installationId",
            "in": "query",
            "required": false,
            "description": "Only sessions reported by this desktop install.",
            "schema": {
              "type": "string",
              "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
              "minLength": 1,
              "maxLength": 255
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Where the matching accounts are signed in",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Page of the places matching accounts are signed in.",
                  "additionalProperties": false,
                  "required": [
                    "locations",
                    "totalCount",
                    "page",
                    "pageSize"
                  ],
                  "properties": {
                    "locations": {
                      "type": "array",
                      "description": "Matches on this page.",
                      "items": {
                        "type": "object",
                        "description": "One account signed in on one computer.",
                        "additionalProperties": false,
                        "required": [
                          "desktop",
                          "session"
                        ],
                        "properties": {
                          "desktop": {
                            "type": "object",
                            "description": "The computer a session was reported from. Nothing else of the desktop connection's metadata is shown here.",
                            "additionalProperties": false,
                            "required": [
                              "connectionId",
                              "installationId",
                              "status"
                            ],
                            "properties": {
                              "connectionId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "The `desktop` connection of the install."
                              },
                              "installationId": {
                                "type": "string",
                                "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-go-type": "string"
                              },
                              "hostname": {
                                "type": "string",
                                "maxLength": 255
                              },
                              "os": {
                                "type": "string",
                                "maxLength": 64
                              },
                              "status": {
                                "type": "string",
                                "description": "Connection Status Value",
                                "x-go-name": "ConnectionStatusValue",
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
                              "lastSeenAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Server time of the connection's last registration or heartbeat."
                              },
                              "reportedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Server time the install's report was stored."
                              }
                            }
                          },
                          "session": {
                            "type": "object",
                            "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
                            "additionalProperties": false,
                            "required": [
                              "platform",
                              "state",
                              "lastVerifiedAt"
                            ],
                            "properties": {
                              "platform": {
                                "type": "string",
                                "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                                "minLength": 1,
                                "maxLength": 64,
                                "pattern": "^[a-z0-9][a-z0-9-]*$"
                              },
                              "handle": {
                                "type": "string",
                                "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                                "minLength": 1,
                                "maxLength": 255,
                                "pattern": "^[^@\\s]+$"
                              },
                              "state": {
                                "type": "string",
                                "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                                "enum": [
                                  "signed_in",
                                  "signed_out",
                                  "unknown"
                                ]
                              },
                              "lastVerifiedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "When the install last checked this sign-in, as the install read it."
                              },
                              "blowhornProfile": {
                                "type": "string",
                                "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                                "minLength": 1,
                                "maxLength": 255,
                                "pattern": "^[^@]+$"
                              },
                              "chromeProfile": {
                                "type": "object",
                                "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                                "additionalProperties": false,
                                "required": [
                                  "directory"
                                ],
                                "properties": {
                                  "directory": {
                                    "type": "string",
                                    "description": "Chrome's profile directory name, for example `Profile 1`.",
                                    "minLength": 1,
                                    "maxLength": 255
                                  },
                                  "displayName": {
                                    "type": "string",
                                    "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                                    "maxLength": 255,
                                    "pattern": "^[^@]*$"
                                  }
                                }
                              },
                              "identity": {
                                "type": "string",
                                "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                                "enum": [
                                  "ok",
                                  "drift",
                                  "missing",
                                  "unknown"
                                ]
                              },
                              "socialConnectionId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
                              }
                            }
                          }
                        }
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of matches on all pages.",
                      "minimum": 0
                    },
                    "page": {
                      "type": "integer",
                      "description": "Current page number.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of elements per page.",
                      "minimum": 1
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
      }
    },
    "/api/integrations/connections/{connectionId}/heartbeat": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "recordConnectionHeartbeat",
        "summary": "Record a connection heartbeat",
        "description": "Mark the caller's connection as alive. Servers implementing this contract must set `metadata.lastSeenAt` to the current time and, when the connection is `disconnected`, set its status back to `connected`. Servers must report a connection whose `metadata.lastSeenAt` is older than 3 minutes as `disconnected` until its next heartbeat. The request has no body, so a heartbeat cannot change anything else about the connection. When the connection's `metadata.clientName` and `metadata.appVersion`, as stored by the latest registration (which every connect makes before its first heartbeat), fall below the server's minimum version for that client, servers must answer `426` with a `ClientUpgradeRequiredError` body and set the connection to `maintenance` instead of recording the heartbeat.\n",
        "parameters": [
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Connection after the heartbeat",
            "content": {
              "application/json": {
                "schema": {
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
                    "status",
                    "organizationId"
                  ],
                  "properties": {
                    "id": {
                      "description": "Connection ID",
                      "x-order": 1,
                      "x-go-name": "ID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "id"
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
                        "db": "name"
                      },
                      "x-order": 2,
                      "type": "string",
                      "description": "Connection Name",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "description": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      },
                      "x-order": 3,
                      "type": "string",
                      "description": "Human-readable description of the connection and its purpose.",
                      "maxLength": 1000
                    },
                    "url": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "url",
                        "json": "url,omitempty"
                      },
                      "x-order": 4,
                      "type": "string",
                      "format": "uri",
                      "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                      "maxLength": 2048
                    },
                    "credentialId": {
                      "x-go-name": "CredentialID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_id",
                        "json": "credentialId"
                      },
                      "x-order": 5,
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
                        "gorm": "column:type",
                        "json": "type",
                        "yaml": "type"
                      },
                      "x-go-name": "ConnectionType",
                      "x-order": 6,
                      "type": "string",
                      "description": "Connection Type (platform, telemetry, collaboration)",
                      "maxLength": 255
                    },
                    "subType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "sub_type",
                        "json": "subType"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                      "maxLength": 255
                    },
                    "kind": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "kind"
                      },
                      "x-order": 8,
                      "type": "string",
                      "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                      "maxLength": 255
                    },
                    "modelReference": {
                      "x-go-type": "modelv1beta1.ModelReference",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta1/model",
                        "name": "modelv1beta1"
                      },
                      "x-order": 8,
                      "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "model_reference",
                        "db": "model_reference",
                        "json": "modelReference",
                        "yaml": "modelReference"
                      },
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
                      }
                    },
                    "metadata": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Additional connection metadata"
                    },
                    "credentialSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "credential_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the credential Associated with the connection"
                    },
                    "connectionSchema": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "connection_schema"
                      },
                      "x-order": 9,
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "type": "object",
                      "description": "Schema for the connection"
                    },
                    "styles": {
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "yaml": "styles",
                        "json": "styles"
                      },
                      "x-go-type": "core.ComponentStyles",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-order": 17,
                      "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                      "type": "object",
                      "required": [
                        "shape",
                        "primaryColor",
                        "svgColor",
                        "svgWhite",
                        "svgComplete"
                      ],
                      "allOf": [
                        {
                          "type": "object",
                          "description": "Common styles for all entities",
                          "additionalProperties": true,
                          "required": [
                            "primaryColor",
                            "svgColor",
                            "svgWhite",
                            "svgComplete"
                          ],
                          "properties": {
                            "primaryColor": {
                              "type": "string",
                              "description": "Primary color of the component used for UI representation.",
                              "maxLength": 500
                            },
                            "secondaryColor": {
                              "type": "string",
                              "description": "Secondary color of the entity used for UI representation.",
                              "maxLength": 500
                            },
                            "svgWhite": {
                              "type": "string",
                              "description": "White SVG of the entity used for UI representation on dark background.",
                              "maxLength": 500
                            },
                            "svgColor": {
                              "type": "string",
                              "description": "Colored SVG of the entity used for UI representation on light background.",
                              "maxLength": 500
                            },
                            "svgComplete": {
                              "type": "string",
                              "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                              "maxLength": 500
                            },
                            "color": {
                              "type": "string",
                              "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 500
                            },
                            "textOpacity": {
                              "type": "number",
                              "description": "The opacity of the label text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "fontFamily": {
                              "type": "string",
                              "description": "A comma-separated list of font names to use on the label text.",
                              "maxLength": 500
                            },
                            "fontSize": {
                              "type": "string",
                              "description": "The size of the label text.",
                              "maxLength": 500
                            },
                            "fontStyle": {
                              "type": "string",
                              "description": "A CSS font style to be applied to the label text.",
                              "maxLength": 500
                            },
                            "fontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the label text.",
                              "maxLength": 500
                            },
                            "textTransform": {
                              "type": "string",
                              "description": "A transformation to apply to the label text",
                              "enum": [
                                "none",
                                "uppercase",
                                "lowercase"
                              ]
                            },
                            "opacity": {
                              "type": "number",
                              "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "zIndex": {
                              "type": "integer",
                              "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                              "minimum": 0
                            },
                            "label": {
                              "type": "string",
                              "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "animation": {
                              "type": "object",
                              "description": "The animation to apply to the element. example ripple,bounce,etc"
                            }
                          }
                        },
                        {
                          "type": "object",
                          "properties": {
                            "shape": {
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
                            },
                            "position": {
                              "type": "object",
                              "additionalProperties": false,
                              "required": [
                                "x",
                                "y"
                              ],
                              "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                              "properties": {
                                "x": {
                                  "type": "number",
                                  "description": "The x-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                },
                                "y": {
                                  "type": "number",
                                  "description": "The y-coordinate of the node.",
                                  "minimum": -1000000,
                                  "maximum": 1000000,
                                  "x-go-type": "float64"
                                }
                              }
                            },
                            "bodyText": {
                              "type": "string",
                              "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                              "maxLength": 500
                            },
                            "bodyTextWrap": {
                              "type": "string",
                              "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                              "enum": [
                                "none",
                                "wrap",
                                "ellipsis"
                              ]
                            },
                            "bodyTextMaxWidth": {
                              "type": "string",
                              "description": "The maximum width for wrapping text in the node.",
                              "maxLength": 50
                            },
                            "bodyTextOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's body text, including its outline.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "bodyTextBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontSize": {
                              "type": "number",
                              "description": "The size of the node's body text.",
                              "minimum": 0
                            },
                            "bodyTextColor": {
                              "type": "string",
                              "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "bodyTextFontWeight": {
                              "type": "string",
                              "description": "A CSS font weight to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextHorizontalAlign": {
                              "type": "string",
                              "description": "A CSS horizontal alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "bodyTextDecoration": {
                              "type": "string",
                              "description": "A CSS text decoration to be applied to the node's body text.",
                              "maxLength": 100
                            },
                            "bodyTextVerticalAlign": {
                              "type": "string",
                              "description": "A CSS vertical alignment to be applied to the node's body text.",
                              "maxLength": 50
                            },
                            "width": {
                              "type": "number",
                              "description": "The width of the node's body or the width of an edge's line.",
                              "minimum": 0
                            },
                            "height": {
                              "type": "number",
                              "description": "The height of the node's body",
                              "minimum": 0
                            },
                            "backgroundImage": {
                              "type": "string",
                              "format": "uri",
                              "description": "The URL that points to the image to show in the node.",
                              "maxLength": 2048
                            },
                            "backgroundColor": {
                              "type": "string",
                              "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "backgroundBlacken": {
                              "type": "number",
                              "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                              "maximum": 1,
                              "minimum": -1
                            },
                            "backgroundOpacity": {
                              "type": "number",
                              "description": "The opacity level of the node's background colour",
                              "maximum": 1,
                              "minimum": 0
                            },
                            "backgroundPositionX": {
                              "type": "string",
                              "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundPositionY": {
                              "type": "string",
                              "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetX": {
                              "type": "string",
                              "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundOffsetY": {
                              "type": "string",
                              "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                              "maxLength": 50
                            },
                            "backgroundFit": {
                              "type": "string",
                              "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                              "enum": [
                                "none",
                                "contain",
                                "cover"
                              ]
                            },
                            "backgroundClip": {
                              "type": "string",
                              "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                              "enum": [
                                "none",
                                "node",
                                "node-border"
                              ]
                            },
                            "backgroundWidthRelativeTo": {
                              "type": "string",
                              "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "backgroundHeightRelativeTo": {
                              "type": "string",
                              "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                              "enum": [
                                "none",
                                "inner",
                                "outer"
                              ]
                            },
                            "borderWidth": {
                              "type": "number",
                              "description": "The size of the node's border.",
                              "minimum": 0
                            },
                            "borderStyle": {
                              "type": "string",
                              "description": "The style of the node's border",
                              "enum": [
                                "solid",
                                "dotted",
                                "dashed",
                                "double"
                              ]
                            },
                            "borderColor": {
                              "type": "string",
                              "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "borderOpacity": {
                              "type": "number",
                              "description": "The opacity of the node's border",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "padding": {
                              "type": "number",
                              "description": "The amount of padding around all sides of the node.",
                              "minimum": 0
                            },
                            "textHalign": {
                              "type": "string",
                              "description": "The horizontal alignment of a node's label",
                              "enum": [
                                "left",
                                "center",
                                "right"
                              ]
                            },
                            "textValign": {
                              "type": "string",
                              "description": "The vertical alignment of a node's label",
                              "enum": [
                                "top",
                                "center",
                                "bottom"
                              ]
                            },
                            "ghost": {
                              "type": "string",
                              "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                              "default": "no",
                              "enum": [
                                "yes",
                                "no"
                              ]
                            },
                            "activeBgColor": {
                              "type": "string",
                              "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "activeBgOpacity": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "activeBgSize": {
                              "type": "string",
                              "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                              "maxLength": 50
                            },
                            "selectionBoxColor": {
                              "type": "string",
                              "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "selectionBoxBorderWidth": {
                              "type": "number",
                              "description": "The size of the border on the selection box. Selector needs to be *core*",
                              "minimum": 0
                            },
                            "selectionBoxOpacity": {
                              "type": "number",
                              "description": "The opacity of the selection box. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "outsideTextureBgColor": {
                              "type": "string",
                              "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "outsideTextureBgOpacity": {
                              "type": "number",
                              "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "shapePolygonPoints": {
                              "type": "string",
                              "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                              "maxLength": 2000
                            },
                            "menuBackgroundColor": {
                              "type": "string",
                              "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            },
                            "menuBackgroundOpacity": {
                              "type": "number",
                              "description": "The opacity of the background of the component menu.",
                              "minimum": 0,
                              "maximum": 1
                            },
                            "menuForgroundColor": {
                              "type": "string",
                              "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                              "maxLength": 100
                            }
                          }
                        }
                      ]
                    },
                    "status": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 10,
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
                    "transitionMap": {
                      "type": "object",
                      "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "additionalProperties": false,
                          "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                          "required": [
                            "nextState"
                          ],
                          "properties": {
                            "nextState": {
                              "type": "string",
                              "description": "Connection Status Value",
                              "x-go-name": "ConnectionStatusValue",
                              "enum": [
                                "discovered",
                                "registered",
                                "connected",
                                "ignored",
                                "maintenance",
                                "disconnected",
                                "deleted",
                                "not found"
                              ],
                              "x-order": 1
                            },
                            "description": {
                              "type": "string",
                              "description": "Human-readable explanation of when or why this transition occurs.",
                              "maxLength": 1000,
                              "x-oapi-codegen-extra-tags": {
                                "json": "description,omitempty"
                              },
                              "x-order": 2
                            }
                          }
                        }
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "type:bytes;serializer:json",
                        "db": "-",
                        "json": "transitionMap,omitempty"
                      },
                      "x-order": 18
                    },
                    "owner": {
                      "x-go-name": "Owner",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner"
                      },
                      "x-order": 11,
                      "description": "User ID who owns this connection",
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the connection was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "json": "createdAt"
                      },
                      "x-order": 12,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the connection was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-order": 13,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the connection was soft-deleted, if applicable.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "json": "deletedAt"
                      },
                      "x-order": 14,
                      "x-go-type": "meshcore.NullTime",
                      "x-go-type-import": {
                        "name": "meshcore",
                        "path": "github.com/meshery/schemas/models/core"
                      },
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "x-go-type-skip-optional-pointer": true
                    },
                    "organizationId": {
                      "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId"
                      },
                      "x-order": 19,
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
                        "x-go-type": "*environmentv1beta3.Environment",
                        "x-go-type-import": {
                          "path": "github.com/meshery/schemas/models/v1beta3/environment",
                          "name": "environmentv1beta3"
                        },
                        "$id": "https://schemas.meshery.io/environment.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Environment",
                        "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                        "additionalProperties": false,
                        "type": "object",
                        "example": {
                          "id": "00000000-0000-0000-0000-000000000000",
                          "schemaVersion": "environments.meshery.io/v1beta3",
                          "name": "Production Environment",
                          "description": "Connections and credentials for the production cluster.",
                          "purpose": "user",
                          "organizationId": "00000000-0000-0000-0000-000000000000",
                          "owner": "00000000-0000-0000-0000-000000000000",
                          "createdAt": "0001-01-01T00:00:00Z",
                          "metadata": {},
                          "updatedAt": "0001-01-01T00:00:00Z",
                          "deletedAt": null
                        },
                        "required": [
                          "id",
                          "schemaVersion",
                          "name",
                          "description",
                          "organizationId"
                        ],
                        "properties": {
                          "id": {
                            "description": "ID",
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
                            "description": "Specifies the version of the schema to which the environment conforms.",
                            "x-order": 2,
                            "x-oapi-codegen-extra-tags": {
                              "json": "schemaVersion",
                              "db": "-",
                              "gorm": "-"
                            },
                            "default": "environments.meshery.io/v1beta3",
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
                              "json": "name"
                            },
                            "x-order": 3,
                            "type": "string",
                            "maxLength": 100,
                            "description": "Environment name"
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description"
                            },
                            "x-order": 4,
                            "type": "string",
                            "maxLength": 1000,
                            "description": "Environment description"
                          },
                          "organizationId": {
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId"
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
                              "json": "owner"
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
                          "createdAt": {
                            "description": "Timestamp when the environment was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 7,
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
                              "json": "metadata"
                            },
                            "x-order": 8,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object"
                          },
                          "updatedAt": {
                            "description": "Timestamp when the environment was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 9,
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                            "nullable": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-go-type": "core.NullTime",
                            "x-go-import": "database/sql",
                            "x-order": 10,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "purpose": {
                            "type": "string",
                            "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                            "enum": [
                              "user",
                              "administrative"
                            ],
                            "x-enum-varnames": [
                              "EnvironmentPurposeUser",
                              "EnvironmentPurposeAdministrative"
                            ],
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "purpose",
                              "gorm": "not null;default:user",
                              "json": "purpose,omitempty"
                            },
                            "x-order": 11
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-order": 15
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema used for the definition.",
                      "x-order": 16,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "gorm": "-"
                      },
                      "default": "connections.meshery.io/v1beta3",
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
          "426": {
            "description": "The client's version is below the provider's minimum for that client. The client must update before it can register or keep a connection alive; the body names the minimum and where to get an update.\n",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Body of a 426 answer: a MeshKit error sentence plus the client's compatibility, so the client can show the minimum and where to update.\n",
                  "additionalProperties": false,
                  "required": [
                    "error",
                    "compatibility"
                  ],
                  "properties": {
                    "error": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    },
                    "code": {
                      "type": "string",
                      "minLength": 1,
                      "description": "MeshKit error code allocated by the emitting service; not a stable part of this contract."
                    },
                    "compatibility": {
                      "type": "object",
                      "description": "Whether a client application's version meets the provider's minimum for that client. A client whose `compatible` is false must update before it registers or keeps a connection alive; the provider answers those calls with 426. A client the provider has no minimum for is compatible and has no `minimumVersion`.\n",
                      "additionalProperties": false,
                      "required": [
                        "clientName",
                        "clientVersion",
                        "compatible"
                      ],
                      "properties": {
                        "clientName": {
                          "type": "string",
                          "description": "Identifier of a client application, for example the product name of a desktop app, lowercase. It is a value chosen by the client; the provider keys its minimum client versions by it.\n",
                          "minLength": 1,
                          "maxLength": 64,
                          "pattern": "^[a-z0-9][a-z0-9-]*$"
                        },
                        "clientVersion": {
                          "type": "string",
                          "description": "The client's version as it reported it, as `MAJOR.MINOR.PATCH` with an optional leading `v`, for example `v1.25.0`. Versions are ordered by their numeric parts, so `v1.9.0` is older than `v1.25.0`.",
                          "maxLength": 64
                        },
                        "minimumVersion": {
                          "type": "string",
                          "description": "Oldest client version the provider accepts for this client. Absent when the provider sets no minimum.",
                          "maxLength": 64
                        },
                        "compatible": {
                          "type": "boolean",
                          "description": "True when `clientVersion` is at or above `minimumVersion`, or when there is no minimum."
                        },
                        "upgradeUrl": {
                          "type": "string",
                          "description": "Where the client can get an update, when the provider knows one.",
                          "maxLength": 2048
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
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
    "/api/integrations/connections/kubernetes/{connectionId}/context": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "getKubernetesContext",
        "summary": "Get Kubernetes context",
        "description": "Get Kubernetes context for a specific connection",
        "parameters": [
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Kubernetes context",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of Kubernetes contexts.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "contexts"
                  ],
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "page"
                      }
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      }
                    },
                    "contexts": {
                      "type": "array",
                      "description": "Kubernetes contexts in this page.",
                      "items": {
                        "type": "object",
                        "description": "Kubernetes-specific authentication context projected from a kubernetes connection and its credential. Connection metadata supplies the context identity (id, name, server, version, deployment type, instance and server IDs); the credential secret supplies the auth and cluster material. This is a response projection, not a stored table row.",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Stable identifier of the Kubernetes context, assigned when the context is registered. Not a UUID; carried in connection metadata.",
                            "x-id-format": "external",
                            "maxLength": 255,
                            "x-go-name": "ID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "id,omitempty"
                            }
                          },
                          "name": {
                            "type": "string",
                            "description": "Human-readable name of the Kubernetes context.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "name,omitempty"
                            }
                          },
                          "auth": {
                            "type": "object",
                            "description": "Authentication material for the context (token or kubeconfig reference), sourced from the connection's credential secret.",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "auth,omitempty"
                            }
                          },
                          "cluster": {
                            "type": "object",
                            "description": "Cluster definition for the context (certificate authority and server details), sourced from the connection's credential secret.",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "cluster,omitempty"
                            }
                          },
                          "server": {
                            "type": "string",
                            "description": "API server URL of the Kubernetes cluster.",
                            "maxLength": 2048,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "server,omitempty"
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
                            "x-oapi-codegen-extra-tags": {
                              "json": "owner,omitempty"
                            }
                          },
                          "createdBy": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdBy,omitempty"
                            }
                          },
                          "mesheryInstanceId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "MesheryInstanceID",
                            "x-oapi-codegen-extra-tags": {
                              "json": "mesheryInstanceId,omitempty"
                            }
                          },
                          "kubernetesServerId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "KubernetesServerID",
                            "x-oapi-codegen-extra-tags": {
                              "json": "kubernetesServerId,omitempty"
                            }
                          },
                          "deploymentType": {
                            "type": "string",
                            "description": "How Meshery is deployed relative to the cluster (e.g. in_cluster, out_of_cluster).",
                            "maxLength": 64,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "deploymentType"
                            }
                          },
                          "version": {
                            "type": "string",
                            "description": "Kubernetes server version of the cluster.",
                            "maxLength": 64,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "version"
                            }
                          },
                          "createdAt": {
                            "type": "string",
                            "description": "Timestamp when the underlying connection was created.",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "createdAt,omitempty"
                            }
                          },
                          "updatedAt": {
                            "type": "string",
                            "description": "Timestamp when the underlying connection was last updated.",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "updatedAt,omitempty"
                            }
                          },
                          "connectionId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ConnectionID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "connectionId,omitempty"
                            }
                          },
                          "reachable": {
                            "description": "Whether this context's API server answered the probe run while its kubeconfig was processed. Discovery and import surface unreachable contexts too, so they can still be registered; reachability only gates the connected transition.",
                            "x-go-type": "bool",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "json": "reachable"
                            },
                            "type": "boolean"
                          }
                        }
                      },
                      "x-oapi-codegen-extra-tags": {
                        "json": "contexts"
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
    "/api/environments/{environmentId}/connections/{connectionId}": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "Connections"
        ],
        "operationId": "addConnectionToEnvironment",
        "summary": "Add connection to environment",
        "description": "Associate a connection with an environment",
        "parameters": [
          {
            "name": "environmentId",
            "in": "path",
            "required": true,
            "description": "Environment ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          },
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "Connection added to environment"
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
          "Connections"
        ],
        "operationId": "removeConnectionFromEnvironment",
        "summary": "Remove connection from environment",
        "description": "Disassociate a connection from an environment",
        "parameters": [
          {
            "name": "environmentId",
            "in": "path",
            "required": true,
            "description": "Environment ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          },
          {
            "name": "connectionId",
            "in": "path",
            "required": true,
            "description": "Connection ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Connection removed from environment"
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
        }
      }
    },
    "/api/registry/connections": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "ConnectionDefinitions"
        ],
        "operationId": "listConnectionDefinitions",
        "summary": "List connection definitions",
        "description": "Returns a paginated list of connection definitions registered in the registry, optionally filtered by model or kind.",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "Page number",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 0,
              "default": 0
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of items per page",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 10
            }
          },
          {
            "name": "search",
            "in": "query",
            "description": "Search term",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 500
            }
          },
          {
            "name": "order",
            "in": "query",
            "description": "Sort order",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 500
            }
          },
          {
            "name": "model",
            "in": "query",
            "description": "Filter by the name of the model the connection definition belongs to",
            "required": false,
            "schema": {
              "type": "string",
              "maxLength": 255
            }
          },
          {
            "name": "kind",
            "in": "query",
            "description": "Filter by connection kind (e.g., kubernetes, prometheus, grafana)",
            "required": false,
            "schema": {
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 255
              }
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Paginated list of connection definitions",
            "content": {
              "application/json": {
                "schema": {
                  "description": "Represents a page of connection definitions with meta information about the total count",
                  "additionalProperties": false,
                  "type": "object",
                  "required": [
                    "connectionDefinitions",
                    "totalCount",
                    "page",
                    "pageSize"
                  ],
                  "properties": {
                    "connectionDefinitions": {
                      "type": "array",
                      "description": "List of connection definitions on this page",
                      "x-go-type": "[]*ConnectionDefinition",
                      "items": {
                        "description": "A connection definition is an uninitialized connection, authored per-model (in a model's `connections/` folder) and registered into the registry alongside components and relationships. It conforms to the connection schema; the dynamic, kind-specific shape is carried in `metadata`. The `model` association scopes the definition to its owning model.",
                        "x-go-type": "ConnectionDefinition"
                      },
                      "x-order": 1
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of connection definitions on all pages",
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      },
                      "x-order": 2,
                      "minimum": 0
                    },
                    "page": {
                      "type": "integer",
                      "description": "Current page number",
                      "x-order": 3,
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of elements per page",
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      },
                      "x-order": 4,
                      "minimum": 1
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
          "ConnectionDefinitions"
        ],
        "operationId": "registerConnectionDefinition",
        "summary": "Register a connection definition",
        "description": "Register a new connection definition into the registry.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for registering (creating) or updating a connection definition. Contains only client-settable fields; server-generated fields such as createdAt, updatedAt, and deletedAt are excluded.",
                "required": [
                  "name",
                  "kind",
                  "type",
                  "subType",
                  "status"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "description": "Existing connection definition ID for updates; omit on create.",
                    "x-go-name": "ID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id,omitempty"
                    }
                  },
                  "schemaVersion": {
                    "description": "Specifies the version of the schema the definition conforms to.",
                    "default": "connections.meshery.io/v1beta3",
                    "x-oapi-codegen-extra-tags": {
                      "json": "schemaVersion,omitempty"
                    },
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
                    "description": "Connection definition name",
                    "minLength": 1,
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "name"
                    }
                  },
                  "description": {
                    "type": "string",
                    "description": "Human-readable description of the connection definition and its purpose.",
                    "maxLength": 1000,
                    "x-oapi-codegen-extra-tags": {
                      "json": "description,omitempty"
                    }
                  },
                  "url": {
                    "type": "string",
                    "format": "uri",
                    "description": "URL of the remote resource connections of this kind point to.",
                    "maxLength": 2048,
                    "x-oapi-codegen-extra-tags": {
                      "json": "url,omitempty"
                    }
                  },
                  "kind": {
                    "type": "string",
                    "description": "Connection kind (e.g., kubernetes, prometheus, grafana)",
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "kind"
                    }
                  },
                  "type": {
                    "type": "string",
                    "description": "Connection type (platform, telemetry, collaboration)",
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "type"
                    }
                  },
                  "subType": {
                    "type": "string",
                    "description": "Connection sub-type (cloud, identity, metrics, chat, git, orchestration)",
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "subType"
                    }
                  },
                  "status": {
                    "type": "string",
                    "description": "Connection Status Value",
                    "x-go-name": "ConnectionStatusValue",
                    "enum": [
                      "discovered",
                      "registered",
                      "connected",
                      "ignored",
                      "maintenance",
                      "disconnected",
                      "deleted",
                      "not found"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "json": "status"
                    }
                  },
                  "modelReference": {
                    "x-go-type": "modelv1beta1.ModelReference",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta1/model",
                      "name": "modelv1beta1"
                    },
                    "description": "Reference to the registered model that owns this connection definition.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "modelReference,omitempty"
                    },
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
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Kind-specific connection metadata",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata"
                    }
                  },
                  "credentialSchema": {
                    "type": "object",
                    "description": "Schema for the credential associated with connections of this kind.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialSchema"
                    }
                  },
                  "connectionSchema": {
                    "type": "object",
                    "description": "Schema for connections of this kind.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "connectionSchema"
                    }
                  },
                  "styles": {
                    "x-go-type": "core.ComponentStyles",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "styles,omitempty"
                    },
                    "type": "object",
                    "required": [
                      "shape",
                      "primaryColor",
                      "svgColor",
                      "svgWhite",
                      "svgComplete"
                    ],
                    "allOf": [
                      {
                        "type": "object",
                        "description": "Common styles for all entities",
                        "additionalProperties": true,
                        "required": [
                          "primaryColor",
                          "svgColor",
                          "svgWhite",
                          "svgComplete"
                        ],
                        "properties": {
                          "primaryColor": {
                            "type": "string",
                            "description": "Primary color of the component used for UI representation.",
                            "maxLength": 500
                          },
                          "secondaryColor": {
                            "type": "string",
                            "description": "Secondary color of the entity used for UI representation.",
                            "maxLength": 500
                          },
                          "svgWhite": {
                            "type": "string",
                            "description": "White SVG of the entity used for UI representation on dark background.",
                            "maxLength": 500
                          },
                          "svgColor": {
                            "type": "string",
                            "description": "Colored SVG of the entity used for UI representation on light background.",
                            "maxLength": 500
                          },
                          "svgComplete": {
                            "type": "string",
                            "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                            "maxLength": 500
                          },
                          "color": {
                            "type": "string",
                            "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 500
                          },
                          "textOpacity": {
                            "type": "number",
                            "description": "The opacity of the label text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "fontFamily": {
                            "type": "string",
                            "description": "A comma-separated list of font names to use on the label text.",
                            "maxLength": 500
                          },
                          "fontSize": {
                            "type": "string",
                            "description": "The size of the label text.",
                            "maxLength": 500
                          },
                          "fontStyle": {
                            "type": "string",
                            "description": "A CSS font style to be applied to the label text.",
                            "maxLength": 500
                          },
                          "fontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the label text.",
                            "maxLength": 500
                          },
                          "textTransform": {
                            "type": "string",
                            "description": "A transformation to apply to the label text",
                            "enum": [
                              "none",
                              "uppercase",
                              "lowercase"
                            ]
                          },
                          "opacity": {
                            "type": "number",
                            "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "zIndex": {
                            "type": "integer",
                            "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                            "minimum": 0
                          },
                          "label": {
                            "type": "string",
                            "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "animation": {
                            "type": "object",
                            "description": "The animation to apply to the element. example ripple,bounce,etc"
                          }
                        }
                      },
                      {
                        "type": "object",
                        "properties": {
                          "shape": {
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
                          },
                          "position": {
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "x",
                              "y"
                            ],
                            "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                            "properties": {
                              "x": {
                                "type": "number",
                                "description": "The x-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              },
                              "y": {
                                "type": "number",
                                "description": "The y-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              }
                            }
                          },
                          "bodyText": {
                            "type": "string",
                            "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "bodyTextWrap": {
                            "type": "string",
                            "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                            "enum": [
                              "none",
                              "wrap",
                              "ellipsis"
                            ]
                          },
                          "bodyTextMaxWidth": {
                            "type": "string",
                            "description": "The maximum width for wrapping text in the node.",
                            "maxLength": 50
                          },
                          "bodyTextOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's body text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "bodyTextBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontSize": {
                            "type": "number",
                            "description": "The size of the node's body text.",
                            "minimum": 0
                          },
                          "bodyTextColor": {
                            "type": "string",
                            "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextHorizontalAlign": {
                            "type": "string",
                            "description": "A CSS horizontal alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextDecoration": {
                            "type": "string",
                            "description": "A CSS text decoration to be applied to the node's body text.",
                            "maxLength": 100
                          },
                          "bodyTextVerticalAlign": {
                            "type": "string",
                            "description": "A CSS vertical alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "width": {
                            "type": "number",
                            "description": "The width of the node's body or the width of an edge's line.",
                            "minimum": 0
                          },
                          "height": {
                            "type": "number",
                            "description": "The height of the node's body",
                            "minimum": 0
                          },
                          "backgroundImage": {
                            "type": "string",
                            "format": "uri",
                            "description": "The URL that points to the image to show in the node.",
                            "maxLength": 2048
                          },
                          "backgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "backgroundBlacken": {
                            "type": "number",
                            "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                            "maximum": 1,
                            "minimum": -1
                          },
                          "backgroundOpacity": {
                            "type": "number",
                            "description": "The opacity level of the node's background colour",
                            "maximum": 1,
                            "minimum": 0
                          },
                          "backgroundPositionX": {
                            "type": "string",
                            "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundPositionY": {
                            "type": "string",
                            "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetX": {
                            "type": "string",
                            "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetY": {
                            "type": "string",
                            "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundFit": {
                            "type": "string",
                            "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                            "enum": [
                              "none",
                              "contain",
                              "cover"
                            ]
                          },
                          "backgroundClip": {
                            "type": "string",
                            "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                            "enum": [
                              "none",
                              "node",
                              "node-border"
                            ]
                          },
                          "backgroundWidthRelativeTo": {
                            "type": "string",
                            "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "backgroundHeightRelativeTo": {
                            "type": "string",
                            "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "borderWidth": {
                            "type": "number",
                            "description": "The size of the node's border.",
                            "minimum": 0
                          },
                          "borderStyle": {
                            "type": "string",
                            "description": "The style of the node's border",
                            "enum": [
                              "solid",
                              "dotted",
                              "dashed",
                              "double"
                            ]
                          },
                          "borderColor": {
                            "type": "string",
                            "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "borderOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's border",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "padding": {
                            "type": "number",
                            "description": "The amount of padding around all sides of the node.",
                            "minimum": 0
                          },
                          "textHalign": {
                            "type": "string",
                            "description": "The horizontal alignment of a node's label",
                            "enum": [
                              "left",
                              "center",
                              "right"
                            ]
                          },
                          "textValign": {
                            "type": "string",
                            "description": "The vertical alignment of a node's label",
                            "enum": [
                              "top",
                              "center",
                              "bottom"
                            ]
                          },
                          "ghost": {
                            "type": "string",
                            "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                            "default": "no",
                            "enum": [
                              "yes",
                              "no"
                            ]
                          },
                          "activeBgColor": {
                            "type": "string",
                            "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "activeBgOpacity": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "activeBgSize": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "selectionBoxColor": {
                            "type": "string",
                            "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "selectionBoxBorderWidth": {
                            "type": "number",
                            "description": "The size of the border on the selection box. Selector needs to be *core*",
                            "minimum": 0
                          },
                          "selectionBoxOpacity": {
                            "type": "number",
                            "description": "The opacity of the selection box. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "outsideTextureBgColor": {
                            "type": "string",
                            "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "outsideTextureBgOpacity": {
                            "type": "number",
                            "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "shapePolygonPoints": {
                            "type": "string",
                            "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                            "maxLength": 2000
                          },
                          "menuBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "menuBackgroundOpacity": {
                            "type": "number",
                            "description": "The opacity of the background of the component menu.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "menuForgroundColor": {
                            "type": "string",
                            "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          }
                        }
                      }
                    ]
                  },
                  "transitionMap": {
                    "type": "object",
                    "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status.",
                    "additionalProperties": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                        "required": [
                          "nextState"
                        ],
                        "properties": {
                          "nextState": {
                            "type": "string",
                            "description": "Connection Status Value",
                            "x-go-name": "ConnectionStatusValue",
                            "enum": [
                              "discovered",
                              "registered",
                              "connected",
                              "ignored",
                              "maintenance",
                              "disconnected",
                              "deleted",
                              "not found"
                            ],
                            "x-order": 1
                          },
                          "description": {
                            "type": "string",
                            "description": "Human-readable explanation of when or why this transition occurs.",
                            "maxLength": 1000,
                            "x-oapi-codegen-extra-tags": {
                              "json": "description,omitempty"
                            },
                            "x-order": 2
                          }
                        }
                      }
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "transitionMap,omitempty"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Connection definition registered",
            "content": {
              "application/json": {
                "schema": {
                  "description": "A connection definition is an uninitialized connection, authored per-model (in a model's `connections/` folder) and registered into the registry alongside components and relationships. It conforms to the connection schema; the dynamic, kind-specific shape is carried in `metadata`. The `model` association scopes the definition to its owning model.",
                  "x-go-type": "ConnectionDefinition"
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
    },
    "/api/registry/connections/{connectionDefinitionId}": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "ConnectionDefinitions"
        ],
        "operationId": "getConnectionDefinition",
        "summary": "Get connection definition by ID",
        "description": "Returns a specific connection definition by its ID.",
        "parameters": [
          {
            "name": "connectionDefinitionId",
            "in": "path",
            "required": true,
            "description": "Connection definition ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Connection definition details",
            "content": {
              "application/json": {
                "schema": {
                  "description": "A connection definition is an uninitialized connection, authored per-model (in a model's `connections/` folder) and registered into the registry alongside components and relationships. It conforms to the connection schema; the dynamic, kind-specific shape is carried in `metadata`. The `model` association scopes the definition to its owning model.",
                  "x-go-type": "ConnectionDefinition"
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
        }
      },
      "put": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "ConnectionDefinitions"
        ],
        "operationId": "updateConnectionDefinition",
        "summary": "Update a connection definition",
        "description": "Update an existing connection definition.",
        "parameters": [
          {
            "name": "connectionDefinitionId",
            "in": "path",
            "required": true,
            "description": "Connection definition ID",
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
                "description": "Payload for registering (creating) or updating a connection definition. Contains only client-settable fields; server-generated fields such as createdAt, updatedAt, and deletedAt are excluded.",
                "required": [
                  "name",
                  "kind",
                  "type",
                  "subType",
                  "status"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "format": "uuid",
                    "description": "Existing connection definition ID for updates; omit on create.",
                    "x-go-name": "ID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "id,omitempty"
                    }
                  },
                  "schemaVersion": {
                    "description": "Specifies the version of the schema the definition conforms to.",
                    "default": "connections.meshery.io/v1beta3",
                    "x-oapi-codegen-extra-tags": {
                      "json": "schemaVersion,omitempty"
                    },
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
                    "description": "Connection definition name",
                    "minLength": 1,
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "name"
                    }
                  },
                  "description": {
                    "type": "string",
                    "description": "Human-readable description of the connection definition and its purpose.",
                    "maxLength": 1000,
                    "x-oapi-codegen-extra-tags": {
                      "json": "description,omitempty"
                    }
                  },
                  "url": {
                    "type": "string",
                    "format": "uri",
                    "description": "URL of the remote resource connections of this kind point to.",
                    "maxLength": 2048,
                    "x-oapi-codegen-extra-tags": {
                      "json": "url,omitempty"
                    }
                  },
                  "kind": {
                    "type": "string",
                    "description": "Connection kind (e.g., kubernetes, prometheus, grafana)",
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "kind"
                    }
                  },
                  "type": {
                    "type": "string",
                    "description": "Connection type (platform, telemetry, collaboration)",
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "type"
                    }
                  },
                  "subType": {
                    "type": "string",
                    "description": "Connection sub-type (cloud, identity, metrics, chat, git, orchestration)",
                    "maxLength": 255,
                    "x-oapi-codegen-extra-tags": {
                      "json": "subType"
                    }
                  },
                  "status": {
                    "type": "string",
                    "description": "Connection Status Value",
                    "x-go-name": "ConnectionStatusValue",
                    "enum": [
                      "discovered",
                      "registered",
                      "connected",
                      "ignored",
                      "maintenance",
                      "disconnected",
                      "deleted",
                      "not found"
                    ],
                    "x-oapi-codegen-extra-tags": {
                      "json": "status"
                    }
                  },
                  "modelReference": {
                    "x-go-type": "modelv1beta1.ModelReference",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta1/model",
                      "name": "modelv1beta1"
                    },
                    "description": "Reference to the registered model that owns this connection definition.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "modelReference,omitempty"
                    },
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
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Kind-specific connection metadata",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata"
                    }
                  },
                  "credentialSchema": {
                    "type": "object",
                    "description": "Schema for the credential associated with connections of this kind.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "credentialSchema"
                    }
                  },
                  "connectionSchema": {
                    "type": "object",
                    "description": "Schema for connections of this kind.",
                    "x-go-type": "core.Map",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core"
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "connectionSchema"
                    }
                  },
                  "styles": {
                    "x-go-type": "core.ComponentStyles",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    },
                    "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                    "x-oapi-codegen-extra-tags": {
                      "json": "styles,omitempty"
                    },
                    "type": "object",
                    "required": [
                      "shape",
                      "primaryColor",
                      "svgColor",
                      "svgWhite",
                      "svgComplete"
                    ],
                    "allOf": [
                      {
                        "type": "object",
                        "description": "Common styles for all entities",
                        "additionalProperties": true,
                        "required": [
                          "primaryColor",
                          "svgColor",
                          "svgWhite",
                          "svgComplete"
                        ],
                        "properties": {
                          "primaryColor": {
                            "type": "string",
                            "description": "Primary color of the component used for UI representation.",
                            "maxLength": 500
                          },
                          "secondaryColor": {
                            "type": "string",
                            "description": "Secondary color of the entity used for UI representation.",
                            "maxLength": 500
                          },
                          "svgWhite": {
                            "type": "string",
                            "description": "White SVG of the entity used for UI representation on dark background.",
                            "maxLength": 500
                          },
                          "svgColor": {
                            "type": "string",
                            "description": "Colored SVG of the entity used for UI representation on light background.",
                            "maxLength": 500
                          },
                          "svgComplete": {
                            "type": "string",
                            "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                            "maxLength": 500
                          },
                          "color": {
                            "type": "string",
                            "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 500
                          },
                          "textOpacity": {
                            "type": "number",
                            "description": "The opacity of the label text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "fontFamily": {
                            "type": "string",
                            "description": "A comma-separated list of font names to use on the label text.",
                            "maxLength": 500
                          },
                          "fontSize": {
                            "type": "string",
                            "description": "The size of the label text.",
                            "maxLength": 500
                          },
                          "fontStyle": {
                            "type": "string",
                            "description": "A CSS font style to be applied to the label text.",
                            "maxLength": 500
                          },
                          "fontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the label text.",
                            "maxLength": 500
                          },
                          "textTransform": {
                            "type": "string",
                            "description": "A transformation to apply to the label text",
                            "enum": [
                              "none",
                              "uppercase",
                              "lowercase"
                            ]
                          },
                          "opacity": {
                            "type": "number",
                            "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "zIndex": {
                            "type": "integer",
                            "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                            "minimum": 0
                          },
                          "label": {
                            "type": "string",
                            "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "animation": {
                            "type": "object",
                            "description": "The animation to apply to the element. example ripple,bounce,etc"
                          }
                        }
                      },
                      {
                        "type": "object",
                        "properties": {
                          "shape": {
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
                          },
                          "position": {
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "x",
                              "y"
                            ],
                            "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                            "properties": {
                              "x": {
                                "type": "number",
                                "description": "The x-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              },
                              "y": {
                                "type": "number",
                                "description": "The y-coordinate of the node.",
                                "minimum": -1000000,
                                "maximum": 1000000,
                                "x-go-type": "float64"
                              }
                            }
                          },
                          "bodyText": {
                            "type": "string",
                            "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                            "maxLength": 500
                          },
                          "bodyTextWrap": {
                            "type": "string",
                            "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                            "enum": [
                              "none",
                              "wrap",
                              "ellipsis"
                            ]
                          },
                          "bodyTextMaxWidth": {
                            "type": "string",
                            "description": "The maximum width for wrapping text in the node.",
                            "maxLength": 50
                          },
                          "bodyTextOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's body text, including its outline.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "bodyTextBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontSize": {
                            "type": "number",
                            "description": "The size of the node's body text.",
                            "minimum": 0
                          },
                          "bodyTextColor": {
                            "type": "string",
                            "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "bodyTextFontWeight": {
                            "type": "string",
                            "description": "A CSS font weight to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextHorizontalAlign": {
                            "type": "string",
                            "description": "A CSS horizontal alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "bodyTextDecoration": {
                            "type": "string",
                            "description": "A CSS text decoration to be applied to the node's body text.",
                            "maxLength": 100
                          },
                          "bodyTextVerticalAlign": {
                            "type": "string",
                            "description": "A CSS vertical alignment to be applied to the node's body text.",
                            "maxLength": 50
                          },
                          "width": {
                            "type": "number",
                            "description": "The width of the node's body or the width of an edge's line.",
                            "minimum": 0
                          },
                          "height": {
                            "type": "number",
                            "description": "The height of the node's body",
                            "minimum": 0
                          },
                          "backgroundImage": {
                            "type": "string",
                            "format": "uri",
                            "description": "The URL that points to the image to show in the node.",
                            "maxLength": 2048
                          },
                          "backgroundColor": {
                            "type": "string",
                            "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "backgroundBlacken": {
                            "type": "number",
                            "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                            "maximum": 1,
                            "minimum": -1
                          },
                          "backgroundOpacity": {
                            "type": "number",
                            "description": "The opacity level of the node's background colour",
                            "maximum": 1,
                            "minimum": 0
                          },
                          "backgroundPositionX": {
                            "type": "string",
                            "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundPositionY": {
                            "type": "string",
                            "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetX": {
                            "type": "string",
                            "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundOffsetY": {
                            "type": "string",
                            "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                            "maxLength": 50
                          },
                          "backgroundFit": {
                            "type": "string",
                            "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                            "enum": [
                              "none",
                              "contain",
                              "cover"
                            ]
                          },
                          "backgroundClip": {
                            "type": "string",
                            "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                            "enum": [
                              "none",
                              "node",
                              "node-border"
                            ]
                          },
                          "backgroundWidthRelativeTo": {
                            "type": "string",
                            "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "backgroundHeightRelativeTo": {
                            "type": "string",
                            "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                            "enum": [
                              "none",
                              "inner",
                              "outer"
                            ]
                          },
                          "borderWidth": {
                            "type": "number",
                            "description": "The size of the node's border.",
                            "minimum": 0
                          },
                          "borderStyle": {
                            "type": "string",
                            "description": "The style of the node's border",
                            "enum": [
                              "solid",
                              "dotted",
                              "dashed",
                              "double"
                            ]
                          },
                          "borderColor": {
                            "type": "string",
                            "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "borderOpacity": {
                            "type": "number",
                            "description": "The opacity of the node's border",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "padding": {
                            "type": "number",
                            "description": "The amount of padding around all sides of the node.",
                            "minimum": 0
                          },
                          "textHalign": {
                            "type": "string",
                            "description": "The horizontal alignment of a node's label",
                            "enum": [
                              "left",
                              "center",
                              "right"
                            ]
                          },
                          "textValign": {
                            "type": "string",
                            "description": "The vertical alignment of a node's label",
                            "enum": [
                              "top",
                              "center",
                              "bottom"
                            ]
                          },
                          "ghost": {
                            "type": "string",
                            "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                            "default": "no",
                            "enum": [
                              "yes",
                              "no"
                            ]
                          },
                          "activeBgColor": {
                            "type": "string",
                            "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "activeBgOpacity": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "activeBgSize": {
                            "type": "string",
                            "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                            "maxLength": 50
                          },
                          "selectionBoxColor": {
                            "type": "string",
                            "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "selectionBoxBorderWidth": {
                            "type": "number",
                            "description": "The size of the border on the selection box. Selector needs to be *core*",
                            "minimum": 0
                          },
                          "selectionBoxOpacity": {
                            "type": "number",
                            "description": "The opacity of the selection box. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "outsideTextureBgColor": {
                            "type": "string",
                            "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "outsideTextureBgOpacity": {
                            "type": "number",
                            "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "shapePolygonPoints": {
                            "type": "string",
                            "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                            "maxLength": 2000
                          },
                          "menuBackgroundColor": {
                            "type": "string",
                            "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          },
                          "menuBackgroundOpacity": {
                            "type": "number",
                            "description": "The opacity of the background of the component menu.",
                            "minimum": 0,
                            "maximum": 1
                          },
                          "menuForgroundColor": {
                            "type": "string",
                            "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                            "maxLength": 100
                          }
                        }
                      }
                    ]
                  },
                  "transitionMap": {
                    "type": "object",
                    "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status.",
                    "additionalProperties": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                        "required": [
                          "nextState"
                        ],
                        "properties": {
                          "nextState": {
                            "type": "string",
                            "description": "Connection Status Value",
                            "x-go-name": "ConnectionStatusValue",
                            "enum": [
                              "discovered",
                              "registered",
                              "connected",
                              "ignored",
                              "maintenance",
                              "disconnected",
                              "deleted",
                              "not found"
                            ],
                            "x-order": 1
                          },
                          "description": {
                            "type": "string",
                            "description": "Human-readable explanation of when or why this transition occurs.",
                            "maxLength": 1000,
                            "x-oapi-codegen-extra-tags": {
                              "json": "description,omitempty"
                            },
                            "x-order": 2
                          }
                        }
                      }
                    },
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "transitionMap,omitempty"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Connection definition updated",
            "content": {
              "application/json": {
                "schema": {
                  "description": "A connection definition is an uninitialized connection, authored per-model (in a model's `connections/` folder) and registered into the registry alongside components and relationships. It conforms to the connection schema; the dynamic, kind-specific shape is carried in `metadata`. The `model` association scopes the definition to its owning model.",
                  "x-go-type": "ConnectionDefinition"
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
        }
      },
      "delete": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "ConnectionDefinitions"
        ],
        "operationId": "deleteConnectionDefinition",
        "summary": "Delete a connection definition",
        "description": "Delete a specific connection definition from the registry.",
        "parameters": [
          {
            "name": "connectionDefinitionId",
            "in": "path",
            "required": true,
            "description": "Connection definition ID",
            "schema": {
              "type": "string",
              "format": "uuid"
            }
          }
        ],
        "responses": {
          "204": {
            "description": "Connection definition deleted"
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
        }
      }
    },
    "/api/integrations/gdrive/authorize": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "gdrive"
        ],
        "summary": "Start a Google Drive connection (browser navigation)",
        "operationId": "startGDriveAuthorization",
        "description": "Browser navigation, not a data call. Issues a single-use state bound to the signed-in user, the acting organization and the request host, then redirects to Google's authorization page with PKCE. The UI never links to Google directly.\n\nThe `redirect_uri` sent to Google is the request host plus `/api/integrations/gdrive/callback` when that host is a served Cloud host (the canonical host, a product Cloud host, or a registered custom domain); otherwise it is the configured fallback redirect URL. The later code exchange uses the same URI. Failures redirect to `/connect/gdrive?gdriveError=<reason>`, as the callback does.\n\nAn unauthenticated caller is refused with `401`. A guest (anonymous) session is refused with a MeshKit `403`.\n",
        "parameters": [
          {
            "name": "scope",
            "in": "query",
            "required": false,
            "description": "Space-separated extra OAuth scopes to request, each of which must be allowlisted. The server always requests `drive.file`, `openid` and `email`. An unknown scope redirects to `/connect/gdrive` with `gdriveError=authorization-failed` and does not call Google.",
            "schema": {
              "type": "string",
              "maxLength": 1024
            }
          }
        ],
        "responses": {
          "302": {
            "description": "Redirect to Google's authorization page, or to `/connect/gdrive` with a `gdriveError` reason when the trip cannot be started.\n",
            "headers": {
              "Location": {
                "required": true,
                "description": "On success, Google's authorization URL (`https://accounts.google.com/o/oauth2/v2/auth`) whose query includes `client_id`, `redirect_uri` (as described), `response_type=code`, `scope` (always `drive.file`, `openid` and `email`, plus any allowlisted extras), `access_type=offline`, `prompt=consent`, `state`, `code_challenge`, `code_challenge_method=S256` and `include_granted_scopes=true`. On failure, `/connect/gdrive?gdriveError=<reason>`, whose query is a GDriveCallbackLanding.\n",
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
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/integrations/gdrive/callback": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "gdrive"
        ],
        "summary": "Google's Drive authorization callback (browser navigation)",
        "operationId": "handleGDriveCallback",
        "description": "Browser navigation, not a data call. Google returns the browser here with the `state` issued by `startGDriveAuthorization` and either a one-time `code` or Google's `error` query parameter (`error` keeps Google's name). Nothing is stored until that state is redeemed for this user, organization and host. A missing, expired, reused or foreign `state`, a `state` issued to another user or organization, or a `state` issued for another host, is refused (`gdriveError=authorization-stale`). The state is consumed on the first redemption attempt, including when the session belongs to a different user, so a later retry with the original user also answers `authorization-stale` and the flow must be started again.\n\nThe server then exchanges the code, using the same `redirect_uri` rule as `startGDriveAuthorization`, and stores the tokens on a `gdrive` connection. Always answers a `302`: to `/connect/gdrive?gdriveConnected=1&id=<connectionId>` on success, else to `/connect/gdrive?gdriveError=<reason>`, `reason` one of `authorization-failed`, `authorization-stale`, `authorization-unavailable`, `account-identity`, `connection-failed`, `organization-unresolved`, `drive-access-not-granted`. Google's `error` (or a missing `code`) is reported as `authorization-failed` after a valid state is redeemed.\n\nAn unauthenticated caller is refused with `401`. A guest (anonymous) session is refused with a MeshKit `403`.\n",
        "parameters": [
          {
            "name": "state",
            "in": "query",
            "required": true,
            "description": "The single-use state `startGDriveAuthorization` issued.",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "code",
            "in": "query",
            "required": false,
            "description": "Google's one-time authorization code. Absent when `error` is set.",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "error",
            "in": "query",
            "required": false,
            "description": "Google's error query parameter (Google's parameter name) when authorization is not granted. After a valid state is redeemed this is reported as `gdriveError=authorization-failed`.",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "302": {
            "description": "Redirect to `/connect/gdrive` with a GDriveCallbackLanding query.\n",
            "headers": {
              "Location": {
                "required": true,
                "description": "`/connect/gdrive?gdriveConnected=1&id=<connectionId>` on success, or `/connect/gdrive?gdriveError=<reason>` on failure.\n",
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
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
              "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
                }
              }
            }
          }
        }
      },
      "MeshkitError403": {
        "description": "Forbidden",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
                }
              }
            }
          }
        }
      },
      "MeshkitError409": {
        "description": "Conflict",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is never serialized. Use the `MeshkitError400`, `MeshkitError403`, `MeshkitError404`, `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose server answers its refusals this way.",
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
      "currentOrgId": {
        "name": "X-Current-Orgid",
        "in": "header",
        "required": false,
        "description": "Organization the call acts in, by ID (a UUID). When present, the server resolves the session organization from it instead of the caller's selected organization, and runs its membership and permission checks there. A caller who is not a live member of the named organization receives the same 404 as an unknown resource. Omitted, a path or query `orgId` the operation takes names the organization when sent; otherwise the caller's selected organization applies when it is not nil; otherwise the server defaults among the caller's live organizations, using the only one when exactly one qualifies. When the call needs an acting organization and several qualify, an operation that declares the OrganizationSelectionRequired response answers 409 `organization_selection_required`. The resolution order is in docs/mcp-operation-contract.md, the organization selector.",
        "schema": {
          "type": "string",
          "minLength": 36,
          "maxLength": 36,
          "pattern": "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
        }
      },
      "gdriveScope": {
        "name": "scope",
        "in": "query",
        "required": false,
        "description": "Space-separated extra OAuth scopes to request, each of which must be allowlisted. The server always requests `drive.file`, `openid` and `email`. An unknown scope redirects to `/connect/gdrive` with `gdriveError=authorization-failed` and does not call Google.",
        "schema": {
          "type": "string",
          "maxLength": 1024
        }
      },
      "gdriveState": {
        "name": "state",
        "in": "query",
        "required": true,
        "description": "The single-use state `startGDriveAuthorization` issued.",
        "schema": {
          "type": "string"
        }
      },
      "gdriveCode": {
        "name": "code",
        "in": "query",
        "required": false,
        "description": "Google's one-time authorization code. Absent when `error` is set.",
        "schema": {
          "type": "string"
        }
      },
      "gdriveProviderError": {
        "name": "error",
        "in": "query",
        "required": false,
        "description": "Google's error query parameter (Google's parameter name) when authorization is not granted. After a valid state is redeemed this is reported as `gdriveError=authorization-failed`.",
        "schema": {
          "type": "string"
        }
      },
      "connectionId": {
        "name": "connectionId",
        "in": "path",
        "required": true,
        "description": "Connection ID",
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      },
      "connectionDefinitionId": {
        "name": "connectionDefinitionId",
        "in": "path",
        "required": true,
        "description": "Connection definition ID",
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      },
      "connectionKind": {
        "name": "connectionKind",
        "in": "path",
        "required": true,
        "description": "Connection kind (meshery, kubernetes, prometheus, grafana, etc.)",
        "schema": {
          "type": "string",
          "maxLength": 255
        }
      },
      "environmentId": {
        "name": "environmentId",
        "in": "path",
        "required": true,
        "description": "Environment ID",
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      },
      "mesheryServerId": {
        "name": "mesheryServerId",
        "in": "path",
        "required": true,
        "description": "Meshery server ID",
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      },
      "page": {
        "name": "page",
        "in": "query",
        "description": "Page number",
        "required": false,
        "schema": {
          "type": "integer",
          "minimum": 0,
          "default": 0
        }
      },
      "pageSize": {
        "name": "pageSize",
        "in": "query",
        "description": "Number of items per page",
        "required": false,
        "schema": {
          "type": "integer",
          "minimum": 1,
          "default": 10
        }
      },
      "search": {
        "name": "search",
        "in": "query",
        "description": "Search term",
        "required": false,
        "schema": {
          "type": "string",
          "maxLength": 500
        }
      },
      "order": {
        "name": "order",
        "in": "query",
        "description": "Sort order",
        "required": false,
        "schema": {
          "type": "string",
          "maxLength": 500
        }
      },
      "installationId": {
        "name": "installationId",
        "in": "path",
        "description": "Installation identifier from `metadata.installationId`.",
        "required": true,
        "schema": {
          "type": "string",
          "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
          "minLength": 1,
          "maxLength": 255
        }
      },
      "orgIdQuery": {
        "name": "orgId",
        "in": "query",
        "description": "Organization ID to scope the request.",
        "required": false,
        "schema": {
          "type": "string",
          "format": "uuid"
        }
      }
    },
    "schemas": {
      "Connection": {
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
          "status",
          "organizationId"
        ],
        "properties": {
          "id": {
            "description": "Connection ID",
            "x-order": 1,
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "db": "id"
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
              "db": "name"
            },
            "x-order": 2,
            "type": "string",
            "description": "Connection Name",
            "minLength": 1,
            "maxLength": 255
          },
          "description": {
            "x-oapi-codegen-extra-tags": {
              "db": "description",
              "json": "description,omitempty"
            },
            "x-order": 3,
            "type": "string",
            "description": "Human-readable description of the connection and its purpose.",
            "maxLength": 1000
          },
          "url": {
            "x-oapi-codegen-extra-tags": {
              "db": "url",
              "json": "url,omitempty"
            },
            "x-order": 4,
            "type": "string",
            "format": "uri",
            "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
            "maxLength": 2048
          },
          "credentialId": {
            "x-go-name": "CredentialID",
            "x-oapi-codegen-extra-tags": {
              "db": "credential_id",
              "json": "credentialId"
            },
            "x-order": 5,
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
              "gorm": "column:type",
              "json": "type",
              "yaml": "type"
            },
            "x-go-name": "ConnectionType",
            "x-order": 6,
            "type": "string",
            "description": "Connection Type (platform, telemetry, collaboration)",
            "maxLength": 255
          },
          "subType": {
            "x-oapi-codegen-extra-tags": {
              "db": "sub_type",
              "json": "subType"
            },
            "x-order": 7,
            "type": "string",
            "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
            "maxLength": 255
          },
          "kind": {
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            },
            "x-order": 8,
            "type": "string",
            "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
            "maxLength": 255
          },
          "modelReference": {
            "x-go-type": "modelv1beta1.ModelReference",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta1/model",
              "name": "modelv1beta1"
            },
            "x-order": 8,
            "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
            "x-oapi-codegen-extra-tags": {
              "gorm": "model_reference",
              "db": "model_reference",
              "json": "modelReference",
              "yaml": "modelReference"
            },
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
            }
          },
          "metadata": {
            "x-oapi-codegen-extra-tags": {
              "db": "metadata"
            },
            "x-order": 9,
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "type": "object",
            "description": "Additional connection metadata"
          },
          "credentialSchema": {
            "x-oapi-codegen-extra-tags": {
              "db": "credential_schema"
            },
            "x-order": 9,
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "type": "object",
            "description": "Schema for the credential Associated with the connection"
          },
          "connectionSchema": {
            "x-oapi-codegen-extra-tags": {
              "db": "connection_schema"
            },
            "x-order": 9,
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "type": "object",
            "description": "Schema for the connection"
          },
          "styles": {
            "x-oapi-codegen-extra-tags": {
              "gorm": "type:bytes;serializer:json",
              "db": "-",
              "yaml": "styles",
              "json": "styles"
            },
            "x-go-type": "core.ComponentStyles",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-order": 17,
            "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
            "type": "object",
            "required": [
              "shape",
              "primaryColor",
              "svgColor",
              "svgWhite",
              "svgComplete"
            ],
            "allOf": [
              {
                "type": "object",
                "description": "Common styles for all entities",
                "additionalProperties": true,
                "required": [
                  "primaryColor",
                  "svgColor",
                  "svgWhite",
                  "svgComplete"
                ],
                "properties": {
                  "primaryColor": {
                    "type": "string",
                    "description": "Primary color of the component used for UI representation.",
                    "maxLength": 500
                  },
                  "secondaryColor": {
                    "type": "string",
                    "description": "Secondary color of the entity used for UI representation.",
                    "maxLength": 500
                  },
                  "svgWhite": {
                    "type": "string",
                    "description": "White SVG of the entity used for UI representation on dark background.",
                    "maxLength": 500
                  },
                  "svgColor": {
                    "type": "string",
                    "description": "Colored SVG of the entity used for UI representation on light background.",
                    "maxLength": 500
                  },
                  "svgComplete": {
                    "type": "string",
                    "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                    "maxLength": 500
                  },
                  "color": {
                    "type": "string",
                    "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 500
                  },
                  "textOpacity": {
                    "type": "number",
                    "description": "The opacity of the label text, including its outline.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "fontFamily": {
                    "type": "string",
                    "description": "A comma-separated list of font names to use on the label text.",
                    "maxLength": 500
                  },
                  "fontSize": {
                    "type": "string",
                    "description": "The size of the label text.",
                    "maxLength": 500
                  },
                  "fontStyle": {
                    "type": "string",
                    "description": "A CSS font style to be applied to the label text.",
                    "maxLength": 500
                  },
                  "fontWeight": {
                    "type": "string",
                    "description": "A CSS font weight to be applied to the label text.",
                    "maxLength": 500
                  },
                  "textTransform": {
                    "type": "string",
                    "description": "A transformation to apply to the label text",
                    "enum": [
                      "none",
                      "uppercase",
                      "lowercase"
                    ]
                  },
                  "opacity": {
                    "type": "number",
                    "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "zIndex": {
                    "type": "integer",
                    "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                    "minimum": 0
                  },
                  "label": {
                    "type": "string",
                    "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                    "maxLength": 500
                  },
                  "animation": {
                    "type": "object",
                    "description": "The animation to apply to the element. example ripple,bounce,etc"
                  }
                }
              },
              {
                "type": "object",
                "properties": {
                  "shape": {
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
                  },
                  "position": {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "x",
                      "y"
                    ],
                    "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                    "properties": {
                      "x": {
                        "type": "number",
                        "description": "The x-coordinate of the node.",
                        "minimum": -1000000,
                        "maximum": 1000000,
                        "x-go-type": "float64"
                      },
                      "y": {
                        "type": "number",
                        "description": "The y-coordinate of the node.",
                        "minimum": -1000000,
                        "maximum": 1000000,
                        "x-go-type": "float64"
                      }
                    }
                  },
                  "bodyText": {
                    "type": "string",
                    "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                    "maxLength": 500
                  },
                  "bodyTextWrap": {
                    "type": "string",
                    "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                    "enum": [
                      "none",
                      "wrap",
                      "ellipsis"
                    ]
                  },
                  "bodyTextMaxWidth": {
                    "type": "string",
                    "description": "The maximum width for wrapping text in the node.",
                    "maxLength": 50
                  },
                  "bodyTextOpacity": {
                    "type": "number",
                    "description": "The opacity of the node's body text, including its outline.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "bodyTextBackgroundColor": {
                    "type": "string",
                    "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "bodyTextFontSize": {
                    "type": "number",
                    "description": "The size of the node's body text.",
                    "minimum": 0
                  },
                  "bodyTextColor": {
                    "type": "string",
                    "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "bodyTextFontWeight": {
                    "type": "string",
                    "description": "A CSS font weight to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "bodyTextHorizontalAlign": {
                    "type": "string",
                    "description": "A CSS horizontal alignment to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "bodyTextDecoration": {
                    "type": "string",
                    "description": "A CSS text decoration to be applied to the node's body text.",
                    "maxLength": 100
                  },
                  "bodyTextVerticalAlign": {
                    "type": "string",
                    "description": "A CSS vertical alignment to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "width": {
                    "type": "number",
                    "description": "The width of the node's body or the width of an edge's line.",
                    "minimum": 0
                  },
                  "height": {
                    "type": "number",
                    "description": "The height of the node's body",
                    "minimum": 0
                  },
                  "backgroundImage": {
                    "type": "string",
                    "format": "uri",
                    "description": "The URL that points to the image to show in the node.",
                    "maxLength": 2048
                  },
                  "backgroundColor": {
                    "type": "string",
                    "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "backgroundBlacken": {
                    "type": "number",
                    "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                    "maximum": 1,
                    "minimum": -1
                  },
                  "backgroundOpacity": {
                    "type": "number",
                    "description": "The opacity level of the node's background colour",
                    "maximum": 1,
                    "minimum": 0
                  },
                  "backgroundPositionX": {
                    "type": "string",
                    "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundPositionY": {
                    "type": "string",
                    "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundOffsetX": {
                    "type": "string",
                    "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundOffsetY": {
                    "type": "string",
                    "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundFit": {
                    "type": "string",
                    "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                    "enum": [
                      "none",
                      "contain",
                      "cover"
                    ]
                  },
                  "backgroundClip": {
                    "type": "string",
                    "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                    "enum": [
                      "none",
                      "node",
                      "node-border"
                    ]
                  },
                  "backgroundWidthRelativeTo": {
                    "type": "string",
                    "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                    "enum": [
                      "none",
                      "inner",
                      "outer"
                    ]
                  },
                  "backgroundHeightRelativeTo": {
                    "type": "string",
                    "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                    "enum": [
                      "none",
                      "inner",
                      "outer"
                    ]
                  },
                  "borderWidth": {
                    "type": "number",
                    "description": "The size of the node's border.",
                    "minimum": 0
                  },
                  "borderStyle": {
                    "type": "string",
                    "description": "The style of the node's border",
                    "enum": [
                      "solid",
                      "dotted",
                      "dashed",
                      "double"
                    ]
                  },
                  "borderColor": {
                    "type": "string",
                    "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "borderOpacity": {
                    "type": "number",
                    "description": "The opacity of the node's border",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "padding": {
                    "type": "number",
                    "description": "The amount of padding around all sides of the node.",
                    "minimum": 0
                  },
                  "textHalign": {
                    "type": "string",
                    "description": "The horizontal alignment of a node's label",
                    "enum": [
                      "left",
                      "center",
                      "right"
                    ]
                  },
                  "textValign": {
                    "type": "string",
                    "description": "The vertical alignment of a node's label",
                    "enum": [
                      "top",
                      "center",
                      "bottom"
                    ]
                  },
                  "ghost": {
                    "type": "string",
                    "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                    "default": "no",
                    "enum": [
                      "yes",
                      "no"
                    ]
                  },
                  "activeBgColor": {
                    "type": "string",
                    "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "activeBgOpacity": {
                    "type": "string",
                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                    "maxLength": 50
                  },
                  "activeBgSize": {
                    "type": "string",
                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                    "maxLength": 50
                  },
                  "selectionBoxColor": {
                    "type": "string",
                    "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "selectionBoxBorderWidth": {
                    "type": "number",
                    "description": "The size of the border on the selection box. Selector needs to be *core*",
                    "minimum": 0
                  },
                  "selectionBoxOpacity": {
                    "type": "number",
                    "description": "The opacity of the selection box. Selector needs to be *core*",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "outsideTextureBgColor": {
                    "type": "string",
                    "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "outsideTextureBgOpacity": {
                    "type": "number",
                    "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "shapePolygonPoints": {
                    "type": "string",
                    "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                    "maxLength": 2000
                  },
                  "menuBackgroundColor": {
                    "type": "string",
                    "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "menuBackgroundOpacity": {
                    "type": "number",
                    "description": "The opacity of the background of the component menu.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "menuForgroundColor": {
                    "type": "string",
                    "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  }
                }
              }
            ]
          },
          "status": {
            "x-oapi-codegen-extra-tags": {
              "db": "status"
            },
            "x-order": 10,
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
          "transitionMap": {
            "type": "object",
            "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
            "additionalProperties": {
              "type": "array",
              "items": {
                "type": "object",
                "additionalProperties": false,
                "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                "required": [
                  "nextState"
                ],
                "properties": {
                  "nextState": {
                    "type": "string",
                    "description": "Connection Status Value",
                    "x-go-name": "ConnectionStatusValue",
                    "enum": [
                      "discovered",
                      "registered",
                      "connected",
                      "ignored",
                      "maintenance",
                      "disconnected",
                      "deleted",
                      "not found"
                    ],
                    "x-order": 1
                  },
                  "description": {
                    "type": "string",
                    "description": "Human-readable explanation of when or why this transition occurs.",
                    "maxLength": 1000,
                    "x-oapi-codegen-extra-tags": {
                      "json": "description,omitempty"
                    },
                    "x-order": 2
                  }
                }
              }
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "type:bytes;serializer:json",
              "db": "-",
              "json": "transitionMap,omitempty"
            },
            "x-order": 18
          },
          "owner": {
            "x-go-name": "Owner",
            "x-oapi-codegen-extra-tags": {
              "db": "owner",
              "json": "owner"
            },
            "x-order": 11,
            "description": "User ID who owns this connection",
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "description": "Timestamp when the connection was created.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "json": "createdAt"
            },
            "x-order": 12,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the connection was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "json": "updatedAt"
            },
            "x-order": 13,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the connection was soft-deleted, if applicable.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "json": "deletedAt"
            },
            "x-order": 14,
            "x-go-type": "meshcore.NullTime",
            "x-go-type-import": {
              "name": "meshcore",
              "path": "github.com/meshery/schemas/models/core"
            },
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type-skip-optional-pointer": true
          },
          "organizationId": {
            "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
            "x-go-name": "OrganizationID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id",
              "json": "organizationId"
            },
            "x-order": 19,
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
              "x-go-type": "*environmentv1beta3.Environment",
              "x-go-type-import": {
                "path": "github.com/meshery/schemas/models/v1beta3/environment",
                "name": "environmentv1beta3"
              },
              "$id": "https://schemas.meshery.io/environment.yaml",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Environment",
              "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
              "additionalProperties": false,
              "type": "object",
              "example": {
                "id": "00000000-0000-0000-0000-000000000000",
                "schemaVersion": "environments.meshery.io/v1beta3",
                "name": "Production Environment",
                "description": "Connections and credentials for the production cluster.",
                "purpose": "user",
                "organizationId": "00000000-0000-0000-0000-000000000000",
                "owner": "00000000-0000-0000-0000-000000000000",
                "createdAt": "0001-01-01T00:00:00Z",
                "metadata": {},
                "updatedAt": "0001-01-01T00:00:00Z",
                "deletedAt": null
              },
              "required": [
                "id",
                "schemaVersion",
                "name",
                "description",
                "organizationId"
              ],
              "properties": {
                "id": {
                  "description": "ID",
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
                  "description": "Specifies the version of the schema to which the environment conforms.",
                  "x-order": 2,
                  "x-oapi-codegen-extra-tags": {
                    "json": "schemaVersion",
                    "db": "-",
                    "gorm": "-"
                  },
                  "default": "environments.meshery.io/v1beta3",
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
                    "json": "name"
                  },
                  "x-order": 3,
                  "type": "string",
                  "maxLength": 100,
                  "description": "Environment name"
                },
                "description": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "description",
                    "json": "description"
                  },
                  "x-order": 4,
                  "type": "string",
                  "maxLength": 1000,
                  "description": "Environment description"
                },
                "organizationId": {
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id",
                    "json": "organizationId"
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
                    "json": "owner"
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
                "createdAt": {
                  "description": "Timestamp when the environment was created.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "yaml": "created_at",
                    "json": "createdAt"
                  },
                  "x-order": 7,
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
                    "json": "metadata"
                  },
                  "x-order": 8,
                  "x-go-type": "core.Map",
                  "x-go-type-skip-optional-pointer": true,
                  "type": "object"
                },
                "updatedAt": {
                  "description": "Timestamp when the environment was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "yaml": "updated_at",
                    "json": "updatedAt"
                  },
                  "x-order": 9,
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                  "nullable": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "json": "deletedAt"
                  },
                  "x-go-type": "core.NullTime",
                  "x-go-import": "database/sql",
                  "x-order": 10,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "purpose": {
                  "type": "string",
                  "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                  "enum": [
                    "user",
                    "administrative"
                  ],
                  "x-enum-varnames": [
                    "EnvironmentPurposeUser",
                    "EnvironmentPurposeAdministrative"
                  ],
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "purpose",
                    "gorm": "not null;default:user",
                    "json": "purpose,omitempty"
                  },
                  "x-order": 11
                }
              }
            },
            "x-oapi-codegen-extra-tags": {
              "db": "-",
              "gorm": "-"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-order": 15
          },
          "schemaVersion": {
            "description": "Specifies the version of the schema used for the definition.",
            "x-order": 16,
            "x-oapi-codegen-extra-tags": {
              "db": "-",
              "gorm": "-"
            },
            "default": "connections.meshery.io/v1beta3",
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
      "CoreKind": {
        "type": "string",
        "description": "A core connection kind that receives bespoke, kind-specific handling in Meshery. The `kind` field itself remains an open-ended string; this names only the kinds with special behavior.",
        "x-go-name": "CoreKind",
        "x-ts-const": "CoreConnectionKinds",
        "x-ts-type": "CoreConnectionKind",
        "enum": [
          "meshery",
          "kubernetes",
          "prometheus",
          "grafana",
          "github"
        ],
        "x-enum-varnames": [
          "CoreKindMeshery",
          "CoreKindKubernetes",
          "CoreKindPrometheus",
          "CoreKindGrafana",
          "CoreKindGithub"
        ]
      },
      "DestinationKind": {
        "type": "string",
        "description": "A connection kind that names a publishing destination. A connection of this kind carries the destination's absolute https URL in `metadata.url` and references its secret through `credentialId`. The `kind` field itself remains an open-ended string.",
        "x-go-name": "DestinationKind",
        "x-ts-const": "DestinationConnectionKinds",
        "x-ts-type": "DestinationConnectionKind",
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
          "facebook"
        ],
        "x-enum-varnames": [
          "DestinationKindLinkedin",
          "DestinationKindX",
          "DestinationKindReddit",
          "DestinationKindHn",
          "DestinationKindSlack",
          "DestinationKindBluesky",
          "DestinationKindGithub",
          "DestinationKindBlog",
          "DestinationKindYoutube",
          "DestinationKindTiktok",
          "DestinationKindInstagram",
          "DestinationKindFacebook"
        ]
      },
      "ConnectionDefinition": {
        "description": "A connection definition is an uninitialized connection, authored per-model (in a model's `connections/` folder) and registered into the registry alongside components and relationships. It conforms to the connection schema; the dynamic, kind-specific shape is carried in `metadata`. The `model` association scopes the definition to its owning model.",
        "x-go-type": "ConnectionDefinition"
      },
      "ConnectionDefinitionPage": {
        "description": "Represents a page of connection definitions with meta information about the total count",
        "additionalProperties": false,
        "type": "object",
        "required": [
          "connectionDefinitions",
          "totalCount",
          "page",
          "pageSize"
        ],
        "properties": {
          "connectionDefinitions": {
            "type": "array",
            "description": "List of connection definitions on this page",
            "x-go-type": "[]*ConnectionDefinition",
            "items": {
              "description": "A connection definition is an uninitialized connection, authored per-model (in a model's `connections/` folder) and registered into the registry alongside components and relationships. It conforms to the connection schema; the dynamic, kind-specific shape is carried in `metadata`. The `model` association scopes the definition to its owning model.",
              "x-go-type": "ConnectionDefinition"
            },
            "x-order": 1
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of connection definitions on all pages",
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount"
            },
            "x-order": 2,
            "minimum": 0
          },
          "page": {
            "type": "integer",
            "description": "Current page number",
            "x-order": 3,
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of elements per page",
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize"
            },
            "x-order": 4,
            "minimum": 1
          }
        }
      },
      "ConnectionDefinitionPayload": {
        "type": "object",
        "description": "Payload for registering (creating) or updating a connection definition. Contains only client-settable fields; server-generated fields such as createdAt, updatedAt, and deletedAt are excluded.",
        "required": [
          "name",
          "kind",
          "type",
          "subType",
          "status"
        ],
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "Existing connection definition ID for updates; omit on create.",
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "json": "id,omitempty"
            }
          },
          "schemaVersion": {
            "description": "Specifies the version of the schema the definition conforms to.",
            "default": "connections.meshery.io/v1beta3",
            "x-oapi-codegen-extra-tags": {
              "json": "schemaVersion,omitempty"
            },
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
            "description": "Connection definition name",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "json": "name"
            }
          },
          "description": {
            "type": "string",
            "description": "Human-readable description of the connection definition and its purpose.",
            "maxLength": 1000,
            "x-oapi-codegen-extra-tags": {
              "json": "description,omitempty"
            }
          },
          "url": {
            "type": "string",
            "format": "uri",
            "description": "URL of the remote resource connections of this kind point to.",
            "maxLength": 2048,
            "x-oapi-codegen-extra-tags": {
              "json": "url,omitempty"
            }
          },
          "kind": {
            "type": "string",
            "description": "Connection kind (e.g., kubernetes, prometheus, grafana)",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "json": "kind"
            }
          },
          "type": {
            "type": "string",
            "description": "Connection type (platform, telemetry, collaboration)",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "json": "type"
            }
          },
          "subType": {
            "type": "string",
            "description": "Connection sub-type (cloud, identity, metrics, chat, git, orchestration)",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "json": "subType"
            }
          },
          "status": {
            "type": "string",
            "description": "Connection Status Value",
            "x-go-name": "ConnectionStatusValue",
            "enum": [
              "discovered",
              "registered",
              "connected",
              "ignored",
              "maintenance",
              "disconnected",
              "deleted",
              "not found"
            ],
            "x-oapi-codegen-extra-tags": {
              "json": "status"
            }
          },
          "modelReference": {
            "x-go-type": "modelv1beta1.ModelReference",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta1/model",
              "name": "modelv1beta1"
            },
            "description": "Reference to the registered model that owns this connection definition.",
            "x-oapi-codegen-extra-tags": {
              "json": "modelReference,omitempty"
            },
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
            }
          },
          "metadata": {
            "type": "object",
            "description": "Kind-specific connection metadata",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "metadata"
            }
          },
          "credentialSchema": {
            "type": "object",
            "description": "Schema for the credential associated with connections of this kind.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "credentialSchema"
            }
          },
          "connectionSchema": {
            "type": "object",
            "description": "Schema for connections of this kind.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "connectionSchema"
            }
          },
          "styles": {
            "x-go-type": "core.ComponentStyles",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
            "x-oapi-codegen-extra-tags": {
              "json": "styles,omitempty"
            },
            "type": "object",
            "required": [
              "shape",
              "primaryColor",
              "svgColor",
              "svgWhite",
              "svgComplete"
            ],
            "allOf": [
              {
                "type": "object",
                "description": "Common styles for all entities",
                "additionalProperties": true,
                "required": [
                  "primaryColor",
                  "svgColor",
                  "svgWhite",
                  "svgComplete"
                ],
                "properties": {
                  "primaryColor": {
                    "type": "string",
                    "description": "Primary color of the component used for UI representation.",
                    "maxLength": 500
                  },
                  "secondaryColor": {
                    "type": "string",
                    "description": "Secondary color of the entity used for UI representation.",
                    "maxLength": 500
                  },
                  "svgWhite": {
                    "type": "string",
                    "description": "White SVG of the entity used for UI representation on dark background.",
                    "maxLength": 500
                  },
                  "svgColor": {
                    "type": "string",
                    "description": "Colored SVG of the entity used for UI representation on light background.",
                    "maxLength": 500
                  },
                  "svgComplete": {
                    "type": "string",
                    "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                    "maxLength": 500
                  },
                  "color": {
                    "type": "string",
                    "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 500
                  },
                  "textOpacity": {
                    "type": "number",
                    "description": "The opacity of the label text, including its outline.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "fontFamily": {
                    "type": "string",
                    "description": "A comma-separated list of font names to use on the label text.",
                    "maxLength": 500
                  },
                  "fontSize": {
                    "type": "string",
                    "description": "The size of the label text.",
                    "maxLength": 500
                  },
                  "fontStyle": {
                    "type": "string",
                    "description": "A CSS font style to be applied to the label text.",
                    "maxLength": 500
                  },
                  "fontWeight": {
                    "type": "string",
                    "description": "A CSS font weight to be applied to the label text.",
                    "maxLength": 500
                  },
                  "textTransform": {
                    "type": "string",
                    "description": "A transformation to apply to the label text",
                    "enum": [
                      "none",
                      "uppercase",
                      "lowercase"
                    ]
                  },
                  "opacity": {
                    "type": "number",
                    "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "zIndex": {
                    "type": "integer",
                    "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                    "minimum": 0
                  },
                  "label": {
                    "type": "string",
                    "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                    "maxLength": 500
                  },
                  "animation": {
                    "type": "object",
                    "description": "The animation to apply to the element. example ripple,bounce,etc"
                  }
                }
              },
              {
                "type": "object",
                "properties": {
                  "shape": {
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
                  },
                  "position": {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "x",
                      "y"
                    ],
                    "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                    "properties": {
                      "x": {
                        "type": "number",
                        "description": "The x-coordinate of the node.",
                        "minimum": -1000000,
                        "maximum": 1000000,
                        "x-go-type": "float64"
                      },
                      "y": {
                        "type": "number",
                        "description": "The y-coordinate of the node.",
                        "minimum": -1000000,
                        "maximum": 1000000,
                        "x-go-type": "float64"
                      }
                    }
                  },
                  "bodyText": {
                    "type": "string",
                    "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                    "maxLength": 500
                  },
                  "bodyTextWrap": {
                    "type": "string",
                    "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                    "enum": [
                      "none",
                      "wrap",
                      "ellipsis"
                    ]
                  },
                  "bodyTextMaxWidth": {
                    "type": "string",
                    "description": "The maximum width for wrapping text in the node.",
                    "maxLength": 50
                  },
                  "bodyTextOpacity": {
                    "type": "number",
                    "description": "The opacity of the node's body text, including its outline.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "bodyTextBackgroundColor": {
                    "type": "string",
                    "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "bodyTextFontSize": {
                    "type": "number",
                    "description": "The size of the node's body text.",
                    "minimum": 0
                  },
                  "bodyTextColor": {
                    "type": "string",
                    "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "bodyTextFontWeight": {
                    "type": "string",
                    "description": "A CSS font weight to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "bodyTextHorizontalAlign": {
                    "type": "string",
                    "description": "A CSS horizontal alignment to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "bodyTextDecoration": {
                    "type": "string",
                    "description": "A CSS text decoration to be applied to the node's body text.",
                    "maxLength": 100
                  },
                  "bodyTextVerticalAlign": {
                    "type": "string",
                    "description": "A CSS vertical alignment to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "width": {
                    "type": "number",
                    "description": "The width of the node's body or the width of an edge's line.",
                    "minimum": 0
                  },
                  "height": {
                    "type": "number",
                    "description": "The height of the node's body",
                    "minimum": 0
                  },
                  "backgroundImage": {
                    "type": "string",
                    "format": "uri",
                    "description": "The URL that points to the image to show in the node.",
                    "maxLength": 2048
                  },
                  "backgroundColor": {
                    "type": "string",
                    "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "backgroundBlacken": {
                    "type": "number",
                    "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                    "maximum": 1,
                    "minimum": -1
                  },
                  "backgroundOpacity": {
                    "type": "number",
                    "description": "The opacity level of the node's background colour",
                    "maximum": 1,
                    "minimum": 0
                  },
                  "backgroundPositionX": {
                    "type": "string",
                    "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundPositionY": {
                    "type": "string",
                    "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundOffsetX": {
                    "type": "string",
                    "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundOffsetY": {
                    "type": "string",
                    "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundFit": {
                    "type": "string",
                    "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                    "enum": [
                      "none",
                      "contain",
                      "cover"
                    ]
                  },
                  "backgroundClip": {
                    "type": "string",
                    "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                    "enum": [
                      "none",
                      "node",
                      "node-border"
                    ]
                  },
                  "backgroundWidthRelativeTo": {
                    "type": "string",
                    "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                    "enum": [
                      "none",
                      "inner",
                      "outer"
                    ]
                  },
                  "backgroundHeightRelativeTo": {
                    "type": "string",
                    "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                    "enum": [
                      "none",
                      "inner",
                      "outer"
                    ]
                  },
                  "borderWidth": {
                    "type": "number",
                    "description": "The size of the node's border.",
                    "minimum": 0
                  },
                  "borderStyle": {
                    "type": "string",
                    "description": "The style of the node's border",
                    "enum": [
                      "solid",
                      "dotted",
                      "dashed",
                      "double"
                    ]
                  },
                  "borderColor": {
                    "type": "string",
                    "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "borderOpacity": {
                    "type": "number",
                    "description": "The opacity of the node's border",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "padding": {
                    "type": "number",
                    "description": "The amount of padding around all sides of the node.",
                    "minimum": 0
                  },
                  "textHalign": {
                    "type": "string",
                    "description": "The horizontal alignment of a node's label",
                    "enum": [
                      "left",
                      "center",
                      "right"
                    ]
                  },
                  "textValign": {
                    "type": "string",
                    "description": "The vertical alignment of a node's label",
                    "enum": [
                      "top",
                      "center",
                      "bottom"
                    ]
                  },
                  "ghost": {
                    "type": "string",
                    "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                    "default": "no",
                    "enum": [
                      "yes",
                      "no"
                    ]
                  },
                  "activeBgColor": {
                    "type": "string",
                    "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "activeBgOpacity": {
                    "type": "string",
                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                    "maxLength": 50
                  },
                  "activeBgSize": {
                    "type": "string",
                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                    "maxLength": 50
                  },
                  "selectionBoxColor": {
                    "type": "string",
                    "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "selectionBoxBorderWidth": {
                    "type": "number",
                    "description": "The size of the border on the selection box. Selector needs to be *core*",
                    "minimum": 0
                  },
                  "selectionBoxOpacity": {
                    "type": "number",
                    "description": "The opacity of the selection box. Selector needs to be *core*",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "outsideTextureBgColor": {
                    "type": "string",
                    "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "outsideTextureBgOpacity": {
                    "type": "number",
                    "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "shapePolygonPoints": {
                    "type": "string",
                    "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                    "maxLength": 2000
                  },
                  "menuBackgroundColor": {
                    "type": "string",
                    "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "menuBackgroundOpacity": {
                    "type": "number",
                    "description": "The opacity of the background of the component menu.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "menuForgroundColor": {
                    "type": "string",
                    "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  }
                }
              }
            ]
          },
          "transitionMap": {
            "type": "object",
            "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status.",
            "additionalProperties": {
              "type": "array",
              "items": {
                "type": "object",
                "additionalProperties": false,
                "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                "required": [
                  "nextState"
                ],
                "properties": {
                  "nextState": {
                    "type": "string",
                    "description": "Connection Status Value",
                    "x-go-name": "ConnectionStatusValue",
                    "enum": [
                      "discovered",
                      "registered",
                      "connected",
                      "ignored",
                      "maintenance",
                      "disconnected",
                      "deleted",
                      "not found"
                    ],
                    "x-order": 1
                  },
                  "description": {
                    "type": "string",
                    "description": "Human-readable explanation of when or why this transition occurs.",
                    "maxLength": 1000,
                    "x-oapi-codegen-extra-tags": {
                      "json": "description,omitempty"
                    },
                    "x-order": 2
                  }
                }
              }
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "transitionMap,omitempty"
            }
          }
        }
      },
      "ConnectionSummary": {
        "type": "object",
        "description": "Member-visible summary of a connection. Carries no credential, URL, description or metadata other than `lastSeenAt`.\n",
        "additionalProperties": false,
        "required": [
          "id",
          "name",
          "kind",
          "status",
          "organizationId"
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
            "x-order": 1
          },
          "name": {
            "type": "string",
            "description": "Connection name.",
            "maxLength": 255,
            "x-order": 2
          },
          "kind": {
            "type": "string",
            "description": "Connection kind, for example `desktop`.",
            "maxLength": 255,
            "x-order": 3
          },
          "owner": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "owner,omitempty"
            },
            "x-order": 4
          },
          "status": {
            "type": "string",
            "description": "Connection status as read, for example `connected` or `disconnected`.",
            "maxLength": 255,
            "x-order": 5
          },
          "lastSeenAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time of the connection's last heartbeat (`metadata.lastSeenAt`). Null when it never sent one.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-order": 6
          },
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "readOnly": true,
            "x-go-name": "OrganizationID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "organizationId"
            },
            "x-order": 7
          }
        }
      },
      "ConnectionSummaryPage": {
        "type": "object",
        "description": "Page of connection summaries.",
        "additionalProperties": false,
        "required": [
          "connections",
          "totalCount",
          "page",
          "pageSize"
        ],
        "properties": {
          "connections": {
            "type": "array",
            "description": "Connection summaries on this page.",
            "items": {
              "x-go-type": "ConnectionSummary",
              "type": "object",
              "description": "Member-visible summary of a connection. Carries no credential, URL, description or metadata other than `lastSeenAt`.\n",
              "additionalProperties": false,
              "required": [
                "id",
                "name",
                "kind",
                "status",
                "organizationId"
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
                  "x-order": 1
                },
                "name": {
                  "type": "string",
                  "description": "Connection name.",
                  "maxLength": 255,
                  "x-order": 2
                },
                "kind": {
                  "type": "string",
                  "description": "Connection kind, for example `desktop`.",
                  "maxLength": 255,
                  "x-order": 3
                },
                "owner": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "json": "owner,omitempty"
                  },
                  "x-order": 4
                },
                "status": {
                  "type": "string",
                  "description": "Connection status as read, for example `connected` or `disconnected`.",
                  "maxLength": 255,
                  "x-order": 5
                },
                "lastSeenAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time of the connection's last heartbeat (`metadata.lastSeenAt`). Null when it never sent one.",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-order": 6
                },
                "organizationId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "readOnly": true,
                  "x-go-name": "OrganizationID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "organizationId"
                  },
                  "x-order": 7
                }
              }
            },
            "x-order": 1
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of connections on all pages.",
            "minimum": 0,
            "x-order": 2
          },
          "page": {
            "type": "integer",
            "description": "Current page number.",
            "minimum": 0,
            "x-order": 3
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of elements per page.",
            "minimum": 1,
            "x-order": 4
          }
        }
      },
      "ConnectionPage": {
        "description": "Represents a page of connections with meta information about connections count",
        "additionalProperties": false,
        "type": "object",
        "required": [
          "connections",
          "totalCount",
          "page",
          "pageSize"
        ],
        "properties": {
          "connections": {
            "type": "array",
            "description": "List of connections on this page",
            "x-go-type": "[]*Connection",
            "items": {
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
                "status",
                "organizationId"
              ],
              "properties": {
                "id": {
                  "description": "Connection ID",
                  "x-order": 1,
                  "x-go-name": "ID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "id"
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
                    "db": "name"
                  },
                  "x-order": 2,
                  "type": "string",
                  "description": "Connection Name",
                  "minLength": 1,
                  "maxLength": 255
                },
                "description": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "description",
                    "json": "description,omitempty"
                  },
                  "x-order": 3,
                  "type": "string",
                  "description": "Human-readable description of the connection and its purpose.",
                  "maxLength": 1000
                },
                "url": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "url",
                    "json": "url,omitempty"
                  },
                  "x-order": 4,
                  "type": "string",
                  "format": "uri",
                  "description": "URL of the remote resource this connection points to (e.g. the Helm repository URL, the Kubernetes API server endpoint, the Grafana instance URL).",
                  "maxLength": 2048
                },
                "credentialId": {
                  "x-go-name": "CredentialID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "credential_id",
                    "json": "credentialId"
                  },
                  "x-order": 5,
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
                    "gorm": "column:type",
                    "json": "type",
                    "yaml": "type"
                  },
                  "x-go-name": "ConnectionType",
                  "x-order": 6,
                  "type": "string",
                  "description": "Connection Type (platform, telemetry, collaboration)",
                  "maxLength": 255
                },
                "subType": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "sub_type",
                    "json": "subType"
                  },
                  "x-order": 7,
                  "type": "string",
                  "description": "Connection Subtype (cloud, identity, metrics, chat, git, orchestration)",
                  "maxLength": 255
                },
                "kind": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 8,
                  "type": "string",
                  "description": "Connection Kind (meshery, kubernetes, prometheus, grafana, gke, aws, azure, slack, github, desktop)",
                  "maxLength": 255
                },
                "modelReference": {
                  "x-go-type": "modelv1beta1.ModelReference",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta1/model",
                    "name": "modelv1beta1"
                  },
                  "x-order": 8,
                  "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "model_reference",
                    "db": "model_reference",
                    "json": "modelReference",
                    "yaml": "modelReference"
                  },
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
                  }
                },
                "metadata": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "metadata"
                  },
                  "x-order": 9,
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "type": "object",
                  "description": "Additional connection metadata"
                },
                "credentialSchema": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "credential_schema"
                  },
                  "x-order": 9,
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "type": "object",
                  "description": "Schema for the credential Associated with the connection"
                },
                "connectionSchema": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "connection_schema"
                  },
                  "x-order": 9,
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "type": "object",
                  "description": "Schema for the connection"
                },
                "styles": {
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "type:bytes;serializer:json",
                    "db": "-",
                    "yaml": "styles",
                    "json": "styles"
                  },
                  "x-go-type": "core.ComponentStyles",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-order": 17,
                  "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
                  "type": "object",
                  "required": [
                    "shape",
                    "primaryColor",
                    "svgColor",
                    "svgWhite",
                    "svgComplete"
                  ],
                  "allOf": [
                    {
                      "type": "object",
                      "description": "Common styles for all entities",
                      "additionalProperties": true,
                      "required": [
                        "primaryColor",
                        "svgColor",
                        "svgWhite",
                        "svgComplete"
                      ],
                      "properties": {
                        "primaryColor": {
                          "type": "string",
                          "description": "Primary color of the component used for UI representation.",
                          "maxLength": 500
                        },
                        "secondaryColor": {
                          "type": "string",
                          "description": "Secondary color of the entity used for UI representation.",
                          "maxLength": 500
                        },
                        "svgWhite": {
                          "type": "string",
                          "description": "White SVG of the entity used for UI representation on dark background.",
                          "maxLength": 500
                        },
                        "svgColor": {
                          "type": "string",
                          "description": "Colored SVG of the entity used for UI representation on light background.",
                          "maxLength": 500
                        },
                        "svgComplete": {
                          "type": "string",
                          "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                          "maxLength": 500
                        },
                        "color": {
                          "type": "string",
                          "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 500
                        },
                        "textOpacity": {
                          "type": "number",
                          "description": "The opacity of the label text, including its outline.",
                          "minimum": 0,
                          "maximum": 1
                        },
                        "fontFamily": {
                          "type": "string",
                          "description": "A comma-separated list of font names to use on the label text.",
                          "maxLength": 500
                        },
                        "fontSize": {
                          "type": "string",
                          "description": "The size of the label text.",
                          "maxLength": 500
                        },
                        "fontStyle": {
                          "type": "string",
                          "description": "A CSS font style to be applied to the label text.",
                          "maxLength": 500
                        },
                        "fontWeight": {
                          "type": "string",
                          "description": "A CSS font weight to be applied to the label text.",
                          "maxLength": 500
                        },
                        "textTransform": {
                          "type": "string",
                          "description": "A transformation to apply to the label text",
                          "enum": [
                            "none",
                            "uppercase",
                            "lowercase"
                          ]
                        },
                        "opacity": {
                          "type": "number",
                          "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                          "minimum": 0,
                          "maximum": 1
                        },
                        "zIndex": {
                          "type": "integer",
                          "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                          "minimum": 0
                        },
                        "label": {
                          "type": "string",
                          "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                          "maxLength": 500
                        },
                        "animation": {
                          "type": "object",
                          "description": "The animation to apply to the element. example ripple,bounce,etc"
                        }
                      }
                    },
                    {
                      "type": "object",
                      "properties": {
                        "shape": {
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
                        },
                        "position": {
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "x",
                            "y"
                          ],
                          "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                          "properties": {
                            "x": {
                              "type": "number",
                              "description": "The x-coordinate of the node.",
                              "minimum": -1000000,
                              "maximum": 1000000,
                              "x-go-type": "float64"
                            },
                            "y": {
                              "type": "number",
                              "description": "The y-coordinate of the node.",
                              "minimum": -1000000,
                              "maximum": 1000000,
                              "x-go-type": "float64"
                            }
                          }
                        },
                        "bodyText": {
                          "type": "string",
                          "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                          "maxLength": 500
                        },
                        "bodyTextWrap": {
                          "type": "string",
                          "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                          "enum": [
                            "none",
                            "wrap",
                            "ellipsis"
                          ]
                        },
                        "bodyTextMaxWidth": {
                          "type": "string",
                          "description": "The maximum width for wrapping text in the node.",
                          "maxLength": 50
                        },
                        "bodyTextOpacity": {
                          "type": "number",
                          "description": "The opacity of the node's body text, including its outline.",
                          "minimum": 0,
                          "maximum": 1
                        },
                        "bodyTextBackgroundColor": {
                          "type": "string",
                          "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "bodyTextFontSize": {
                          "type": "number",
                          "description": "The size of the node's body text.",
                          "minimum": 0
                        },
                        "bodyTextColor": {
                          "type": "string",
                          "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "bodyTextFontWeight": {
                          "type": "string",
                          "description": "A CSS font weight to be applied to the node's body text.",
                          "maxLength": 50
                        },
                        "bodyTextHorizontalAlign": {
                          "type": "string",
                          "description": "A CSS horizontal alignment to be applied to the node's body text.",
                          "maxLength": 50
                        },
                        "bodyTextDecoration": {
                          "type": "string",
                          "description": "A CSS text decoration to be applied to the node's body text.",
                          "maxLength": 100
                        },
                        "bodyTextVerticalAlign": {
                          "type": "string",
                          "description": "A CSS vertical alignment to be applied to the node's body text.",
                          "maxLength": 50
                        },
                        "width": {
                          "type": "number",
                          "description": "The width of the node's body or the width of an edge's line.",
                          "minimum": 0
                        },
                        "height": {
                          "type": "number",
                          "description": "The height of the node's body",
                          "minimum": 0
                        },
                        "backgroundImage": {
                          "type": "string",
                          "format": "uri",
                          "description": "The URL that points to the image to show in the node.",
                          "maxLength": 2048
                        },
                        "backgroundColor": {
                          "type": "string",
                          "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "backgroundBlacken": {
                          "type": "number",
                          "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                          "maximum": 1,
                          "minimum": -1
                        },
                        "backgroundOpacity": {
                          "type": "number",
                          "description": "The opacity level of the node's background colour",
                          "maximum": 1,
                          "minimum": 0
                        },
                        "backgroundPositionX": {
                          "type": "string",
                          "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                          "maxLength": 50
                        },
                        "backgroundPositionY": {
                          "type": "string",
                          "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                          "maxLength": 50
                        },
                        "backgroundOffsetX": {
                          "type": "string",
                          "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                          "maxLength": 50
                        },
                        "backgroundOffsetY": {
                          "type": "string",
                          "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                          "maxLength": 50
                        },
                        "backgroundFit": {
                          "type": "string",
                          "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                          "enum": [
                            "none",
                            "contain",
                            "cover"
                          ]
                        },
                        "backgroundClip": {
                          "type": "string",
                          "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                          "enum": [
                            "none",
                            "node",
                            "node-border"
                          ]
                        },
                        "backgroundWidthRelativeTo": {
                          "type": "string",
                          "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                          "enum": [
                            "none",
                            "inner",
                            "outer"
                          ]
                        },
                        "backgroundHeightRelativeTo": {
                          "type": "string",
                          "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                          "enum": [
                            "none",
                            "inner",
                            "outer"
                          ]
                        },
                        "borderWidth": {
                          "type": "number",
                          "description": "The size of the node's border.",
                          "minimum": 0
                        },
                        "borderStyle": {
                          "type": "string",
                          "description": "The style of the node's border",
                          "enum": [
                            "solid",
                            "dotted",
                            "dashed",
                            "double"
                          ]
                        },
                        "borderColor": {
                          "type": "string",
                          "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "borderOpacity": {
                          "type": "number",
                          "description": "The opacity of the node's border",
                          "minimum": 0,
                          "maximum": 1
                        },
                        "padding": {
                          "type": "number",
                          "description": "The amount of padding around all sides of the node.",
                          "minimum": 0
                        },
                        "textHalign": {
                          "type": "string",
                          "description": "The horizontal alignment of a node's label",
                          "enum": [
                            "left",
                            "center",
                            "right"
                          ]
                        },
                        "textValign": {
                          "type": "string",
                          "description": "The vertical alignment of a node's label",
                          "enum": [
                            "top",
                            "center",
                            "bottom"
                          ]
                        },
                        "ghost": {
                          "type": "string",
                          "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                          "default": "no",
                          "enum": [
                            "yes",
                            "no"
                          ]
                        },
                        "activeBgColor": {
                          "type": "string",
                          "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "activeBgOpacity": {
                          "type": "string",
                          "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                          "maxLength": 50
                        },
                        "activeBgSize": {
                          "type": "string",
                          "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                          "maxLength": 50
                        },
                        "selectionBoxColor": {
                          "type": "string",
                          "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "selectionBoxBorderWidth": {
                          "type": "number",
                          "description": "The size of the border on the selection box. Selector needs to be *core*",
                          "minimum": 0
                        },
                        "selectionBoxOpacity": {
                          "type": "number",
                          "description": "The opacity of the selection box. Selector needs to be *core*",
                          "minimum": 0,
                          "maximum": 1
                        },
                        "outsideTextureBgColor": {
                          "type": "string",
                          "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "outsideTextureBgOpacity": {
                          "type": "number",
                          "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                          "minimum": 0,
                          "maximum": 1
                        },
                        "shapePolygonPoints": {
                          "type": "string",
                          "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                          "maxLength": 2000
                        },
                        "menuBackgroundColor": {
                          "type": "string",
                          "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        },
                        "menuBackgroundOpacity": {
                          "type": "number",
                          "description": "The opacity of the background of the component menu.",
                          "minimum": 0,
                          "maximum": 1
                        },
                        "menuForgroundColor": {
                          "type": "string",
                          "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                          "maxLength": 100
                        }
                      }
                    }
                  ]
                },
                "status": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "status"
                  },
                  "x-order": 10,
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
                "transitionMap": {
                  "type": "object",
                  "description": "Map describing the connection state machine. Each key is a current connection status and its value is the list of states the connection may transition to from that status, along with a description of each transition.",
                  "additionalProperties": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "additionalProperties": false,
                      "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
                      "required": [
                        "nextState"
                      ],
                      "properties": {
                        "nextState": {
                          "type": "string",
                          "description": "Connection Status Value",
                          "x-go-name": "ConnectionStatusValue",
                          "enum": [
                            "discovered",
                            "registered",
                            "connected",
                            "ignored",
                            "maintenance",
                            "disconnected",
                            "deleted",
                            "not found"
                          ],
                          "x-order": 1
                        },
                        "description": {
                          "type": "string",
                          "description": "Human-readable explanation of when or why this transition occurs.",
                          "maxLength": 1000,
                          "x-oapi-codegen-extra-tags": {
                            "json": "description,omitempty"
                          },
                          "x-order": 2
                        }
                      }
                    }
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "type:bytes;serializer:json",
                    "db": "-",
                    "json": "transitionMap,omitempty"
                  },
                  "x-order": 18
                },
                "owner": {
                  "x-go-name": "Owner",
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner",
                    "json": "owner"
                  },
                  "x-order": 11,
                  "description": "User ID who owns this connection",
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the connection was created.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "json": "createdAt"
                  },
                  "x-order": 12,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the connection was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "json": "updatedAt"
                  },
                  "x-order": 13,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the connection was soft-deleted, if applicable.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "json": "deletedAt"
                  },
                  "x-order": 14,
                  "x-go-type": "meshcore.NullTime",
                  "x-go-type-import": {
                    "name": "meshcore",
                    "path": "github.com/meshery/schemas/models/core"
                  },
                  "type": "string",
                  "format": "date-time",
                  "nullable": true,
                  "x-go-type-skip-optional-pointer": true
                },
                "organizationId": {
                  "description": "The organization the connection belongs to. The server sets it from the session organization (`X-Current-Orgid`, or the caller's selected organization when that header is absent) when the connection is registered, and keeps it on later updates. Never accepted from clients on connection write payloads. Not marked readOnly: `RegistrantData` inlines this entity into registry registration requests, and readOnly there drops the connection field from the generated RTK client. A value sent on that inlined connection is ignored. With the owner and `metadata.installationId`, it is the deduplication key for `desktop` connections.\n",
                  "x-go-name": "OrganizationID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id",
                    "json": "organizationId"
                  },
                  "x-order": 19,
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
                    "x-go-type": "*environmentv1beta3.Environment",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/environment",
                      "name": "environmentv1beta3"
                    },
                    "$id": "https://schemas.meshery.io/environment.yaml",
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Environment",
                    "description": "Environments allow you to logically group related Connections and their associated Credentials. Learn more at https://docs.meshery.io/concepts/logical/environments",
                    "additionalProperties": false,
                    "type": "object",
                    "example": {
                      "id": "00000000-0000-0000-0000-000000000000",
                      "schemaVersion": "environments.meshery.io/v1beta3",
                      "name": "Production Environment",
                      "description": "Connections and credentials for the production cluster.",
                      "purpose": "user",
                      "organizationId": "00000000-0000-0000-0000-000000000000",
                      "owner": "00000000-0000-0000-0000-000000000000",
                      "createdAt": "0001-01-01T00:00:00Z",
                      "metadata": {},
                      "updatedAt": "0001-01-01T00:00:00Z",
                      "deletedAt": null
                    },
                    "required": [
                      "id",
                      "schemaVersion",
                      "name",
                      "description",
                      "organizationId"
                    ],
                    "properties": {
                      "id": {
                        "description": "ID",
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
                        "description": "Specifies the version of the schema to which the environment conforms.",
                        "x-order": 2,
                        "x-oapi-codegen-extra-tags": {
                          "json": "schemaVersion",
                          "db": "-",
                          "gorm": "-"
                        },
                        "default": "environments.meshery.io/v1beta3",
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
                          "json": "name"
                        },
                        "x-order": 3,
                        "type": "string",
                        "maxLength": 100,
                        "description": "Environment name"
                      },
                      "description": {
                        "x-oapi-codegen-extra-tags": {
                          "db": "description",
                          "json": "description"
                        },
                        "x-order": 4,
                        "type": "string",
                        "maxLength": 1000,
                        "description": "Environment description"
                      },
                      "organizationId": {
                        "x-go-name": "OrganizationID",
                        "x-oapi-codegen-extra-tags": {
                          "db": "organization_id",
                          "json": "organizationId"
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
                          "json": "owner"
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
                      "createdAt": {
                        "description": "Timestamp when the environment was created.",
                        "x-oapi-codegen-extra-tags": {
                          "db": "created_at",
                          "yaml": "created_at",
                          "json": "createdAt"
                        },
                        "x-order": 7,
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
                          "json": "metadata"
                        },
                        "x-order": 8,
                        "x-go-type": "core.Map",
                        "x-go-type-skip-optional-pointer": true,
                        "type": "object"
                      },
                      "updatedAt": {
                        "description": "Timestamp when the environment was last updated.",
                        "x-oapi-codegen-extra-tags": {
                          "db": "updated_at",
                          "yaml": "updated_at",
                          "json": "updatedAt"
                        },
                        "x-order": 9,
                        "x-go-type": "time.Time",
                        "type": "string",
                        "format": "date-time",
                        "x-go-name": "UpdatedAt",
                        "x-go-type-skip-optional-pointer": true
                      },
                      "deletedAt": {
                        "description": "Timestamp when the environment was soft deleted. Null while the environment remains active.",
                        "nullable": true,
                        "x-oapi-codegen-extra-tags": {
                          "db": "deleted_at",
                          "json": "deletedAt"
                        },
                        "x-go-type": "core.NullTime",
                        "x-go-import": "database/sql",
                        "x-order": 10,
                        "type": "string",
                        "format": "date-time",
                        "x-go-type-skip-optional-pointer": true
                      },
                      "purpose": {
                        "type": "string",
                        "description": "What the environment exists for. `user` is an ordinary environment that people create to logically group Connections and their Credentials. `administrative` designates an environment the platform itself provisions to hold organization-level configuration, and which resolvers of that configuration therefore trust. Profiles are not environments: they are their own construct (`schemas/constructs/v1beta3/profile`, served at `/api/profiles` and assigned to workspaces under `/api/workspaces/{workspaceId}/profiles`).\n\nAbsent means `user`. Nothing may read an unset or unrecognised value as administrative: test for the administrative value explicitly rather than for \"not user\", so the property fails closed.\n\nAt most one live environment per organization may carry any single privileged purpose - `administrative`, and each privileged value a later version adds. Name those values explicitly wherever the rule is enforced, including the database index predicate: a \"not `user`\" test also matches the empty value that unmigrated rows and un-normalised writes read back as, which means ordinary. A resolver that selects an environment by purpose MUST fail closed when more than one live row matches: return an error rather than whichever row the database happened to return first.\n\nPrivileged values are server-owned and never client-settable. `EnvironmentPayload`, which every environment POST and PUT requestBody references, accepts only the non-privileged value `user`, and the create-or-edit form has no field for it, so the environment create and update endpoints cannot designate an environment administrative. That restriction is a codegen guarantee, never access control: the registrant connection inlines the full environment entity, so `registerRegistryComponent` and `registerRegistryRelationship` do carry `purpose` in a request type and consumers MUST refuse it on input there too. Whatever surface a value arrives on, every consumer MUST assign this property only from server-side provisioning or a data migration. Permission to create an environment does not confer the ability to make one administrative.\n\nThe database index that enforces the uniqueness invariant, the migration path for environments that are administrative by naming convention today, and each consumer's obligations are specified in https://github.com/meshery/schemas/blob/master/docs/environment-purpose-contract.md.",
                        "enum": [
                          "user",
                          "administrative"
                        ],
                        "x-enum-varnames": [
                          "EnvironmentPurposeUser",
                          "EnvironmentPurposeAdministrative"
                        ],
                        "x-go-type-skip-optional-pointer": true,
                        "x-oapi-codegen-extra-tags": {
                          "db": "purpose",
                          "gorm": "not null;default:user",
                          "json": "purpose,omitempty"
                        },
                        "x-order": 11
                      }
                    }
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "-",
                    "gorm": "-"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-order": 15
                },
                "schemaVersion": {
                  "description": "Specifies the version of the schema used for the definition.",
                  "x-order": 16,
                  "x-oapi-codegen-extra-tags": {
                    "db": "-",
                    "gorm": "-"
                  },
                  "default": "connections.meshery.io/v1beta3",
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
            "x-order": 1
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of connections on all pages",
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount"
            },
            "x-order": 2,
            "minimum": 0
          },
          "page": {
            "type": "integer",
            "description": "Current page number",
            "x-order": 3,
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of elements per page",
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize"
            },
            "x-order": 4,
            "minimum": 1
          },
          "statusSummary": {
            "type": "object",
            "description": "Aggregate count of connections grouped by status",
            "additionalProperties": {
              "type": "integer"
            },
            "x-go-type": "map[ConnectionStatusValue]int",
            "x-oapi-codegen-extra-tags": {
              "json": "statusSummary,omitempty"
            },
            "x-order": 5
          }
        }
      },
      "DesktopInstallationId": {
        "type": "string",
        "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
        "minLength": 1,
        "maxLength": 255
      },
      "DesktopConnectionMetadata": {
        "type": "object",
        "description": "Metadata of a `desktop` connection: a desktop app install that registered itself on every connect to Cloud. Servers implementing this contract must validate `metadata` against this schema when a registration has kind `desktop`. The deduplication key is (organization, owner, `installationId`). `lastSeenAt` is set by the server on registration and on each heartbeat. Servers must show this metadata in organization listings only to the connection's owner and to organization admins.\n",
        "required": [
          "installationId"
        ],
        "additionalProperties": false,
        "properties": {
          "installationId": {
            "type": "string",
            "description": "Stable identifier of a desktop app install: generated once on the install's first launch (a UUID is recommended), kept with the app's local state, and never derived from the host name, a process id or a hardware identifier. A reinstall that discards local state is a new install. It is the install part of the deduplication key.\n",
            "minLength": 1,
            "maxLength": 255
          },
          "computerId": {
            "type": "string",
            "description": "Stable identifier of the computer the install runs on, shared by every install on that computer whoever signs in: the lowercase hex SHA-256 digest of a fixed, client-defined salt followed by the operating system's hardware identifier (for example the platform UUID on macOS). Clients must send only this digest, never the raw hardware identifier or a serial number. Absent when the client cannot read a hardware identifier.\n",
            "pattern": "^[0-9a-f]{64}$"
          },
          "hostname": {
            "type": "string",
            "description": "Host name of the machine.",
            "maxLength": 255
          },
          "os": {
            "type": "string",
            "description": "Operating system, for example `macos`.",
            "maxLength": 64
          },
          "appVersion": {
            "type": "string",
            "description": "Version of the desktop app as `MAJOR.MINOR.PATCH` with an optional leading `v`, for example `v1.25.0`. Compared with the server's minimum for `clientName`.",
            "maxLength": 64,
            "pattern": "^v?[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9A-Za-z.-]+)?(\\+[0-9A-Za-z.-]+)?$"
          },
          "clientName": {
            "type": "string",
            "description": "Identifier of the desktop app, for example its product name, lowercase. A value, never a kind: it selects the server's minimum version for this client.\n",
            "minLength": 1,
            "maxLength": 64,
            "pattern": "^[a-z0-9][a-z0-9-]*$"
          },
          "buildSha": {
            "type": "string",
            "description": "Source revision the desktop app was built from.",
            "maxLength": 64
          },
          "osVersion": {
            "type": "string",
            "description": "Operating system version, for example `26.0.1`.",
            "maxLength": 64
          },
          "tokenId": {
            "type": "string",
            "format": "uuid",
            "description": "Server-written id of the API token that authenticated the latest registration. Deregistering or deleting the connection revokes this token, unless another live connection of the same owner still links it. A value sent by the client is ignored.\n"
          },
          "lastSeenAt": {
            "type": "string",
            "format": "date-time",
            "description": "Server time of the last registration or heartbeat."
          },
          "platformSessions": {
            "type": "array",
            "description": "Browser sign-ins of one install, at most one per platform and handle, handles compared case-insensitively.",
            "maxItems": 64,
            "items": {
              "type": "object",
              "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
              "additionalProperties": false,
              "required": [
                "platform",
                "state",
                "lastVerifiedAt"
              ],
              "properties": {
                "platform": {
                  "type": "string",
                  "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                  "minLength": 1,
                  "maxLength": 64,
                  "pattern": "^[a-z0-9][a-z0-9-]*$"
                },
                "handle": {
                  "type": "string",
                  "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[^@\\s]+$"
                },
                "state": {
                  "type": "string",
                  "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                  "enum": [
                    "signed_in",
                    "signed_out",
                    "unknown"
                  ]
                },
                "lastVerifiedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "When the install last checked this sign-in, as the install read it."
                },
                "blowhornProfile": {
                  "type": "string",
                  "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[^@]+$"
                },
                "chromeProfile": {
                  "type": "object",
                  "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                  "additionalProperties": false,
                  "required": [
                    "directory"
                  ],
                  "properties": {
                    "directory": {
                      "type": "string",
                      "description": "Chrome's profile directory name, for example `Profile 1`.",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "displayName": {
                      "type": "string",
                      "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                      "maxLength": 255,
                      "pattern": "^[^@]*$"
                    }
                  }
                },
                "identity": {
                  "type": "string",
                  "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                  "enum": [
                    "ok",
                    "drift",
                    "missing",
                    "unknown"
                  ]
                },
                "socialConnectionId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
                }
              }
            }
          },
          "platformSessionsReportedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Server time of the report in `platformSessions`. A value sent in a registration or an update is ignored, and the stored value is carried forward."
          }
        }
      },
      "PlatformSessionPlatform": {
        "type": "string",
        "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
        "minLength": 1,
        "maxLength": 64,
        "pattern": "^[a-z0-9][a-z0-9-]*$"
      },
      "PlatformSessionState": {
        "type": "string",
        "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
        "enum": [
          "signed_in",
          "signed_out",
          "unknown"
        ]
      },
      "PlatformSessionIdentity": {
        "type": "string",
        "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
        "enum": [
          "ok",
          "drift",
          "missing",
          "unknown"
        ]
      },
      "PlatformSessionChromeProfile": {
        "type": "object",
        "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
        "additionalProperties": false,
        "required": [
          "directory"
        ],
        "properties": {
          "directory": {
            "type": "string",
            "description": "Chrome's profile directory name, for example `Profile 1`.",
            "minLength": 1,
            "maxLength": 255
          },
          "displayName": {
            "type": "string",
            "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
            "maxLength": 255,
            "pattern": "^[^@]*$"
          }
        }
      },
      "PlatformSession": {
        "type": "object",
        "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
        "additionalProperties": false,
        "required": [
          "platform",
          "state",
          "lastVerifiedAt"
        ],
        "properties": {
          "platform": {
            "type": "string",
            "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
            "minLength": 1,
            "maxLength": 64,
            "pattern": "^[a-z0-9][a-z0-9-]*$"
          },
          "handle": {
            "type": "string",
            "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[^@\\s]+$"
          },
          "state": {
            "type": "string",
            "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
            "enum": [
              "signed_in",
              "signed_out",
              "unknown"
            ]
          },
          "lastVerifiedAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the install last checked this sign-in, as the install read it."
          },
          "blowhornProfile": {
            "type": "string",
            "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[^@]+$"
          },
          "chromeProfile": {
            "type": "object",
            "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
            "additionalProperties": false,
            "required": [
              "directory"
            ],
            "properties": {
              "directory": {
                "type": "string",
                "description": "Chrome's profile directory name, for example `Profile 1`.",
                "minLength": 1,
                "maxLength": 255
              },
              "displayName": {
                "type": "string",
                "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                "maxLength": 255,
                "pattern": "^[^@]*$"
              }
            }
          },
          "identity": {
            "type": "string",
            "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
            "enum": [
              "ok",
              "drift",
              "missing",
              "unknown"
            ]
          },
          "socialConnectionId": {
            "type": "string",
            "format": "uuid",
            "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
          }
        }
      },
      "PlatformSessionList": {
        "type": "array",
        "description": "Browser sign-ins of one install, at most one per platform and handle, handles compared case-insensitively.",
        "maxItems": 64,
        "items": {
          "type": "object",
          "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
          "additionalProperties": false,
          "required": [
            "platform",
            "state",
            "lastVerifiedAt"
          ],
          "properties": {
            "platform": {
              "type": "string",
              "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
              "minLength": 1,
              "maxLength": 64,
              "pattern": "^[a-z0-9][a-z0-9-]*$"
            },
            "handle": {
              "type": "string",
              "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
              "minLength": 1,
              "maxLength": 255,
              "pattern": "^[^@\\s]+$"
            },
            "state": {
              "type": "string",
              "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
              "enum": [
                "signed_in",
                "signed_out",
                "unknown"
              ]
            },
            "lastVerifiedAt": {
              "type": "string",
              "format": "date-time",
              "description": "When the install last checked this sign-in, as the install read it."
            },
            "blowhornProfile": {
              "type": "string",
              "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
              "minLength": 1,
              "maxLength": 255,
              "pattern": "^[^@]+$"
            },
            "chromeProfile": {
              "type": "object",
              "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
              "additionalProperties": false,
              "required": [
                "directory"
              ],
              "properties": {
                "directory": {
                  "type": "string",
                  "description": "Chrome's profile directory name, for example `Profile 1`.",
                  "minLength": 1,
                  "maxLength": 255
                },
                "displayName": {
                  "type": "string",
                  "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                  "maxLength": 255,
                  "pattern": "^[^@]*$"
                }
              }
            },
            "identity": {
              "type": "string",
              "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
              "enum": [
                "ok",
                "drift",
                "missing",
                "unknown"
              ]
            },
            "socialConnectionId": {
              "type": "string",
              "format": "uuid",
              "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
            }
          }
        }
      },
      "PlatformSessionsReport": {
        "type": "object",
        "description": "The body a desktop install sends to report its browser sign-ins. It replaces the earlier report in full.",
        "additionalProperties": false,
        "required": [
          "sessions"
        ],
        "properties": {
          "sessions": {
            "type": "array",
            "description": "Browser sign-ins of one install, at most one per platform and handle, handles compared case-insensitively.",
            "maxItems": 64,
            "items": {
              "type": "object",
              "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
              "additionalProperties": false,
              "required": [
                "platform",
                "state",
                "lastVerifiedAt"
              ],
              "properties": {
                "platform": {
                  "type": "string",
                  "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                  "minLength": 1,
                  "maxLength": 64,
                  "pattern": "^[a-z0-9][a-z0-9-]*$"
                },
                "handle": {
                  "type": "string",
                  "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[^@\\s]+$"
                },
                "state": {
                  "type": "string",
                  "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                  "enum": [
                    "signed_in",
                    "signed_out",
                    "unknown"
                  ]
                },
                "lastVerifiedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "When the install last checked this sign-in, as the install read it."
                },
                "blowhornProfile": {
                  "type": "string",
                  "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[^@]+$"
                },
                "chromeProfile": {
                  "type": "object",
                  "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                  "additionalProperties": false,
                  "required": [
                    "directory"
                  ],
                  "properties": {
                    "directory": {
                      "type": "string",
                      "description": "Chrome's profile directory name, for example `Profile 1`.",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "displayName": {
                      "type": "string",
                      "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                      "maxLength": 255,
                      "pattern": "^[^@]*$"
                    }
                  }
                },
                "identity": {
                  "type": "string",
                  "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                  "enum": [
                    "ok",
                    "drift",
                    "missing",
                    "unknown"
                  ]
                },
                "socialConnectionId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
                }
              }
            }
          }
        }
      },
      "DesktopPlatformSessions": {
        "type": "object",
        "description": "The report stored for one desktop install.",
        "additionalProperties": false,
        "required": [
          "installationId",
          "reportedAt",
          "sessions"
        ],
        "properties": {
          "installationId": {
            "type": "string",
            "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
            "minLength": 1,
            "maxLength": 255,
            "x-go-type": "string"
          },
          "reportedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Server time the report was stored."
          },
          "sessions": {
            "type": "array",
            "description": "Browser sign-ins of one install, at most one per platform and handle, handles compared case-insensitively.",
            "maxItems": 64,
            "items": {
              "type": "object",
              "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
              "additionalProperties": false,
              "required": [
                "platform",
                "state",
                "lastVerifiedAt"
              ],
              "properties": {
                "platform": {
                  "type": "string",
                  "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                  "minLength": 1,
                  "maxLength": 64,
                  "pattern": "^[a-z0-9][a-z0-9-]*$"
                },
                "handle": {
                  "type": "string",
                  "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[^@\\s]+$"
                },
                "state": {
                  "type": "string",
                  "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                  "enum": [
                    "signed_in",
                    "signed_out",
                    "unknown"
                  ]
                },
                "lastVerifiedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "When the install last checked this sign-in, as the install read it."
                },
                "blowhornProfile": {
                  "type": "string",
                  "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                  "minLength": 1,
                  "maxLength": 255,
                  "pattern": "^[^@]+$"
                },
                "chromeProfile": {
                  "type": "object",
                  "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                  "additionalProperties": false,
                  "required": [
                    "directory"
                  ],
                  "properties": {
                    "directory": {
                      "type": "string",
                      "description": "Chrome's profile directory name, for example `Profile 1`.",
                      "minLength": 1,
                      "maxLength": 255
                    },
                    "displayName": {
                      "type": "string",
                      "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                      "maxLength": 255,
                      "pattern": "^[^@]*$"
                    }
                  }
                },
                "identity": {
                  "type": "string",
                  "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                  "enum": [
                    "ok",
                    "drift",
                    "missing",
                    "unknown"
                  ]
                },
                "socialConnectionId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
                }
              }
            }
          }
        }
      },
      "PlatformSessionHost": {
        "type": "object",
        "description": "The computer a session was reported from. Nothing else of the desktop connection's metadata is shown here.",
        "additionalProperties": false,
        "required": [
          "connectionId",
          "installationId",
          "status"
        ],
        "properties": {
          "connectionId": {
            "type": "string",
            "format": "uuid",
            "description": "The `desktop` connection of the install."
          },
          "installationId": {
            "type": "string",
            "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
            "minLength": 1,
            "maxLength": 255,
            "x-go-type": "string"
          },
          "hostname": {
            "type": "string",
            "maxLength": 255
          },
          "os": {
            "type": "string",
            "maxLength": 64
          },
          "status": {
            "type": "string",
            "description": "Connection Status Value",
            "x-go-name": "ConnectionStatusValue",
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
          "lastSeenAt": {
            "type": "string",
            "format": "date-time",
            "description": "Server time of the connection's last registration or heartbeat."
          },
          "reportedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Server time the install's report was stored."
          }
        }
      },
      "PlatformSessionLocation": {
        "type": "object",
        "description": "One account signed in on one computer.",
        "additionalProperties": false,
        "required": [
          "desktop",
          "session"
        ],
        "properties": {
          "desktop": {
            "type": "object",
            "description": "The computer a session was reported from. Nothing else of the desktop connection's metadata is shown here.",
            "additionalProperties": false,
            "required": [
              "connectionId",
              "installationId",
              "status"
            ],
            "properties": {
              "connectionId": {
                "type": "string",
                "format": "uuid",
                "description": "The `desktop` connection of the install."
              },
              "installationId": {
                "type": "string",
                "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
                "minLength": 1,
                "maxLength": 255,
                "x-go-type": "string"
              },
              "hostname": {
                "type": "string",
                "maxLength": 255
              },
              "os": {
                "type": "string",
                "maxLength": 64
              },
              "status": {
                "type": "string",
                "description": "Connection Status Value",
                "x-go-name": "ConnectionStatusValue",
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
              "lastSeenAt": {
                "type": "string",
                "format": "date-time",
                "description": "Server time of the connection's last registration or heartbeat."
              },
              "reportedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Server time the install's report was stored."
              }
            }
          },
          "session": {
            "type": "object",
            "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
            "additionalProperties": false,
            "required": [
              "platform",
              "state",
              "lastVerifiedAt"
            ],
            "properties": {
              "platform": {
                "type": "string",
                "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                "minLength": 1,
                "maxLength": 64,
                "pattern": "^[a-z0-9][a-z0-9-]*$"
              },
              "handle": {
                "type": "string",
                "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                "minLength": 1,
                "maxLength": 255,
                "pattern": "^[^@\\s]+$"
              },
              "state": {
                "type": "string",
                "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                "enum": [
                  "signed_in",
                  "signed_out",
                  "unknown"
                ]
              },
              "lastVerifiedAt": {
                "type": "string",
                "format": "date-time",
                "description": "When the install last checked this sign-in, as the install read it."
              },
              "blowhornProfile": {
                "type": "string",
                "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                "minLength": 1,
                "maxLength": 255,
                "pattern": "^[^@]+$"
              },
              "chromeProfile": {
                "type": "object",
                "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                "additionalProperties": false,
                "required": [
                  "directory"
                ],
                "properties": {
                  "directory": {
                    "type": "string",
                    "description": "Chrome's profile directory name, for example `Profile 1`.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "displayName": {
                    "type": "string",
                    "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                    "maxLength": 255,
                    "pattern": "^[^@]*$"
                  }
                }
              },
              "identity": {
                "type": "string",
                "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                "enum": [
                  "ok",
                  "drift",
                  "missing",
                  "unknown"
                ]
              },
              "socialConnectionId": {
                "type": "string",
                "format": "uuid",
                "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
              }
            }
          }
        }
      },
      "PlatformSessionLocationPage": {
        "type": "object",
        "description": "Page of the places matching accounts are signed in.",
        "additionalProperties": false,
        "required": [
          "locations",
          "totalCount",
          "page",
          "pageSize"
        ],
        "properties": {
          "locations": {
            "type": "array",
            "description": "Matches on this page.",
            "items": {
              "type": "object",
              "description": "One account signed in on one computer.",
              "additionalProperties": false,
              "required": [
                "desktop",
                "session"
              ],
              "properties": {
                "desktop": {
                  "type": "object",
                  "description": "The computer a session was reported from. Nothing else of the desktop connection's metadata is shown here.",
                  "additionalProperties": false,
                  "required": [
                    "connectionId",
                    "installationId",
                    "status"
                  ],
                  "properties": {
                    "connectionId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "The `desktop` connection of the install."
                    },
                    "installationId": {
                      "type": "string",
                      "description": "Stable identifier of a desktop app install, generated once per install. It is the install part of the deduplication key and the `installationId` path parameter.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-go-type": "string"
                    },
                    "hostname": {
                      "type": "string",
                      "maxLength": 255
                    },
                    "os": {
                      "type": "string",
                      "maxLength": 64
                    },
                    "status": {
                      "type": "string",
                      "description": "Connection Status Value",
                      "x-go-name": "ConnectionStatusValue",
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
                    "lastSeenAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Server time of the connection's last registration or heartbeat."
                    },
                    "reportedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Server time the install's report was stored."
                    }
                  }
                },
                "session": {
                  "type": "object",
                  "description": "One browser sign-in a desktop install checked: an account on a platform, whether it is signed in, when that was last verified, and where on the computer it lives. Carries no cookie, token, credential or Google account email.\n",
                  "additionalProperties": false,
                  "required": [
                    "platform",
                    "state",
                    "lastVerifiedAt"
                  ],
                  "properties": {
                    "platform": {
                      "type": "string",
                      "description": "A social platform whose sign-in lives in a browser session, lowercase, for example `x`, `linkedin` or `reddit`.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[a-z0-9][a-z0-9-]*$"
                    },
                    "handle": {
                      "type": "string",
                      "description": "The account handle on the platform, without a leading `@`. Never an email address. Absent when the check could not read it.",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[^@\\s]+$"
                    },
                    "state": {
                      "type": "string",
                      "description": "What the last session check read: `signed_in`, `signed_out`, or `unknown` when the check could not tell (the browser was busy, or the page did not answer).\n",
                      "enum": [
                        "signed_in",
                        "signed_out",
                        "unknown"
                      ]
                    },
                    "lastVerifiedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the install last checked this sign-in, as the install read it."
                    },
                    "blowhornProfile": {
                      "type": "string",
                      "description": "The name of the Blowhorn profile the account is mapped to on this computer. Never an email address.",
                      "minLength": 1,
                      "maxLength": 255,
                      "pattern": "^[^@]+$"
                    },
                    "chromeProfile": {
                      "type": "object",
                      "description": "The Chrome profile on the computer that holds the sign-in. The Google account email is never part of it.",
                      "additionalProperties": false,
                      "required": [
                        "directory"
                      ],
                      "properties": {
                        "directory": {
                          "type": "string",
                          "description": "Chrome's profile directory name, for example `Profile 1`.",
                          "minLength": 1,
                          "maxLength": 255
                        },
                        "displayName": {
                          "type": "string",
                          "description": "The name Chrome shows for the profile. Never an email address, so a name that holds an `@` is not reported.",
                          "maxLength": 255,
                          "pattern": "^[^@]*$"
                        }
                      }
                    },
                    "identity": {
                      "type": "string",
                      "description": "Whether the Chrome profile still shows the account the mapping expects: `ok`, `drift` (a different account), `missing` (nobody is signed in), or `unknown`.\n",
                      "enum": [
                        "ok",
                        "drift",
                        "missing",
                        "unknown"
                      ]
                    },
                    "socialConnectionId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "The id of the connection that is the account itself (kind is the platform), when the account is mapped to a connection."
                    }
                  }
                }
              }
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of matches on all pages.",
            "minimum": 0
          },
          "page": {
            "type": "integer",
            "description": "Current page number.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of elements per page.",
            "minimum": 1
          }
        }
      },
      "ConnectionStatusValue": {
        "type": "string",
        "description": "Connection Status Value",
        "x-go-name": "ConnectionStatusValue",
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
      "ConnectionStateTransition": {
        "type": "object",
        "additionalProperties": false,
        "description": "A single permissible state transition for a connection, describing the next reachable state and the meaning of that transition.",
        "required": [
          "nextState"
        ],
        "properties": {
          "nextState": {
            "type": "string",
            "description": "Connection Status Value",
            "x-go-name": "ConnectionStatusValue",
            "enum": [
              "discovered",
              "registered",
              "connected",
              "ignored",
              "maintenance",
              "disconnected",
              "deleted",
              "not found"
            ],
            "x-order": 1
          },
          "description": {
            "type": "string",
            "description": "Human-readable explanation of when or why this transition occurs.",
            "maxLength": 1000,
            "x-oapi-codegen-extra-tags": {
              "json": "description,omitempty"
            },
            "x-order": 2
          }
        }
      },
      "ConnectionActionRequest": {
        "type": "object",
        "description": "A side-effecting operation to perform on a connection via POST /api/integrations/connections/{connectionId}/actions. The `action` field selects the operation; operation-specific fields carry its parameters. Unlike PUT (which updates resource fields), the server owns any resulting metadata merge and cluster-side effects.",
        "additionalProperties": false,
        "required": [
          "action"
        ],
        "properties": {
          "action": {
            "type": "string",
            "description": "The operation to perform on the connection.",
            "enum": [
              "setMeshsyncMode"
            ],
            "x-oapi-codegen-extra-tags": {
              "json": "action"
            }
          },
          "mode": {
            "type": "string",
            "description": "Target MeshSync deployment mode. Required when `action` is `setMeshsyncMode`; the server redeploys MeshSync (operator vs embedded) for the connection's cluster.",
            "enum": [
              "operator",
              "embedded"
            ],
            "x-oapi-codegen-extra-tags": {
              "json": "mode,omitempty"
            }
          }
        }
      },
      "ConnectionPayload": {
        "type": "object",
        "description": "Payload for creating or updating a connection. `organizationId` is not a client field. The server assigns it from the session organization.\n",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "Connection ID",
            "x-go-name": "ConnectionID",
            "x-oapi-codegen-extra-tags": {
              "json": "id,omitempty"
            }
          },
          "name": {
            "type": "string",
            "description": "Connection name",
            "x-oapi-codegen-extra-tags": {
              "json": "name"
            },
            "minLength": 1,
            "maxLength": 255
          },
          "kind": {
            "type": "string",
            "description": "Connection kind",
            "x-oapi-codegen-extra-tags": {
              "json": "kind"
            },
            "maxLength": 255
          },
          "type": {
            "type": "string",
            "description": "Connection type",
            "x-oapi-codegen-extra-tags": {
              "json": "type"
            },
            "maxLength": 255
          },
          "subType": {
            "type": "string",
            "description": "Connection sub-type",
            "x-oapi-codegen-extra-tags": {
              "json": "subType"
            },
            "maxLength": 255
          },
          "credentialSecret": {
            "type": "object",
            "description": "Credential secret data",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "credentialSecret"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Connection metadata",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "metadata"
            }
          },
          "styles": {
            "x-go-type": "core.ComponentStyles",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "styles,omitempty"
            },
            "description": "Visualization styles for the connection, including svgColor and svgWhite used for UI representation.",
            "type": "object",
            "required": [
              "shape",
              "primaryColor",
              "svgColor",
              "svgWhite",
              "svgComplete"
            ],
            "allOf": [
              {
                "type": "object",
                "description": "Common styles for all entities",
                "additionalProperties": true,
                "required": [
                  "primaryColor",
                  "svgColor",
                  "svgWhite",
                  "svgComplete"
                ],
                "properties": {
                  "primaryColor": {
                    "type": "string",
                    "description": "Primary color of the component used for UI representation.",
                    "maxLength": 500
                  },
                  "secondaryColor": {
                    "type": "string",
                    "description": "Secondary color of the entity used for UI representation.",
                    "maxLength": 500
                  },
                  "svgWhite": {
                    "type": "string",
                    "description": "White SVG of the entity used for UI representation on dark background.",
                    "maxLength": 500
                  },
                  "svgColor": {
                    "type": "string",
                    "description": "Colored SVG of the entity used for UI representation on light background.",
                    "maxLength": 500
                  },
                  "svgComplete": {
                    "type": "string",
                    "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                    "maxLength": 500
                  },
                  "color": {
                    "type": "string",
                    "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 500
                  },
                  "textOpacity": {
                    "type": "number",
                    "description": "The opacity of the label text, including its outline.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "fontFamily": {
                    "type": "string",
                    "description": "A comma-separated list of font names to use on the label text.",
                    "maxLength": 500
                  },
                  "fontSize": {
                    "type": "string",
                    "description": "The size of the label text.",
                    "maxLength": 500
                  },
                  "fontStyle": {
                    "type": "string",
                    "description": "A CSS font style to be applied to the label text.",
                    "maxLength": 500
                  },
                  "fontWeight": {
                    "type": "string",
                    "description": "A CSS font weight to be applied to the label text.",
                    "maxLength": 500
                  },
                  "textTransform": {
                    "type": "string",
                    "description": "A transformation to apply to the label text",
                    "enum": [
                      "none",
                      "uppercase",
                      "lowercase"
                    ]
                  },
                  "opacity": {
                    "type": "number",
                    "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "zIndex": {
                    "type": "integer",
                    "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                    "minimum": 0
                  },
                  "label": {
                    "type": "string",
                    "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                    "maxLength": 500
                  },
                  "animation": {
                    "type": "object",
                    "description": "The animation to apply to the element. example ripple,bounce,etc"
                  }
                }
              },
              {
                "type": "object",
                "properties": {
                  "shape": {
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
                  },
                  "position": {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "x",
                      "y"
                    ],
                    "description": "The position of the node. If the position is set, the node is drawn at that position in the given dimensions. If the position is not set, the node is drawn at a random position.",
                    "properties": {
                      "x": {
                        "type": "number",
                        "description": "The x-coordinate of the node.",
                        "minimum": -1000000,
                        "maximum": 1000000,
                        "x-go-type": "float64"
                      },
                      "y": {
                        "type": "number",
                        "description": "The y-coordinate of the node.",
                        "minimum": -1000000,
                        "maximum": 1000000,
                        "x-go-type": "float64"
                      }
                    }
                  },
                  "bodyText": {
                    "type": "string",
                    "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id",
                    "maxLength": 500
                  },
                  "bodyTextWrap": {
                    "type": "string",
                    "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'.",
                    "enum": [
                      "none",
                      "wrap",
                      "ellipsis"
                    ]
                  },
                  "bodyTextMaxWidth": {
                    "type": "string",
                    "description": "The maximum width for wrapping text in the node.",
                    "maxLength": 50
                  },
                  "bodyTextOpacity": {
                    "type": "number",
                    "description": "The opacity of the node's body text, including its outline.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "bodyTextBackgroundColor": {
                    "type": "string",
                    "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "bodyTextFontSize": {
                    "type": "number",
                    "description": "The size of the node's body text.",
                    "minimum": 0
                  },
                  "bodyTextColor": {
                    "type": "string",
                    "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "bodyTextFontWeight": {
                    "type": "string",
                    "description": "A CSS font weight to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "bodyTextHorizontalAlign": {
                    "type": "string",
                    "description": "A CSS horizontal alignment to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "bodyTextDecoration": {
                    "type": "string",
                    "description": "A CSS text decoration to be applied to the node's body text.",
                    "maxLength": 100
                  },
                  "bodyTextVerticalAlign": {
                    "type": "string",
                    "description": "A CSS vertical alignment to be applied to the node's body text.",
                    "maxLength": 50
                  },
                  "width": {
                    "type": "number",
                    "description": "The width of the node's body or the width of an edge's line.",
                    "minimum": 0
                  },
                  "height": {
                    "type": "number",
                    "description": "The height of the node's body",
                    "minimum": 0
                  },
                  "backgroundImage": {
                    "type": "string",
                    "format": "uri",
                    "description": "The URL that points to the image to show in the node.",
                    "maxLength": 2048
                  },
                  "backgroundColor": {
                    "type": "string",
                    "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "backgroundBlacken": {
                    "type": "number",
                    "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                    "maximum": 1,
                    "minimum": -1
                  },
                  "backgroundOpacity": {
                    "type": "number",
                    "description": "The opacity level of the node's background colour",
                    "maximum": 1,
                    "minimum": 0
                  },
                  "backgroundPositionX": {
                    "type": "string",
                    "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundPositionY": {
                    "type": "string",
                    "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundOffsetX": {
                    "type": "string",
                    "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundOffsetY": {
                    "type": "string",
                    "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)",
                    "maxLength": 50
                  },
                  "backgroundFit": {
                    "type": "string",
                    "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'.",
                    "enum": [
                      "none",
                      "contain",
                      "cover"
                    ]
                  },
                  "backgroundClip": {
                    "type": "string",
                    "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'.",
                    "enum": [
                      "none",
                      "node",
                      "node-border"
                    ]
                  },
                  "backgroundWidthRelativeTo": {
                    "type": "string",
                    "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'.",
                    "enum": [
                      "none",
                      "inner",
                      "outer"
                    ]
                  },
                  "backgroundHeightRelativeTo": {
                    "type": "string",
                    "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'.",
                    "enum": [
                      "none",
                      "inner",
                      "outer"
                    ]
                  },
                  "borderWidth": {
                    "type": "number",
                    "description": "The size of the node's border.",
                    "minimum": 0
                  },
                  "borderStyle": {
                    "type": "string",
                    "description": "The style of the node's border",
                    "enum": [
                      "solid",
                      "dotted",
                      "dashed",
                      "double"
                    ]
                  },
                  "borderColor": {
                    "type": "string",
                    "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "borderOpacity": {
                    "type": "number",
                    "description": "The opacity of the node's border",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "padding": {
                    "type": "number",
                    "description": "The amount of padding around all sides of the node.",
                    "minimum": 0
                  },
                  "textHalign": {
                    "type": "string",
                    "description": "The horizontal alignment of a node's label",
                    "enum": [
                      "left",
                      "center",
                      "right"
                    ]
                  },
                  "textValign": {
                    "type": "string",
                    "description": "The vertical alignment of a node's label",
                    "enum": [
                      "top",
                      "center",
                      "bottom"
                    ]
                  },
                  "ghost": {
                    "type": "string",
                    "description": "Whether to use the ghost effect, a semitransparent duplicate of the element drawn at an offset.",
                    "default": "no",
                    "enum": [
                      "yes",
                      "no"
                    ]
                  },
                  "activeBgColor": {
                    "type": "string",
                    "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "activeBgOpacity": {
                    "type": "string",
                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                    "maxLength": 50
                  },
                  "activeBgSize": {
                    "type": "string",
                    "description": "The opacity of the active background indicator. Selector needs to be *core*.",
                    "maxLength": 50
                  },
                  "selectionBoxColor": {
                    "type": "string",
                    "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "selectionBoxBorderWidth": {
                    "type": "number",
                    "description": "The size of the border on the selection box. Selector needs to be *core*",
                    "minimum": 0
                  },
                  "selectionBoxOpacity": {
                    "type": "number",
                    "description": "The opacity of the selection box. Selector needs to be *core*",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "outsideTextureBgColor": {
                    "type": "string",
                    "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "outsideTextureBgOpacity": {
                    "type": "number",
                    "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "shapePolygonPoints": {
                    "type": "string",
                    "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )",
                    "maxLength": 2000
                  },
                  "menuBackgroundColor": {
                    "type": "string",
                    "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  },
                  "menuBackgroundOpacity": {
                    "type": "number",
                    "description": "The opacity of the background of the component menu.",
                    "minimum": 0,
                    "maximum": 1
                  },
                  "menuForgroundColor": {
                    "type": "string",
                    "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g.",
                    "maxLength": 100
                  }
                }
              }
            ]
          },
          "status": {
            "type": "string",
            "description": "Connection status",
            "x-oapi-codegen-extra-tags": {
              "json": "status"
            },
            "maxLength": 255
          },
          "credentialId": {
            "type": "string",
            "format": "uuid",
            "description": "Associated credential ID",
            "x-go-name": "CredentialID",
            "x-oapi-codegen-extra-tags": {
              "json": "credentialId,omitempty"
            }
          }
        },
        "required": [
          "name",
          "kind",
          "type",
          "subType",
          "status"
        ]
      },
      "ConnectionRegistrationEvent": {
        "type": "object",
        "description": "Lifecycle event for the connection registration state machine (POST /api/integrations/connections/register). Unlike `ConnectionPayload`, only `kind` and `status` are always present: an `initialize` event carries just the kind, while `register` / `connect` events carry the connection details assembled so far.",
        "additionalProperties": false,
        "required": [
          "kind",
          "status"
        ],
        "properties": {
          "id": {
            "description": "Registration process tracker. Returned by the `initialize` bootstrap or minted client-side; echoed on every subsequent event for the same registration.",
            "x-go-name": "ID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "id,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "kind": {
            "type": "string",
            "description": "Connection kind (e.g. `kubernetes`, `grafana`, `prometheus`).",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "json": "kind"
            }
          },
          "status": {
            "type": "string",
            "description": "State-machine event to dispatch. `initialize` returns the registration bootstrap; every other event advances the tracked registration. `not found` is the machine's literal event name.",
            "enum": [
              "initialize",
              "discovery",
              "register",
              "connect",
              "disconnect",
              "ignore",
              "delete",
              "not found",
              "noop",
              "exit"
            ],
            "x-oapi-codegen-extra-tags": {
              "json": "status"
            }
          },
          "name": {
            "type": "string",
            "description": "Connection name.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "name,omitempty"
            }
          },
          "type": {
            "type": "string",
            "description": "Connection type.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "type,omitempty"
            }
          },
          "subType": {
            "type": "string",
            "description": "Connection sub-type.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "subType,omitempty"
            }
          },
          "model": {
            "type": "string",
            "description": "Registry model the connection's definition belongs to.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "model,omitempty"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Connection metadata gathered so far in the flow.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "metadata,omitempty"
            }
          },
          "credentialSecret": {
            "type": "object",
            "description": "Credential secret material for the connection.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "credentialSecret,omitempty"
            }
          },
          "credentialId": {
            "description": "Existing credential to associate instead of a new secret.",
            "x-go-name": "CredentialID",
            "x-oapi-codegen-extra-tags": {
              "json": "credentialId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "skipCredentialVerification": {
            "type": "boolean",
            "description": "When true the server registers the connection without verifying the supplied credential first.",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "skipCredentialVerification"
            }
          }
        }
      },
      "ConnectionRegistrationBootstrap": {
        "type": "object",
        "description": "Response to an `initialize` registration event: the registry component definitions describing the kind's connection and credential, plus the tracker id for the registration process. Component definitions carry their RJSF form schema as a JSON-encoded string under `schema`.",
        "additionalProperties": false,
        "required": [
          "id",
          "connection"
        ],
        "properties": {
          "id": {
            "description": "Registration process tracker to echo on subsequent events.",
            "x-go-name": "ID",
            "x-oapi-codegen-extra-tags": {
              "json": "id"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "connection": {
            "type": "object",
            "description": "Registry component definition (`{Kind}Connection`) describing the connection, including its JSON-encoded `schema`.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "connection"
            }
          },
          "credential": {
            "type": "object",
            "description": "Registry component definition (`{Kind}Credential`) describing the credential, including its JSON-encoded `schema`. Absent when the kind defines no credential component.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "credential,omitempty"
            }
          }
        }
      },
      "ConnectionStatusInfo": {
        "type": "object",
        "description": "Status count information for connections",
        "properties": {
          "status": {
            "type": "string",
            "description": "Status value",
            "x-oapi-codegen-extra-tags": {
              "json": "status",
              "db": "status"
            },
            "maxLength": 255
          },
          "count": {
            "type": "integer",
            "description": "Number of connections with this status",
            "x-oapi-codegen-extra-tags": {
              "json": "count",
              "db": "count"
            },
            "minimum": 0
          }
        },
        "required": [
          "status",
          "count"
        ]
      },
      "ConnectionsStatusPage": {
        "type": "object",
        "description": "Paginated list of connection status counts",
        "properties": {
          "totalCount": {
            "type": "integer",
            "description": "Total number of status entries",
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount"
            },
            "minimum": 0
          },
          "page": {
            "type": "integer",
            "description": "Current page number",
            "x-oapi-codegen-extra-tags": {
              "json": "page"
            },
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page",
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize"
            },
            "minimum": 1
          },
          "connectionsStatus": {
            "type": "array",
            "description": "List of status counts",
            "items": {
              "type": "object",
              "description": "Status count information for connections",
              "properties": {
                "status": {
                  "type": "string",
                  "description": "Status value",
                  "x-oapi-codegen-extra-tags": {
                    "json": "status",
                    "db": "status"
                  },
                  "maxLength": 255
                },
                "count": {
                  "type": "integer",
                  "description": "Number of connections with this status",
                  "x-oapi-codegen-extra-tags": {
                    "json": "count",
                    "db": "count"
                  },
                  "minimum": 0
                }
              },
              "required": [
                "status",
                "count"
              ]
            },
            "x-oapi-codegen-extra-tags": {
              "json": "connectionsStatus"
            }
          }
        },
        "required": [
          "totalCount",
          "page",
          "pageSize",
          "connectionsStatus"
        ]
      },
      "MesheryInstance": {
        "type": "object",
        "description": "Meshery server instance information",
        "properties": {
          "id": {
            "type": "string",
            "description": "Instance ID",
            "x-oapi-codegen-extra-tags": {
              "json": "id,omitempty",
              "db": "id"
            },
            "maxLength": 500,
            "format": "uuid"
          },
          "name": {
            "type": "string",
            "description": "Instance name",
            "x-oapi-codegen-extra-tags": {
              "json": "name,omitempty",
              "db": "name"
            },
            "minLength": 1,
            "maxLength": 255
          },
          "serverId": {
            "type": "string",
            "description": "Server ID",
            "x-go-name": "ServerID",
            "x-oapi-codegen-extra-tags": {
              "json": "serverId,omitempty",
              "db": "server_id"
            },
            "maxLength": 500,
            "format": "uuid"
          },
          "serverVersion": {
            "type": "string",
            "description": "Meshery server version",
            "x-oapi-codegen-extra-tags": {
              "json": "serverVersion,omitempty",
              "db": "server_version"
            },
            "maxLength": 500
          },
          "serverLocation": {
            "type": "string",
            "description": "Server location URL",
            "x-oapi-codegen-extra-tags": {
              "json": "serverLocation,omitempty",
              "db": "server_location"
            },
            "maxLength": 500
          },
          "serverBuildSha": {
            "type": "string",
            "description": "Server build SHA",
            "x-go-name": "ServerBuildSHA",
            "x-oapi-codegen-extra-tags": {
              "json": "serverBuildSha,omitempty",
              "db": "server_build_sha"
            },
            "maxLength": 500
          },
          "createdAt": {
            "type": "string",
            "description": "Creation timestamp",
            "x-oapi-codegen-extra-tags": {
              "json": "createdAt,omitempty",
              "db": "created_at"
            },
            "format": "date-time"
          },
          "updatedAt": {
            "type": "string",
            "description": "Last update timestamp",
            "x-oapi-codegen-extra-tags": {
              "json": "updatedAt,omitempty",
              "db": "updated_at"
            },
            "format": "date-time"
          },
          "deletedAt": {
            "type": "string",
            "description": "Deletion timestamp",
            "x-oapi-codegen-extra-tags": {
              "json": "deletedAt,omitempty",
              "db": "deleted_at"
            },
            "format": "date-time"
          }
        }
      },
      "MesheryInstancePage": {
        "type": "object",
        "description": "Paginated list of Meshery instances",
        "properties": {
          "mesheryInstances": {
            "type": "array",
            "description": "List of Meshery instances",
            "items": {
              "type": "object",
              "description": "Meshery server instance information",
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Instance ID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "id,omitempty",
                    "db": "id"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "name": {
                  "type": "string",
                  "description": "Instance name",
                  "x-oapi-codegen-extra-tags": {
                    "json": "name,omitempty",
                    "db": "name"
                  },
                  "minLength": 1,
                  "maxLength": 255
                },
                "serverId": {
                  "type": "string",
                  "description": "Server ID",
                  "x-go-name": "ServerID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "serverId,omitempty",
                    "db": "server_id"
                  },
                  "maxLength": 500,
                  "format": "uuid"
                },
                "serverVersion": {
                  "type": "string",
                  "description": "Meshery server version",
                  "x-oapi-codegen-extra-tags": {
                    "json": "serverVersion,omitempty",
                    "db": "server_version"
                  },
                  "maxLength": 500
                },
                "serverLocation": {
                  "type": "string",
                  "description": "Server location URL",
                  "x-oapi-codegen-extra-tags": {
                    "json": "serverLocation,omitempty",
                    "db": "server_location"
                  },
                  "maxLength": 500
                },
                "serverBuildSha": {
                  "type": "string",
                  "description": "Server build SHA",
                  "x-go-name": "ServerBuildSHA",
                  "x-oapi-codegen-extra-tags": {
                    "json": "serverBuildSha,omitempty",
                    "db": "server_build_sha"
                  },
                  "maxLength": 500
                },
                "createdAt": {
                  "type": "string",
                  "description": "Creation timestamp",
                  "x-oapi-codegen-extra-tags": {
                    "json": "createdAt,omitempty",
                    "db": "created_at"
                  },
                  "format": "date-time"
                },
                "updatedAt": {
                  "type": "string",
                  "description": "Last update timestamp",
                  "x-oapi-codegen-extra-tags": {
                    "json": "updatedAt,omitempty",
                    "db": "updated_at"
                  },
                  "format": "date-time"
                },
                "deletedAt": {
                  "type": "string",
                  "description": "Deletion timestamp",
                  "x-oapi-codegen-extra-tags": {
                    "json": "deletedAt,omitempty",
                    "db": "deleted_at"
                  },
                  "format": "date-time"
                }
              }
            },
            "x-oapi-codegen-extra-tags": {
              "json": "mesheryInstances"
            }
          },
          "page": {
            "type": "integer",
            "description": "Current page number",
            "x-oapi-codegen-extra-tags": {
              "json": "page"
            },
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page",
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize"
            },
            "minimum": 1
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of instances",
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount"
            },
            "minimum": 0
          }
        },
        "required": [
          "mesheryInstances",
          "page",
          "pageSize",
          "totalCount"
        ]
      },
      "MesheryCompatibility": {
        "type": "object",
        "description": "Meshery version compatibility check",
        "properties": {
          "mesheryVersion": {
            "type": "string",
            "description": "Meshery version string",
            "x-oapi-codegen-extra-tags": {
              "json": "mesheryVersion,omitempty"
            },
            "maxLength": 500
          },
          "checkCompatibility": {
            "type": "boolean",
            "description": "Whether to check compatibility",
            "x-oapi-codegen-extra-tags": {
              "json": "checkCompatibility,omitempty"
            }
          }
        }
      },
      "K8sContext": {
        "type": "object",
        "description": "Kubernetes-specific authentication context projected from a kubernetes connection and its credential. Connection metadata supplies the context identity (id, name, server, version, deployment type, instance and server IDs); the credential secret supplies the auth and cluster material. This is a response projection, not a stored table row.",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable identifier of the Kubernetes context, assigned when the context is registered. Not a UUID; carried in connection metadata.",
            "x-id-format": "external",
            "maxLength": 255,
            "x-go-name": "ID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "id,omitempty"
            }
          },
          "name": {
            "type": "string",
            "description": "Human-readable name of the Kubernetes context.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "name,omitempty"
            }
          },
          "auth": {
            "type": "object",
            "description": "Authentication material for the context (token or kubeconfig reference), sourced from the connection's credential secret.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "auth,omitempty"
            }
          },
          "cluster": {
            "type": "object",
            "description": "Cluster definition for the context (certificate authority and server details), sourced from the connection's credential secret.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "cluster,omitempty"
            }
          },
          "server": {
            "type": "string",
            "description": "API server URL of the Kubernetes cluster.",
            "maxLength": 2048,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "server,omitempty"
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
            "x-oapi-codegen-extra-tags": {
              "json": "owner,omitempty"
            }
          },
          "createdBy": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-oapi-codegen-extra-tags": {
              "json": "createdBy,omitempty"
            }
          },
          "mesheryInstanceId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "MesheryInstanceID",
            "x-oapi-codegen-extra-tags": {
              "json": "mesheryInstanceId,omitempty"
            }
          },
          "kubernetesServerId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "KubernetesServerID",
            "x-oapi-codegen-extra-tags": {
              "json": "kubernetesServerId,omitempty"
            }
          },
          "deploymentType": {
            "type": "string",
            "description": "How Meshery is deployed relative to the cluster (e.g. in_cluster, out_of_cluster).",
            "maxLength": 64,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "deploymentType"
            }
          },
          "version": {
            "type": "string",
            "description": "Kubernetes server version of the cluster.",
            "maxLength": 64,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "version"
            }
          },
          "createdAt": {
            "type": "string",
            "description": "Timestamp when the underlying connection was created.",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "createdAt,omitempty"
            }
          },
          "updatedAt": {
            "type": "string",
            "description": "Timestamp when the underlying connection was last updated.",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "updatedAt,omitempty"
            }
          },
          "connectionId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ConnectionID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "connectionId,omitempty"
            }
          },
          "reachable": {
            "description": "Whether this context's API server answered the probe run while its kubeconfig was processed. Discovery and import surface unreachable contexts too, so they can still be registered; reachability only gates the connected transition.",
            "x-go-type": "bool",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "reachable"
            },
            "type": "boolean"
          }
        }
      },
      "ConnectionReachability": {
        "type": "boolean",
        "description": "Whether the system behind a connection answered an ad hoc connectivity probe. A probe is a point-in-time check of the connected system's endpoint; its result is never persisted with the connection. For example, probing a Kubernetes connection checks the cluster's API server."
      },
      "K8sContextPage": {
        "type": "object",
        "description": "Paginated list of Kubernetes contexts.",
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "contexts"
        ],
        "properties": {
          "page": {
            "type": "integer",
            "description": "Zero-based page index returned in this response.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "page"
            }
          },
          "pageSize": {
            "type": "integer",
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize"
            }
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount"
            }
          },
          "contexts": {
            "type": "array",
            "description": "Kubernetes contexts in this page.",
            "items": {
              "type": "object",
              "description": "Kubernetes-specific authentication context projected from a kubernetes connection and its credential. Connection metadata supplies the context identity (id, name, server, version, deployment type, instance and server IDs); the credential secret supplies the auth and cluster material. This is a response projection, not a stored table row.",
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Stable identifier of the Kubernetes context, assigned when the context is registered. Not a UUID; carried in connection metadata.",
                  "x-id-format": "external",
                  "maxLength": 255,
                  "x-go-name": "ID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "id,omitempty"
                  }
                },
                "name": {
                  "type": "string",
                  "description": "Human-readable name of the Kubernetes context.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "name,omitempty"
                  }
                },
                "auth": {
                  "type": "object",
                  "description": "Authentication material for the context (token or kubeconfig reference), sourced from the connection's credential secret.",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "auth,omitempty"
                  }
                },
                "cluster": {
                  "type": "object",
                  "description": "Cluster definition for the context (certificate authority and server details), sourced from the connection's credential secret.",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "cluster,omitempty"
                  }
                },
                "server": {
                  "type": "string",
                  "description": "API server URL of the Kubernetes cluster.",
                  "maxLength": 2048,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "server,omitempty"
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
                  "x-oapi-codegen-extra-tags": {
                    "json": "owner,omitempty"
                  }
                },
                "createdBy": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "json": "createdBy,omitempty"
                  }
                },
                "mesheryInstanceId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "MesheryInstanceID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "mesheryInstanceId,omitempty"
                  }
                },
                "kubernetesServerId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "KubernetesServerID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "kubernetesServerId,omitempty"
                  }
                },
                "deploymentType": {
                  "type": "string",
                  "description": "How Meshery is deployed relative to the cluster (e.g. in_cluster, out_of_cluster).",
                  "maxLength": 64,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "deploymentType"
                  }
                },
                "version": {
                  "type": "string",
                  "description": "Kubernetes server version of the cluster.",
                  "maxLength": 64,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "version"
                  }
                },
                "createdAt": {
                  "type": "string",
                  "description": "Timestamp when the underlying connection was created.",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "createdAt,omitempty"
                  }
                },
                "updatedAt": {
                  "type": "string",
                  "description": "Timestamp when the underlying connection was last updated.",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "updatedAt,omitempty"
                  }
                },
                "connectionId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ConnectionID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "connectionId,omitempty"
                  }
                },
                "reachable": {
                  "description": "Whether this context's API server answered the probe run while its kubeconfig was processed. Discovery and import surface unreachable contexts too, so they can still be registered; reachability only gates the connected transition.",
                  "x-go-type": "bool",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "reachable"
                  },
                  "type": "boolean"
                }
              }
            },
            "x-oapi-codegen-extra-tags": {
              "json": "contexts"
            }
          }
        }
      },
      "GDriveCallbackError": {
        "type": "string",
        "description": "Reason on `/connect/gdrive?gdriveError=<reason>` when a Google Drive authorization attempt does not store a connection.",
        "enum": [
          "authorization-failed",
          "authorization-stale",
          "authorization-unavailable",
          "account-identity",
          "connection-failed",
          "organization-unresolved",
          "drive-access-not-granted"
        ]
      },
      "GDriveCallbackLanding": {
        "type": "object",
        "description": "Query string of the `/connect/gdrive` landing that `startGDriveAuthorization` and `handleGDriveCallback` redirect to. Success sets `gdriveConnected=1` and `id`. Failure sets `gdriveError`.",
        "properties": {
          "gdriveConnected": {
            "type": "string",
            "description": "Set to `1` when a Google Drive connection was stored.",
            "enum": [
              "1"
            ],
            "x-order": 1
          },
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "The stored connection id. Present only with `gdriveConnected=1`.",
            "x-order": 2
          },
          "gdriveError": {
            "x-order": 3,
            "type": "string",
            "description": "Reason on `/connect/gdrive?gdriveError=<reason>` when a Google Drive authorization attempt does not store a connection.",
            "enum": [
              "authorization-failed",
              "authorization-stale",
              "authorization-unavailable",
              "account-identity",
              "connection-failed",
              "organization-unresolved",
              "drive-access-not-granted"
            ]
          }
        }
      }
    }
  }
};

export default ConnectionSchema;
