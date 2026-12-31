/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ScheduleStopSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Schedule Stop",
    "description": "OpenAPI schema for the organization-wide stop of scheduled work, the\nkill switch beside the organization schedule pause, consumed by the\nposting client (`blowhorn stop --all`). It is stored with the\norganization's preferences under `scheduleStop` and is read and written\nalone through the sub-resource `/api/identity/orgs/{orgId}/schedule-stop`:\ngetOrgScheduleStop reads it and updateOrgScheduleStop sets or lifts it,\ngated by its own permission key so an OAuth scope can carry it. The\nbroad organization writes (updateOrg, patchOrgPreferences) do not carry\nit. Setting the stop also raises the organization schedule pause in the\nsame transaction when it is not already raised, and records that it did\nin `raisedPause`; lifting the stop lifts that pause only when the stop\nraised it. See docs/schedule-pause-contract.md.\nOrganization scope: the operations act in the organization named by\n`orgId`, and only when the caller is a live member of it; a caller who\nis not receives 404, the same answer as an unknown organization. When\n`X-Current-Orgid` is also sent it must name the same organization\n(the organization selector in docs/mcp-operation-contract.md); a\nmismatch answers 400.\n",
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
      "name": "schedules",
      "description": "Operations related to the organization schedule stop."
    }
  ],
  "paths": {
    "/api/identity/orgs/{orgId}/schedule-stop": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "Get the organization schedule stop",
        "operationId": "getOrgScheduleStop",
        "x-mcp": {
          "expose": true,
          "title": "Get the organization schedule stop",
          "scope": "schedule:read",
          "description": "Read-only. Returns whether all scheduled work of the organization named by `orgId` is stopped: `stopped`, and while it holds the `reason`, `stoppedAt`, `stoppedBy` and whether the stop raised the organization pause (`raisedPause`). While it holds, every desktop app of the organization ends its scheduled work at the next safe point and starts none. When `X-Current-Orgid` is also sent it must name the same organization as `orgId`, else 400."
        },
        "description": "Returns the organization-wide schedule stop and nothing else about the organization. Unset reads as `stopped` false. Authorization is one permission key in the organization named by `orgId` (\"Workflow Management / Schedules: View Schedules\", in the Schedule View keychain, whose OAuth scope is `schedule:read`); a caller without it receives 403.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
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
            "description": "The organization schedule stop",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Schedule Stop Schema",
                  "description": "The organization-wide stop of scheduled work - the kill switch beside\nthe schedule pause - stored in organization.metadata.preferences under\n`scheduleStop`. While `stopped` is true, every acting process in the\norganization stops at its next safe point, and the pause the stop raised\nholds new claims; a pause alone only holds claims and lets the work in\nflight finish, which is why the stop is a record of its own and not a\nmember of SchedulePause. Read it with getOrgScheduleStop and set or lift\nit with updateOrgScheduleStop (`/api/identity/orgs/{orgId}/schedule-stop`);\nthe broad organization writes do not carry it. Unset is treated as not\nstopped.\nLifting the stop (`stopped` false) clears `reason`, `raisedPause`,\n`stoppedAt` and `stoppedBy` on the server, so a stored `stopped` false\nnever carries a stale stop time or identity. `raisedPause` records\nwhether this stop raised the organization pause: lifting the stop lifts\nonly the pause the stop itself set, never one that predates the stop or\nwas re-set while the stop stood. updateOrgScheduleStop records it\nserver-side.\n",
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
          "schedules"
        ],
        "summary": "Set or lift the organization schedule stop",
        "operationId": "updateOrgScheduleStop",
        "x-mcp": {
          "expose": true,
          "title": "Stop or release all scheduled work",
          "scope": "controls:write",
          "destructive": true,
          "description": "Stops, or releases the stop on, all scheduled work of the organization named by `orgId`, and changes nothing else about it. Send `stopped` true, with an optional `reason`, to stop: every desktop app of the organization ends the scheduled run it is doing at its next safe point, and the organization pause is raised so no new run starts. Work a stop interrupts is not finished later; use `updateOrgSchedulePause` to let running work finish. Send `stopped` false to release the stop; the pause is lifted too when this stop raised it, and a pause that was already in place stays. Sending the state the organization is already in succeeds and returns it. Needs the Stop schedules permission, which organization admins hold; otherwise 403. When `X-Current-Orgid` is also sent it must name the same organization as `orgId`, else 400."
        },
        "description": "Sets or lifts the organization-wide schedule stop and changes nothing else about the organization. The body is the closed ScheduleStopUpdatePayload (`stopped` required, `reason` optional); `raisedPause`, `stoppedAt` and `stoppedBy` are recorded by the server and refused here with 400. `stopped` true records the stop with `stoppedAt` and `stoppedBy`, and in the same transaction raises the organization schedule pause when it is not paused, recording `raisedPause` true (false when a pause already held). `stopped` false lifts the stop and clears `reason`, `raisedPause`, `stoppedAt` and `stoppedBy`; when `raisedPause` was true and the pause still has the `pausedAt` the stop gave it, the pause is lifted in the same transaction, and otherwise the pause is left as it is. The call is idempotent: sending the state the organization is already in succeeds and returns it unchanged. Authorization is one permission key in the organization named by `orgId` (\"Workflow Management / Schedules: Stop schedules\", in the Control Edit keychain, whose OAuth scope is `controls:write`), seeded to the organization admin role; it covers the pause the stop raises or lifts. A caller without it receives 403 and nothing is written. The answer is the resulting ScheduleStop.",
        "parameters": [
          {
            "name": "orgId",
            "in": "path",
            "required": true,
            "description": "Organization ID.",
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
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "description": "Body of updateOrgScheduleStop: `stopped` and an optional `reason`.\n`stopped` is required, so a write can never lift the stop by\nomission. `raisedPause`, `stoppedAt` and `stoppedBy` are recorded by\nthe server and refused here.\n",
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
                    "description": "Reason given for the stop. Stored while the stop holds and cleared when it is lifted.",
                    "x-order": 2
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "The organization schedule stop after the change",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Schedule Stop Schema",
                  "description": "The organization-wide stop of scheduled work - the kill switch beside\nthe schedule pause - stored in organization.metadata.preferences under\n`scheduleStop`. While `stopped` is true, every acting process in the\norganization stops at its next safe point, and the pause the stop raised\nholds new claims; a pause alone only holds claims and lets the work in\nflight finish, which is why the stop is a record of its own and not a\nmember of SchedulePause. Read it with getOrgScheduleStop and set or lift\nit with updateOrgScheduleStop (`/api/identity/orgs/{orgId}/schedule-stop`);\nthe broad organization writes do not carry it. Unset is treated as not\nstopped.\nLifting the stop (`stopped` false) clears `reason`, `raisedPause`,\n`stoppedAt` and `stoppedBy` on the server, so a stored `stopped` false\nnever carries a stale stop time or identity. `raisedPause` records\nwhether this stop raised the organization pause: lifting the stop lifts\nonly the pause the stop itself set, never one that predates the stop or\nwas re-set while the stop stood. updateOrgScheduleStop records it\nserver-side.\n",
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
      }
    },
    "parameters": {
      "orgId": {
        "name": "orgId",
        "in": "path",
        "required": true,
        "description": "Organization ID.",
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
      }
    },
    "schemas": {
      "ScheduleStop": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Schedule Stop Schema",
        "description": "The organization-wide stop of scheduled work - the kill switch beside\nthe schedule pause - stored in organization.metadata.preferences under\n`scheduleStop`. While `stopped` is true, every acting process in the\norganization stops at its next safe point, and the pause the stop raised\nholds new claims; a pause alone only holds claims and lets the work in\nflight finish, which is why the stop is a record of its own and not a\nmember of SchedulePause. Read it with getOrgScheduleStop and set or lift\nit with updateOrgScheduleStop (`/api/identity/orgs/{orgId}/schedule-stop`);\nthe broad organization writes do not carry it. Unset is treated as not\nstopped.\nLifting the stop (`stopped` false) clears `reason`, `raisedPause`,\n`stoppedAt` and `stoppedBy` on the server, so a stored `stopped` false\nnever carries a stale stop time or identity. `raisedPause` records\nwhether this stop raised the organization pause: lifting the stop lifts\nonly the pause the stop itself set, never one that predates the stop or\nwas re-set while the stop stood. updateOrgScheduleStop records it\nserver-side.\n",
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
      "ScheduleStopPayload": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Schedule Stop Payload Schema",
        "description": "The organization stop as a client recorded it under `scheduleStop` in an\norganization preferences patch, with `raisedPause` set by the client.\nNo server accepts `scheduleStop` in a preferences patch: the stop is set\nand lifted through updateOrgScheduleStop, whose body is\nScheduleStopUpdatePayload and which records `raisedPause` itself. Kept\nfor clients that still build this shape. `stoppedAt` and `stoppedBy` are\nrecorded by the server and refused here. `stopped` is required, so a\nwrite can never lift the stop by omission.\n",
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
            "description": "Whether this stop raised the organization-wide schedule pause. Recorded by the client that set the stop; cleared when the stop is lifted.",
            "x-oapi-codegen-extra-tags": {
              "db": "stop_raised_pause"
            },
            "x-order": 3
          }
        }
      },
      "ScheduleStopUpdatePayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Body of updateOrgScheduleStop: `stopped` and an optional `reason`.\n`stopped` is required, so a write can never lift the stop by\nomission. `raisedPause`, `stoppedAt` and `stoppedBy` are recorded by\nthe server and refused here.\n",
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
            "description": "Reason given for the stop. Stored while the stop holds and cleared when it is lifted.",
            "x-order": 2
          }
        }
      }
    }
  }
};

export default ScheduleStopSchema;
