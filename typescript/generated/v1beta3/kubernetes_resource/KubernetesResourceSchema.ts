/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const KubernetesResourceSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "KubernetesResource",
    "description": "Canonical OpenAPI schema for MeshSync's persisted Kubernetes resource model\n(`KubernetesResource`, `KubernetesKeyValue`, `KubernetesResourceObjectMeta`,\n`KubernetesResourceSpec`, and `KubernetesResourceStatus`). Shared single\nsource of truth for `meshery/meshsync` and `meshery/meshery`\n(meshery/meshsync#584).\n\nWire JSON uses `camelCase` everywhere (`clusterId`, `uniqueId`,\n`patternResource`, `componentMetadata`). Existing database column names stay\n`snake_case` via explicit `gorm:\"column:...\"` tags so existing SQLite and\nPostgres tables require no column renames.\n\nThis is a definition construct with no HTTP endpoints (`paths: {}`);\nlifecycle hooks (`BeforeCreate`, `BeforeSave`, `BeforeDelete`) remain in a\nlocal wrapper struct inside `meshery/meshsync/pkg/model`. See\n`docs/kubernetes-resource-contract.md`.\n",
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
  "paths": {},
  "components": {
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "schemas": {
      "KubernetesResource": {
        "$id": "https://schemas.meshery.io/kubernetes_resource.yaml",
        "$schema": "http://json-schema.org/draft-07/schema#",
        "description": "Canonical schema for a discovered Kubernetes resource persisted by MeshSync and Meshery Server (meshery/meshsync#584). Wire JSON uses camelCase uniformly (`clusterId`, `patternResource`, `componentMetadata`); existing database column names remain snake_case via explicit GORM column tags.\n",
        "additionalProperties": false,
        "type": "object",
        "required": [
          "id",
          "apiVersion",
          "kind",
          "model"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Discoverer-assigned resource identifier.",
            "x-id-format": "external",
            "maxLength": 2048,
            "x-order": 1,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey"
            }
          },
          "apiVersion": {
            "type": "string",
            "x-go-name": "APIVersion",
            "description": "Kubernetes API version of the resource (for example `v1` or `apps/v1`).",
            "maxLength": 255,
            "x-order": 2,
            "x-oapi-codegen-extra-tags": {
              "gorm": "index"
            }
          },
          "kind": {
            "type": "string",
            "description": "Kubernetes resource kind (for example `Pod` or `Deployment`).",
            "maxLength": 255,
            "x-order": 3,
            "x-oapi-codegen-extra-tags": {
              "gorm": "index"
            }
          },
          "model": {
            "type": "string",
            "description": "Meshery model name associated with the resource.",
            "maxLength": 255,
            "x-order": 4,
            "x-oapi-codegen-extra-tags": {
              "gorm": "index"
            }
          },
          "metadata": {
            "x-go-name": "KubernetesResourceMeta",
            "x-go-type": "*KubernetesResourceObjectMeta",
            "description": "Object metadata extracted from the Kubernetes resource.",
            "x-order": 5,
            "x-oapi-codegen-extra-tags": {
              "gorm": "foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;",
              "json": "metadata,omitempty"
            },
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Owning resource identifier.",
                "x-id-format": "external",
                "maxLength": 2048,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "primarykey"
                }
              },
              "name": {
                "type": "string",
                "description": "Kubernetes resource name.",
                "maxLength": 255,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "index"
                }
              },
              "generateName": {
                "type": "string",
                "description": "Prefix used by Kubernetes to generate a unique name.",
                "maxLength": 255,
                "x-go-type-skip-optional-pointer": true
              },
              "namespace": {
                "type": "string",
                "description": "Kubernetes namespace containing the resource.",
                "maxLength": 255,
                "x-go-type-skip-optional-pointer": true
              },
              "selfLink": {
                "type": "string",
                "description": "Legacy self-link URL for the resource.",
                "maxLength": 2048,
                "x-go-type-skip-optional-pointer": true
              },
              "uid": {
                "type": "string",
                "description": "Kubernetes-assigned unique identifier (UID) of the object.",
                "x-id-format": "external",
                "maxLength": 255,
                "x-go-type-skip-optional-pointer": true
              },
              "resourceVersion": {
                "type": "string",
                "description": "Opaque Kubernetes resource version string.",
                "maxLength": 255,
                "x-go-type-skip-optional-pointer": true
              },
              "generation": {
                "type": "integer",
                "format": "int64",
                "minimum": 0,
                "description": "Sequence number representing a specific generation of desired state.",
                "x-go-type-skip-optional-pointer": true
              },
              "creationTimestamp": {
                "type": "string",
                "description": "RFC 3339 timestamp when the object was created in Kubernetes.",
                "maxLength": 64,
                "x-go-type-skip-optional-pointer": true
              },
              "deletionTimestamp": {
                "type": "string",
                "description": "RFC 3339 timestamp after which the object will be deleted.",
                "maxLength": 64,
                "x-go-type-skip-optional-pointer": true
              },
              "deletionGracePeriodSeconds": {
                "type": "integer",
                "format": "int64",
                "minimum": 0,
                "nullable": true,
                "description": "Seconds allowed for graceful termination before forced deletion."
              },
              "labels": {
                "type": "array",
                "description": "Kubernetes labels attached to the resource.",
                "items": {
                  "type": "object",
                  "description": "Key-value pair representing a single Kubernetes label or annotation\npersisted for a discovered resource.\n",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "uniqueId",
                    "kind"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Owning resource identifier.",
                      "x-id-format": "external",
                      "maxLength": 2048,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey"
                      }
                    },
                    "uniqueId": {
                      "type": "string",
                      "x-go-name": "UniqueID",
                      "description": "Unique identifier for the label or annotation entry.",
                      "x-id-format": "external",
                      "maxLength": 2048,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "column:unique_id;index",
                        "json": "uniqueId"
                      }
                    },
                    "kind": {
                      "type": "string",
                      "description": "Entry kind discriminator (for example `label` or `annotation`).",
                      "maxLength": 64,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey"
                      }
                    },
                    "key": {
                      "type": "string",
                      "description": "Label or annotation key.",
                      "maxLength": 1024,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey",
                        "json": "key,omitempty"
                      }
                    },
                    "value": {
                      "type": "string",
                      "description": "Label or annotation value.",
                      "maxLength": 65535,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey",
                        "json": "value,omitempty"
                      }
                    }
                  }
                },
                "x-go-type": "[]*KubernetesKeyValue",
                "x-oapi-codegen-extra-tags": {
                  "gorm": "foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;"
                }
              },
              "annotations": {
                "type": "array",
                "description": "Kubernetes annotations attached to the resource.",
                "items": {
                  "type": "object",
                  "description": "Key-value pair representing a single Kubernetes label or annotation\npersisted for a discovered resource.\n",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "uniqueId",
                    "kind"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Owning resource identifier.",
                      "x-id-format": "external",
                      "maxLength": 2048,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey"
                      }
                    },
                    "uniqueId": {
                      "type": "string",
                      "x-go-name": "UniqueID",
                      "description": "Unique identifier for the label or annotation entry.",
                      "x-id-format": "external",
                      "maxLength": 2048,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "column:unique_id;index",
                        "json": "uniqueId"
                      }
                    },
                    "kind": {
                      "type": "string",
                      "description": "Entry kind discriminator (for example `label` or `annotation`).",
                      "maxLength": 64,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey"
                      }
                    },
                    "key": {
                      "type": "string",
                      "description": "Label or annotation key.",
                      "maxLength": 1024,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey",
                        "json": "key,omitempty"
                      }
                    },
                    "value": {
                      "type": "string",
                      "description": "Label or annotation value.",
                      "maxLength": 65535,
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "gorm": "primarykey",
                        "json": "value,omitempty"
                      }
                    }
                  }
                },
                "x-go-type": "[]*KubernetesKeyValue",
                "x-oapi-codegen-extra-tags": {
                  "gorm": "foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;"
                }
              },
              "ownerReferences": {
                "type": "string",
                "nullable": true,
                "description": "Serialized owner references for the resource. Null means ownership is\nnot known yet, and an empty string means the resource has no owner.\n",
                "maxLength": 65535,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "column:owner_references"
                }
              },
              "finalizers": {
                "type": "string",
                "description": "Serialized list of finalizers on the resource.",
                "maxLength": 65535,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "-"
                }
              },
              "clusterName": {
                "type": "string",
                "description": "Legacy Kubernetes cluster name field.",
                "maxLength": 255,
                "x-go-type-skip-optional-pointer": true
              },
              "managedFields": {
                "type": "string",
                "description": "Serialized server-side apply managed fields.",
                "maxLength": 1048576,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "-"
                }
              },
              "clusterId": {
                "type": "string",
                "x-go-name": "ClusterID",
                "description": "Meshery cluster identifier for the owning Kubernetes cluster.",
                "x-id-format": "external",
                "maxLength": 255,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "column:cluster_id",
                  "json": "clusterId"
                }
              }
            }
          },
          "spec": {
            "x-go-type": "*KubernetesResourceSpec",
            "description": "Serialized specification section of the Kubernetes resource.",
            "x-order": 6,
            "x-oapi-codegen-extra-tags": {
              "gorm": "foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;",
              "json": "spec,omitempty"
            },
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Owning resource identifier.",
                "x-id-format": "external",
                "maxLength": 2048,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "primarykey"
                }
              },
              "attribute": {
                "type": "string",
                "description": "Serialized resource spec payload.",
                "maxLength": 1048576,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "json": "attribute,omitempty"
                }
              }
            }
          },
          "status": {
            "x-go-type": "*KubernetesResourceStatus",
            "description": "Serialized status section of the Kubernetes resource.",
            "x-order": 7,
            "x-oapi-codegen-extra-tags": {
              "gorm": "foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;",
              "json": "status,omitempty"
            },
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id"
            ],
            "properties": {
              "id": {
                "type": "string",
                "description": "Owning resource identifier.",
                "x-id-format": "external",
                "maxLength": 2048,
                "x-oapi-codegen-extra-tags": {
                  "gorm": "primarykey"
                }
              },
              "attribute": {
                "type": "string",
                "description": "Serialized resource status payload.",
                "maxLength": 1048576,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "json": "attribute,omitempty"
                }
              }
            }
          },
          "clusterId": {
            "type": "string",
            "x-go-name": "ClusterID",
            "description": "Identifier of the Kubernetes cluster where the resource was discovered.",
            "x-id-format": "external",
            "maxLength": 255,
            "x-order": 8,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "column:cluster_id",
              "json": "clusterId"
            }
          },
          "patternResource": {
            "type": "string",
            "format": "uuid",
            "nullable": true,
            "x-go-type": "*uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid",
              "name": "uuid"
            },
            "description": "Optional ID of the Meshery pattern resource linked to this object.",
            "x-order": 9,
            "x-oapi-codegen-extra-tags": {
              "gorm": "column:pattern_resource",
              "json": "patternResource"
            }
          },
          "componentMetadata": {
            "type": "object",
            "additionalProperties": true,
            "x-go-type": "core.Map",
            "x-go-type-skip-optional-pointer": true,
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "description": "Free-form component metadata stored as JSON bytes in the database.",
            "x-order": 10,
            "x-oapi-codegen-extra-tags": {
              "gorm": "column:component_metadata;type:bytes;serializer:json",
              "json": "componentMetadata,omitempty"
            }
          },
          "immutable": {
            "type": "string",
            "description": "Serialized immutable flag for resources such as ConfigMap or Secret.",
            "maxLength": 64,
            "x-order": 11,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "immutable,omitempty"
            }
          },
          "data": {
            "type": "string",
            "description": "Serialized data map for resources such as ConfigMap or Secret.",
            "maxLength": 1048576,
            "x-order": 12,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "data,omitempty"
            }
          },
          "binaryData": {
            "type": "string",
            "description": "Serialized binaryData map for resources such as ConfigMap.",
            "maxLength": 1048576,
            "x-order": 13,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "binaryData,omitempty"
            }
          },
          "stringData": {
            "type": "string",
            "description": "Serialized stringData map for resources such as Secret.",
            "maxLength": 1048576,
            "x-order": 14,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "stringData,omitempty"
            }
          },
          "type": {
            "type": "string",
            "description": "Resource subtype field (for example Secret type).",
            "maxLength": 255,
            "x-order": 15,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "type,omitempty"
            }
          },
          "additionalFields": {
            "type": "string",
            "description": "Serialized additional top-level fields preserved from MeshSync discovery (meshsync#841).",
            "maxLength": 1048576,
            "x-order": 16,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "additionalFields,omitempty"
            }
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "x-go-type": "gorm.DeletedAt",
            "x-go-type-skip-optional-pointer": true,
            "x-go-type-import": {
              "path": "gorm.io/gorm",
              "name": "gorm"
            },
            "description": "GORM soft-delete marker, omitted from JSON wire payloads.",
            "x-order": 17,
            "x-oapi-codegen-extra-tags": {
              "gorm": "index",
              "json": "-"
            }
          }
        }
      },
      "KubernetesKeyValue": {
        "type": "object",
        "description": "Key-value pair representing a single Kubernetes label or annotation\npersisted for a discovered resource.\n",
        "additionalProperties": false,
        "required": [
          "id",
          "uniqueId",
          "kind"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Owning resource identifier.",
            "x-id-format": "external",
            "maxLength": 2048,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey"
            }
          },
          "uniqueId": {
            "type": "string",
            "x-go-name": "UniqueID",
            "description": "Unique identifier for the label or annotation entry.",
            "x-id-format": "external",
            "maxLength": 2048,
            "x-oapi-codegen-extra-tags": {
              "gorm": "column:unique_id;index",
              "json": "uniqueId"
            }
          },
          "kind": {
            "type": "string",
            "description": "Entry kind discriminator (for example `label` or `annotation`).",
            "maxLength": 64,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey"
            }
          },
          "key": {
            "type": "string",
            "description": "Label or annotation key.",
            "maxLength": 1024,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey",
              "json": "key,omitempty"
            }
          },
          "value": {
            "type": "string",
            "description": "Label or annotation value.",
            "maxLength": 65535,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey",
              "json": "value,omitempty"
            }
          }
        }
      },
      "KubernetesResourceObjectMeta": {
        "type": "object",
        "description": "Object metadata extracted from a discovered Kubernetes resource.\n",
        "additionalProperties": false,
        "required": [
          "id"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Owning resource identifier.",
            "x-id-format": "external",
            "maxLength": 2048,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey"
            }
          },
          "name": {
            "type": "string",
            "description": "Kubernetes resource name.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "index"
            }
          },
          "generateName": {
            "type": "string",
            "description": "Prefix used by Kubernetes to generate a unique name.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true
          },
          "namespace": {
            "type": "string",
            "description": "Kubernetes namespace containing the resource.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true
          },
          "selfLink": {
            "type": "string",
            "description": "Legacy self-link URL for the resource.",
            "maxLength": 2048,
            "x-go-type-skip-optional-pointer": true
          },
          "uid": {
            "type": "string",
            "description": "Kubernetes-assigned unique identifier (UID) of the object.",
            "x-id-format": "external",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true
          },
          "resourceVersion": {
            "type": "string",
            "description": "Opaque Kubernetes resource version string.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true
          },
          "generation": {
            "type": "integer",
            "format": "int64",
            "minimum": 0,
            "description": "Sequence number representing a specific generation of desired state.",
            "x-go-type-skip-optional-pointer": true
          },
          "creationTimestamp": {
            "type": "string",
            "description": "RFC 3339 timestamp when the object was created in Kubernetes.",
            "maxLength": 64,
            "x-go-type-skip-optional-pointer": true
          },
          "deletionTimestamp": {
            "type": "string",
            "description": "RFC 3339 timestamp after which the object will be deleted.",
            "maxLength": 64,
            "x-go-type-skip-optional-pointer": true
          },
          "deletionGracePeriodSeconds": {
            "type": "integer",
            "format": "int64",
            "minimum": 0,
            "nullable": true,
            "description": "Seconds allowed for graceful termination before forced deletion."
          },
          "labels": {
            "type": "array",
            "description": "Kubernetes labels attached to the resource.",
            "items": {
              "type": "object",
              "description": "Key-value pair representing a single Kubernetes label or annotation\npersisted for a discovered resource.\n",
              "additionalProperties": false,
              "required": [
                "id",
                "uniqueId",
                "kind"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Owning resource identifier.",
                  "x-id-format": "external",
                  "maxLength": 2048,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey"
                  }
                },
                "uniqueId": {
                  "type": "string",
                  "x-go-name": "UniqueID",
                  "description": "Unique identifier for the label or annotation entry.",
                  "x-id-format": "external",
                  "maxLength": 2048,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "column:unique_id;index",
                    "json": "uniqueId"
                  }
                },
                "kind": {
                  "type": "string",
                  "description": "Entry kind discriminator (for example `label` or `annotation`).",
                  "maxLength": 64,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey"
                  }
                },
                "key": {
                  "type": "string",
                  "description": "Label or annotation key.",
                  "maxLength": 1024,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey",
                    "json": "key,omitempty"
                  }
                },
                "value": {
                  "type": "string",
                  "description": "Label or annotation value.",
                  "maxLength": 65535,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey",
                    "json": "value,omitempty"
                  }
                }
              }
            },
            "x-go-type": "[]*KubernetesKeyValue",
            "x-oapi-codegen-extra-tags": {
              "gorm": "foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;"
            }
          },
          "annotations": {
            "type": "array",
            "description": "Kubernetes annotations attached to the resource.",
            "items": {
              "type": "object",
              "description": "Key-value pair representing a single Kubernetes label or annotation\npersisted for a discovered resource.\n",
              "additionalProperties": false,
              "required": [
                "id",
                "uniqueId",
                "kind"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "description": "Owning resource identifier.",
                  "x-id-format": "external",
                  "maxLength": 2048,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey"
                  }
                },
                "uniqueId": {
                  "type": "string",
                  "x-go-name": "UniqueID",
                  "description": "Unique identifier for the label or annotation entry.",
                  "x-id-format": "external",
                  "maxLength": 2048,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "column:unique_id;index",
                    "json": "uniqueId"
                  }
                },
                "kind": {
                  "type": "string",
                  "description": "Entry kind discriminator (for example `label` or `annotation`).",
                  "maxLength": 64,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey"
                  }
                },
                "key": {
                  "type": "string",
                  "description": "Label or annotation key.",
                  "maxLength": 1024,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey",
                    "json": "key,omitempty"
                  }
                },
                "value": {
                  "type": "string",
                  "description": "Label or annotation value.",
                  "maxLength": 65535,
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "gorm": "primarykey",
                    "json": "value,omitempty"
                  }
                }
              }
            },
            "x-go-type": "[]*KubernetesKeyValue",
            "x-oapi-codegen-extra-tags": {
              "gorm": "foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;"
            }
          },
          "ownerReferences": {
            "type": "string",
            "nullable": true,
            "description": "Serialized owner references for the resource. Null means ownership is\nnot known yet, and an empty string means the resource has no owner.\n",
            "maxLength": 65535,
            "x-oapi-codegen-extra-tags": {
              "gorm": "column:owner_references"
            }
          },
          "finalizers": {
            "type": "string",
            "description": "Serialized list of finalizers on the resource.",
            "maxLength": 65535,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "-"
            }
          },
          "clusterName": {
            "type": "string",
            "description": "Legacy Kubernetes cluster name field.",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true
          },
          "managedFields": {
            "type": "string",
            "description": "Serialized server-side apply managed fields.",
            "maxLength": 1048576,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "-"
            }
          },
          "clusterId": {
            "type": "string",
            "x-go-name": "ClusterID",
            "description": "Meshery cluster identifier for the owning Kubernetes cluster.",
            "x-id-format": "external",
            "maxLength": 255,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "gorm": "column:cluster_id",
              "json": "clusterId"
            }
          }
        }
      },
      "KubernetesResourceSpec": {
        "type": "object",
        "description": "Serialized specification section of a discovered Kubernetes resource.",
        "additionalProperties": false,
        "required": [
          "id"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Owning resource identifier.",
            "x-id-format": "external",
            "maxLength": 2048,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey"
            }
          },
          "attribute": {
            "type": "string",
            "description": "Serialized resource spec payload.",
            "maxLength": 1048576,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "attribute,omitempty"
            }
          }
        }
      },
      "KubernetesResourceStatus": {
        "type": "object",
        "description": "Serialized status section of a discovered Kubernetes resource.",
        "additionalProperties": false,
        "required": [
          "id"
        ],
        "properties": {
          "id": {
            "type": "string",
            "description": "Owning resource identifier.",
            "x-id-format": "external",
            "maxLength": 2048,
            "x-oapi-codegen-extra-tags": {
              "gorm": "primarykey"
            }
          },
          "attribute": {
            "type": "string",
            "description": "Serialized resource status payload.",
            "maxLength": 1048576,
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "json": "attribute,omitempty"
            }
          }
        }
      }
    }
  }
};

export default KubernetesResourceSchema;
