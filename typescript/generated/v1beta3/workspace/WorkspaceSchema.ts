/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const WorkspaceSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Workspace",
    "description": "OpenAPI schema for workspace management in Meshery Cloud.",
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
  "servers": [
    {
      "url": "https://cloud.meshery.io",
      "description": "Meshery Cloud production server URL"
    },
    {
      "url": "https://staging-cloud.meshery.io",
      "description": "Meshery Cloud staging server URL"
    },
    {
      "url": "http://localhost:9876",
      "description": "Meshery Cloud development server URL (controlled via PORT environment variable)"
    }
  ],
  "security": [
    {
      "jwt": []
    }
  ],
  "tags": [
    {
      "name": "workspaces",
      "description": "APIs for Meshery Cloud workspaces."
    },
    {
      "name": "views",
      "description": "APIs for Meshery Cloud views associated with workspaces."
    },
    {
      "name": "designs",
      "description": "APIs for Meshery Cloud designs associated with workspaces."
    },
    {
      "name": "profiles",
      "description": "APIs for Meshery Cloud profiles associated with workspaces."
    }
  ],
  "paths": {
    "/api/workspaces": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "getWorkspaces",
        "x-mcp": {
          "expose": true,
          "title": "List workspaces",
          "scope": "profiles:read",
          "outputSchema": "#/components/schemas/WorkspaceSummaryPage",
          "description": "Read-only. Returns a page of the workspaces the caller can see. A workspace groups an organization's work, and assigning a publishing profile to a workspace is what lets the workspace's members read that profile; `getProfilesOfWorkspace` lists them. Each workspace is a summary: `id`, `name`, `description`, `organizationId` and its timestamps; owner details and metadata never reach this tool. Name an organization with `X-Current-Orgid` (the `organizationId` argument) or the `orgId` query to list its workspaces; when both are sent they must name the same organization, and a mismatch answers 400 (the organization selector in docs/mcp-operation-contract.md). With neither, the listing spans every organization the caller is a member of. `search` matches the name. An `X-Current-Orgid` or `orgId` that is not a UUID answers 400."
        },
        "summary": "Get all workspaces",
        "description": "Gets all workspaces accessible to the current user, optionally scoped to a specific organization. Without orgId the listing spans every organization the caller is a member of, so a caller with one organization (an anonymous user, for example) gets that organization's workspaces. An orgId that is not a UUID is answered 400. When `X-Current-Orgid` is also sent, it must name the same organization as the `orgId` query; a mismatch is refused with a 400 (the organization selector in docs/mcp-operation-contract.md).",
        "parameters": [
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
            "name": "orgId",
            "in": "query",
            "description": "Organization ID used to scope the workspace listing.",
            "schema": {
              "type": "string",
              "format": "uuid",
              "maxLength": 36
            },
            "required": false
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "JSON-encoded filter string used for assignment and soft-delete filters.",
            "schema": {
              "type": "string",
              "maxLength": 4096
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Workspaces",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of workspaces.",
                  "properties": {
                    "page": {
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "totalCount": {
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "workspaces": {
                      "type": "array",
                      "description": "List of workspaces with resolved owner details.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "AvailableWorkspace",
                        "type": "object",
                        "description": "Workspace with resolved owner details, as returned in list and get responses.",
                        "additionalProperties": false,
                        "properties": {
                          "id": {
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
                            "type": "string",
                            "description": "Name of the workspace.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "name",
                              "json": "name,omitempty"
                            }
                          },
                          "description": {
                            "type": "string",
                            "description": "Description of the workspace.",
                            "maxLength": 5000,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "description",
                              "json": "description,omitempty"
                            }
                          },
                          "orgName": {
                            "type": "string",
                            "description": "Name of the owning organization.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "org_name",
                              "json": "orgName,omitempty"
                            }
                          },
                          "owner": {
                            "type": "string",
                            "description": "Display name of the workspace owner.",
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner",
                              "json": "owner,omitempty"
                            }
                          },
                          "ownerId": {
                            "description": "User ID of the workspace owner.",
                            "x-go-name": "OwnerID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner_id",
                              "json": "ownerId,omitempty"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "ownerEmail": {
                            "type": "string",
                            "description": "Email address of the workspace owner.",
                            "format": "email",
                            "maxLength": 320,
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner_email",
                              "json": "ownerEmail,omitempty"
                            }
                          },
                          "ownerAvatar": {
                            "type": "string",
                            "description": "Avatar URL of the workspace owner.",
                            "format": "uri",
                            "maxLength": 2048,
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner_avatar",
                              "json": "ownerAvatar,omitempty"
                            }
                          },
                          "metadata": {
                            "type": "object",
                            "description": "Metadata associated with the workspace.",
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "metadata",
                              "json": "metadata,omitempty"
                            }
                          },
                          "organizationId": {
                            "description": "Organization to which this workspace belongs.",
                            "x-go-name": "OrganizationID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId,omitempty"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the workspace was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "CreatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the workspace was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the workspace was soft-deleted. Null while the workspace is active.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "yaml": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "x-go-type": "NullTime",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "DeletedAt",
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
          "workspaces"
        ],
        "operationId": "createWorkspace",
        "summary": "Create a workspace",
        "description": "Creates a new workspace.",
        "requestBody": {
          "description": "Body for creating a workspace",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for creating a workspace.",
                "required": [
                  "name",
                  "organizationId"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "description": "Name of the workspace.",
                    "minLength": 1,
                    "maxLength": 255,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "name,omitempty"
                    }
                  },
                  "description": {
                    "type": "string",
                    "description": "Description of the workspace.",
                    "maxLength": 5000,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "description,omitempty"
                    }
                  },
                  "organizationId": {
                    "type": "string",
                    "description": "Organization ID.",
                    "maxLength": 36,
                    "format": "uuid",
                    "x-go-type-skip-optional-pointer": true,
                    "x-go-name": "OrganizationID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "organizationId,omitempty"
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Metadata associated with the workspace.",
                    "x-go-type": "core.Map",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata,omitempty"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Created workspace",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/workspace.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "description": "A workspace is a logical grouping of resources within an organization. Workspaces provide a way to organize environments, designs, teams, and views. Learn more at https://docs.meshery.io/concepts/logical/workspaces",
                  "additionalProperties": false,
                  "type": "object",
                  "required": [
                    "id",
                    "name",
                    "organizationId",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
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
                      "type": "string",
                      "description": "Name of the workspace.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      }
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the workspace.",
                      "maxLength": 5000,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      }
                    },
                    "organizationId": {
                      "description": "Organization to which this workspace belongs.",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId,omitempty"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "owner": {
                      "description": "User ID of the workspace owner.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner,omitempty"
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
                      "description": "Metadata associated with the workspace.",
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the workspace was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at",
                        "json": "createdAt"
                      },
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the workspace was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the workspace was soft-deleted. Null while the workspace is active.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-go-type": "NullTime",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "DeletedAt",
                      "x-go-type-skip-optional-pointer": true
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
    "/api/workspaces/{workspaceId}": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "getWorkspaceById",
        "x-mcp": {
          "expose": true,
          "title": "Get a workspace",
          "scope": "profiles:read",
          "outputSchema": "#/components/schemas/WorkspaceSummary",
          "description": "Read-only. Returns the workspace with the given ID as a summary: `id`, `name`, `description`, `organizationId` and its timestamps; its owner and metadata never reach this tool. `getProfilesOfWorkspace` lists the publishing profiles assigned to it. The call acts in the organization `X-Current-Orgid` (the `organizationId` argument) names, or the caller's selected organization; a workspace outside that organization answers the same 404 as an unknown one. When the caller named no organization and several qualify, the call answers 409 with `choices`: repeat it with one `choices[].id` as the `organizationId` argument. A `workspaceId` or `X-Current-Orgid` that is not a UUID answers 400."
        },
        "summary": "Get a workspace by ID",
        "description": "Gets a workspace by its ID. With `X-Current-Orgid`, a workspace outside the named organization answers the same 404 as an unknown one.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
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
        "responses": {
          "200": {
            "description": "Workspace",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/workspace.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "description": "A workspace is a logical grouping of resources within an organization. Workspaces provide a way to organize environments, designs, teams, and views. Learn more at https://docs.meshery.io/concepts/logical/workspaces",
                  "additionalProperties": false,
                  "type": "object",
                  "required": [
                    "id",
                    "name",
                    "organizationId",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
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
                      "type": "string",
                      "description": "Name of the workspace.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      }
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the workspace.",
                      "maxLength": 5000,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      }
                    },
                    "organizationId": {
                      "description": "Organization to which this workspace belongs.",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId,omitempty"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "owner": {
                      "description": "User ID of the workspace owner.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner,omitempty"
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
                      "description": "Metadata associated with the workspace.",
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the workspace was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at",
                        "json": "createdAt"
                      },
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the workspace was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the workspace was soft-deleted. Null while the workspace is active.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-go-type": "NullTime",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "DeletedAt",
                      "x-go-type-skip-optional-pointer": true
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
      "put": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "updateWorkspace",
        "summary": "Update a workspace",
        "description": "Updates a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "requestBody": {
          "description": "Body for updating a workspace",
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Payload for updating a workspace.",
                "required": [
                  "organizationId"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "description": "Name of the workspace.",
                    "minLength": 1,
                    "maxLength": 255,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "name,omitempty"
                    }
                  },
                  "description": {
                    "type": "string",
                    "description": "Description of the workspace.",
                    "maxLength": 5000,
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "description,omitempty"
                    }
                  },
                  "organizationId": {
                    "type": "string",
                    "description": "Organization ID.",
                    "maxLength": 36,
                    "format": "uuid",
                    "x-go-type-skip-optional-pointer": true,
                    "x-go-name": "OrganizationID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "organizationId,omitempty"
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Metadata associated with the workspace.",
                    "x-go-type": "core.Map",
                    "x-go-type-skip-optional-pointer": true,
                    "x-oapi-codegen-extra-tags": {
                      "json": "metadata,omitempty"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Workspace",
            "content": {
              "application/json": {
                "schema": {
                  "$id": "https://schemas.meshery.io/workspace.yaml",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "description": "A workspace is a logical grouping of resources within an organization. Workspaces provide a way to organize environments, designs, teams, and views. Learn more at https://docs.meshery.io/concepts/logical/workspaces",
                  "additionalProperties": false,
                  "type": "object",
                  "required": [
                    "id",
                    "name",
                    "organizationId",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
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
                      "type": "string",
                      "description": "Name of the workspace.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name",
                        "json": "name,omitempty"
                      }
                    },
                    "description": {
                      "type": "string",
                      "description": "Description of the workspace.",
                      "maxLength": 5000,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "description",
                        "json": "description,omitempty"
                      }
                    },
                    "organizationId": {
                      "description": "Organization to which this workspace belongs.",
                      "x-go-name": "OrganizationID",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id",
                        "json": "organizationId,omitempty"
                      },
                      "type": "string",
                      "format": "uuid",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      }
                    },
                    "owner": {
                      "description": "User ID of the workspace owner.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner",
                        "json": "owner,omitempty"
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
                      "description": "Metadata associated with the workspace.",
                      "x-go-type": "core.Map",
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "metadata",
                        "json": "metadata"
                      }
                    },
                    "createdAt": {
                      "description": "Timestamp when the workspace was created.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at",
                        "yaml": "created_at",
                        "json": "createdAt"
                      },
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "CreatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp when the workspace was last updated.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at",
                        "yaml": "updated_at",
                        "json": "updatedAt"
                      },
                      "x-go-type": "time.Time",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "UpdatedAt",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "description": "Timestamp when the workspace was soft-deleted. Null while the workspace is active.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at",
                        "yaml": "deleted_at",
                        "json": "deletedAt,omitempty"
                      },
                      "x-go-type": "NullTime",
                      "type": "string",
                      "format": "date-time",
                      "x-go-name": "DeletedAt",
                      "x-go-type-skip-optional-pointer": true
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
      },
      "delete": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "deleteWorkspace",
        "summary": "Delete a workspace",
        "description": "Deletes a workspace by its ID.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "204": {
            "description": "Workspace deleted"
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
    "/api/workspaces/{workspaceId}/teams": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "getTeamsOfWorkspace",
        "summary": "Get teams assigned to a workspace",
        "description": "Gets teams assigned to or available for a workspace depending on the filter.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "JSON-encoded filter string used for assignment and soft-delete filters.",
            "schema": {
              "type": "string",
              "maxLength": 4096
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Teams",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of teams",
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
                    "teams": {
                      "type": "array",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "Team",
                        "$id": "https://schemas.meshery.io/team.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "description": "A Team is a group of one or more users. Teams are often used as a grouping mechanism for assigning permissions, whether in the context of an organization, a workspace, or some other domain within Meshery. Learn more at https://docs.meshery.io/concepts/logical/teams",
                        "additionalProperties": false,
                        "type": "object",
                        "required": [
                          "id",
                          "name",
                          "createdAt",
                          "updatedAt"
                        ],
                        "properties": {
                          "id": {
                            "description": "Team ID",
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
                            "description": "Team name",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "description": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "description"
                            },
                            "x-order": 3,
                            "type": "string",
                            "description": "Team description",
                            "maxLength": 5000
                          },
                          "owner": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner"
                            },
                            "x-order": 4,
                            "description": "User ID of the owner of the team",
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "metadata": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "metadata"
                            },
                            "x-order": 5,
                            "x-go-type": "core.Map",
                            "x-go-type-skip-optional-pointer": true,
                            "type": "object",
                            "description": "Additional metadata for the team"
                          },
                          "createdAt": {
                            "description": "Timestamp when the team was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "json": "createdAt"
                            },
                            "x-order": 6,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the team was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "json": "updatedAt"
                            },
                            "x-order": 7,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the team was soft-deleted, if applicable.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "json": "deletedAt"
                            },
                            "x-order": 8,
                            "x-go-type": "NullTime",
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          }
                        }
                      },
                      "description": "The teams of the teampage."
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
    "/api/workspaces/{workspaceId}/teams/{teamId}": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "assignTeamToWorkspace",
        "summary": "Assign a team to a workspace",
        "description": "Assigns a team to a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "teamId",
            "in": "path",
            "description": "Team ID",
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
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "Workspace team mappings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of workspace-team mappings.",
                  "properties": {
                    "page": {
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "totalCount": {
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "workspacesTeamsMapping": {
                      "type": "array",
                      "description": "Workspace-team mapping entries.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "WorkspacesTeamsMapping",
                        "type": "object",
                        "description": "Junction record linking a workspace to a team.",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "workspaceId",
                          "teamId"
                        ],
                        "properties": {
                          "id": {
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
                          "workspaceId": {
                            "description": "Workspace ID for this mapping.",
                            "x-go-name": "WorkspaceID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId"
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
                            "x-go-type-skip-optional-pointer": true,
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
                              "yaml": "created_at",
                              "json": "createdAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "CreatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the mapping was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the mapping was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "yaml": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "x-go-type": "NullTime",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "DeletedAt",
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
          "workspaces"
        ],
        "operationId": "unassignTeamFromWorkspace",
        "summary": "Unassign a team from a workspace",
        "description": "Removes a team from a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "teamId",
            "in": "path",
            "description": "Team ID",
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
            },
            "required": true
          }
        ],
        "responses": {
          "204": {
            "description": "Workspace team mapping removed"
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
    "/api/workspaces/{workspaceId}/environments": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "getEnvironmentsOfWorkspace",
        "summary": "Get environments assigned to a workspace",
        "description": "Gets environments assigned to or available for a workspace depending on the filter.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "JSON-encoded filter string used for assignment and soft-delete filters.",
            "schema": {
              "type": "string",
              "maxLength": 4096
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Environments",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of environments.",
                  "properties": {
                    "page": {
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "totalCount": {
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "environments": {
                      "type": "array",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "Environment",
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
                      "description": "Environments associated with this resource."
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
    "/api/workspaces/{workspaceId}/environments/{environmentId}": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces"
        ],
        "operationId": "assignEnvironmentToWorkspace",
        "summary": "Assign an environment to a workspace",
        "description": "Assigns an environment to a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "environmentId",
            "in": "path",
            "description": "Environment ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "environment_id",
                "json": "environment_id"
              },
              "x-go-type-name": "EnvironmentId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "Workspace environment mappings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of workspace-environment mappings.",
                  "properties": {
                    "page": {
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "totalCount": {
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "workspacesEnvironmentsMapping": {
                      "type": "array",
                      "description": "Workspace-environment mapping entries.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "WorkspacesEnvironmentsMapping",
                        "type": "object",
                        "description": "Junction record linking a workspace to an environment.",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "workspaceId",
                          "environmentId"
                        ],
                        "properties": {
                          "id": {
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
                          "workspaceId": {
                            "description": "Workspace ID for this mapping.",
                            "x-go-name": "WorkspaceID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "environmentId": {
                            "description": "Environment ID for this mapping.",
                            "x-go-name": "EnvironmentID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "environment_id",
                              "json": "environmentId"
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
                              "yaml": "created_at",
                              "json": "createdAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "CreatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the mapping was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the mapping was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "yaml": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "x-go-type": "NullTime",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "DeletedAt",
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
          "workspaces"
        ],
        "operationId": "unassignEnvironmentFromWorkspace",
        "summary": "Unassign an environment from a workspace",
        "description": "Removes an environment from a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "environmentId",
            "in": "path",
            "description": "Environment ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "environment_id",
                "json": "environment_id"
              },
              "x-go-type-name": "EnvironmentId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "204": {
            "description": "Workspace environment mapping removed"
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
    "/api/workspaces/{workspaceId}/designs": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces",
          "designs"
        ],
        "operationId": "getDesignsOfWorkspace",
        "summary": "Get designs assigned to a workspace",
        "description": "Gets designs assigned to or available for a workspace depending on the filter.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "JSON-encoded filter string used for assignment and soft-delete filters.",
            "schema": {
              "type": "string",
              "maxLength": 4096
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Designs",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of designs.",
                  "properties": {
                    "page": {
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "totalCount": {
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "designs": {
                      "type": "array",
                      "description": "Designs in this page.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "type": "object",
                        "properties": {
                          "catalogData": {
                            "x-go-type": "catalogv1beta1.CatalogData",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta1/catalog",
                              "name": "catalogv1beta1"
                            },
                            "type": "object",
                            "additionalProperties": false,
                            "properties": {
                              "publishedVersion": {
                                "description": "Tracks the specific content version that has been made available in the Catalog.",
                                "type": "string"
                              },
                              "contentClass": {
                                "description": "Published content is classifed by its support level. Content classes help you understand the origin and expected support level for each piece of content. It is important to note that the level of support may vary within each class, and you should exercise discretion when using community-contributed content.",
                                "type": "string",
                                "oneOf": [
                                  {
                                    "const": "official",
                                    "description": "Content produced and fully supported by Meshery maintainers. This represents the highest level of support and is considered the most reliable."
                                  },
                                  {
                                    "const": "verified",
                                    "description": "Content produced by partners and verified by Meshery maintainers. While not directly maintained by Meshery, it has undergone a verification process to ensure quality and compatibility."
                                  },
                                  {
                                    "const": "community",
                                    "description": "Content produced and shared by Meshery users. This includes a wide range of content, such as performance profiles, test results, filters, patterns, and applications. Community content may have varying levels of support and reliability."
                                  }
                                ]
                              },
                              "compatibility": {
                                "type": "array",
                                "title": "Model",
                                "items": {
                                  "enum": [
                                    "kubernetes"
                                  ],
                                  "type": "string"
                                },
                                "uniqueItems": true,
                                "minItems": 1,
                                "description": "One or more models associated with this catalog item. For designs, a list of one or more models implicated by components within the design. For models, this is self-referential."
                              },
                              "patternCaveats": {
                                "type": "string",
                                "title": "Caveats and Considerations",
                                "description": "Specific stipulations to consider and known behaviors to be aware of when using this design."
                              },
                              "patternInfo": {
                                "type": "string",
                                "title": "Description",
                                "minLength": 1,
                                "description": "Purpose of the design along with its intended and unintended uses."
                              },
                              "type": {
                                "type": "string",
                                "title": "Type",
                                "enum": [
                                  "Deployment",
                                  "Observability",
                                  "Resiliency",
                                  "Scaling",
                                  "Security",
                                  "Traffic-management",
                                  "Troubleshooting",
                                  "Workloads"
                                ],
                                "default": "Deployment",
                                "description": "Categorization of the type of design or operational flow depicted in this design."
                              },
                              "imageURL": {
                                "type": "array",
                                "items": {
                                  "type": "string",
                                  "format": "uri",
                                  "pattern": "^(https?|http?|oci)://"
                                },
                                "description": "Contains reference to the dark and light mode snapshots of the design."
                              }
                            },
                            "required": [
                              "compatibility",
                              "patternCaveats",
                              "patternInfo",
                              "type"
                            ]
                          },
                          "created_at": {
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "user_id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "organizationId": {
                            "description": "The organization the design belongs to. The server sets it from the session organization. Never accepted from clients. Optional on this superseded shape, which workspace design lists still return. v1beta3 MesheryPattern requires it. A client value on the deprecated design write is ignored. A workspace this design is assigned to must belong to this same organization.\n",
                            "readOnly": true,
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organizationId,omitempty"
                            },
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "canEdit": {
                            "type": "boolean",
                            "readOnly": true,
                            "description": "Server-computed: whether the caller may change this design. Never accepted from clients. Absent when the server does not report it.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "-",
                              "json": "canEdit,omitempty"
                            }
                          },
                          "location": {
                            "type": "object",
                            "additionalProperties": {
                              "type": "string"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "name": {
                            "type": "string",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "patternFile": {
                            "x-go-type": "PatternFile",
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Design Schema",
                            "description": "Designs are your primary tool for collaborative authorship of your infrastructure, workflow, and processes.",
                            "type": "object",
                            "additionalProperties": false,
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
                                "description": "Name of the design; a descriptive, but concise title for the design document.",
                                "x-order": 2
                              },
                              "schemaVersion": {
                                "description": "Specifies the version of the schema to which the design conforms.",
                                "x-order": 3,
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
                                "default": "v0.0.1",
                                "x-order": 4,
                                "description": "Revision of the design as expressed by an auto-incremented, SemVer-compliant version number. May be manually set by a user or third-party system, but will always be required to be of version number higher than the previously defined version number.",
                                "minLength": 1,
                                "maxLength": 50,
                                "type": "string",
                                "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                              },
                              "metadata": {
                                "type": "object",
                                "x-order": 5,
                                "additionalProperties": true,
                                "properties": {
                                  "resolvedAliases": {
                                    "description": "Map of resolved aliases present in the design",
                                    "type": "object",
                                    "x-go-type": "map[string]core.ResolvedAlias",
                                    "x-go-type-import": {
                                      "path": "github.com/meshery/schemas/models/core",
                                      "name": "core"
                                    },
                                    "additionalProperties": {
                                      "description": "An resolved alias is an component that acts as an ref/pointer to a field in another component, resolvedAlias are aware of there immediate parents and completely resolved parents also",
                                      "allOf": [
                                        {
                                          "description": "An alias is an component that acts as an ref/pointer to a field in another component, nonResolvedAlias are not aware of there immediate parents",
                                          "type": "object",
                                          "properties": {
                                            "relationship_id": {
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              }
                                            },
                                            "alias_component_id": {
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              }
                                            },
                                            "immediate_parent_id": {
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              }
                                            },
                                            "immediate_ref_field_path": {
                                              "type": "array",
                                              "items": {
                                                "type": "string"
                                              }
                                            }
                                          },
                                          "required": [
                                            "relationship_id",
                                            "alias_component_id",
                                            "immediate_parent_id",
                                            "immediate_ref_field_path"
                                          ]
                                        },
                                        {
                                          "type": "object",
                                          "properties": {
                                            "resolved_parent_id": {
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              }
                                            },
                                            "resolved_ref_field_path": {
                                              "type": "array",
                                              "items": {
                                                "type": "string"
                                              }
                                            }
                                          },
                                          "required": [
                                            "resolved_parent_id",
                                            "resolved_ref_field_path"
                                          ]
                                        }
                                      ]
                                    }
                                  }
                                }
                              },
                              "components": {
                                "description": "A list of one or more component declarations.",
                                "minItems": 0,
                                "x-order": 6,
                                "type": "array",
                                "x-go-type": "[]*component.ComponentDefinition",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta1/component",
                                  "name": "component"
                                },
                                "items": {
                                  "allOf": [
                                    {
                                      "$id": "https://schemas.meshery.io/component.yaml",
                                      "$schema": "http://json-schema.org/draft-07/schema#",
                                      "description": "Components are reusable building blocks for depicting capabilities defined within models. Learn more at https://docs.meshery.io/concepts/components",
                                      "additionalProperties": false,
                                      "type": "object",
                                      "properties": {
                                        "id": {
                                          "type": "string",
                                          "format": "uuid",
                                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                          "x-go-type": "uuid.UUID",
                                          "x-go-type-import": {
                                            "path": "github.com/gofrs/uuid"
                                          },
                                          "x-order": 1,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "id",
                                            "json": "id"
                                          }
                                        },
                                        "schemaVersion": {
                                          "x-order": 2,
                                          "description": "Specifies the version of the schema to which the component definition conforms.",
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "schemaVersion",
                                            "json": "schemaVersion"
                                          },
                                          "default": "components.meshery.io/v1beta1",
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
                                          "x-order": 3,
                                          "description": "Version of the component definition.",
                                          "minLength": 1,
                                          "maxLength": 50,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "version",
                                            "json": "version"
                                          },
                                          "type": "string",
                                          "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                                        },
                                        "displayName": {
                                          "x-order": 4,
                                          "description": "Name of the component in human-readible format.",
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "displayName",
                                            "json": "displayName"
                                          },
                                          "type": "string",
                                          "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                                        },
                                        "description": {
                                          "x-order": 5,
                                          "type": "string",
                                          "description": "A written representation of the purpose and characteristics of the component.",
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "description",
                                            "json": "description"
                                          }
                                        },
                                        "format": {
                                          "x-order": 6,
                                          "type": "string",
                                          "enum": [
                                            "JSON",
                                            "CUE"
                                          ],
                                          "default": "JSON",
                                          "description": "Format specifies the format used in the `component.schema` field. JSON is the default.",
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "format",
                                            "json": "format"
                                          }
                                        },
                                        "model": {
                                          "x-go-type": "*modelv1beta1.ModelDefinition",
                                          "x-go-type-import": {
                                            "path": "github.com/meshery/schemas/models/v1beta1/model",
                                            "name": "modelv1beta1"
                                          },
                                          "x-order": 7,
                                          "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "foreignKey:ModelId;references:ID",
                                            "json": "model",
                                            "yaml": "model"
                                          },
                                          "$id": "https://schemas.meshery.io/model.yaml",
                                          "$schema": "http://json-schema.org/draft-07/schema#",
                                          "additionalProperties": false,
                                          "type": "object",
                                          "properties": {
                                            "id": {
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              },
                                              "x-order": 1,
                                              "x-oapi-codegen-extra-tags": {
                                                "yaml": "id",
                                                "json": "id"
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
                                                  "type": "string",
                                                  "format": "uuid",
                                                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                                  "x-go-type": "uuid.UUID",
                                                  "x-go-type-import": {
                                                    "path": "github.com/gofrs/uuid"
                                                  },
                                                  "x-order": 1,
                                                  "x-go-name": "ID",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "db": "id",
                                                    "yaml": "id"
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
                                                  "type": "string",
                                                  "format": "uuid",
                                                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                                  "x-go-type": "uuid.UUID",
                                                  "x-go-type-import": {
                                                    "path": "github.com/gofrs/uuid"
                                                  },
                                                  "x-go-name": "CredentialID",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "db": "credential_id",
                                                    "yaml": "credentialId"
                                                  },
                                                  "x-order": 3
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
                                                  "type": "string",
                                                  "format": "uuid",
                                                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                                  "x-go-type": "uuid.UUID",
                                                  "x-go-type-import": {
                                                    "path": "github.com/gofrs/uuid"
                                                  },
                                                  "x-go-name": "UserID",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "db": "owner",
                                                    "yaml": "user_id"
                                                  },
                                                  "x-order": 9
                                                },
                                                "created_at": {
                                                  "type": "string",
                                                  "format": "date-time",
                                                  "x-go-type-skip-optional-pointer": true,
                                                  "x-oapi-codegen-extra-tags": {
                                                    "db": "created_at",
                                                    "yaml": "created_at"
                                                  },
                                                  "x-order": 10
                                                },
                                                "updated_at": {
                                                  "type": "string",
                                                  "format": "date-time",
                                                  "x-go-type-skip-optional-pointer": true,
                                                  "x-oapi-codegen-extra-tags": {
                                                    "db": "updated_at",
                                                    "yaml": "updated_at"
                                                  },
                                                  "x-order": 11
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
                                                  "type": "string",
                                                  "format": "uuid",
                                                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                                  "x-go-type": "uuid.UUID",
                                                  "x-go-type-import": {
                                                    "path": "github.com/gofrs/uuid"
                                                  },
                                                  "x-go-name": "OrganizationID",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "db": "organization_id",
                                                    "json": "organizationId,omitempty",
                                                    "yaml": "organizationId"
                                                  },
                                                  "x-order": 15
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
                                                        "type": "string",
                                                        "format": "uuid",
                                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                                        "x-go-type": "uuid.UUID",
                                                        "x-go-type-import": {
                                                          "path": "github.com/gofrs/uuid"
                                                        },
                                                        "x-order": 1,
                                                        "x-go-name": "ID",
                                                        "x-oapi-codegen-extra-tags": {
                                                          "db": "id",
                                                          "yaml": "id"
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
                                                        "type": "string",
                                                        "format": "uuid",
                                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                                        "x-go-type": "uuid.UUID",
                                                        "x-go-type-import": {
                                                          "path": "github.com/gofrs/uuid"
                                                        },
                                                        "x-go-name": "OrganizationID",
                                                        "x-oapi-codegen-extra-tags": {
                                                          "db": "organization_id",
                                                          "yaml": "organization_id"
                                                        },
                                                        "x-order": 5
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
                                                          "db": "owner",
                                                          "yaml": "owner"
                                                        },
                                                        "x-order": 6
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
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              },
                                              "x-oapi-codegen-extra-tags": {
                                                "yaml": "connection_id",
                                                "json": "connection_id",
                                                "gorm": "column:connection_id"
                                              },
                                              "x-order": 8
                                            },
                                            "categoryId": {
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              },
                                              "x-oapi-codegen-extra-tags": {
                                                "yaml": "-",
                                                "json": "-",
                                                "gorm": "categoryID"
                                              },
                                              "x-order": 8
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
                                        "modelReference": {
                                          "x-go-type": "modelv1beta1.ModelReference",
                                          "x-go-type-import": {
                                            "path": "github.com/meshery/schemas/models/v1beta1/model",
                                            "name": "modelv1beta1"
                                          },
                                          "x-order": 8,
                                          "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "-"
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
                                        "modelId": {
                                          "type": "string",
                                          "format": "uuid",
                                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                          "x-go-type": "uuid.UUID",
                                          "x-go-type-import": {
                                            "path": "github.com/gofrs/uuid"
                                          },
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "index:idx_component_definition_dbs_model_id,column:model_id",
                                            "yaml": "-",
                                            "json": "-"
                                          }
                                        },
                                        "styles": {
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "type:bytes;serializer:json",
                                            "yaml": "styles",
                                            "json": "styles"
                                          },
                                          "x-go-type": "core.ComponentStyles",
                                          "x-go-type-import": {
                                            "path": "github.com/meshery/schemas/models/core",
                                            "name": "core"
                                          },
                                          "x-order": 8,
                                          "type": "object",
                                          "description": "Visualization styles for a component",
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
                                                  "description": "Primary color of the component used for UI representation."
                                                },
                                                "secondaryColor": {
                                                  "type": "string",
                                                  "description": "Secondary color of the entity used for UI representation."
                                                },
                                                "svgWhite": {
                                                  "type": "string",
                                                  "description": "White SVG of the entity used for UI representation on dark background."
                                                },
                                                "svgColor": {
                                                  "type": "string",
                                                  "description": "Colored SVG of the entity used for UI representation on light background."
                                                },
                                                "svgComplete": {
                                                  "type": "string",
                                                  "description": "Complete SVG of the entity used for UI representation, often inclusive of background."
                                                },
                                                "color": {
                                                  "type": "string",
                                                  "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "text-opacity": {
                                                  "type": "number",
                                                  "description": "The opacity of the label text, including its outline.",
                                                  "minimum": 0,
                                                  "maximum": 1
                                                },
                                                "font-family": {
                                                  "type": "string",
                                                  "description": "A comma-separated list of font names to use on the label text."
                                                },
                                                "font-size": {
                                                  "type": "string",
                                                  "description": "The size of the label text."
                                                },
                                                "font-style": {
                                                  "type": "string",
                                                  "description": "A CSS font style to be applied to the label text."
                                                },
                                                "font-weight": {
                                                  "type": "string",
                                                  "description": "A CSS font weight to be applied to the label text."
                                                },
                                                "text-transform": {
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
                                                "z-index": {
                                                  "type": "integer",
                                                  "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index."
                                                },
                                                "label": {
                                                  "type": "string",
                                                  "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id"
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
                                                      "x-go-type": "float64"
                                                    },
                                                    "y": {
                                                      "type": "number",
                                                      "description": "The y-coordinate of the node.",
                                                      "x-go-type": "float64"
                                                    }
                                                  }
                                                },
                                                "body-text": {
                                                  "type": "string",
                                                  "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id"
                                                },
                                                "body-text-wrap": {
                                                  "type": "string",
                                                  "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'."
                                                },
                                                "body-text-max-width": {
                                                  "type": "string",
                                                  "description": "The maximum width for wrapping text in the node."
                                                },
                                                "body-text-opacity": {
                                                  "type": "number",
                                                  "description": "The opacity of the node's body text, including its outline.",
                                                  "minimum": 0,
                                                  "maximum": 1
                                                },
                                                "body-text-background-color": {
                                                  "type": "string",
                                                  "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "body-text-font-size": {
                                                  "type": "number",
                                                  "description": "The size of the node's body text."
                                                },
                                                "body-text-color": {
                                                  "type": "string",
                                                  "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "body-text-font-weight": {
                                                  "type": "string",
                                                  "description": "A CSS font weight to be applied to the node's body text."
                                                },
                                                "body-text-horizontal-align": {
                                                  "type": "string",
                                                  "description": "A CSS horizontal alignment to be applied to the node's body text."
                                                },
                                                "body-text-decoration": {
                                                  "type": "string",
                                                  "description": "A CSS text decoration to be applied to the node's body text."
                                                },
                                                "body-text-vertical-align": {
                                                  "type": "string",
                                                  "description": "A CSS vertical alignment to be applied to the node's body text."
                                                },
                                                "width": {
                                                  "type": "number",
                                                  "description": "The width of the node's body or the width of an edge's line."
                                                },
                                                "height": {
                                                  "type": "number",
                                                  "description": "The height of the node's body"
                                                },
                                                "background-image": {
                                                  "type": "string",
                                                  "description": "The URL that points to the image to show in the node."
                                                },
                                                "background-color": {
                                                  "type": "string",
                                                  "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "background-blacken": {
                                                  "type": "number",
                                                  "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                                                  "maximum": 1,
                                                  "minimum": -1
                                                },
                                                "background-opacity": {
                                                  "type": "number",
                                                  "description": "The opacity level of the node's background colour",
                                                  "maximum": 1,
                                                  "minimum": 0
                                                },
                                                "background-position-x": {
                                                  "type": "string",
                                                  "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                                },
                                                "background-position-y": {
                                                  "type": "string",
                                                  "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                                },
                                                "background-offset-x": {
                                                  "type": "string",
                                                  "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                                },
                                                "background-offset-y": {
                                                  "type": "string",
                                                  "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                                },
                                                "background-fit": {
                                                  "type": "string",
                                                  "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'."
                                                },
                                                "background-clip": {
                                                  "type": "string",
                                                  "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'."
                                                },
                                                "background-width-relative-to": {
                                                  "type": "string",
                                                  "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'."
                                                },
                                                "background-height-relative-to": {
                                                  "type": "string",
                                                  "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'."
                                                },
                                                "border-width": {
                                                  "type": "number",
                                                  "description": "The size of the node's border.",
                                                  "minimum": 0
                                                },
                                                "border-style": {
                                                  "type": "string",
                                                  "description": "The style of the node's border",
                                                  "enum": [
                                                    "solid",
                                                    "dotted",
                                                    "dashed",
                                                    "double"
                                                  ]
                                                },
                                                "border-color": {
                                                  "type": "string",
                                                  "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "border-opacity": {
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
                                                "text-halign": {
                                                  "type": "string",
                                                  "description": "The horizontal alignment of a node's label",
                                                  "enum": [
                                                    "left",
                                                    "center",
                                                    "right"
                                                  ]
                                                },
                                                "text-valign": {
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
                                                "active-bg-color": {
                                                  "type": "string",
                                                  "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "active-bg-opacity": {
                                                  "type": "string",
                                                  "description": "The opacity of the active background indicator. Selector needs to be *core*."
                                                },
                                                "active-bg-size": {
                                                  "type": "string",
                                                  "description": "The opacity of the active background indicator. Selector needs to be *core*."
                                                },
                                                "selection-box-color": {
                                                  "type": "string",
                                                  "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "selection-box-border-width": {
                                                  "type": "number",
                                                  "description": "The size of the border on the selection box. Selector needs to be *core*"
                                                },
                                                "selection-box-opacity": {
                                                  "type": "number",
                                                  "description": "The opacity of the selection box. Selector needs to be *core*",
                                                  "minimum": 0,
                                                  "maximum": 1
                                                },
                                                "outside-texture-bg-color": {
                                                  "type": "string",
                                                  "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "outside-texture-bg-opacity": {
                                                  "type": "number",
                                                  "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                                                  "minimum": 0,
                                                  "maximum": 1
                                                },
                                                "shape-polygon-points": {
                                                  "type": "string",
                                                  "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )"
                                                },
                                                "menu-background-color": {
                                                  "type": "string",
                                                  "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g."
                                                },
                                                "menu-background-opacity": {
                                                  "type": "number",
                                                  "description": "The opacity of the background of the component menu.",
                                                  "minimum": 0,
                                                  "maximum": 1
                                                },
                                                "menu-forground-color": {
                                                  "type": "string",
                                                  "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g."
                                                }
                                              }
                                            }
                                          ]
                                        },
                                        "capabilities": {
                                          "x-order": 9,
                                          "type": "array",
                                          "description": "Meshery manages components in accordance with their specific capabilities. This field explicitly identifies those capabilities largely by what actions a given component supports; e.g. metric-scrape, sub-interface, and so on. This field is extensible. ComponentDefinitions may define a broad array of capabilities, which are in-turn dynamically interpretted by Meshery for full lifecycle management.",
                                          "items": {
                                            "x-go-type": "capabilityv1beta1.Capability",
                                            "x-go-type-import": {
                                              "path": "github.com/meshery/schemas/models/v1beta1/capability",
                                              "name": "capabilityv1beta1"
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
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "type:bytes;serializer:json",
                                            "yaml": "capabilities",
                                            "json": "capabilities"
                                          },
                                          "default": [
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Performance Test",
                                              "description": "Initiate a performance test. Meshery will execute the load generation, collect metrics, and present the results.",
                                              "kind": "action",
                                              "type": "operator",
                                              "subType": "perf-test",
                                              "key": "",
                                              "entityState": [
                                                "instance"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            },
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Workload Configuration",
                                              "description": "Configure the workload specific setting of a component",
                                              "kind": "mutate",
                                              "type": "configuration",
                                              "subType": "config",
                                              "key": "",
                                              "entityState": [
                                                "declaration"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            },
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Labels and Annotations Configuration",
                                              "description": "Configure Labels And Annotations for  the component ",
                                              "kind": "mutate",
                                              "type": "configuration",
                                              "subType": "labels-and-annotations",
                                              "key": "",
                                              "entityState": [
                                                "declaration"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            },
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Relationships",
                                              "description": "View relationships for the component",
                                              "kind": "view",
                                              "type": "configuration",
                                              "subType": "relationship",
                                              "key": "",
                                              "entityState": [
                                                "declaration",
                                                "instance"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            },
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Json Schema",
                                              "description": "View Component Definition ",
                                              "kind": "view",
                                              "type": "configuration",
                                              "subType": "definition",
                                              "key": "",
                                              "entityState": [
                                                "declaration",
                                                "instance"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            },
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Styling",
                                              "description": "Configure the visual styles for the component",
                                              "kind": "mutate",
                                              "type": "style",
                                              "subType": "",
                                              "key": "",
                                              "entityState": [
                                                "declaration"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            },
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Change Shape",
                                              "description": "Change the shape of the component",
                                              "kind": "mutate",
                                              "type": "style",
                                              "subType": "shape",
                                              "key": "",
                                              "entityState": [
                                                "declaration"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            },
                                            {
                                              "schemaVersion": "capability.meshery.io/v1beta1",
                                              "version": "0.7.0",
                                              "displayName": "Compound Drag And Drop",
                                              "description": "Drag and Drop a component into a parent component in graph view",
                                              "kind": "interaction",
                                              "type": "graph",
                                              "subType": "compoundDnd",
                                              "key": "",
                                              "entityState": [
                                                "declaration"
                                              ],
                                              "status": "enabled",
                                              "metadata": null
                                            }
                                          ]
                                        },
                                        "status": {
                                          "x-order": 10,
                                          "type": "string",
                                          "description": "Status of component, including:\n- duplicate: this component is a duplicate of another. The component that is to be the canonical reference and that is duplicated by other components should not be assigned the 'duplicate' status.\n- maintenance: model is unavailable for a period of time.\n- enabled: model is available for use for all users of this Meshery Server.\n- ignored: model is unavailable for use for all users of this Meshery Server.",
                                          "default": "enabled",
                                          "enum": [
                                            "ignored",
                                            "enabled",
                                            "duplicate",
                                            "resolved",
                                            "open"
                                          ],
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "status",
                                            "json": "status"
                                          }
                                        },
                                        "metadata": {
                                          "x-order": 11,
                                          "type": "object",
                                          "description": "Metadata contains additional information associated with the component.",
                                          "required": [
                                            "genealogy",
                                            "isAnnotation",
                                            "isNamespaced",
                                            "published",
                                            "instanceDetails",
                                            "configurationUISchema"
                                          ],
                                          "properties": {
                                            "genealogy": {
                                              "x-order": 1,
                                              "type": "string",
                                              "description": "Genealogy represents the various representational states of the component."
                                            },
                                            "isAnnotation": {
                                              "x-order": 2,
                                              "type": "boolean",
                                              "description": "Identifies whether the component is semantically meaningful or not; identifies whether the component should be treated as deployable entity or is for purposes of logical representation.",
                                              "default": false
                                            },
                                            "isNamespaced": {
                                              "x-order": 3,
                                              "type": "boolean",
                                              "description": "Identifies whether the component is scoped to namespace or clsuter wide."
                                            },
                                            "published": {
                                              "x-order": 4,
                                              "type": "boolean",
                                              "description": "'published' controls whether the component should be registered in Meshery Registry. When the same 'published' property in Models, is set to 'false', the Model property takes precedence with all Entities in the Model not being registered."
                                            },
                                            "instanceDetails": {
                                              "x-order": 5,
                                              "type": "object",
                                              "description": "InstanceDetails contains information about the instance of the component."
                                            },
                                            "configurationUISchema": {
                                              "x-order": 6,
                                              "type": "string",
                                              "description": "Defines the UI schema for rendering the component's configuration. For more details, visit: https://rjsf-team.github.io/react-jsonschema-form/docs/api-reference/uiSchema/ ."
                                            }
                                          },
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "type:bytes;serializer:json"
                                          },
                                          "additionalProperties": true
                                        },
                                        "configuration": {
                                          "x-order": 12,
                                          "description": "The configuration of the component. The configuration is based on the schema defined within the component definition(component.schema).",
                                          "type": "object",
                                          "$comment": "The configuration of the component. The configuration is based on the schema defined within the component definition(component.schema).",
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "type:bytes;serializer:json"
                                          }
                                        },
                                        "component": {
                                          "x-order": 13,
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "type:bytes;serializer:json"
                                          },
                                          "x-go-type": "Component",
                                          "description": "data related to the third party capability that Component Defintion wraps , this is herematicaly sealed an",
                                          "type": "object",
                                          "properties": {
                                            "version": {
                                              "type": "string",
                                              "description": "Version of the component produced by the registrant. Example: APIVersion of a Kubernetes Pod.",
                                              "x-order": 1
                                            },
                                            "kind": {
                                              "type": "string",
                                              "description": "The unique identifier (name) assigned by the registrant to this component. Example: A Kubernetes Pod is of kind 'Pod'.",
                                              "x-order": 2
                                            },
                                            "schema": {
                                              "type": "string",
                                              "description": "JSON schema of the object as defined by the registrant.",
                                              "x-order": 3
                                            }
                                          },
                                          "required": [
                                            "version",
                                            "kind",
                                            "schema"
                                          ]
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
                                        "displayName",
                                        "description",
                                        "schemaVersion",
                                        "format",
                                        "version",
                                        "configuration",
                                        "metadata",
                                        "model",
                                        "modelReference",
                                        "component"
                                      ]
                                    }
                                  ]
                                }
                              },
                              "preferences": {
                                "x-go-type": "DesignPreferences",
                                "type": "object",
                                "description": "Design-level preferences",
                                "x-order": 7,
                                "properties": {
                                  "layers": {
                                    "type": "object",
                                    "description": "Map of available layers, where keys are layer names."
                                  }
                                },
                                "required": [
                                  "layers"
                                ]
                              },
                              "relationships": {
                                "description": "List of relationships between components",
                                "type": "array",
                                "x-order": 8,
                                "x-go-type": "[]*relationship.RelationshipDefinition",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta2/relationship",
                                  "name": "relationship"
                                },
                                "items": {
                                  "allOf": [
                                    {
                                      "description": "Relationships define the nature of interaction between interconnected components in Meshery. The combination of relationship properties kind, type, and subtype characterize various genealogical relations among and between components. Relationships have selectors, selector sets, metadata, and optional parameters. Learn more at https://docs.meshery.io/concepts/logical/relationships.",
                                      "type": "object",
                                      "required": [
                                        "schemaVersion",
                                        "version",
                                        "model",
                                        "kind",
                                        "type",
                                        "subType",
                                        "id"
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
                                          "x-go-type-skip-optional-pointer": true,
                                          "x-order": 1,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "id",
                                            "json": "id"
                                          }
                                        },
                                        "schemaVersion": {
                                          "description": "Specifies the version of the schema used for the relationship definition.",
                                          "x-order": 8,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "schemaVersion",
                                            "json": "schemaVersion"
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
                                        "version": {
                                          "description": "Specifies the version of the relationship definition.",
                                          "x-order": 13,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "version",
                                            "json": "version"
                                          },
                                          "type": "string",
                                          "minLength": 5,
                                          "maxLength": 100,
                                          "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                                        },
                                        "kind": {
                                          "description": "Kind of the Relationship. Learn more about relationships - https://docs.meshery.io/concepts/logical/relationships.",
                                          "type": "string",
                                          "enum": [
                                            "hierarchical",
                                            "edge",
                                            "sibling"
                                          ],
                                          "x-order": 4,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "kind",
                                            "json": "kind"
                                          }
                                        },
                                        "type": {
                                          "description": "Classification of relationships. Used to group relationships similar in nature.",
                                          "type": "string",
                                          "x-go-name": "RelationshipType",
                                          "x-go-type-skip-optional-pointer": true,
                                          "x-order": 12,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "type",
                                            "json": "type",
                                            "gorm": "column:type"
                                          }
                                        },
                                        "subType": {
                                          "description": "Most granular unit of relationship classification. The combination of Kind, Type and SubType together uniquely identify a Relationship.",
                                          "type": "string",
                                          "x-go-type-skip-optional-pointer": true,
                                          "x-order": 10,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "subType",
                                            "json": "subType"
                                          }
                                        },
                                        "status": {
                                          "type": "string",
                                          "description": "Status of the relationship.",
                                          "enum": [
                                            "enabled",
                                            "ignored",
                                            "deleted",
                                            "approved",
                                            "pending"
                                          ],
                                          "x-order": 11,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "status",
                                            "json": "status"
                                          }
                                        },
                                        "capabilities": {
                                          "type": "array",
                                          "description": "Capabilities associated with the relationship.",
                                          "x-order": 2,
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
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "capabilities",
                                            "json": "capabilities,omitempty",
                                            "gorm": "type:bytes;serializer:json"
                                          }
                                        },
                                        "metadata": {
                                          "x-go-type": "Relationship_Metadata",
                                          "x-order": 5,
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "type:bytes;serializer:json",
                                            "yaml": "metadata",
                                            "json": "metadata,omitempty"
                                          },
                                          "type": "object",
                                          "description": "Metadata contains additional information associated with the Relationship.",
                                          "additionalProperties": true,
                                          "properties": {
                                            "description": {
                                              "description": "Characterization of the meaning of the relationship and its relevance to both Meshery and entities under management.",
                                              "type": "string",
                                              "x-oapi-codegen-extra-tags": {
                                                "yaml": "description",
                                                "json": "description"
                                              }
                                            },
                                            "styles": {
                                              "x-go-type": "RelationshipDefinitionMetadataStyles",
                                              "x-oapi-codegen-extra-tags": {
                                                "yaml": "styles",
                                                "json": "styles"
                                              },
                                              "type": "object",
                                              "description": "Visualization styles for a relationship",
                                              "required": [
                                                "primaryColor",
                                                "svgColor",
                                                "svgWhite"
                                              ],
                                              "properties": {
                                                "primaryColor": {
                                                  "type": "string",
                                                  "description": "Primary color of the component used for UI representation.",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "primaryColor",
                                                    "json": "primaryColor"
                                                  }
                                                },
                                                "secondaryColor": {
                                                  "type": "string",
                                                  "description": "Secondary color of the entity used for UI representation.",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "secondaryColor,omitempty",
                                                    "json": "secondaryColor,omitempty"
                                                  }
                                                },
                                                "svgWhite": {
                                                  "type": "string",
                                                  "description": "White SVG of the entity used for UI representation on dark background.",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "svgWhite",
                                                    "json": "svgWhite"
                                                  }
                                                },
                                                "svgColor": {
                                                  "type": "string",
                                                  "description": "Colored SVG of the entity used for UI representation on light background.",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "svgColor",
                                                    "json": "svgColor"
                                                  }
                                                },
                                                "svgComplete": {
                                                  "type": "string",
                                                  "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "svgComplete,omitempty",
                                                    "json": "svgComplete,omitempty"
                                                  }
                                                },
                                                "color": {
                                                  "type": "string",
                                                  "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "color,omitempty",
                                                    "json": "color,omitempty"
                                                  }
                                                },
                                                "text-opacity": {
                                                  "type": "number",
                                                  "format": "float",
                                                  "description": "The opacity of the label text, including its outline.",
                                                  "x-go-name": "TextOpacity",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "text-opacity,omitempty",
                                                    "json": "text-opacity,omitempty"
                                                  }
                                                },
                                                "font-family": {
                                                  "type": "string",
                                                  "description": "A comma-separated list of font names to use on the label text.",
                                                  "x-go-name": "FontFamily",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "font-family,omitempty",
                                                    "json": "font-family,omitempty"
                                                  }
                                                },
                                                "font-size": {
                                                  "type": "string",
                                                  "description": "The size of the label text.",
                                                  "x-go-name": "FontSize",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "font-size,omitempty",
                                                    "json": "font-size,omitempty"
                                                  }
                                                },
                                                "font-style": {
                                                  "type": "string",
                                                  "description": "A CSS font style to be applied to the label text.",
                                                  "x-go-name": "FontStyle",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "font-style,omitempty",
                                                    "json": "font-style,omitempty"
                                                  }
                                                },
                                                "font-weight": {
                                                  "type": "string",
                                                  "description": "A CSS font weight to be applied to the label text.",
                                                  "x-go-name": "FontWeight",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "font-weight,omitempty",
                                                    "json": "font-weight,omitempty"
                                                  }
                                                },
                                                "text-transform": {
                                                  "description": "A transformation to apply to the label text",
                                                  "x-go-name": "TextTransform",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "text-transform,omitempty",
                                                    "json": "text-transform,omitempty"
                                                  },
                                                  "type": "string",
                                                  "enum": [
                                                    "none",
                                                    "uppercase",
                                                    "lowercase"
                                                  ]
                                                },
                                                "opacity": {
                                                  "type": "number",
                                                  "format": "float",
                                                  "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.See https://js.cytoscape.org/#style/visibility",
                                                  "x-go-name": "Opacity",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "opacity,omitempty",
                                                    "json": "opacity,omitempty"
                                                  }
                                                },
                                                "z-index": {
                                                  "type": "integer",
                                                  "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                                                  "x-go-name": "ZIndex",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "z-index,omitempty",
                                                    "json": "z-index,omitempty"
                                                  }
                                                },
                                                "label": {
                                                  "type": "string",
                                                  "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                                                  "x-go-name": "Label",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "label,omitempty",
                                                    "json": "label,omitempty"
                                                  }
                                                },
                                                "edge-animation": {
                                                  "type": "string",
                                                  "description": "The animation to use for the edge. Can be like 'marching-ants' , 'blink' , 'moving-gradient',etc .",
                                                  "x-go-name": "EdgeAnimation",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "edge-animation,omitempty",
                                                    "json": "edge-animation,omitempty"
                                                  }
                                                },
                                                "curve-style": {
                                                  "x-go-name": "CurveStyle",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "curve-style,omitempty",
                                                    "json": "curve-style,omitempty"
                                                  },
                                                  "type": "string",
                                                  "description": "The curving method used to separate two or more edges between two nodes; may be haystack (very fast, bundled straight edges for which loops and compounds are unsupported), straight (straight edges with all arrows supported), bezier (bundled curved edges), unbundled-bezier (curved edges for use with manual control points), segments (a series of straight lines), taxi (right-angled lines, hierarchically bundled). Note that haystack edges work best with ellipse, rectangle, or similar nodes. Smaller node shapes, like triangle, will not be as aesthetically pleasing. Also note that edge endpoint arrows are unsupported for haystack edges.",
                                                  "enum": [
                                                    "haystack",
                                                    "straight",
                                                    "bezier",
                                                    "unbundled-bezier",
                                                    "segments",
                                                    "taxi"
                                                  ]
                                                },
                                                "line-color": {
                                                  "type": "string",
                                                  "description": "The colour of the edge's line. Colours may be specified by name (e.g. red), hex (e.g.",
                                                  "x-go-name": "LineColor",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "line-color,omitempty",
                                                    "json": "line-color,omitempty"
                                                  }
                                                },
                                                "line-style": {
                                                  "x-go-name": "LineStyle",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "line-style,omitempty",
                                                    "json": "line-style,omitempty"
                                                  },
                                                  "type": "string",
                                                  "description": "The style of the edge's line.",
                                                  "enum": [
                                                    "solid",
                                                    "dotted",
                                                    "dashed"
                                                  ]
                                                },
                                                "line-cap": {
                                                  "x-go-name": "LineCap",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "line-cap,omitempty",
                                                    "json": "line-cap,omitempty"
                                                  },
                                                  "type": "string",
                                                  "description": "The cap style of the edge's line; may be butt (default), round, or square. The cap may or may not be visible, depending on the shape of the node and the relative size of the node and edge. Caps other than butt extend beyond the specified endpoint of the edge.",
                                                  "enum": [
                                                    "butt",
                                                    "round",
                                                    "square"
                                                  ]
                                                },
                                                "line-opacity": {
                                                  "type": "number",
                                                  "format": "float",
                                                  "description": "The opacity of the edge's line and arrow. Useful if you wish to have a separate opacity for the edge label versus the edge line. Note that the opacity value of the edge element affects the effective opacity of its line and label subcomponents.",
                                                  "x-go-name": "LineOpacity",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "line-opacity,omitempty",
                                                    "json": "line-opacity,omitempty"
                                                  }
                                                },
                                                "target-arrow-color": {
                                                  "type": "string",
                                                  "description": "The colour of the edge's source arrow. Colours may be specified by name (e.g. red), hex (e.g.",
                                                  "x-go-name": "TargetArrowColor",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "target-arrow-color,omitempty",
                                                    "json": "target-arrow-color,omitempty"
                                                  }
                                                },
                                                "target-arrow-shape": {
                                                  "x-go-name": "TargetArrowShape",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "target-arrow-shape,omitempty",
                                                    "json": "target-arrow-shape,omitempty"
                                                  },
                                                  "type": "string",
                                                  "description": "The shape of the edge's source arrow",
                                                  "enum": [
                                                    "triangle",
                                                    "triangle-tee",
                                                    "circle-triangle",
                                                    "triangle-cross",
                                                    "triangle-backcurve",
                                                    "vee",
                                                    "tee",
                                                    "square",
                                                    "circle",
                                                    "diamond",
                                                    "chevron",
                                                    "none"
                                                  ]
                                                },
                                                "target-arrow-fill": {
                                                  "x-go-name": "TargetArrowFill",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "target-arrow-fill,omitempty",
                                                    "json": "target-arrow-fill,omitempty"
                                                  },
                                                  "type": "string",
                                                  "description": "The fill state of the edge's source arrow",
                                                  "enum": [
                                                    "filled",
                                                    "hollow"
                                                  ]
                                                },
                                                "mid-target-arrow-color": {
                                                  "type": "string",
                                                  "description": "The colour of the edge's source arrow. Colours may be specified by name (e.g. red), hex (e.g.",
                                                  "x-go-name": "MidTargetArrowColor",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "mid-target-arrow-color,omitempty",
                                                    "json": "mid-target-arrow-color,omitempty"
                                                  }
                                                },
                                                "mid-target-arrow-shape": {
                                                  "x-go-name": "MidTargetArrowShape",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "mid-target-arrow-shape,omitempty",
                                                    "json": "mid-target-arrow-shape,omitempty"
                                                  },
                                                  "type": "string",
                                                  "description": "The shape of the edge's source arrow",
                                                  "enum": [
                                                    "triangle",
                                                    "triangle-tee",
                                                    "circle-triangle",
                                                    "triangle-cross",
                                                    "triangle-backcurve",
                                                    "vee",
                                                    "tee",
                                                    "square",
                                                    "circle",
                                                    "diamond",
                                                    "chevron",
                                                    "none"
                                                  ]
                                                },
                                                "mid-target-arrow-fill": {
                                                  "x-go-name": "MidTargetArrowFill",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "mid-target-arrow-fill,omitempty",
                                                    "json": "mid-target-arrow-fill,omitempty"
                                                  },
                                                  "type": "string",
                                                  "description": "The fill state of the edge's source arrow",
                                                  "enum": [
                                                    "filled",
                                                    "hollow"
                                                  ]
                                                },
                                                "arrow-scale": {
                                                  "type": "number",
                                                  "format": "float",
                                                  "description": "Scaling for the arrow size.",
                                                  "x-go-name": "ArrowScale",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "arrow-scale,omitempty",
                                                    "json": "arrow-scale,omitempty"
                                                  }
                                                },
                                                "source-label": {
                                                  "type": "string",
                                                  "description": "The text to display for an edge's source label. Can give a path, e.g. data(id) will label with the elements id",
                                                  "x-go-name": "SourceLabel",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "source-label,omitempty",
                                                    "json": "source-label,omitempty"
                                                  }
                                                },
                                                "target-label": {
                                                  "type": "string",
                                                  "description": "The text to display for an edge's target label. Can give a path, e.g. data(id) will label with the elements id",
                                                  "x-go-name": "TargetLabel",
                                                  "x-oapi-codegen-extra-tags": {
                                                    "yaml": "target-label,omitempty",
                                                    "json": "target-label,omitempty"
                                                  }
                                                }
                                              }
                                            },
                                            "isAnnotation": {
                                              "type": "boolean",
                                              "description": "Indicates whether the relationship should be treated as a logical representation only",
                                              "x-oapi-codegen-extra-tags": {
                                                "yaml": "isAnnotation",
                                                "json": "isAnnotation"
                                              }
                                            }
                                          }
                                        },
                                        "model": {
                                          "x-go-type": "modelv1beta1.ModelReference",
                                          "x-go-type-import": {
                                            "path": "github.com/meshery/schemas/models/v1beta1/model",
                                            "name": "modelv1beta1"
                                          },
                                          "x-go-type-skip-optional-pointer": true,
                                          "x-order": 6,
                                          "description": "Model Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "model",
                                            "json": "model",
                                            "gorm": "type:bytes;serializer:json"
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
                                        "modelId": {
                                          "type": "string",
                                          "format": "uuid",
                                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                          "x-go-type": "uuid.UUID",
                                          "x-go-type-import": {
                                            "path": "github.com/gofrs/uuid"
                                          },
                                          "x-go-type-skip-optional-pointer": true,
                                          "x-go-name": "ModelId",
                                          "x-order": 7,
                                          "x-oapi-codegen-extra-tags": {
                                            "json": "-",
                                            "gorm": "index:idx_relationship_definition_dbs_model_id,column:model_id"
                                          }
                                        },
                                        "evaluationQuery": {
                                          "description": "Optional. Assigns the policy to be used for the evaluation of the relationship. Deprecation Notice: In the future, this property is either to be removed or to it is to be an array of optional policy $refs.",
                                          "type": "string",
                                          "x-order": 3,
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "evaluationQuery",
                                            "json": "evaluationQuery"
                                          }
                                        },
                                        "selectors": {
                                          "x-go-type": "SelectorSet",
                                          "x-order": 9,
                                          "x-oapi-codegen-extra-tags": {
                                            "gorm": "type:bytes;serializer:json",
                                            "yaml": "selectors,omitempty",
                                            "json": "selectors,omitempty"
                                          },
                                          "type": "array",
                                          "description": "Selectors are organized as an array, with each item containing a distinct set of selectors that share a common functionality. This structure allows for flexibility in defining relationships, even when different components are involved.",
                                          "items": {
                                            "x-go-type": "SelectorSetItem",
                                            "type": "object",
                                            "description": "Optional selectors used to match Components. Absence of a selector means that it is applied to all Components.",
                                            "required": [
                                              "allow"
                                            ],
                                            "properties": {
                                              "allow": {
                                                "description": "Selectors used to define relationships which are allowed.",
                                                "x-go-type": "Selector",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "allow",
                                                  "json": "allow"
                                                },
                                                "type": "object",
                                                "required": [
                                                  "from",
                                                  "to"
                                                ],
                                                "properties": {
                                                  "from": {
                                                    "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "SelectorItem",
                                                      "type": "object",
                                                      "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "match": {
                                                          "x-go-type": "MatchSelector",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match,omitempty",
                                                            "json": "match,omitempty"
                                                          },
                                                          "type": "object",
                                                          "description": "Match configuration for selector",
                                                          "properties": {
                                                            "refs": {
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "refs,omitempty",
                                                                "json": "refs,omitempty"
                                                              }
                                                            },
                                                            "from": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "from,omitempty",
                                                                "json": "from,omitempty"
                                                              }
                                                            },
                                                            "to": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "to,omitempty",
                                                                "json": "to,omitempty"
                                                              }
                                                            }
                                                          }
                                                        },
                                                        "match_strategy_matrix": {
                                                          "description": "Match strategy matrix for the selector",
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            }
                                                          },
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match_strategy_matrix",
                                                            "json": "match_strategy_matrix"
                                                          }
                                                        },
                                                        "model": {
                                                          "x-go-type": "modelv1beta1.ModelReference",
                                                          "x-go-type-import": {
                                                            "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                            "name": "modelv1beta1"
                                                          },
                                                          "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "model",
                                                            "json": "model,omitempty"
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
                                                        "patch": {
                                                          "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "patch",
                                                            "json": "patch"
                                                          },
                                                          "type": "object",
                                                          "description": "Patch configuration for the selector",
                                                          "properties": {
                                                            "patchStrategy": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "patchStrategy,omitempty",
                                                                "json": "patchStrategy,omitempty"
                                                              },
                                                              "type": "string",
                                                              "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                              "enum": [
                                                                "merge",
                                                                "strategic",
                                                                "add",
                                                                "remove",
                                                                "copy",
                                                                "move",
                                                                "test"
                                                              ]
                                                            },
                                                            "mutatorRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatorRef,omitempty",
                                                                "json": "mutatorRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "description": "JSON ref to value from where patch should be applied.",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                              }
                                                            },
                                                            "mutatedRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatedRef,omitempty",
                                                                "json": "mutatedRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                              }
                                                            }
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "from",
                                                      "json": "from"
                                                    }
                                                  },
                                                  "to": {
                                                    "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "SelectorItem",
                                                      "type": "object",
                                                      "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "match": {
                                                          "x-go-type": "MatchSelector",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match,omitempty",
                                                            "json": "match,omitempty"
                                                          },
                                                          "type": "object",
                                                          "description": "Match configuration for selector",
                                                          "properties": {
                                                            "refs": {
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "refs,omitempty",
                                                                "json": "refs,omitempty"
                                                              }
                                                            },
                                                            "from": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "from,omitempty",
                                                                "json": "from,omitempty"
                                                              }
                                                            },
                                                            "to": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "to,omitempty",
                                                                "json": "to,omitempty"
                                                              }
                                                            }
                                                          }
                                                        },
                                                        "match_strategy_matrix": {
                                                          "description": "Match strategy matrix for the selector",
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            }
                                                          },
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match_strategy_matrix",
                                                            "json": "match_strategy_matrix"
                                                          }
                                                        },
                                                        "model": {
                                                          "x-go-type": "modelv1beta1.ModelReference",
                                                          "x-go-type-import": {
                                                            "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                            "name": "modelv1beta1"
                                                          },
                                                          "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "model",
                                                            "json": "model,omitempty"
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
                                                        "patch": {
                                                          "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "patch",
                                                            "json": "patch"
                                                          },
                                                          "type": "object",
                                                          "description": "Patch configuration for the selector",
                                                          "properties": {
                                                            "patchStrategy": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "patchStrategy,omitempty",
                                                                "json": "patchStrategy,omitempty"
                                                              },
                                                              "type": "string",
                                                              "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                              "enum": [
                                                                "merge",
                                                                "strategic",
                                                                "add",
                                                                "remove",
                                                                "copy",
                                                                "move",
                                                                "test"
                                                              ]
                                                            },
                                                            "mutatorRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatorRef,omitempty",
                                                                "json": "mutatorRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "description": "JSON ref to value from where patch should be applied.",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                              }
                                                            },
                                                            "mutatedRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatedRef,omitempty",
                                                                "json": "mutatedRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                              }
                                                            }
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "to",
                                                      "json": "to"
                                                    }
                                                  }
                                                }
                                              },
                                              "deny": {
                                                "description": "Optional selectors used to define relationships which should not be created / is restricted.",
                                                "x-go-type": "Selector",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "deny,omitempty",
                                                  "json": "deny,omitempty"
                                                },
                                                "type": "object",
                                                "required": [
                                                  "from",
                                                  "to"
                                                ],
                                                "properties": {
                                                  "from": {
                                                    "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "SelectorItem",
                                                      "type": "object",
                                                      "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "match": {
                                                          "x-go-type": "MatchSelector",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match,omitempty",
                                                            "json": "match,omitempty"
                                                          },
                                                          "type": "object",
                                                          "description": "Match configuration for selector",
                                                          "properties": {
                                                            "refs": {
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "refs,omitempty",
                                                                "json": "refs,omitempty"
                                                              }
                                                            },
                                                            "from": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "from,omitempty",
                                                                "json": "from,omitempty"
                                                              }
                                                            },
                                                            "to": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "to,omitempty",
                                                                "json": "to,omitempty"
                                                              }
                                                            }
                                                          }
                                                        },
                                                        "match_strategy_matrix": {
                                                          "description": "Match strategy matrix for the selector",
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            }
                                                          },
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match_strategy_matrix",
                                                            "json": "match_strategy_matrix"
                                                          }
                                                        },
                                                        "model": {
                                                          "x-go-type": "modelv1beta1.ModelReference",
                                                          "x-go-type-import": {
                                                            "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                            "name": "modelv1beta1"
                                                          },
                                                          "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "model",
                                                            "json": "model,omitempty"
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
                                                        "patch": {
                                                          "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "patch",
                                                            "json": "patch"
                                                          },
                                                          "type": "object",
                                                          "description": "Patch configuration for the selector",
                                                          "properties": {
                                                            "patchStrategy": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "patchStrategy,omitempty",
                                                                "json": "patchStrategy,omitempty"
                                                              },
                                                              "type": "string",
                                                              "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                              "enum": [
                                                                "merge",
                                                                "strategic",
                                                                "add",
                                                                "remove",
                                                                "copy",
                                                                "move",
                                                                "test"
                                                              ]
                                                            },
                                                            "mutatorRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatorRef,omitempty",
                                                                "json": "mutatorRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "description": "JSON ref to value from where patch should be applied.",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                              }
                                                            },
                                                            "mutatedRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatedRef,omitempty",
                                                                "json": "mutatedRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                              }
                                                            }
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "from",
                                                      "json": "from"
                                                    }
                                                  },
                                                  "to": {
                                                    "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "SelectorItem",
                                                      "type": "object",
                                                      "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "match": {
                                                          "x-go-type": "MatchSelector",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match,omitempty",
                                                            "json": "match,omitempty"
                                                          },
                                                          "type": "object",
                                                          "description": "Match configuration for selector",
                                                          "properties": {
                                                            "refs": {
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "refs,omitempty",
                                                                "json": "refs,omitempty"
                                                              }
                                                            },
                                                            "from": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "from,omitempty",
                                                                "json": "from,omitempty"
                                                              }
                                                            },
                                                            "to": {
                                                              "type": "array",
                                                              "items": {
                                                                "x-go-type": "MatchSelectorItem",
                                                                "type": "object",
                                                                "description": "Match selector item for binding between nodes",
                                                                "required": [
                                                                  "kind"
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
                                                                      "yaml": "id",
                                                                      "json": "id"
                                                                    }
                                                                  },
                                                                  "kind": {
                                                                    "type": "string",
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "kind",
                                                                      "json": "kind"
                                                                    }
                                                                  },
                                                                  "mutatorRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatorRef,omitempty",
                                                                      "json": "mutatorRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "description": "JSON ref to value from where patch should be applied.",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                                    }
                                                                  },
                                                                  "mutatedRef": {
                                                                    "x-oapi-codegen-extra-tags": {
                                                                      "yaml": "mutatedRef,omitempty",
                                                                      "json": "mutatedRef,omitempty"
                                                                    },
                                                                    "type": "array",
                                                                    "items": {
                                                                      "type": "array",
                                                                      "items": {
                                                                        "type": "string"
                                                                      },
                                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                                    }
                                                                  }
                                                                }
                                                              },
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "to,omitempty",
                                                                "json": "to,omitempty"
                                                              }
                                                            }
                                                          }
                                                        },
                                                        "match_strategy_matrix": {
                                                          "description": "Match strategy matrix for the selector",
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            }
                                                          },
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "match_strategy_matrix",
                                                            "json": "match_strategy_matrix"
                                                          }
                                                        },
                                                        "model": {
                                                          "x-go-type": "modelv1beta1.ModelReference",
                                                          "x-go-type-import": {
                                                            "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                            "name": "modelv1beta1"
                                                          },
                                                          "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "model",
                                                            "json": "model,omitempty"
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
                                                        "patch": {
                                                          "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "patch",
                                                            "json": "patch"
                                                          },
                                                          "type": "object",
                                                          "description": "Patch configuration for the selector",
                                                          "properties": {
                                                            "patchStrategy": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "patchStrategy,omitempty",
                                                                "json": "patchStrategy,omitempty"
                                                              },
                                                              "type": "string",
                                                              "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                              "enum": [
                                                                "merge",
                                                                "strategic",
                                                                "add",
                                                                "remove",
                                                                "copy",
                                                                "move",
                                                                "test"
                                                              ]
                                                            },
                                                            "mutatorRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatorRef,omitempty",
                                                                "json": "mutatorRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "description": "JSON ref to value from where patch should be applied.",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                              }
                                                            },
                                                            "mutatedRef": {
                                                              "x-oapi-codegen-extra-tags": {
                                                                "yaml": "mutatedRef,omitempty",
                                                                "json": "mutatedRef,omitempty"
                                                              },
                                                              "type": "array",
                                                              "items": {
                                                                "type": "array",
                                                                "items": {
                                                                  "type": "string"
                                                                },
                                                                "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                              }
                                                            }
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "to",
                                                      "json": "to"
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  ]
                                }
                              }
                            },
                            "required": [
                              "id",
                              "name",
                              "schemaVersion",
                              "version",
                              "components",
                              "relationships"
                            ]
                          },
                          "updated_at": {
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "id": {
                            "type": "string",
                            "format": "uuid",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "visibility": {
                            "type": "string",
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
    "/api/workspaces/{workspaceId}/designs/{designId}": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces",
          "designs"
        ],
        "operationId": "assignDesignToWorkspace",
        "summary": "Assign a design to a workspace",
        "description": "Assigns a design to a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "designId",
            "in": "path",
            "description": "Design ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "design_id",
                "json": "design_id"
              },
              "x-go-type-name": "DesignId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "Workspace design mappings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of workspace-design mappings.",
                  "properties": {
                    "page": {
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0,
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "pageSize": {
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "totalCount": {
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      },
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "workspacesDesignsMapping": {
                      "type": "array",
                      "description": "Workspace-design mapping entries.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "WorkspacesDesignsMapping",
                        "type": "object",
                        "description": "Junction record linking a workspace to a design.",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "workspaceId",
                          "designId"
                        ],
                        "properties": {
                          "id": {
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
                          "workspaceId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "WorkspaceID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId"
                            }
                          },
                          "designId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "DesignID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "design_id",
                              "json": "designId"
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the mapping was created.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at",
                              "json": "createdAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "CreatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the mapping was last updated.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at",
                              "json": "updatedAt,omitempty"
                            },
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the mapping was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "yaml": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "x-go-type": "NullTime",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "DeletedAt",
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
          "workspaces",
          "designs"
        ],
        "operationId": "unassignDesignFromWorkspace",
        "summary": "Unassign a design from a workspace",
        "description": "Removes a design from a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "designId",
            "in": "path",
            "description": "Design ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "design_id",
                "json": "design_id"
              },
              "x-go-type-name": "DesignId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "204": {
            "description": "Workspace design mapping removed"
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
    "/api/workspaces/{workspaceId}/profiles": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "workspaces",
          "profiles"
        ],
        "operationId": "getProfilesOfWorkspace",
        "x-mcp": {
          "expose": true,
          "title": "List the publishing profiles of a workspace",
          "scope": "profiles:read",
          "description": "Read-only. Returns a page of the publishing profiles assigned to the workspace with the given ID that the caller can see: with View Profiles, every assigned profile the caller can see; without it, only the profiles the caller owns or that represent the caller. A profile can be assigned to many workspaces, and the members of each can read it. `search` matches the profile name or description. The call acts in the organization `X-Current-Orgid` (the `organizationId` argument) names, or the caller's selected organization; a workspace outside that organization answers the same 404 as an unknown one. When the caller named no organization and several qualify, the call answers 409 with `choices`: repeat it with one `choices[].id` as the `organizationId` argument. A `workspaceId` or `X-Current-Orgid` that is not a UUID answers 400."
        },
        "summary": "Get profiles assigned to a workspace",
        "description": "Gets profiles assigned to or available for a workspace depending on the filter. A profile can be assigned to many workspaces; members of each one can read it, as can its owner and organization admins. With `X-Current-Orgid`, a workspace outside the named organization answers the same 404 as an unknown one.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "JSON-encoded filter string used for assignment and soft-delete filters.",
            "schema": {
              "type": "string",
              "maxLength": 4096
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Profiles",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of profiles.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "profiles"
                  ],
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
                    "profiles": {
                      "type": "array",
                      "description": "Profiles in this page.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "Profile",
                        "$id": "https://schemas.meshery.io/profile.yaml",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Profile",
                        "description": "A profile is a publishing or persona profile: a named set of settings, owned by an organization, that a person or brand publishes as, with the platform accounts it acts through linked to it as Connections. It is not the user account profile (`/api/identity/users/profile`) and not a performance profile (`/api/performance/profiles`), and it is neither an environment nor a workspace. Like environments, a profile is assigned to any number of workspaces, and workspace assignment is how access to it is shared: a profile is readable by its owner (whether or not it is assigned to any workspace), by organization admins, and by members of the workspaces it is assigned to. Provider admins do not see profiles automatically, and seeing a profile does not grant access to its linked connections.",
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
    "/api/workspaces/{workspaceId}/profiles/{profileId}": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "workspaces",
          "profiles"
        ],
        "operationId": "assignProfileToWorkspace",
        "summary": "Assign a profile to a workspace",
        "description": "Assigns a profile to a workspace, granting the workspace's members read access to it (not to its linked connections). The profile and the workspace must belong to the same organization, and a profile can be assigned to many workspaces.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "profileId",
            "in": "path",
            "description": "Profile ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "Workspace profile mappings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of workspace-profile mappings.",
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
                    "workspacesProfilesMapping": {
                      "type": "array",
                      "description": "Workspace-profile mapping entries.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "WorkspacesProfilesMapping",
                        "type": "object",
                        "description": "Junction record linking a workspace to a profile.",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "workspaceId",
                          "profileId"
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
                          "workspaceId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "WorkspaceID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId"
                            }
                          },
                          "profileId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ProfileID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "profile_id",
                              "json": "profileId"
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
          "cloud"
        ],
        "tags": [
          "workspaces",
          "profiles"
        ],
        "operationId": "unassignProfileFromWorkspace",
        "summary": "Unassign a profile from a workspace",
        "description": "Removes a profile from a workspace. The profile itself is left intact.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "profileId",
            "in": "path",
            "description": "Profile ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              }
            },
            "required": true
          }
        ],
        "responses": {
          "204": {
            "description": "Workspace profile mapping removed"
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
    "/api/workspaces/{workspaceId}/views": {
      "get": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces",
          "views"
        ],
        "operationId": "getViewsOfWorkspace",
        "summary": "Get views assigned to a workspace",
        "description": "Gets views assigned to or available for a workspace depending on the filter.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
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
            "name": "pagesize",
            "in": "query",
            "description": "Get responses by pagesize. Deprecated alias of pageSize.",
            "deprecated": true,
            "schema": {
              "type": "integer"
            }
          },
          {
            "name": "filter",
            "in": "query",
            "description": "JSON-encoded filter string used for assignment and soft-delete filters.",
            "schema": {
              "type": "string",
              "maxLength": 4096
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Views",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of views with location enrichment.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "page_size": {
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "total_count": {
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "views": {
                      "type": "array",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "MesheryViewWithLocation",
                        "type": "object",
                        "description": "A view enriched with the workspace and organization it belongs to.",
                        "required": [
                          "workspace_id",
                          "organization_id"
                        ],
                        "properties": {
                          "id": {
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
                            "type": "string",
                            "description": "Display name of the view.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "name",
                              "json": "name,omitempty"
                            }
                          },
                          "visibility": {
                            "type": "string",
                            "description": "Visibility level of the view.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "visibility",
                              "json": "visibility,omitempty"
                            }
                          },
                          "filters": {
                            "type": "object",
                            "description": "Filter configuration for this view.",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "filters",
                              "json": "filters,omitempty"
                            }
                          },
                          "metadata": {
                            "type": "object",
                            "description": "Metadata associated with the view.",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "metadata",
                              "json": "metadata,omitempty"
                            }
                          },
                          "user_id": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "UserID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner",
                              "json": "user_id,omitempty"
                            }
                          },
                          "workspace_name": {
                            "type": "string",
                            "description": "Name of the workspace this view belongs to.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_name",
                              "json": "workspace_name,omitempty"
                            }
                          },
                          "workspace_id": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "WorkspaceID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspace_id"
                            }
                          },
                          "organization_id": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "OrganizationID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id",
                              "json": "organization_id"
                            }
                          },
                          "organization_name": {
                            "type": "string",
                            "description": "Name of the organization this view belongs to.",
                            "maxLength": 255,
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_name",
                              "json": "organization_name,omitempty"
                            }
                          },
                          "canEdit": {
                            "type": "boolean",
                            "readOnly": true,
                            "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "-",
                              "json": "canEdit,omitempty"
                            }
                          },
                          "created_at": {
                            "description": "Timestamp when the resource was created.",
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "CreatedAt",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updated_at": {
                            "description": "Timestamp when the resource was updated.",
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deleted_at": {
                            "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
                            "x-go-type": "meshcore.NullTime",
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
                      "description": "Views in this page, enriched with workspace and organization context."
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
    "/api/workspaces/{workspaceId}/views/{viewId}": {
      "post": {
        "x-internal": [
          "cloud",
          "meshery"
        ],
        "tags": [
          "workspaces",
          "views"
        ],
        "operationId": "assignViewToWorkspace",
        "summary": "Assign a view to a workspace",
        "description": "Assigns a view to a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "viewId",
            "in": "path",
            "description": "View ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "view_id",
                "json": "view_id"
              },
              "x-go-type-name": "ViewId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "Workspace view mappings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated list of workspace-view mappings.",
                  "properties": {
                    "page": {
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "Zero-based page index returned in this response.",
                      "minimum": 0
                    },
                    "pageSize": {
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "Maximum number of items returned on each page.",
                      "minimum": 1,
                      "x-oapi-codegen-extra-tags": {
                        "json": "pageSize,omitempty"
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "x-go-type-skip-optional-pointer": true,
                      "description": "Total number of items across all pages.",
                      "minimum": 0,
                      "x-oapi-codegen-extra-tags": {
                        "json": "totalCount,omitempty"
                      }
                    },
                    "workspacesViewsMapping": {
                      "type": "array",
                      "description": "Workspace-view mapping entries.",
                      "x-go-type-skip-optional-pointer": true,
                      "items": {
                        "x-go-type": "WorkspacesViewsMapping",
                        "type": "object",
                        "description": "Junction record linking a workspace to a view.",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "workspaceId",
                          "viewId"
                        ],
                        "properties": {
                          "id": {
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
                          "workspaceId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "WorkspaceID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId"
                            }
                          },
                          "viewId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "ViewID",
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "view_id",
                              "json": "viewId"
                            }
                          },
                          "createdAt": {
                            "description": "Timestamp when the resource was created.",
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "CreatedAt",
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at",
                              "yaml": "created_at"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp when the resource was updated.",
                            "x-go-type": "time.Time",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "UpdatedAt",
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at",
                              "yaml": "updated_at"
                            },
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "description": "Timestamp when the mapping was soft-deleted.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at",
                              "yaml": "deleted_at",
                              "json": "deletedAt,omitempty"
                            },
                            "x-go-type": "NullTime",
                            "type": "string",
                            "format": "date-time",
                            "x-go-name": "DeletedAt",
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
          "workspaces",
          "views"
        ],
        "operationId": "unassignViewFromWorkspace",
        "summary": "Unassign a view from a workspace",
        "description": "Removes a view from a workspace.",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "workspace_id",
                "json": "workspace_id"
              },
              "x-go-type-name": "WorkspaceId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          },
          {
            "name": "viewId",
            "in": "path",
            "description": "View ID",
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-type": "uuid.UUID",
              "x-go-type-import": {
                "path": "github.com/gofrs/uuid"
              },
              "x-oapi-codegen-extra-tags": {
                "db": "view_id",
                "json": "view_id"
              },
              "x-go-type-name": "ViewId",
              "x-go-type-skip-optional-pointer": true
            },
            "required": true
          }
        ],
        "responses": {
          "204": {
            "description": "Workspace view mapping removed"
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
    }
  },
  "components": {
    "responses": {
      "200": {
        "description": "ok",
        "content": {
          "text/plain": {
            "schema": {
              "type": "string"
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
      "workspaceId": {
        "name": "workspaceId",
        "in": "path",
        "description": "Workspace ID",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "workspace_id",
            "json": "workspace_id"
          },
          "x-go-type-name": "WorkspaceId",
          "x-go-type-skip-optional-pointer": true
        },
        "required": true
      },
      "teamId": {
        "name": "teamId",
        "in": "path",
        "description": "Team ID",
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
        },
        "required": true
      },
      "environmentId": {
        "name": "environmentId",
        "in": "path",
        "description": "Environment ID",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "environment_id",
            "json": "environment_id"
          },
          "x-go-type-name": "EnvironmentId",
          "x-go-type-skip-optional-pointer": true
        },
        "required": true
      },
      "designId": {
        "name": "designId",
        "in": "path",
        "description": "Design ID",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "design_id",
            "json": "design_id"
          },
          "x-go-type-name": "DesignId",
          "x-go-type-skip-optional-pointer": true
        },
        "required": true
      },
      "profileId": {
        "name": "profileId",
        "in": "path",
        "description": "Profile ID",
        "schema": {
          "type": "string",
          "format": "uuid",
          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          }
        },
        "required": true
      },
      "viewId": {
        "name": "viewId",
        "in": "path",
        "description": "View ID",
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-type": "uuid.UUID",
          "x-go-type-import": {
            "path": "github.com/gofrs/uuid"
          },
          "x-oapi-codegen-extra-tags": {
            "db": "view_id",
            "json": "view_id"
          },
          "x-go-type-name": "ViewId",
          "x-go-type-skip-optional-pointer": true
        },
        "required": true
      },
      "orgIdQuery": {
        "name": "orgId",
        "in": "query",
        "description": "Organization ID used to scope the workspace listing.",
        "schema": {
          "type": "string",
          "format": "uuid",
          "maxLength": 36
        },
        "required": false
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
      "pagesize": {
        "name": "pagesize",
        "in": "query",
        "description": "Get responses by pagesize. Deprecated alias of pageSize.",
        "deprecated": true,
        "schema": {
          "type": "integer"
        }
      },
      "filter": {
        "name": "filter",
        "in": "query",
        "description": "JSON-encoded filter string used for assignment and soft-delete filters.",
        "schema": {
          "type": "string",
          "maxLength": 4096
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
      "Workspace": {
        "$id": "https://schemas.meshery.io/workspace.yaml",
        "$schema": "http://json-schema.org/draft-07/schema#",
        "description": "A workspace is a logical grouping of resources within an organization. Workspaces provide a way to organize environments, designs, teams, and views. Learn more at https://docs.meshery.io/concepts/logical/workspaces",
        "additionalProperties": false,
        "type": "object",
        "required": [
          "id",
          "name",
          "organizationId",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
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
            "type": "string",
            "description": "Name of the workspace.",
            "minLength": 1,
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "json": "name,omitempty"
            }
          },
          "description": {
            "type": "string",
            "description": "Description of the workspace.",
            "maxLength": 5000,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "description",
              "json": "description,omitempty"
            }
          },
          "organizationId": {
            "description": "Organization to which this workspace belongs.",
            "x-go-name": "OrganizationID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id",
              "json": "organizationId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "owner": {
            "description": "User ID of the workspace owner.",
            "x-oapi-codegen-extra-tags": {
              "db": "owner",
              "json": "owner,omitempty"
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
            "description": "Metadata associated with the workspace.",
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata"
            }
          },
          "createdAt": {
            "description": "Timestamp when the workspace was created.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "yaml": "created_at",
              "json": "createdAt"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the workspace was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at",
              "json": "updatedAt"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the workspace was soft-deleted. Null while the workspace is active.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "AvailableWorkspace": {
        "type": "object",
        "description": "Workspace with resolved owner details, as returned in list and get responses.",
        "additionalProperties": false,
        "properties": {
          "id": {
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
            "type": "string",
            "description": "Name of the workspace.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "json": "name,omitempty"
            }
          },
          "description": {
            "type": "string",
            "description": "Description of the workspace.",
            "maxLength": 5000,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "description",
              "json": "description,omitempty"
            }
          },
          "orgName": {
            "type": "string",
            "description": "Name of the owning organization.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "org_name",
              "json": "orgName,omitempty"
            }
          },
          "owner": {
            "type": "string",
            "description": "Display name of the workspace owner.",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "owner",
              "json": "owner,omitempty"
            }
          },
          "ownerId": {
            "description": "User ID of the workspace owner.",
            "x-go-name": "OwnerID",
            "x-oapi-codegen-extra-tags": {
              "db": "owner_id",
              "json": "ownerId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "ownerEmail": {
            "type": "string",
            "description": "Email address of the workspace owner.",
            "format": "email",
            "maxLength": 320,
            "x-oapi-codegen-extra-tags": {
              "db": "owner_email",
              "json": "ownerEmail,omitempty"
            }
          },
          "ownerAvatar": {
            "type": "string",
            "description": "Avatar URL of the workspace owner.",
            "format": "uri",
            "maxLength": 2048,
            "x-oapi-codegen-extra-tags": {
              "db": "owner_avatar",
              "json": "ownerAvatar,omitempty"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Metadata associated with the workspace.",
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata,omitempty"
            }
          },
          "organizationId": {
            "description": "Organization to which this workspace belongs.",
            "x-go-name": "OrganizationID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id",
              "json": "organizationId,omitempty"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "createdAt": {
            "description": "Timestamp when the workspace was created.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "yaml": "created_at",
              "json": "createdAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the workspace was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at",
              "json": "updatedAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the workspace was soft-deleted. Null while the workspace is active.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "WorkspacePayload": {
        "type": "object",
        "description": "Payload for creating a workspace.",
        "required": [
          "name",
          "organizationId"
        ],
        "properties": {
          "name": {
            "type": "string",
            "description": "Name of the workspace.",
            "minLength": 1,
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "name,omitempty"
            }
          },
          "description": {
            "type": "string",
            "description": "Description of the workspace.",
            "maxLength": 5000,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "description,omitempty"
            }
          },
          "organizationId": {
            "type": "string",
            "description": "Organization ID.",
            "maxLength": 36,
            "format": "uuid",
            "x-go-type-skip-optional-pointer": true,
            "x-go-name": "OrganizationID",
            "x-oapi-codegen-extra-tags": {
              "json": "organizationId,omitempty"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Metadata associated with the workspace.",
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "metadata,omitempty"
            }
          }
        }
      },
      "WorkspaceUpdatePayload": {
        "type": "object",
        "description": "Payload for updating a workspace.",
        "required": [
          "organizationId"
        ],
        "properties": {
          "name": {
            "type": "string",
            "description": "Name of the workspace.",
            "minLength": 1,
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "name,omitempty"
            }
          },
          "description": {
            "type": "string",
            "description": "Description of the workspace.",
            "maxLength": 5000,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "description,omitempty"
            }
          },
          "organizationId": {
            "type": "string",
            "description": "Organization ID.",
            "maxLength": 36,
            "format": "uuid",
            "x-go-type-skip-optional-pointer": true,
            "x-go-name": "OrganizationID",
            "x-oapi-codegen-extra-tags": {
              "json": "organizationId,omitempty"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Metadata associated with the workspace.",
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "metadata,omitempty"
            }
          }
        }
      },
      "WorkspacePage": {
        "type": "object",
        "description": "Paginated list of workspaces.",
        "properties": {
          "page": {
            "description": "Zero-based page index returned in this response.",
            "minimum": 0,
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "pageSize": {
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "totalCount": {
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "workspaces": {
            "type": "array",
            "description": "List of workspaces with resolved owner details.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "AvailableWorkspace",
              "type": "object",
              "description": "Workspace with resolved owner details, as returned in list and get responses.",
              "additionalProperties": false,
              "properties": {
                "id": {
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
                  "type": "string",
                  "description": "Name of the workspace.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "name",
                    "json": "name,omitempty"
                  }
                },
                "description": {
                  "type": "string",
                  "description": "Description of the workspace.",
                  "maxLength": 5000,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "description",
                    "json": "description,omitempty"
                  }
                },
                "orgName": {
                  "type": "string",
                  "description": "Name of the owning organization.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "org_name",
                    "json": "orgName,omitempty"
                  }
                },
                "owner": {
                  "type": "string",
                  "description": "Display name of the workspace owner.",
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner",
                    "json": "owner,omitempty"
                  }
                },
                "ownerId": {
                  "description": "User ID of the workspace owner.",
                  "x-go-name": "OwnerID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner_id",
                    "json": "ownerId,omitempty"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "ownerEmail": {
                  "type": "string",
                  "description": "Email address of the workspace owner.",
                  "format": "email",
                  "maxLength": 320,
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner_email",
                    "json": "ownerEmail,omitempty"
                  }
                },
                "ownerAvatar": {
                  "type": "string",
                  "description": "Avatar URL of the workspace owner.",
                  "format": "uri",
                  "maxLength": 2048,
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner_avatar",
                    "json": "ownerAvatar,omitempty"
                  }
                },
                "metadata": {
                  "type": "object",
                  "description": "Metadata associated with the workspace.",
                  "x-go-type": "core.Map",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "metadata",
                    "json": "metadata,omitempty"
                  }
                },
                "organizationId": {
                  "description": "Organization to which this workspace belongs.",
                  "x-go-name": "OrganizationID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id",
                    "json": "organizationId,omitempty"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the workspace was created.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "yaml": "created_at",
                    "json": "createdAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "CreatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the workspace was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "yaml": "updated_at",
                    "json": "updatedAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the workspace was soft-deleted. Null while the workspace is active.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "yaml": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "x-go-type": "NullTime",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "DeletedAt",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "WorkspaceSummary": {
        "type": "object",
        "description": "The summary of a workspace that a hosted MCP tool returns (the `outputSchema` of getWorkspaceById, and each item of WorkspaceSummaryPage): a projection of Workspace and of AvailableWorkspace that drops the owner details (name, email, avatar) and the free-form metadata.",
        "additionalProperties": false,
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ID"
          },
          "name": {
            "type": "string",
            "description": "Name of the workspace.",
            "maxLength": 255
          },
          "description": {
            "type": "string",
            "description": "Description of the workspace.",
            "maxLength": 5000
          },
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID"
          },
          "createdAt": {
            "description": "Timestamp when the workspace was created.",
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the workspace was last updated.",
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "WorkspaceSummaryPage": {
        "type": "object",
        "description": "A page of workspaces, each as a WorkspaceSummary: the projection a hosted MCP tool returns for getWorkspaces.",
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
          "workspaces": {
            "type": "array",
            "description": "Workspaces in this page.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "WorkspaceSummary",
              "type": "object",
              "description": "The summary of a workspace that a hosted MCP tool returns (the `outputSchema` of getWorkspaceById, and each item of WorkspaceSummaryPage): a projection of Workspace and of AvailableWorkspace that drops the owner details (name, email, avatar) and the free-form metadata.",
              "additionalProperties": false,
              "properties": {
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ID"
                },
                "name": {
                  "type": "string",
                  "description": "Name of the workspace.",
                  "maxLength": 255
                },
                "description": {
                  "type": "string",
                  "description": "Description of the workspace.",
                  "maxLength": 5000
                },
                "organizationId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "OrganizationID"
                },
                "createdAt": {
                  "description": "Timestamp when the workspace was created.",
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the workspace was last updated.",
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "WorkspacesTeamsMapping": {
        "type": "object",
        "description": "Junction record linking a workspace to a team.",
        "additionalProperties": false,
        "required": [
          "id",
          "workspaceId",
          "teamId"
        ],
        "properties": {
          "id": {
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
          "workspaceId": {
            "description": "Workspace ID for this mapping.",
            "x-go-name": "WorkspaceID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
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
            "x-go-type-skip-optional-pointer": true,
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
              "yaml": "created_at",
              "json": "createdAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the mapping was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at",
              "json": "updatedAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the mapping was soft-deleted.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "WorkspacesTeamsMappingPage": {
        "type": "object",
        "description": "Paginated list of workspace-team mappings.",
        "properties": {
          "page": {
            "description": "Zero-based page index returned in this response.",
            "minimum": 0,
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "pageSize": {
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "totalCount": {
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "workspacesTeamsMapping": {
            "type": "array",
            "description": "Workspace-team mapping entries.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "WorkspacesTeamsMapping",
              "type": "object",
              "description": "Junction record linking a workspace to a team.",
              "additionalProperties": false,
              "required": [
                "id",
                "workspaceId",
                "teamId"
              ],
              "properties": {
                "id": {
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
                "workspaceId": {
                  "description": "Workspace ID for this mapping.",
                  "x-go-name": "WorkspaceID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId"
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
                  "x-go-type-skip-optional-pointer": true,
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
                    "yaml": "created_at",
                    "json": "createdAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "CreatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the mapping was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "yaml": "updated_at",
                    "json": "updatedAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the mapping was soft-deleted.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "yaml": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "x-go-type": "NullTime",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "DeletedAt",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "WorkspacesEnvironmentsMapping": {
        "type": "object",
        "description": "Junction record linking a workspace to an environment.",
        "additionalProperties": false,
        "required": [
          "id",
          "workspaceId",
          "environmentId"
        ],
        "properties": {
          "id": {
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
          "workspaceId": {
            "description": "Workspace ID for this mapping.",
            "x-go-name": "WorkspaceID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
            },
            "type": "string",
            "format": "uuid",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            }
          },
          "environmentId": {
            "description": "Environment ID for this mapping.",
            "x-go-name": "EnvironmentID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "environment_id",
              "json": "environmentId"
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
              "yaml": "created_at",
              "json": "createdAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the mapping was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at",
              "json": "updatedAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the mapping was soft-deleted.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "WorkspacesEnvironmentsMappingPage": {
        "type": "object",
        "description": "Paginated list of workspace-environment mappings.",
        "properties": {
          "page": {
            "description": "Zero-based page index returned in this response.",
            "minimum": 0,
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "pageSize": {
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "totalCount": {
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "workspacesEnvironmentsMapping": {
            "type": "array",
            "description": "Workspace-environment mapping entries.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "WorkspacesEnvironmentsMapping",
              "type": "object",
              "description": "Junction record linking a workspace to an environment.",
              "additionalProperties": false,
              "required": [
                "id",
                "workspaceId",
                "environmentId"
              ],
              "properties": {
                "id": {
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
                "workspaceId": {
                  "description": "Workspace ID for this mapping.",
                  "x-go-name": "WorkspaceID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "environmentId": {
                  "description": "Environment ID for this mapping.",
                  "x-go-name": "EnvironmentID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "environment_id",
                    "json": "environmentId"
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
                    "yaml": "created_at",
                    "json": "createdAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "CreatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the mapping was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "yaml": "updated_at",
                    "json": "updatedAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the mapping was soft-deleted.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "yaml": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "x-go-type": "NullTime",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "DeletedAt",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "WorkspacesDesignsMapping": {
        "type": "object",
        "description": "Junction record linking a workspace to a design.",
        "additionalProperties": false,
        "required": [
          "id",
          "workspaceId",
          "designId"
        ],
        "properties": {
          "id": {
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
          "workspaceId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "WorkspaceID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
            }
          },
          "designId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "DesignID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "design_id",
              "json": "designId"
            }
          },
          "createdAt": {
            "description": "Timestamp when the mapping was created.",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "yaml": "created_at",
              "json": "createdAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the mapping was last updated.",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at",
              "json": "updatedAt,omitempty"
            },
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the mapping was soft-deleted.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "WorkspacesDesignsMappingPage": {
        "type": "object",
        "description": "Paginated list of workspace-design mappings.",
        "properties": {
          "page": {
            "description": "Zero-based page index returned in this response.",
            "minimum": 0,
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "pageSize": {
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "totalCount": {
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "workspacesDesignsMapping": {
            "type": "array",
            "description": "Workspace-design mapping entries.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "WorkspacesDesignsMapping",
              "type": "object",
              "description": "Junction record linking a workspace to a design.",
              "additionalProperties": false,
              "required": [
                "id",
                "workspaceId",
                "designId"
              ],
              "properties": {
                "id": {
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
                "workspaceId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "WorkspaceID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId"
                  }
                },
                "designId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "DesignID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "design_id",
                    "json": "designId"
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the mapping was created.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "yaml": "created_at",
                    "json": "createdAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "CreatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the mapping was last updated.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "yaml": "updated_at",
                    "json": "updatedAt,omitempty"
                  },
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the mapping was soft-deleted.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "yaml": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "x-go-type": "NullTime",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "DeletedAt",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "WorkspacesProfilesMapping": {
        "type": "object",
        "description": "Junction record linking a workspace to a profile.",
        "additionalProperties": false,
        "required": [
          "id",
          "workspaceId",
          "profileId"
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
          "workspaceId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "WorkspaceID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
            }
          },
          "profileId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ProfileID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "profile_id",
              "json": "profileId"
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
      "WorkspacesProfilesMappingPage": {
        "type": "object",
        "description": "Paginated list of workspace-profile mappings.",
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
          "workspacesProfilesMapping": {
            "type": "array",
            "description": "Workspace-profile mapping entries.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "WorkspacesProfilesMapping",
              "type": "object",
              "description": "Junction record linking a workspace to a profile.",
              "additionalProperties": false,
              "required": [
                "id",
                "workspaceId",
                "profileId"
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
                "workspaceId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "WorkspaceID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId"
                  }
                },
                "profileId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ProfileID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "profile_id",
                    "json": "profileId"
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
            }
          }
        }
      },
      "WorkspacesViewsMapping": {
        "type": "object",
        "description": "Junction record linking a workspace to a view.",
        "additionalProperties": false,
        "required": [
          "id",
          "workspaceId",
          "viewId"
        ],
        "properties": {
          "id": {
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
          "workspaceId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "WorkspaceID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId"
            }
          },
          "viewId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ViewID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "view_id",
              "json": "viewId"
            }
          },
          "createdAt": {
            "description": "Timestamp when the resource was created.",
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "yaml": "created_at"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp when the resource was updated.",
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "description": "Timestamp when the mapping was soft-deleted.",
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at",
              "yaml": "deleted_at",
              "json": "deletedAt,omitempty"
            },
            "x-go-type": "NullTime",
            "type": "string",
            "format": "date-time",
            "x-go-name": "DeletedAt",
            "x-go-type-skip-optional-pointer": true
          }
        }
      },
      "WorkspacesViewsMappingPage": {
        "type": "object",
        "description": "Paginated list of workspace-view mappings.",
        "properties": {
          "page": {
            "type": "integer",
            "x-go-type-skip-optional-pointer": true,
            "description": "Zero-based page index returned in this response.",
            "minimum": 0
          },
          "pageSize": {
            "type": "integer",
            "x-go-type-skip-optional-pointer": true,
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            }
          },
          "totalCount": {
            "type": "integer",
            "x-go-type-skip-optional-pointer": true,
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            }
          },
          "workspacesViewsMapping": {
            "type": "array",
            "description": "Workspace-view mapping entries.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "WorkspacesViewsMapping",
              "type": "object",
              "description": "Junction record linking a workspace to a view.",
              "additionalProperties": false,
              "required": [
                "id",
                "workspaceId",
                "viewId"
              ],
              "properties": {
                "id": {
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
                "workspaceId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "WorkspaceID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId"
                  }
                },
                "viewId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "ViewID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "view_id",
                    "json": "viewId"
                  }
                },
                "createdAt": {
                  "description": "Timestamp when the resource was created.",
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "CreatedAt",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "yaml": "created_at"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp when the resource was updated.",
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "yaml": "updated_at"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "description": "Timestamp when the mapping was soft-deleted.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at",
                    "yaml": "deleted_at",
                    "json": "deletedAt,omitempty"
                  },
                  "x-go-type": "NullTime",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "DeletedAt",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "MesheryDesignPage": {
        "type": "object",
        "description": "Paginated list of designs.",
        "properties": {
          "page": {
            "description": "Zero-based page index returned in this response.",
            "minimum": 0,
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "pageSize": {
            "description": "Maximum number of items returned on each page.",
            "minimum": 1,
            "x-oapi-codegen-extra-tags": {
              "json": "pageSize,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "totalCount": {
            "description": "Total number of items across all pages.",
            "minimum": 0,
            "x-oapi-codegen-extra-tags": {
              "json": "totalCount,omitempty"
            },
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "designs": {
            "type": "array",
            "description": "Designs in this page.",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "type": "object",
              "properties": {
                "catalogData": {
                  "x-go-type": "catalogv1beta1.CatalogData",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta1/catalog",
                    "name": "catalogv1beta1"
                  },
                  "type": "object",
                  "additionalProperties": false,
                  "properties": {
                    "publishedVersion": {
                      "description": "Tracks the specific content version that has been made available in the Catalog.",
                      "type": "string"
                    },
                    "contentClass": {
                      "description": "Published content is classifed by its support level. Content classes help you understand the origin and expected support level for each piece of content. It is important to note that the level of support may vary within each class, and you should exercise discretion when using community-contributed content.",
                      "type": "string",
                      "oneOf": [
                        {
                          "const": "official",
                          "description": "Content produced and fully supported by Meshery maintainers. This represents the highest level of support and is considered the most reliable."
                        },
                        {
                          "const": "verified",
                          "description": "Content produced by partners and verified by Meshery maintainers. While not directly maintained by Meshery, it has undergone a verification process to ensure quality and compatibility."
                        },
                        {
                          "const": "community",
                          "description": "Content produced and shared by Meshery users. This includes a wide range of content, such as performance profiles, test results, filters, patterns, and applications. Community content may have varying levels of support and reliability."
                        }
                      ]
                    },
                    "compatibility": {
                      "type": "array",
                      "title": "Model",
                      "items": {
                        "enum": [
                          "kubernetes"
                        ],
                        "type": "string"
                      },
                      "uniqueItems": true,
                      "minItems": 1,
                      "description": "One or more models associated with this catalog item. For designs, a list of one or more models implicated by components within the design. For models, this is self-referential."
                    },
                    "patternCaveats": {
                      "type": "string",
                      "title": "Caveats and Considerations",
                      "description": "Specific stipulations to consider and known behaviors to be aware of when using this design."
                    },
                    "patternInfo": {
                      "type": "string",
                      "title": "Description",
                      "minLength": 1,
                      "description": "Purpose of the design along with its intended and unintended uses."
                    },
                    "type": {
                      "type": "string",
                      "title": "Type",
                      "enum": [
                        "Deployment",
                        "Observability",
                        "Resiliency",
                        "Scaling",
                        "Security",
                        "Traffic-management",
                        "Troubleshooting",
                        "Workloads"
                      ],
                      "default": "Deployment",
                      "description": "Categorization of the type of design or operational flow depicted in this design."
                    },
                    "imageURL": {
                      "type": "array",
                      "items": {
                        "type": "string",
                        "format": "uri",
                        "pattern": "^(https?|http?|oci)://"
                      },
                      "description": "Contains reference to the dark and light mode snapshots of the design."
                    }
                  },
                  "required": [
                    "compatibility",
                    "patternCaveats",
                    "patternInfo",
                    "type"
                  ]
                },
                "created_at": {
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "user_id": {
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "organizationId": {
                  "description": "The organization the design belongs to. The server sets it from the session organization. Never accepted from clients. Optional on this superseded shape, which workspace design lists still return. v1beta3 MesheryPattern requires it. A client value on the deprecated design write is ignored. A workspace this design is assigned to must belong to this same organization.\n",
                  "readOnly": true,
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id",
                    "json": "organizationId,omitempty"
                  },
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "canEdit": {
                  "type": "boolean",
                  "readOnly": true,
                  "description": "Server-computed: whether the caller may change this design. Never accepted from clients. Absent when the server does not report it.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "-",
                    "json": "canEdit,omitempty"
                  }
                },
                "location": {
                  "type": "object",
                  "additionalProperties": {
                    "type": "string"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "name": {
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                },
                "patternFile": {
                  "x-go-type": "PatternFile",
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Design Schema",
                  "description": "Designs are your primary tool for collaborative authorship of your infrastructure, workflow, and processes.",
                  "type": "object",
                  "additionalProperties": false,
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
                      "description": "Name of the design; a descriptive, but concise title for the design document.",
                      "x-order": 2
                    },
                    "schemaVersion": {
                      "description": "Specifies the version of the schema to which the design conforms.",
                      "x-order": 3,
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
                      "default": "v0.0.1",
                      "x-order": 4,
                      "description": "Revision of the design as expressed by an auto-incremented, SemVer-compliant version number. May be manually set by a user or third-party system, but will always be required to be of version number higher than the previously defined version number.",
                      "minLength": 1,
                      "maxLength": 50,
                      "type": "string",
                      "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                    },
                    "metadata": {
                      "type": "object",
                      "x-order": 5,
                      "additionalProperties": true,
                      "properties": {
                        "resolvedAliases": {
                          "description": "Map of resolved aliases present in the design",
                          "type": "object",
                          "x-go-type": "map[string]core.ResolvedAlias",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "additionalProperties": {
                            "description": "An resolved alias is an component that acts as an ref/pointer to a field in another component, resolvedAlias are aware of there immediate parents and completely resolved parents also",
                            "allOf": [
                              {
                                "description": "An alias is an component that acts as an ref/pointer to a field in another component, nonResolvedAlias are not aware of there immediate parents",
                                "type": "object",
                                "properties": {
                                  "relationship_id": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  },
                                  "alias_component_id": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  },
                                  "immediate_parent_id": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  },
                                  "immediate_ref_field_path": {
                                    "type": "array",
                                    "items": {
                                      "type": "string"
                                    }
                                  }
                                },
                                "required": [
                                  "relationship_id",
                                  "alias_component_id",
                                  "immediate_parent_id",
                                  "immediate_ref_field_path"
                                ]
                              },
                              {
                                "type": "object",
                                "properties": {
                                  "resolved_parent_id": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    }
                                  },
                                  "resolved_ref_field_path": {
                                    "type": "array",
                                    "items": {
                                      "type": "string"
                                    }
                                  }
                                },
                                "required": [
                                  "resolved_parent_id",
                                  "resolved_ref_field_path"
                                ]
                              }
                            ]
                          }
                        }
                      }
                    },
                    "components": {
                      "description": "A list of one or more component declarations.",
                      "minItems": 0,
                      "x-order": 6,
                      "type": "array",
                      "x-go-type": "[]*component.ComponentDefinition",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta1/component",
                        "name": "component"
                      },
                      "items": {
                        "allOf": [
                          {
                            "$id": "https://schemas.meshery.io/component.yaml",
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "description": "Components are reusable building blocks for depicting capabilities defined within models. Learn more at https://docs.meshery.io/concepts/components",
                            "additionalProperties": false,
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-order": 1,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "id",
                                  "json": "id"
                                }
                              },
                              "schemaVersion": {
                                "x-order": 2,
                                "description": "Specifies the version of the schema to which the component definition conforms.",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "schemaVersion",
                                  "json": "schemaVersion"
                                },
                                "default": "components.meshery.io/v1beta1",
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
                                "x-order": 3,
                                "description": "Version of the component definition.",
                                "minLength": 1,
                                "maxLength": 50,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "version",
                                  "json": "version"
                                },
                                "type": "string",
                                "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                              },
                              "displayName": {
                                "x-order": 4,
                                "description": "Name of the component in human-readible format.",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "displayName",
                                  "json": "displayName"
                                },
                                "type": "string",
                                "pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*[a-zA-Z0-9_]$"
                              },
                              "description": {
                                "x-order": 5,
                                "type": "string",
                                "description": "A written representation of the purpose and characteristics of the component.",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "description",
                                  "json": "description"
                                }
                              },
                              "format": {
                                "x-order": 6,
                                "type": "string",
                                "enum": [
                                  "JSON",
                                  "CUE"
                                ],
                                "default": "JSON",
                                "description": "Format specifies the format used in the `component.schema` field. JSON is the default.",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "format",
                                  "json": "format"
                                }
                              },
                              "model": {
                                "x-go-type": "*modelv1beta1.ModelDefinition",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta1/model",
                                  "name": "modelv1beta1"
                                },
                                "x-order": 7,
                                "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "foreignKey:ModelId;references:ID",
                                  "json": "model",
                                  "yaml": "model"
                                },
                                "$id": "https://schemas.meshery.io/model.yaml",
                                "$schema": "http://json-schema.org/draft-07/schema#",
                                "additionalProperties": false,
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-order": 1,
                                    "x-oapi-codegen-extra-tags": {
                                      "yaml": "id",
                                      "json": "id"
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
                                        "type": "string",
                                        "format": "uuid",
                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                        "x-go-type": "uuid.UUID",
                                        "x-go-type-import": {
                                          "path": "github.com/gofrs/uuid"
                                        },
                                        "x-order": 1,
                                        "x-go-name": "ID",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "id",
                                          "yaml": "id"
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
                                        "type": "string",
                                        "format": "uuid",
                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                        "x-go-type": "uuid.UUID",
                                        "x-go-type-import": {
                                          "path": "github.com/gofrs/uuid"
                                        },
                                        "x-go-name": "CredentialID",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "credential_id",
                                          "yaml": "credentialId"
                                        },
                                        "x-order": 3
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
                                        "type": "string",
                                        "format": "uuid",
                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                        "x-go-type": "uuid.UUID",
                                        "x-go-type-import": {
                                          "path": "github.com/gofrs/uuid"
                                        },
                                        "x-go-name": "UserID",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "owner",
                                          "yaml": "user_id"
                                        },
                                        "x-order": 9
                                      },
                                      "created_at": {
                                        "type": "string",
                                        "format": "date-time",
                                        "x-go-type-skip-optional-pointer": true,
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "created_at",
                                          "yaml": "created_at"
                                        },
                                        "x-order": 10
                                      },
                                      "updated_at": {
                                        "type": "string",
                                        "format": "date-time",
                                        "x-go-type-skip-optional-pointer": true,
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "updated_at",
                                          "yaml": "updated_at"
                                        },
                                        "x-order": 11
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
                                        "type": "string",
                                        "format": "uuid",
                                        "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                        "x-go-type": "uuid.UUID",
                                        "x-go-type-import": {
                                          "path": "github.com/gofrs/uuid"
                                        },
                                        "x-go-name": "OrganizationID",
                                        "x-oapi-codegen-extra-tags": {
                                          "db": "organization_id",
                                          "json": "organizationId,omitempty",
                                          "yaml": "organizationId"
                                        },
                                        "x-order": 15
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
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              },
                                              "x-order": 1,
                                              "x-go-name": "ID",
                                              "x-oapi-codegen-extra-tags": {
                                                "db": "id",
                                                "yaml": "id"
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
                                              "type": "string",
                                              "format": "uuid",
                                              "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                              "x-go-type": "uuid.UUID",
                                              "x-go-type-import": {
                                                "path": "github.com/gofrs/uuid"
                                              },
                                              "x-go-name": "OrganizationID",
                                              "x-oapi-codegen-extra-tags": {
                                                "db": "organization_id",
                                                "yaml": "organization_id"
                                              },
                                              "x-order": 5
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
                                                "db": "owner",
                                                "yaml": "owner"
                                              },
                                              "x-order": 6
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
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-oapi-codegen-extra-tags": {
                                      "yaml": "connection_id",
                                      "json": "connection_id",
                                      "gorm": "column:connection_id"
                                    },
                                    "x-order": 8
                                  },
                                  "categoryId": {
                                    "type": "string",
                                    "format": "uuid",
                                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                    "x-go-type": "uuid.UUID",
                                    "x-go-type-import": {
                                      "path": "github.com/gofrs/uuid"
                                    },
                                    "x-oapi-codegen-extra-tags": {
                                      "yaml": "-",
                                      "json": "-",
                                      "gorm": "categoryID"
                                    },
                                    "x-order": 8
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
                              "modelReference": {
                                "x-go-type": "modelv1beta1.ModelReference",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta1/model",
                                  "name": "modelv1beta1"
                                },
                                "x-order": 8,
                                "description": "Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "-"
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
                              "modelId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "index:idx_component_definition_dbs_model_id,column:model_id",
                                  "yaml": "-",
                                  "json": "-"
                                }
                              },
                              "styles": {
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "type:bytes;serializer:json",
                                  "yaml": "styles",
                                  "json": "styles"
                                },
                                "x-go-type": "core.ComponentStyles",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-order": 8,
                                "type": "object",
                                "description": "Visualization styles for a component",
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
                                        "description": "Primary color of the component used for UI representation."
                                      },
                                      "secondaryColor": {
                                        "type": "string",
                                        "description": "Secondary color of the entity used for UI representation."
                                      },
                                      "svgWhite": {
                                        "type": "string",
                                        "description": "White SVG of the entity used for UI representation on dark background."
                                      },
                                      "svgColor": {
                                        "type": "string",
                                        "description": "Colored SVG of the entity used for UI representation on light background."
                                      },
                                      "svgComplete": {
                                        "type": "string",
                                        "description": "Complete SVG of the entity used for UI representation, often inclusive of background."
                                      },
                                      "color": {
                                        "type": "string",
                                        "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "text-opacity": {
                                        "type": "number",
                                        "description": "The opacity of the label text, including its outline.",
                                        "minimum": 0,
                                        "maximum": 1
                                      },
                                      "font-family": {
                                        "type": "string",
                                        "description": "A comma-separated list of font names to use on the label text."
                                      },
                                      "font-size": {
                                        "type": "string",
                                        "description": "The size of the label text."
                                      },
                                      "font-style": {
                                        "type": "string",
                                        "description": "A CSS font style to be applied to the label text."
                                      },
                                      "font-weight": {
                                        "type": "string",
                                        "description": "A CSS font weight to be applied to the label text."
                                      },
                                      "text-transform": {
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
                                      "z-index": {
                                        "type": "integer",
                                        "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index."
                                      },
                                      "label": {
                                        "type": "string",
                                        "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id"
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
                                            "x-go-type": "float64"
                                          },
                                          "y": {
                                            "type": "number",
                                            "description": "The y-coordinate of the node.",
                                            "x-go-type": "float64"
                                          }
                                        }
                                      },
                                      "body-text": {
                                        "type": "string",
                                        "description": "The text to display for an element's body. Can give a path, e.g. data(id) will label with the elements id"
                                      },
                                      "body-text-wrap": {
                                        "type": "string",
                                        "description": "How to wrap the text in the node. Can be 'none', 'wrap', or 'ellipsis'."
                                      },
                                      "body-text-max-width": {
                                        "type": "string",
                                        "description": "The maximum width for wrapping text in the node."
                                      },
                                      "body-text-opacity": {
                                        "type": "number",
                                        "description": "The opacity of the node's body text, including its outline.",
                                        "minimum": 0,
                                        "maximum": 1
                                      },
                                      "body-text-background-color": {
                                        "type": "string",
                                        "description": "The colour of the node's body text background. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "body-text-font-size": {
                                        "type": "number",
                                        "description": "The size of the node's body text."
                                      },
                                      "body-text-color": {
                                        "type": "string",
                                        "description": "The colour of the node's body text. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "body-text-font-weight": {
                                        "type": "string",
                                        "description": "A CSS font weight to be applied to the node's body text."
                                      },
                                      "body-text-horizontal-align": {
                                        "type": "string",
                                        "description": "A CSS horizontal alignment to be applied to the node's body text."
                                      },
                                      "body-text-decoration": {
                                        "type": "string",
                                        "description": "A CSS text decoration to be applied to the node's body text."
                                      },
                                      "body-text-vertical-align": {
                                        "type": "string",
                                        "description": "A CSS vertical alignment to be applied to the node's body text."
                                      },
                                      "width": {
                                        "type": "number",
                                        "description": "The width of the node's body or the width of an edge's line."
                                      },
                                      "height": {
                                        "type": "number",
                                        "description": "The height of the node's body"
                                      },
                                      "background-image": {
                                        "type": "string",
                                        "description": "The URL that points to the image to show in the node."
                                      },
                                      "background-color": {
                                        "type": "string",
                                        "description": "The colour of the node's body. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "background-blacken": {
                                        "type": "number",
                                        "description": "Blackens the node's body for values from 0 to 1; whitens the node's body for values from 0 to -1.",
                                        "maximum": 1,
                                        "minimum": -1
                                      },
                                      "background-opacity": {
                                        "type": "number",
                                        "description": "The opacity level of the node's background colour",
                                        "maximum": 1,
                                        "minimum": 0
                                      },
                                      "background-position-x": {
                                        "type": "string",
                                        "description": "The x position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                      },
                                      "background-position-y": {
                                        "type": "string",
                                        "description": "The y position of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                      },
                                      "background-offset-x": {
                                        "type": "string",
                                        "description": "The x offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                      },
                                      "background-offset-y": {
                                        "type": "string",
                                        "description": "The y offset of the background image, measured in percent (e.g. 50%) or pixels (e.g. 10px)"
                                      },
                                      "background-fit": {
                                        "type": "string",
                                        "description": "How the background image is fit to the node. Can be 'none', 'contain', or 'cover'."
                                      },
                                      "background-clip": {
                                        "type": "string",
                                        "description": "How the background image is clipped to the node. Can be 'none', 'node', or 'node-border'."
                                      },
                                      "background-width-relative-to": {
                                        "type": "string",
                                        "description": "How the background image's width is determined. Can be 'none', 'inner', or 'outer'."
                                      },
                                      "background-height-relative-to": {
                                        "type": "string",
                                        "description": "How the background image's height is determined. Can be 'none', 'inner', or 'outer'."
                                      },
                                      "border-width": {
                                        "type": "number",
                                        "description": "The size of the node's border.",
                                        "minimum": 0
                                      },
                                      "border-style": {
                                        "type": "string",
                                        "description": "The style of the node's border",
                                        "enum": [
                                          "solid",
                                          "dotted",
                                          "dashed",
                                          "double"
                                        ]
                                      },
                                      "border-color": {
                                        "type": "string",
                                        "description": "The colour of the node's border. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "border-opacity": {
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
                                      "text-halign": {
                                        "type": "string",
                                        "description": "The horizontal alignment of a node's label",
                                        "enum": [
                                          "left",
                                          "center",
                                          "right"
                                        ]
                                      },
                                      "text-valign": {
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
                                      "active-bg-color": {
                                        "type": "string",
                                        "description": "The colour of the indicator shown when the background is grabbed by the user. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "active-bg-opacity": {
                                        "type": "string",
                                        "description": "The opacity of the active background indicator. Selector needs to be *core*."
                                      },
                                      "active-bg-size": {
                                        "type": "string",
                                        "description": "The opacity of the active background indicator. Selector needs to be *core*."
                                      },
                                      "selection-box-color": {
                                        "type": "string",
                                        "description": "The background colour of the selection box used for drag selection. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "selection-box-border-width": {
                                        "type": "number",
                                        "description": "The size of the border on the selection box. Selector needs to be *core*"
                                      },
                                      "selection-box-opacity": {
                                        "type": "number",
                                        "description": "The opacity of the selection box. Selector needs to be *core*",
                                        "minimum": 0,
                                        "maximum": 1
                                      },
                                      "outside-texture-bg-color": {
                                        "type": "string",
                                        "description": "The colour of the area outside the viewport texture when initOptions.textureOnViewport === true. Selector needs to be *core*. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "outside-texture-bg-opacity": {
                                        "type": "number",
                                        "description": "The opacity of the area outside the viewport texture. Selector needs to be *core*",
                                        "minimum": 0,
                                        "maximum": 1
                                      },
                                      "shape-polygon-points": {
                                        "type": "string",
                                        "description": "An array (or a space-separated string) of numbers ranging on [-1, 1], representing alternating x and y values (i.e. x1 y1 x2 y2, x3 y3 ...). This represents the points in the polygon for the node's shape. The bounding box of the node is given by (-1, -1), (1, -1), (1, 1), (-1, 1). The node's position is the origin (0, 0 )"
                                      },
                                      "menu-background-color": {
                                        "type": "string",
                                        "description": "The colour of the background of the component menu. Colours may be specified by name (e.g. red), hex (e.g."
                                      },
                                      "menu-background-opacity": {
                                        "type": "number",
                                        "description": "The opacity of the background of the component menu.",
                                        "minimum": 0,
                                        "maximum": 1
                                      },
                                      "menu-forground-color": {
                                        "type": "string",
                                        "description": "The colour of the text or icons in the component menu. Colours may be specified by name (e.g. red), hex (e.g."
                                      }
                                    }
                                  }
                                ]
                              },
                              "capabilities": {
                                "x-order": 9,
                                "type": "array",
                                "description": "Meshery manages components in accordance with their specific capabilities. This field explicitly identifies those capabilities largely by what actions a given component supports; e.g. metric-scrape, sub-interface, and so on. This field is extensible. ComponentDefinitions may define a broad array of capabilities, which are in-turn dynamically interpretted by Meshery for full lifecycle management.",
                                "items": {
                                  "x-go-type": "capabilityv1beta1.Capability",
                                  "x-go-type-import": {
                                    "path": "github.com/meshery/schemas/models/v1beta1/capability",
                                    "name": "capabilityv1beta1"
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
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "type:bytes;serializer:json",
                                  "yaml": "capabilities",
                                  "json": "capabilities"
                                },
                                "default": [
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Performance Test",
                                    "description": "Initiate a performance test. Meshery will execute the load generation, collect metrics, and present the results.",
                                    "kind": "action",
                                    "type": "operator",
                                    "subType": "perf-test",
                                    "key": "",
                                    "entityState": [
                                      "instance"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  },
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Workload Configuration",
                                    "description": "Configure the workload specific setting of a component",
                                    "kind": "mutate",
                                    "type": "configuration",
                                    "subType": "config",
                                    "key": "",
                                    "entityState": [
                                      "declaration"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  },
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Labels and Annotations Configuration",
                                    "description": "Configure Labels And Annotations for  the component ",
                                    "kind": "mutate",
                                    "type": "configuration",
                                    "subType": "labels-and-annotations",
                                    "key": "",
                                    "entityState": [
                                      "declaration"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  },
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Relationships",
                                    "description": "View relationships for the component",
                                    "kind": "view",
                                    "type": "configuration",
                                    "subType": "relationship",
                                    "key": "",
                                    "entityState": [
                                      "declaration",
                                      "instance"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  },
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Json Schema",
                                    "description": "View Component Definition ",
                                    "kind": "view",
                                    "type": "configuration",
                                    "subType": "definition",
                                    "key": "",
                                    "entityState": [
                                      "declaration",
                                      "instance"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  },
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Styling",
                                    "description": "Configure the visual styles for the component",
                                    "kind": "mutate",
                                    "type": "style",
                                    "subType": "",
                                    "key": "",
                                    "entityState": [
                                      "declaration"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  },
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Change Shape",
                                    "description": "Change the shape of the component",
                                    "kind": "mutate",
                                    "type": "style",
                                    "subType": "shape",
                                    "key": "",
                                    "entityState": [
                                      "declaration"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  },
                                  {
                                    "schemaVersion": "capability.meshery.io/v1beta1",
                                    "version": "0.7.0",
                                    "displayName": "Compound Drag And Drop",
                                    "description": "Drag and Drop a component into a parent component in graph view",
                                    "kind": "interaction",
                                    "type": "graph",
                                    "subType": "compoundDnd",
                                    "key": "",
                                    "entityState": [
                                      "declaration"
                                    ],
                                    "status": "enabled",
                                    "metadata": null
                                  }
                                ]
                              },
                              "status": {
                                "x-order": 10,
                                "type": "string",
                                "description": "Status of component, including:\n- duplicate: this component is a duplicate of another. The component that is to be the canonical reference and that is duplicated by other components should not be assigned the 'duplicate' status.\n- maintenance: model is unavailable for a period of time.\n- enabled: model is available for use for all users of this Meshery Server.\n- ignored: model is unavailable for use for all users of this Meshery Server.",
                                "default": "enabled",
                                "enum": [
                                  "ignored",
                                  "enabled",
                                  "duplicate",
                                  "resolved",
                                  "open"
                                ],
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "status",
                                  "json": "status"
                                }
                              },
                              "metadata": {
                                "x-order": 11,
                                "type": "object",
                                "description": "Metadata contains additional information associated with the component.",
                                "required": [
                                  "genealogy",
                                  "isAnnotation",
                                  "isNamespaced",
                                  "published",
                                  "instanceDetails",
                                  "configurationUISchema"
                                ],
                                "properties": {
                                  "genealogy": {
                                    "x-order": 1,
                                    "type": "string",
                                    "description": "Genealogy represents the various representational states of the component."
                                  },
                                  "isAnnotation": {
                                    "x-order": 2,
                                    "type": "boolean",
                                    "description": "Identifies whether the component is semantically meaningful or not; identifies whether the component should be treated as deployable entity or is for purposes of logical representation.",
                                    "default": false
                                  },
                                  "isNamespaced": {
                                    "x-order": 3,
                                    "type": "boolean",
                                    "description": "Identifies whether the component is scoped to namespace or clsuter wide."
                                  },
                                  "published": {
                                    "x-order": 4,
                                    "type": "boolean",
                                    "description": "'published' controls whether the component should be registered in Meshery Registry. When the same 'published' property in Models, is set to 'false', the Model property takes precedence with all Entities in the Model not being registered."
                                  },
                                  "instanceDetails": {
                                    "x-order": 5,
                                    "type": "object",
                                    "description": "InstanceDetails contains information about the instance of the component."
                                  },
                                  "configurationUISchema": {
                                    "x-order": 6,
                                    "type": "string",
                                    "description": "Defines the UI schema for rendering the component's configuration. For more details, visit: https://rjsf-team.github.io/react-jsonschema-form/docs/api-reference/uiSchema/ ."
                                  }
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "type:bytes;serializer:json"
                                },
                                "additionalProperties": true
                              },
                              "configuration": {
                                "x-order": 12,
                                "description": "The configuration of the component. The configuration is based on the schema defined within the component definition(component.schema).",
                                "type": "object",
                                "$comment": "The configuration of the component. The configuration is based on the schema defined within the component definition(component.schema).",
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "type:bytes;serializer:json"
                                }
                              },
                              "component": {
                                "x-order": 13,
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "type:bytes;serializer:json"
                                },
                                "x-go-type": "Component",
                                "description": "data related to the third party capability that Component Defintion wraps , this is herematicaly sealed an",
                                "type": "object",
                                "properties": {
                                  "version": {
                                    "type": "string",
                                    "description": "Version of the component produced by the registrant. Example: APIVersion of a Kubernetes Pod.",
                                    "x-order": 1
                                  },
                                  "kind": {
                                    "type": "string",
                                    "description": "The unique identifier (name) assigned by the registrant to this component. Example: A Kubernetes Pod is of kind 'Pod'.",
                                    "x-order": 2
                                  },
                                  "schema": {
                                    "type": "string",
                                    "description": "JSON schema of the object as defined by the registrant.",
                                    "x-order": 3
                                  }
                                },
                                "required": [
                                  "version",
                                  "kind",
                                  "schema"
                                ]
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
                              "displayName",
                              "description",
                              "schemaVersion",
                              "format",
                              "version",
                              "configuration",
                              "metadata",
                              "model",
                              "modelReference",
                              "component"
                            ]
                          }
                        ]
                      }
                    },
                    "preferences": {
                      "x-go-type": "DesignPreferences",
                      "type": "object",
                      "description": "Design-level preferences",
                      "x-order": 7,
                      "properties": {
                        "layers": {
                          "type": "object",
                          "description": "Map of available layers, where keys are layer names."
                        }
                      },
                      "required": [
                        "layers"
                      ]
                    },
                    "relationships": {
                      "description": "List of relationships between components",
                      "type": "array",
                      "x-order": 8,
                      "x-go-type": "[]*relationship.RelationshipDefinition",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta2/relationship",
                        "name": "relationship"
                      },
                      "items": {
                        "allOf": [
                          {
                            "description": "Relationships define the nature of interaction between interconnected components in Meshery. The combination of relationship properties kind, type, and subtype characterize various genealogical relations among and between components. Relationships have selectors, selector sets, metadata, and optional parameters. Learn more at https://docs.meshery.io/concepts/logical/relationships.",
                            "type": "object",
                            "required": [
                              "schemaVersion",
                              "version",
                              "model",
                              "kind",
                              "type",
                              "subType",
                              "id"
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
                                "x-go-type-skip-optional-pointer": true,
                                "x-order": 1,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "id",
                                  "json": "id"
                                }
                              },
                              "schemaVersion": {
                                "description": "Specifies the version of the schema used for the relationship definition.",
                                "x-order": 8,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "schemaVersion",
                                  "json": "schemaVersion"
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
                              "version": {
                                "description": "Specifies the version of the relationship definition.",
                                "x-order": 13,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "version",
                                  "json": "version"
                                },
                                "type": "string",
                                "minLength": 5,
                                "maxLength": 100,
                                "pattern": "^[a-z0-9]+.[0-9]+.[0-9]+(-[0-9A-Za-z-]+(.[0-9A-Za-z-]+)*)?(\\+[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"
                              },
                              "kind": {
                                "description": "Kind of the Relationship. Learn more about relationships - https://docs.meshery.io/concepts/logical/relationships.",
                                "type": "string",
                                "enum": [
                                  "hierarchical",
                                  "edge",
                                  "sibling"
                                ],
                                "x-order": 4,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "kind",
                                  "json": "kind"
                                }
                              },
                              "type": {
                                "description": "Classification of relationships. Used to group relationships similar in nature.",
                                "type": "string",
                                "x-go-name": "RelationshipType",
                                "x-go-type-skip-optional-pointer": true,
                                "x-order": 12,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "type",
                                  "json": "type",
                                  "gorm": "column:type"
                                }
                              },
                              "subType": {
                                "description": "Most granular unit of relationship classification. The combination of Kind, Type and SubType together uniquely identify a Relationship.",
                                "type": "string",
                                "x-go-type-skip-optional-pointer": true,
                                "x-order": 10,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "subType",
                                  "json": "subType"
                                }
                              },
                              "status": {
                                "type": "string",
                                "description": "Status of the relationship.",
                                "enum": [
                                  "enabled",
                                  "ignored",
                                  "deleted",
                                  "approved",
                                  "pending"
                                ],
                                "x-order": 11,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "status",
                                  "json": "status"
                                }
                              },
                              "capabilities": {
                                "type": "array",
                                "description": "Capabilities associated with the relationship.",
                                "x-order": 2,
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
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "capabilities",
                                  "json": "capabilities,omitempty",
                                  "gorm": "type:bytes;serializer:json"
                                }
                              },
                              "metadata": {
                                "x-go-type": "Relationship_Metadata",
                                "x-order": 5,
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "type:bytes;serializer:json",
                                  "yaml": "metadata",
                                  "json": "metadata,omitempty"
                                },
                                "type": "object",
                                "description": "Metadata contains additional information associated with the Relationship.",
                                "additionalProperties": true,
                                "properties": {
                                  "description": {
                                    "description": "Characterization of the meaning of the relationship and its relevance to both Meshery and entities under management.",
                                    "type": "string",
                                    "x-oapi-codegen-extra-tags": {
                                      "yaml": "description",
                                      "json": "description"
                                    }
                                  },
                                  "styles": {
                                    "x-go-type": "RelationshipDefinitionMetadataStyles",
                                    "x-oapi-codegen-extra-tags": {
                                      "yaml": "styles",
                                      "json": "styles"
                                    },
                                    "type": "object",
                                    "description": "Visualization styles for a relationship",
                                    "required": [
                                      "primaryColor",
                                      "svgColor",
                                      "svgWhite"
                                    ],
                                    "properties": {
                                      "primaryColor": {
                                        "type": "string",
                                        "description": "Primary color of the component used for UI representation.",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "primaryColor",
                                          "json": "primaryColor"
                                        }
                                      },
                                      "secondaryColor": {
                                        "type": "string",
                                        "description": "Secondary color of the entity used for UI representation.",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "secondaryColor,omitempty",
                                          "json": "secondaryColor,omitempty"
                                        }
                                      },
                                      "svgWhite": {
                                        "type": "string",
                                        "description": "White SVG of the entity used for UI representation on dark background.",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "svgWhite",
                                          "json": "svgWhite"
                                        }
                                      },
                                      "svgColor": {
                                        "type": "string",
                                        "description": "Colored SVG of the entity used for UI representation on light background.",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "svgColor",
                                          "json": "svgColor"
                                        }
                                      },
                                      "svgComplete": {
                                        "type": "string",
                                        "description": "Complete SVG of the entity used for UI representation, often inclusive of background.",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "svgComplete,omitempty",
                                          "json": "svgComplete,omitempty"
                                        }
                                      },
                                      "color": {
                                        "type": "string",
                                        "description": "The color of the element's label. Colours may be specified by name (e.g. red), hex (e.g.",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "color,omitempty",
                                          "json": "color,omitempty"
                                        }
                                      },
                                      "text-opacity": {
                                        "type": "number",
                                        "format": "float",
                                        "description": "The opacity of the label text, including its outline.",
                                        "x-go-name": "TextOpacity",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "text-opacity,omitempty",
                                          "json": "text-opacity,omitempty"
                                        }
                                      },
                                      "font-family": {
                                        "type": "string",
                                        "description": "A comma-separated list of font names to use on the label text.",
                                        "x-go-name": "FontFamily",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "font-family,omitempty",
                                          "json": "font-family,omitempty"
                                        }
                                      },
                                      "font-size": {
                                        "type": "string",
                                        "description": "The size of the label text.",
                                        "x-go-name": "FontSize",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "font-size,omitempty",
                                          "json": "font-size,omitempty"
                                        }
                                      },
                                      "font-style": {
                                        "type": "string",
                                        "description": "A CSS font style to be applied to the label text.",
                                        "x-go-name": "FontStyle",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "font-style,omitempty",
                                          "json": "font-style,omitempty"
                                        }
                                      },
                                      "font-weight": {
                                        "type": "string",
                                        "description": "A CSS font weight to be applied to the label text.",
                                        "x-go-name": "FontWeight",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "font-weight,omitempty",
                                          "json": "font-weight,omitempty"
                                        }
                                      },
                                      "text-transform": {
                                        "description": "A transformation to apply to the label text",
                                        "x-go-name": "TextTransform",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "text-transform,omitempty",
                                          "json": "text-transform,omitempty"
                                        },
                                        "type": "string",
                                        "enum": [
                                          "none",
                                          "uppercase",
                                          "lowercase"
                                        ]
                                      },
                                      "opacity": {
                                        "type": "number",
                                        "format": "float",
                                        "description": "The opacity of the element, ranging from 0 to 1. Note that the opacity of a compound node parent affects the effective opacity of its children.See https://js.cytoscape.org/#style/visibility",
                                        "x-go-name": "Opacity",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "opacity,omitempty",
                                          "json": "opacity,omitempty"
                                        }
                                      },
                                      "z-index": {
                                        "type": "integer",
                                        "description": "An integer value that affects the relative draw order of elements. In general, an element with a higher z-index will be drawn on top of an element with a lower z-index. Note that edges are under nodes despite z-index.",
                                        "x-go-name": "ZIndex",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "z-index,omitempty",
                                          "json": "z-index,omitempty"
                                        }
                                      },
                                      "label": {
                                        "type": "string",
                                        "description": "The text to display for an element's label. Can give a path, e.g. data(id) will label with the elements id",
                                        "x-go-name": "Label",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "label,omitempty",
                                          "json": "label,omitempty"
                                        }
                                      },
                                      "edge-animation": {
                                        "type": "string",
                                        "description": "The animation to use for the edge. Can be like 'marching-ants' , 'blink' , 'moving-gradient',etc .",
                                        "x-go-name": "EdgeAnimation",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "edge-animation,omitempty",
                                          "json": "edge-animation,omitempty"
                                        }
                                      },
                                      "curve-style": {
                                        "x-go-name": "CurveStyle",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "curve-style,omitempty",
                                          "json": "curve-style,omitempty"
                                        },
                                        "type": "string",
                                        "description": "The curving method used to separate two or more edges between two nodes; may be haystack (very fast, bundled straight edges for which loops and compounds are unsupported), straight (straight edges with all arrows supported), bezier (bundled curved edges), unbundled-bezier (curved edges for use with manual control points), segments (a series of straight lines), taxi (right-angled lines, hierarchically bundled). Note that haystack edges work best with ellipse, rectangle, or similar nodes. Smaller node shapes, like triangle, will not be as aesthetically pleasing. Also note that edge endpoint arrows are unsupported for haystack edges.",
                                        "enum": [
                                          "haystack",
                                          "straight",
                                          "bezier",
                                          "unbundled-bezier",
                                          "segments",
                                          "taxi"
                                        ]
                                      },
                                      "line-color": {
                                        "type": "string",
                                        "description": "The colour of the edge's line. Colours may be specified by name (e.g. red), hex (e.g.",
                                        "x-go-name": "LineColor",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "line-color,omitempty",
                                          "json": "line-color,omitempty"
                                        }
                                      },
                                      "line-style": {
                                        "x-go-name": "LineStyle",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "line-style,omitempty",
                                          "json": "line-style,omitempty"
                                        },
                                        "type": "string",
                                        "description": "The style of the edge's line.",
                                        "enum": [
                                          "solid",
                                          "dotted",
                                          "dashed"
                                        ]
                                      },
                                      "line-cap": {
                                        "x-go-name": "LineCap",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "line-cap,omitempty",
                                          "json": "line-cap,omitempty"
                                        },
                                        "type": "string",
                                        "description": "The cap style of the edge's line; may be butt (default), round, or square. The cap may or may not be visible, depending on the shape of the node and the relative size of the node and edge. Caps other than butt extend beyond the specified endpoint of the edge.",
                                        "enum": [
                                          "butt",
                                          "round",
                                          "square"
                                        ]
                                      },
                                      "line-opacity": {
                                        "type": "number",
                                        "format": "float",
                                        "description": "The opacity of the edge's line and arrow. Useful if you wish to have a separate opacity for the edge label versus the edge line. Note that the opacity value of the edge element affects the effective opacity of its line and label subcomponents.",
                                        "x-go-name": "LineOpacity",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "line-opacity,omitempty",
                                          "json": "line-opacity,omitempty"
                                        }
                                      },
                                      "target-arrow-color": {
                                        "type": "string",
                                        "description": "The colour of the edge's source arrow. Colours may be specified by name (e.g. red), hex (e.g.",
                                        "x-go-name": "TargetArrowColor",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "target-arrow-color,omitempty",
                                          "json": "target-arrow-color,omitempty"
                                        }
                                      },
                                      "target-arrow-shape": {
                                        "x-go-name": "TargetArrowShape",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "target-arrow-shape,omitempty",
                                          "json": "target-arrow-shape,omitempty"
                                        },
                                        "type": "string",
                                        "description": "The shape of the edge's source arrow",
                                        "enum": [
                                          "triangle",
                                          "triangle-tee",
                                          "circle-triangle",
                                          "triangle-cross",
                                          "triangle-backcurve",
                                          "vee",
                                          "tee",
                                          "square",
                                          "circle",
                                          "diamond",
                                          "chevron",
                                          "none"
                                        ]
                                      },
                                      "target-arrow-fill": {
                                        "x-go-name": "TargetArrowFill",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "target-arrow-fill,omitempty",
                                          "json": "target-arrow-fill,omitempty"
                                        },
                                        "type": "string",
                                        "description": "The fill state of the edge's source arrow",
                                        "enum": [
                                          "filled",
                                          "hollow"
                                        ]
                                      },
                                      "mid-target-arrow-color": {
                                        "type": "string",
                                        "description": "The colour of the edge's source arrow. Colours may be specified by name (e.g. red), hex (e.g.",
                                        "x-go-name": "MidTargetArrowColor",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "mid-target-arrow-color,omitempty",
                                          "json": "mid-target-arrow-color,omitempty"
                                        }
                                      },
                                      "mid-target-arrow-shape": {
                                        "x-go-name": "MidTargetArrowShape",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "mid-target-arrow-shape,omitempty",
                                          "json": "mid-target-arrow-shape,omitempty"
                                        },
                                        "type": "string",
                                        "description": "The shape of the edge's source arrow",
                                        "enum": [
                                          "triangle",
                                          "triangle-tee",
                                          "circle-triangle",
                                          "triangle-cross",
                                          "triangle-backcurve",
                                          "vee",
                                          "tee",
                                          "square",
                                          "circle",
                                          "diamond",
                                          "chevron",
                                          "none"
                                        ]
                                      },
                                      "mid-target-arrow-fill": {
                                        "x-go-name": "MidTargetArrowFill",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "mid-target-arrow-fill,omitempty",
                                          "json": "mid-target-arrow-fill,omitempty"
                                        },
                                        "type": "string",
                                        "description": "The fill state of the edge's source arrow",
                                        "enum": [
                                          "filled",
                                          "hollow"
                                        ]
                                      },
                                      "arrow-scale": {
                                        "type": "number",
                                        "format": "float",
                                        "description": "Scaling for the arrow size.",
                                        "x-go-name": "ArrowScale",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "arrow-scale,omitempty",
                                          "json": "arrow-scale,omitempty"
                                        }
                                      },
                                      "source-label": {
                                        "type": "string",
                                        "description": "The text to display for an edge's source label. Can give a path, e.g. data(id) will label with the elements id",
                                        "x-go-name": "SourceLabel",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "source-label,omitempty",
                                          "json": "source-label,omitempty"
                                        }
                                      },
                                      "target-label": {
                                        "type": "string",
                                        "description": "The text to display for an edge's target label. Can give a path, e.g. data(id) will label with the elements id",
                                        "x-go-name": "TargetLabel",
                                        "x-oapi-codegen-extra-tags": {
                                          "yaml": "target-label,omitempty",
                                          "json": "target-label,omitempty"
                                        }
                                      }
                                    }
                                  },
                                  "isAnnotation": {
                                    "type": "boolean",
                                    "description": "Indicates whether the relationship should be treated as a logical representation only",
                                    "x-oapi-codegen-extra-tags": {
                                      "yaml": "isAnnotation",
                                      "json": "isAnnotation"
                                    }
                                  }
                                }
                              },
                              "model": {
                                "x-go-type": "modelv1beta1.ModelReference",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/v1beta1/model",
                                  "name": "modelv1beta1"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "x-order": 6,
                                "description": "Model Reference to the specific registered model to which the component belongs and from which model version, category, and other properties may be referenced. Learn more at https://docs.meshery.io/concepts/models",
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "model",
                                  "json": "model",
                                  "gorm": "type:bytes;serializer:json"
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
                              "modelId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-type-skip-optional-pointer": true,
                                "x-go-name": "ModelId",
                                "x-order": 7,
                                "x-oapi-codegen-extra-tags": {
                                  "json": "-",
                                  "gorm": "index:idx_relationship_definition_dbs_model_id,column:model_id"
                                }
                              },
                              "evaluationQuery": {
                                "description": "Optional. Assigns the policy to be used for the evaluation of the relationship. Deprecation Notice: In the future, this property is either to be removed or to it is to be an array of optional policy $refs.",
                                "type": "string",
                                "x-order": 3,
                                "x-oapi-codegen-extra-tags": {
                                  "yaml": "evaluationQuery",
                                  "json": "evaluationQuery"
                                }
                              },
                              "selectors": {
                                "x-go-type": "SelectorSet",
                                "x-order": 9,
                                "x-oapi-codegen-extra-tags": {
                                  "gorm": "type:bytes;serializer:json",
                                  "yaml": "selectors,omitempty",
                                  "json": "selectors,omitempty"
                                },
                                "type": "array",
                                "description": "Selectors are organized as an array, with each item containing a distinct set of selectors that share a common functionality. This structure allows for flexibility in defining relationships, even when different components are involved.",
                                "items": {
                                  "x-go-type": "SelectorSetItem",
                                  "type": "object",
                                  "description": "Optional selectors used to match Components. Absence of a selector means that it is applied to all Components.",
                                  "required": [
                                    "allow"
                                  ],
                                  "properties": {
                                    "allow": {
                                      "description": "Selectors used to define relationships which are allowed.",
                                      "x-go-type": "Selector",
                                      "x-oapi-codegen-extra-tags": {
                                        "yaml": "allow",
                                        "json": "allow"
                                      },
                                      "type": "object",
                                      "required": [
                                        "from",
                                        "to"
                                      ],
                                      "properties": {
                                        "from": {
                                          "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                          "type": "array",
                                          "items": {
                                            "x-go-type": "SelectorItem",
                                            "type": "object",
                                            "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                  "yaml": "id",
                                                  "json": "id"
                                                }
                                              },
                                              "kind": {
                                                "type": "string",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "kind",
                                                  "json": "kind"
                                                }
                                              },
                                              "match": {
                                                "x-go-type": "MatchSelector",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match,omitempty",
                                                  "json": "match,omitempty"
                                                },
                                                "type": "object",
                                                "description": "Match configuration for selector",
                                                "properties": {
                                                  "refs": {
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "refs,omitempty",
                                                      "json": "refs,omitempty"
                                                    }
                                                  },
                                                  "from": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "from,omitempty",
                                                      "json": "from,omitempty"
                                                    }
                                                  },
                                                  "to": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "to,omitempty",
                                                      "json": "to,omitempty"
                                                    }
                                                  }
                                                }
                                              },
                                              "match_strategy_matrix": {
                                                "description": "Match strategy matrix for the selector",
                                                "type": "array",
                                                "items": {
                                                  "type": "array",
                                                  "items": {
                                                    "type": "string"
                                                  }
                                                },
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match_strategy_matrix",
                                                  "json": "match_strategy_matrix"
                                                }
                                              },
                                              "model": {
                                                "x-go-type": "modelv1beta1.ModelReference",
                                                "x-go-type-import": {
                                                  "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                  "name": "modelv1beta1"
                                                },
                                                "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "model",
                                                  "json": "model,omitempty"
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
                                              "patch": {
                                                "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "patch",
                                                  "json": "patch"
                                                },
                                                "type": "object",
                                                "description": "Patch configuration for the selector",
                                                "properties": {
                                                  "patchStrategy": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "patchStrategy,omitempty",
                                                      "json": "patchStrategy,omitempty"
                                                    },
                                                    "type": "string",
                                                    "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                    "enum": [
                                                      "merge",
                                                      "strategic",
                                                      "add",
                                                      "remove",
                                                      "copy",
                                                      "move",
                                                      "test"
                                                    ]
                                                  },
                                                  "mutatorRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatorRef,omitempty",
                                                      "json": "mutatorRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "description": "JSON ref to value from where patch should be applied.",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                    }
                                                  },
                                                  "mutatedRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatedRef,omitempty",
                                                      "json": "mutatedRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          },
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "from",
                                            "json": "from"
                                          }
                                        },
                                        "to": {
                                          "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                          "type": "array",
                                          "items": {
                                            "x-go-type": "SelectorItem",
                                            "type": "object",
                                            "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                  "yaml": "id",
                                                  "json": "id"
                                                }
                                              },
                                              "kind": {
                                                "type": "string",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "kind",
                                                  "json": "kind"
                                                }
                                              },
                                              "match": {
                                                "x-go-type": "MatchSelector",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match,omitempty",
                                                  "json": "match,omitempty"
                                                },
                                                "type": "object",
                                                "description": "Match configuration for selector",
                                                "properties": {
                                                  "refs": {
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "refs,omitempty",
                                                      "json": "refs,omitempty"
                                                    }
                                                  },
                                                  "from": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "from,omitempty",
                                                      "json": "from,omitempty"
                                                    }
                                                  },
                                                  "to": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "to,omitempty",
                                                      "json": "to,omitempty"
                                                    }
                                                  }
                                                }
                                              },
                                              "match_strategy_matrix": {
                                                "description": "Match strategy matrix for the selector",
                                                "type": "array",
                                                "items": {
                                                  "type": "array",
                                                  "items": {
                                                    "type": "string"
                                                  }
                                                },
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match_strategy_matrix",
                                                  "json": "match_strategy_matrix"
                                                }
                                              },
                                              "model": {
                                                "x-go-type": "modelv1beta1.ModelReference",
                                                "x-go-type-import": {
                                                  "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                  "name": "modelv1beta1"
                                                },
                                                "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "model",
                                                  "json": "model,omitempty"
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
                                              "patch": {
                                                "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "patch",
                                                  "json": "patch"
                                                },
                                                "type": "object",
                                                "description": "Patch configuration for the selector",
                                                "properties": {
                                                  "patchStrategy": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "patchStrategy,omitempty",
                                                      "json": "patchStrategy,omitempty"
                                                    },
                                                    "type": "string",
                                                    "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                    "enum": [
                                                      "merge",
                                                      "strategic",
                                                      "add",
                                                      "remove",
                                                      "copy",
                                                      "move",
                                                      "test"
                                                    ]
                                                  },
                                                  "mutatorRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatorRef,omitempty",
                                                      "json": "mutatorRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "description": "JSON ref to value from where patch should be applied.",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                    }
                                                  },
                                                  "mutatedRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatedRef,omitempty",
                                                      "json": "mutatedRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          },
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "to",
                                            "json": "to"
                                          }
                                        }
                                      }
                                    },
                                    "deny": {
                                      "description": "Optional selectors used to define relationships which should not be created / is restricted.",
                                      "x-go-type": "Selector",
                                      "x-oapi-codegen-extra-tags": {
                                        "yaml": "deny,omitempty",
                                        "json": "deny,omitempty"
                                      },
                                      "type": "object",
                                      "required": [
                                        "from",
                                        "to"
                                      ],
                                      "properties": {
                                        "from": {
                                          "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                          "type": "array",
                                          "items": {
                                            "x-go-type": "SelectorItem",
                                            "type": "object",
                                            "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                  "yaml": "id",
                                                  "json": "id"
                                                }
                                              },
                                              "kind": {
                                                "type": "string",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "kind",
                                                  "json": "kind"
                                                }
                                              },
                                              "match": {
                                                "x-go-type": "MatchSelector",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match,omitempty",
                                                  "json": "match,omitempty"
                                                },
                                                "type": "object",
                                                "description": "Match configuration for selector",
                                                "properties": {
                                                  "refs": {
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "refs,omitempty",
                                                      "json": "refs,omitempty"
                                                    }
                                                  },
                                                  "from": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "from,omitempty",
                                                      "json": "from,omitempty"
                                                    }
                                                  },
                                                  "to": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "to,omitempty",
                                                      "json": "to,omitempty"
                                                    }
                                                  }
                                                }
                                              },
                                              "match_strategy_matrix": {
                                                "description": "Match strategy matrix for the selector",
                                                "type": "array",
                                                "items": {
                                                  "type": "array",
                                                  "items": {
                                                    "type": "string"
                                                  }
                                                },
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match_strategy_matrix",
                                                  "json": "match_strategy_matrix"
                                                }
                                              },
                                              "model": {
                                                "x-go-type": "modelv1beta1.ModelReference",
                                                "x-go-type-import": {
                                                  "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                  "name": "modelv1beta1"
                                                },
                                                "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "model",
                                                  "json": "model,omitempty"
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
                                              "patch": {
                                                "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "patch",
                                                  "json": "patch"
                                                },
                                                "type": "object",
                                                "description": "Patch configuration for the selector",
                                                "properties": {
                                                  "patchStrategy": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "patchStrategy,omitempty",
                                                      "json": "patchStrategy,omitempty"
                                                    },
                                                    "type": "string",
                                                    "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                    "enum": [
                                                      "merge",
                                                      "strategic",
                                                      "add",
                                                      "remove",
                                                      "copy",
                                                      "move",
                                                      "test"
                                                    ]
                                                  },
                                                  "mutatorRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatorRef,omitempty",
                                                      "json": "mutatorRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "description": "JSON ref to value from where patch should be applied.",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                    }
                                                  },
                                                  "mutatedRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatedRef,omitempty",
                                                      "json": "mutatedRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          },
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "from",
                                            "json": "from"
                                          }
                                        },
                                        "to": {
                                          "description": "Describes the component(s) which are involved in the relationship along with a set of actions to perform upon selection match.",
                                          "type": "array",
                                          "items": {
                                            "x-go-type": "SelectorItem",
                                            "type": "object",
                                            "description": "Optional fields that are a part of the selector. Absence of a field has an implied * meaning.",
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
                                                  "yaml": "id",
                                                  "json": "id"
                                                }
                                              },
                                              "kind": {
                                                "type": "string",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "kind",
                                                  "json": "kind"
                                                }
                                              },
                                              "match": {
                                                "x-go-type": "MatchSelector",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match,omitempty",
                                                  "json": "match,omitempty"
                                                },
                                                "type": "object",
                                                "description": "Match configuration for selector",
                                                "properties": {
                                                  "refs": {
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "refs,omitempty",
                                                      "json": "refs,omitempty"
                                                    }
                                                  },
                                                  "from": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "from,omitempty",
                                                      "json": "from,omitempty"
                                                    }
                                                  },
                                                  "to": {
                                                    "type": "array",
                                                    "items": {
                                                      "x-go-type": "MatchSelectorItem",
                                                      "type": "object",
                                                      "description": "Match selector item for binding between nodes",
                                                      "required": [
                                                        "kind"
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
                                                            "yaml": "id",
                                                            "json": "id"
                                                          }
                                                        },
                                                        "kind": {
                                                          "type": "string",
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "kind",
                                                            "json": "kind"
                                                          }
                                                        },
                                                        "mutatorRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatorRef,omitempty",
                                                            "json": "mutatorRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "description": "JSON ref to value from where patch should be applied.",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                          }
                                                        },
                                                        "mutatedRef": {
                                                          "x-oapi-codegen-extra-tags": {
                                                            "yaml": "mutatedRef,omitempty",
                                                            "json": "mutatedRef,omitempty"
                                                          },
                                                          "type": "array",
                                                          "items": {
                                                            "type": "array",
                                                            "items": {
                                                              "type": "string"
                                                            },
                                                            "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                          }
                                                        }
                                                      }
                                                    },
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "to,omitempty",
                                                      "json": "to,omitempty"
                                                    }
                                                  }
                                                }
                                              },
                                              "match_strategy_matrix": {
                                                "description": "Match strategy matrix for the selector",
                                                "type": "array",
                                                "items": {
                                                  "type": "array",
                                                  "items": {
                                                    "type": "string"
                                                  }
                                                },
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "match_strategy_matrix",
                                                  "json": "match_strategy_matrix"
                                                }
                                              },
                                              "model": {
                                                "x-go-type": "modelv1beta1.ModelReference",
                                                "x-go-type-import": {
                                                  "path": "github.com/meshery/schemas/models/v1beta1/model",
                                                  "name": "modelv1beta1"
                                                },
                                                "description": "Name of the model implicated by this selector. Learn more at https://docs.meshery.io/concepts/models",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "model",
                                                  "json": "model,omitempty"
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
                                              "patch": {
                                                "x-go-type": "RelationshipDefinition_Selectors_Patch",
                                                "x-oapi-codegen-extra-tags": {
                                                  "yaml": "patch",
                                                  "json": "patch"
                                                },
                                                "type": "object",
                                                "description": "Patch configuration for the selector",
                                                "properties": {
                                                  "patchStrategy": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "patchStrategy,omitempty",
                                                      "json": "patchStrategy,omitempty"
                                                    },
                                                    "type": "string",
                                                    "description": "patchStrategy allows you to make specific changes to a resource using a standard JSON Patch format (RFC 6902).\n\nadd: Inserts a value into an array or adds a member to an object.\nreplace: Replaces a value.\nmerge: Combines the values of the target location with the values from the patch. If the target location doesn't exist, it is created.\nstrategic: specific to Kubernetes and understands the structure of Kubernetes objects.\nremove: Removes a value.\ncopy: Copies a value from one location to another.\nmove: Moves a value from one location to another.\ntest: Tests that a value at the target location is equal to a specified value.\n",
                                                    "enum": [
                                                      "merge",
                                                      "strategic",
                                                      "add",
                                                      "remove",
                                                      "copy",
                                                      "move",
                                                      "test"
                                                    ]
                                                  },
                                                  "mutatorRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatorRef,omitempty",
                                                      "json": "mutatorRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "description": "JSON ref to value from where patch should be applied.",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "The sequence of mutatorRef and mutatedRef must match. eg: mutatorRef: [[config, url], [config, name]], mutatedRef: [[configPatch, value], [name]]. The value [config, url] will be patched at [configPatch, value]. Similarly [config,name] will be patched at [name]."
                                                    }
                                                  },
                                                  "mutatedRef": {
                                                    "x-oapi-codegen-extra-tags": {
                                                      "yaml": "mutatedRef,omitempty",
                                                      "json": "mutatedRef,omitempty"
                                                    },
                                                    "type": "array",
                                                    "items": {
                                                      "type": "array",
                                                      "items": {
                                                        "type": "string"
                                                      },
                                                      "description": "JSONPath (https://en.wikipedia.org/wiki/JSONPath) to property to be patched."
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          },
                                          "x-oapi-codegen-extra-tags": {
                                            "yaml": "to",
                                            "json": "to"
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        ]
                      }
                    }
                  },
                  "required": [
                    "id",
                    "name",
                    "schemaVersion",
                    "version",
                    "components",
                    "relationships"
                  ]
                },
                "updated_at": {
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "id": {
                  "type": "string",
                  "format": "uuid",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "visibility": {
                  "type": "string",
                  "x-go-type-skip-optional-pointer": true
                }
              }
            }
          }
        }
      },
      "MesheryView": {
        "type": "object",
        "description": "A view enriched with the workspace and organization it belongs to.",
        "required": [
          "workspace_id",
          "organization_id"
        ],
        "properties": {
          "id": {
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
            "type": "string",
            "description": "Display name of the view.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "name",
              "json": "name,omitempty"
            }
          },
          "visibility": {
            "type": "string",
            "description": "Visibility level of the view.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "visibility",
              "json": "visibility,omitempty"
            }
          },
          "filters": {
            "type": "object",
            "description": "Filter configuration for this view.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "filters",
              "json": "filters,omitempty"
            }
          },
          "metadata": {
            "type": "object",
            "description": "Metadata associated with the view.",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "metadata",
              "json": "metadata,omitempty"
            }
          },
          "user_id": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "UserID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "owner",
              "json": "user_id,omitempty"
            }
          },
          "workspace_name": {
            "type": "string",
            "description": "Name of the workspace this view belongs to.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_name",
              "json": "workspace_name,omitempty"
            }
          },
          "workspace_id": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "WorkspaceID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspace_id"
            }
          },
          "organization_id": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID",
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id",
              "json": "organization_id"
            }
          },
          "organization_name": {
            "type": "string",
            "description": "Name of the organization this view belongs to.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "organization_name",
              "json": "organization_name,omitempty"
            }
          },
          "canEdit": {
            "type": "boolean",
            "readOnly": true,
            "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
            "x-oapi-codegen-extra-tags": {
              "db": "-",
              "json": "canEdit,omitempty"
            }
          },
          "created_at": {
            "description": "Timestamp when the resource was created.",
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "CreatedAt",
            "x-oapi-codegen-extra-tags": {
              "db": "created_at",
              "yaml": "created_at"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "updated_at": {
            "description": "Timestamp when the resource was updated.",
            "x-go-type": "time.Time",
            "type": "string",
            "format": "date-time",
            "x-go-name": "UpdatedAt",
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at",
              "yaml": "updated_at"
            },
            "x-go-type-skip-optional-pointer": true
          },
          "deleted_at": {
            "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
            "x-go-type": "meshcore.NullTime",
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
      "MesheryViewPage": {
        "type": "object",
        "description": "Paginated list of views with location enrichment.",
        "properties": {
          "page": {
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "page_size": {
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "total_count": {
            "type": "integer",
            "x-go-type-skip-optional-pointer": true
          },
          "views": {
            "type": "array",
            "x-go-type-skip-optional-pointer": true,
            "items": {
              "x-go-type": "MesheryViewWithLocation",
              "type": "object",
              "description": "A view enriched with the workspace and organization it belongs to.",
              "required": [
                "workspace_id",
                "organization_id"
              ],
              "properties": {
                "id": {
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
                  "type": "string",
                  "description": "Display name of the view.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "name",
                    "json": "name,omitempty"
                  }
                },
                "visibility": {
                  "type": "string",
                  "description": "Visibility level of the view.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "visibility",
                    "json": "visibility,omitempty"
                  }
                },
                "filters": {
                  "type": "object",
                  "description": "Filter configuration for this view.",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "filters",
                    "json": "filters,omitempty"
                  }
                },
                "metadata": {
                  "type": "object",
                  "description": "Metadata associated with the view.",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "metadata",
                    "json": "metadata,omitempty"
                  }
                },
                "user_id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "UserID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner",
                    "json": "user_id,omitempty"
                  }
                },
                "workspace_name": {
                  "type": "string",
                  "description": "Name of the workspace this view belongs to.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_name",
                    "json": "workspace_name,omitempty"
                  }
                },
                "workspace_id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "WorkspaceID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspace_id"
                  }
                },
                "organization_id": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "OrganizationID",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id",
                    "json": "organization_id"
                  }
                },
                "organization_name": {
                  "type": "string",
                  "description": "Name of the organization this view belongs to.",
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_name",
                    "json": "organization_name,omitempty"
                  }
                },
                "canEdit": {
                  "type": "boolean",
                  "readOnly": true,
                  "description": "Server-computed: whether the caller may change this view - true for its owner, a provider administrator, and a person or team member named by a live access record, whatever the visibility. Never accepted from clients. Absent when the server does not report it.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "-",
                    "json": "canEdit,omitempty"
                  }
                },
                "created_at": {
                  "description": "Timestamp when the resource was created.",
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "CreatedAt",
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at",
                    "yaml": "created_at"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "updated_at": {
                  "description": "Timestamp when the resource was updated.",
                  "x-go-type": "time.Time",
                  "type": "string",
                  "format": "date-time",
                  "x-go-name": "UpdatedAt",
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at",
                    "yaml": "updated_at"
                  },
                  "x-go-type-skip-optional-pointer": true
                },
                "deleted_at": {
                  "description": "Timestamp when the view was soft deleted. Null while the view remains active.",
                  "x-go-type": "meshcore.NullTime",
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
            "description": "Views in this page, enriched with workspace and organization context."
          }
        }
      }
    },
    "requestBodies": {
      "workspacePayload": {
        "description": "Body for creating a workspace",
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "Payload for creating a workspace.",
              "required": [
                "name",
                "organizationId"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Name of the workspace.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "name,omitempty"
                  }
                },
                "description": {
                  "type": "string",
                  "description": "Description of the workspace.",
                  "maxLength": 5000,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "description,omitempty"
                  }
                },
                "organizationId": {
                  "type": "string",
                  "description": "Organization ID.",
                  "maxLength": 36,
                  "format": "uuid",
                  "x-go-type-skip-optional-pointer": true,
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "organizationId,omitempty"
                  }
                },
                "metadata": {
                  "type": "object",
                  "description": "Metadata associated with the workspace.",
                  "x-go-type": "core.Map",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "metadata,omitempty"
                  }
                }
              }
            }
          }
        }
      },
      "workspaceUpdatePayload": {
        "description": "Body for updating a workspace",
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "Payload for updating a workspace.",
              "required": [
                "organizationId"
              ],
              "properties": {
                "name": {
                  "type": "string",
                  "description": "Name of the workspace.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "name,omitempty"
                  }
                },
                "description": {
                  "type": "string",
                  "description": "Description of the workspace.",
                  "maxLength": 5000,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "description,omitempty"
                  }
                },
                "organizationId": {
                  "type": "string",
                  "description": "Organization ID.",
                  "maxLength": 36,
                  "format": "uuid",
                  "x-go-type-skip-optional-pointer": true,
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "json": "organizationId,omitempty"
                  }
                },
                "metadata": {
                  "type": "object",
                  "description": "Metadata associated with the workspace.",
                  "x-go-type": "core.Map",
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "json": "metadata,omitempty"
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};

export default WorkspaceSchema;
