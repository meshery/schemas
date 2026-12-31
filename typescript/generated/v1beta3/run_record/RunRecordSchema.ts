/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const RunRecordSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Run Record",
    "description": "OpenAPI schema for the posting client's run records, and the typed reads\nover them. The posting client records each run as the `metadata` of an\nevent (category `blowhorn`, action `run`; see the event construct and\nRunRecord), so the records are written through `createEvent` and this\nconstruct declares only reads: `listRuns` answers the event metadata as\ntyped rows, so a client never needs `getEvents` and its filter to find\nruns; `getRunSummary` answers figures over the same records and\n`listRunKinds` the distinct kinds present, both computed on the server\nand carrying no record.\nOrganization scope: every read acts only in the organization the session\nresolved to (X-Current-Orgid, then the user's selected organization),\nand only when the caller is a live member of it.\nAuthorization: every read requires View Events (Events Management) in\nthat organization; a caller without it receives a 403 before any row is\nread. `scope` `organization` also requires organization administration\npermission there (Edit Organization, the rule `getEvents` applies to\nits own `organization` scope); a caller without it receives a 403.\nSee docs/analytics-contract.md.\n",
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
      "name": "runs",
      "description": "Typed reads over the posting client's run records."
    }
  ],
  "paths": {
    "/api/events/runs": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "runs"
        ],
        "summary": "List run records",
        "operationId": "listRuns",
        "x-mcp": {
          "expose": true,
          "title": "Read run history",
          "scope": "events:read",
          "description": "Read-only. Returns the posting client's run records, newest first: one row per action run and profile and platform (`kind` run) or per scheduler tick (`kind` tick), with `command` (such as post, comment or analytics), `profile`, `platform`, `source` (cli, scheduler, desktop or hosted, a hosted runner), `scheduleRow` (the schedule that started it), `dryRun`, `status` (ok, failed, error, cancelled or noop), `counts` (attempted, confirmed, skipped, failed, unconfirmed), `error`, `note` (one plain sentence beside a clean run that did less than its counts suggest, such as a page with no invite credits left), `durationS`, `host` (the computer, or the hosted runner's name when `source` is hosted) and `ts` (when it ended, UTC). Filter by `profile`, `platform`, `status`, `kind`, `command`, and `since` and `until` times (RFC 3339, inclusive). Scope `user` (the default) lists the runs the signed-in person's computers recorded in the organization and their hosted runs (`source` hosted). Scope `organization` lists every member's runs and needs organization administration permission (Edit Organization) in the organization; no AI app scope carries that permission, so through an AI app it answers 403: read scope `user` instead. Send `nextCursor` back as `cursor`, with the same filters, until it is null. Runs a computer ran appear only after that computer is online and synced. For one content item's delivery, read `getActivityResult`. An `X-Current-Orgid` that is not a UUID, a malformed time, `since` after `until` or a cursor the server did not issue answers 400."
        },
        "description": "Returns the run records of the session organization, newest `ts`\nfirst, then by `runId`, `profile` and `platform`. Each row is the\n`metadata` of an event with category `blowhorn` and action `run`,\nmapped to camelCase. A record whose `organization_id` differs from\nits event's organization is left out, and of two records with the\nsame (runId, kind, ts, profile, platform) only the first recorded is\nanswered. The text filters match exactly; `since` and `until` bound\n`ts`, both inclusive.\n`scope` `user` (the default) answers the records of events the\ncaller owns in the session organization; `organization` answers\nevery member's, and requires organization administration permission\nin the session organization (Edit Organization), as `getEvents`\nrequires for its own `organization` scope: a caller whose effective\nkeys lack it receives a 403. An OAuth client's token never carries\nthat key, because no scope's keychain does.\nPaging is by cursor (docs/http-api-design.md, cursor paging). An\n`X-Current-Orgid` that is not a UUID, a malformed time, `since`\nafter `until`, or a cursor the server did not issue for these\nfilters answers 400.\n",
        "parameters": [
          {
            "name": "profile",
            "in": "query",
            "required": false,
            "description": "Only records of this profile, by its name as the record carries it.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "platform",
            "in": "query",
            "required": false,
            "description": "Only records on this platform (for example `linkedin`).",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 64
            }
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "description": "Only records with this outcome.",
            "schema": {
              "type": "string",
              "enum": [
                "ok",
                "failed",
                "error",
                "cancelled",
                "noop"
              ]
            }
          },
          {
            "name": "kind",
            "in": "query",
            "required": false,
            "description": "Only action runs (`run`) or only scheduler ticks (`tick`).",
            "schema": {
              "type": "string",
              "enum": [
                "run",
                "tick"
              ]
            }
          },
          {
            "name": "command",
            "in": "query",
            "required": false,
            "description": "Only records of this action (for example `post`).",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only records whose `ts` is at or after this time (RFC 3339).",
            "schema": {
              "type": "string",
              "format": "date-time"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only records whose `ts` is at or before this time (RFC 3339).",
            "schema": {
              "type": "string",
              "format": "date-time"
            }
          },
          {
            "name": "scope",
            "in": "query",
            "required": false,
            "description": "Whose records to list. `user` (the default) lists the records of the caller's own runs; `organization` lists every member's and requires organization administration permission (Edit Organization) in the organization, else 403.",
            "schema": {
              "type": "string",
              "enum": [
                "user",
                "organization"
              ],
              "default": "user"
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
            "description": "A page of run records",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "One cursor page of run records.",
                  "additionalProperties": false,
                  "required": [
                    "runs",
                    "nextCursor"
                  ],
                  "properties": {
                    "runs": {
                      "type": "array",
                      "description": "The records on this page, newest first.",
                      "items": {
                        "x-go-type": "RunRecord",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Run Record Schema",
                        "description": "One run record of the posting client: an action run for one profile and\nplatform, or a scheduler tick. The posting client writes each record to\nits local run log first and then records it in the `metadata` of an event\n(category `blowhorn`, action `run`) with an idempotency key built from\n(runId, kind, ts, profile, platform), so a resent record is stored once;\nthe event construct carries the envelope and this construct names the\nmetadata's shape. The metadata carries these fields in the store's\nsnake_case column names (`run_id`, `dry_run`, `duration_s`); the typed\nread (`listRuns`) answers them in the camelCase below. A record whose\n`organization_id` is not its event's organization was filed in the wrong\norganization and is never answered.\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "organizationId",
                          "ts",
                          "kind",
                          "runId",
                          "command",
                          "profile",
                          "platform",
                          "source",
                          "dryRun",
                          "counts",
                          "host"
                        ],
                        "properties": {
                          "organizationId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "The organization the run belongs to.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 1
                          },
                          "version": {
                            "type": "integer",
                            "minimum": 1,
                            "description": "Version of the run record shape the posting client wrote (1 today).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "version"
                            },
                            "x-order": 2
                          },
                          "ts": {
                            "type": "string",
                            "format": "date-time",
                            "description": "When the record was written, in UTC. For an action run this is when the run ended; for a tick, when the scheduler ticked.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "ts"
                            },
                            "x-order": 3
                          },
                          "kind": {
                            "type": "string",
                            "enum": [
                              "run",
                              "tick"
                            ],
                            "description": "An action run (`run`), one record per profile and platform it acted for, or a scheduler tick (`tick`).",
                            "x-oapi-codegen-extra-tags": {
                              "db": "kind"
                            },
                            "x-order": 4
                          },
                          "runId": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 255,
                            "description": "Identifier of the run; the records one run wrote for several profiles or platforms share it.",
                            "x-id-format": "external",
                            "x-oapi-codegen-extra-tags": {
                              "db": "run_id"
                            },
                            "x-order": 5
                          },
                          "command": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "The action the run performed (for example `post`, `comment`, `analytics`); empty for a tick that ran nothing.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "command"
                            },
                            "x-order": 6
                          },
                          "profile": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "The profile the record is for; empty when the record covers no single profile.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "profile"
                            },
                            "x-order": 7
                          },
                          "platform": {
                            "type": "string",
                            "maxLength": 64,
                            "description": "The platform the record is for; empty when the record covers no single platform.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "platform"
                            },
                            "x-order": 8
                          },
                          "source": {
                            "type": "string",
                            "maxLength": 64,
                            "description": "What started the run (`cli`, `scheduler`, `desktop` or `hosted`, a hosted runner); empty when unknown.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "source"
                            },
                            "x-order": 9
                          },
                          "scheduleRow": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": 0,
                            "description": "The row number of the schedule that started the run; null when no schedule did.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "schedule_row"
                            },
                            "x-order": 10
                          },
                          "dryRun": {
                            "type": "boolean",
                            "description": "Whether the run was a dry run, which publishes nothing.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "dry_run"
                            },
                            "x-order": 11
                          },
                          "status": {
                            "type": "string",
                            "nullable": true,
                            "enum": [
                              "ok",
                              "failed",
                              "error",
                              "cancelled",
                              "noop"
                            ],
                            "description": "The outcome: ok, failed (the action did not go through), error (the run itself broke), cancelled, or noop (nothing to do). Null when the record carries none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "status"
                            },
                            "x-order": 12
                          },
                          "exitCode": {
                            "type": "integer",
                            "nullable": true,
                            "minimum": -2147483648,
                            "maximum": 2147483647,
                            "description": "The run's process exit code; null when the record carries none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "exit_code"
                            },
                            "x-order": 13
                          },
                          "durationS": {
                            "type": "number",
                            "nullable": true,
                            "minimum": 0,
                            "description": "How long the run took, in seconds; null when the record carries none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "duration_s"
                            },
                            "x-order": 14
                          },
                          "counts": {
                            "description": "What the run did, by outcome.",
                            "x-order": 15,
                            "type": "object",
                            "additionalProperties": false,
                            "properties": {
                              "attempted": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Actions the run attempted."
                              },
                              "confirmed": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Actions whose outcome the run confirmed on the platform."
                              },
                              "skipped": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Actions the run skipped (for example already done)."
                              },
                              "failed": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Actions that failed."
                              },
                              "unconfirmed": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Actions taken whose outcome the run could not read."
                              }
                            }
                          },
                          "error": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 4096,
                            "description": "The error the run reported; null when it reported none.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "error"
                            },
                            "x-order": 16
                          },
                          "logPath": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 2048,
                            "description": "The run's log file, on the computer that ran it; null when unknown.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "log_path"
                            },
                            "x-order": 17
                          },
                          "host": {
                            "type": "string",
                            "maxLength": 255,
                            "description": "Host name of the computer that ran it, or the name of the hosted runner when `source` is `hosted`; empty when unknown.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "host"
                            },
                            "x-order": 18
                          },
                          "note": {
                            "type": "string",
                            "nullable": true,
                            "maxLength": 4096,
                            "description": "One plain sentence a person reads beside a run that went through cleanly but did less than its counts suggest (for example, a page with no invite credits left); null when the run carried none. Information, never an error: the status stays `ok`.",
                            "x-oapi-codegen-extra-tags": {
                              "db": "note"
                            },
                            "x-order": 19
                          }
                        }
                      }
                    },
                    "nextCursor": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 512,
                      "description": "Send it back as `cursor`, with the same filters, for the next page; null on the last page."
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
    "/api/analytics/runs/summary": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "runs"
        ],
        "summary": "Summarize run records",
        "operationId": "getRunSummary",
        "x-mcp": {
          "expose": true,
          "title": "Summarize run history",
          "scope": "events:read",
          "description": "Read-only. Returns counts over the posting client's run records, computed on the server, never the records themselves: the records `listRuns` would return for the same filters, summarized. `totals` has `records` (every matching record), `dryRuns` (how many were dry runs, which publish nothing), and over the records that are not dry runs `outcomes` (ok, failed, error, cancelled, noop, and `none` for a record with no status), `counts` (attempted, confirmed, skipped, failed and unconfirmed, summed) and `earliestTs` and `latestTs`. `groups` breaks the same figures down by `groupBy`: one or two of command (the default), profile, platform, host, source and kind, at most 500 groups, most records first; `groupsTruncated` is true when more existed. Filter by `profile`, `platform`, `status`, `kind`, `command`, and `since` and `until` times (RFC 3339, inclusive). Scope `user` (the default) summarizes the runs the signed-in person's computers recorded in the organization and their hosted runs (`source` hosted). Scope `organization` summarizes every member's runs and needs organization administration permission (Edit Organization) in the organization; no AI app scope carries that permission, so through an AI app it answers 403: read scope `user` instead. Runs a computer ran appear only after that computer is online and synced. An `X-Current-Orgid` that is not a UUID, a malformed time, `since` after `until`, an unknown value or a repeated `groupBy` value answers 400."
        },
        "description": "Summarizes the run records of the session organization that\n`listRuns` answers for the same `profile`, `platform`, `status`,\n`kind`, `command`, `since`, `until` and `scope`, with the same\nmeaning, validation and 400 rules, computed on the server. It\nanswers figures only, never a record or its fields. The records\nsummarized are exactly those `listRuns` would page through: a\nrecord whose `organization_id` differs from its event's\norganization is left out, and of two records with the same (runId,\nkind, ts, profile, platform) only the first recorded is counted.\n`records` and `dryRuns` count every matching record and the dry\nruns among them. Every other figure describes the records that are\nnot dry runs, because a dry run publishes nothing: `outcomes`\ntallies them by `status` (their sum is `records` minus `dryRuns`),\n`counts` sums each of their counts, and `earliestTs` and `latestTs`\nbound their `ts`.\n`groupBy` names one or two dimensions (default `command`); each\ngroup is one distinct value, or pair of values, of them among the\nmatching records, with the same figures. `command` values are\ntrimmed of surrounding whitespace before filtering, grouping and\nsorting. Groups come most records\nfirst, then by their key values in `groupBy` order; at most 500 are\nanswered and `groupsTruncated` says whether more existed.\n`scope` `user` (the default) summarizes the records of events the\ncaller owns in the session organization; `organization` summarizes\nevery member's, and requires organization administration permission\nin the session organization (Edit Organization), as `listRuns`\ndoes: a caller whose effective keys lack it receives a 403. An\nOAuth client's token never carries that key, because no scope's\nkeychain does.\nAn `X-Current-Orgid` that is not a UUID, a malformed time, `since`\nafter `until`, a value outside an enum, or a `groupBy` that repeats\na dimension or names more than two answers 400.\n",
        "parameters": [
          {
            "name": "profile",
            "in": "query",
            "required": false,
            "description": "Only records of this profile, by its name as the record carries it.",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "platform",
            "in": "query",
            "required": false,
            "description": "Only records on this platform (for example `linkedin`).",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 64
            }
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "description": "Only records with this outcome.",
            "schema": {
              "type": "string",
              "enum": [
                "ok",
                "failed",
                "error",
                "cancelled",
                "noop"
              ]
            }
          },
          {
            "name": "kind",
            "in": "query",
            "required": false,
            "description": "Only action runs (`run`) or only scheduler ticks (`tick`).",
            "schema": {
              "type": "string",
              "enum": [
                "run",
                "tick"
              ]
            }
          },
          {
            "name": "command",
            "in": "query",
            "required": false,
            "description": "Only records of this action (for example `post`).",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 255
            }
          },
          {
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only records whose `ts` is at or after this time (RFC 3339).",
            "schema": {
              "type": "string",
              "format": "date-time"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only records whose `ts` is at or before this time (RFC 3339).",
            "schema": {
              "type": "string",
              "format": "date-time"
            }
          },
          {
            "name": "scope",
            "in": "query",
            "required": false,
            "description": "Whose records to list. `user` (the default) lists the records of the caller's own runs; `organization` lists every member's and requires organization administration permission (Edit Organization) in the organization, else 403.",
            "schema": {
              "type": "string",
              "enum": [
                "user",
                "organization"
              ],
              "default": "user"
            }
          },
          {
            "name": "groupBy",
            "in": "query",
            "required": false,
            "description": "The dimensions `getRunSummary` breaks its figures down by: one or two of `command`, `profile`, `platform`, `host`, `source` and `kind`, separated by a comma (`groupBy=profile,command`, the form the generated clients send); `command` when omitted. An unknown dimension, a repeated one or more than two answers 400.",
            "style": "form",
            "explode": false,
            "schema": {
              "type": "array",
              "minItems": 1,
              "maxItems": 2,
              "uniqueItems": true,
              "default": [
                "command"
              ],
              "items": {
                "type": "string",
                "description": "A run record field `getRunSummary` can group by.",
                "enum": [
                  "command",
                  "profile",
                  "platform",
                  "host",
                  "source",
                  "kind"
                ]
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
            "description": "The summary of the matching run records",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The figures of the run records `listRuns` would answer for the same\nfilters, computed on the server, with a breakdown by `groupBy`. It\ncarries no record and no field of one.\n",
                  "additionalProperties": false,
                  "required": [
                    "totals",
                    "groupBy",
                    "groups",
                    "groupsTruncated"
                  ],
                  "properties": {
                    "totals": {
                      "type": "object",
                      "description": "Figures over a set of run records. `records` and `dryRuns` count\nevery record in the set and the dry runs among them; every other\nfigure describes only the records that are not dry runs, because a\ndry run publishes nothing.\n",
                      "additionalProperties": false,
                      "required": [
                        "records",
                        "dryRuns",
                        "outcomes",
                        "counts",
                        "earliestTs",
                        "latestTs"
                      ],
                      "properties": {
                        "records": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Every record in the set, dry runs included."
                        },
                        "dryRuns": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "The records in the set that are dry runs."
                        },
                        "outcomes": {
                          "description": "The records that are not dry runs, by outcome; the keys sum to `records` minus `dryRuns`.",
                          "type": "object",
                          "additionalProperties": false,
                          "required": [
                            "ok",
                            "failed",
                            "error",
                            "cancelled",
                            "noop",
                            "none"
                          ],
                          "properties": {
                            "ok": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Records with status ok."
                            },
                            "failed": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Records with status failed (the action did not go through)."
                            },
                            "error": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Records with status error (the run itself broke)."
                            },
                            "cancelled": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Records with status cancelled."
                            },
                            "noop": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Records with status noop (nothing to do)."
                            },
                            "none": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Records that carry no status."
                            }
                          }
                        },
                        "counts": {
                          "description": "Each count summed over the records that are not dry runs and carry it; a count none of them carries is absent, not zero.",
                          "type": "object",
                          "additionalProperties": false,
                          "properties": {
                            "attempted": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Actions the run attempted."
                            },
                            "confirmed": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Actions whose outcome the run confirmed on the platform."
                            },
                            "skipped": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Actions the run skipped (for example already done)."
                            },
                            "failed": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Actions that failed."
                            },
                            "unconfirmed": {
                              "type": "integer",
                              "minimum": 0,
                              "description": "Actions taken whose outcome the run could not read."
                            }
                          }
                        },
                        "earliestTs": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The oldest `ts` among the records that are not dry runs; null when there are none."
                        },
                        "latestTs": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true,
                          "description": "The newest `ts` among the records that are not dry runs; null when there are none."
                        }
                      }
                    },
                    "groupBy": {
                      "type": "array",
                      "description": "The dimensions the groups are keyed by, as applied (`command` when the request named none).",
                      "minItems": 1,
                      "maxItems": 2,
                      "uniqueItems": true,
                      "items": {
                        "type": "string",
                        "description": "A run record field `getRunSummary` can group by.",
                        "enum": [
                          "command",
                          "profile",
                          "platform",
                          "host",
                          "source",
                          "kind"
                        ]
                      }
                    },
                    "groups": {
                      "type": "array",
                      "description": "One entry per distinct key among the matching records, most records first, then by key values in `groupBy` order; at most 500.",
                      "maxItems": 500,
                      "items": {
                        "type": "object",
                        "description": "The figures of the matching records that share one key.",
                        "additionalProperties": false,
                        "required": [
                          "key",
                          "totals"
                        ],
                        "properties": {
                          "key": {
                            "type": "object",
                            "description": "The value of each `groupBy` dimension that one group shares. Only\nthe dimensions named in `groupBy` are present. A text value the\nrecords leave out is the empty string.\n",
                            "additionalProperties": false,
                            "properties": {
                              "command": {
                                "type": "string",
                                "maxLength": 255,
                                "description": "The records' `command`."
                              },
                              "profile": {
                                "type": "string",
                                "maxLength": 255,
                                "description": "The records' `profile`."
                              },
                              "platform": {
                                "type": "string",
                                "maxLength": 64,
                                "description": "The records' `platform`."
                              },
                              "host": {
                                "type": "string",
                                "maxLength": 255,
                                "description": "The records' `host`."
                              },
                              "source": {
                                "type": "string",
                                "maxLength": 64,
                                "description": "The records' `source`."
                              },
                              "kind": {
                                "type": "string",
                                "enum": [
                                  "run",
                                  "tick"
                                ],
                                "description": "The records' `kind`."
                              }
                            }
                          },
                          "totals": {
                            "type": "object",
                            "description": "Figures over a set of run records. `records` and `dryRuns` count\nevery record in the set and the dry runs among them; every other\nfigure describes only the records that are not dry runs, because a\ndry run publishes nothing.\n",
                            "additionalProperties": false,
                            "required": [
                              "records",
                              "dryRuns",
                              "outcomes",
                              "counts",
                              "earliestTs",
                              "latestTs"
                            ],
                            "properties": {
                              "records": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Every record in the set, dry runs included."
                              },
                              "dryRuns": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "The records in the set that are dry runs."
                              },
                              "outcomes": {
                                "description": "The records that are not dry runs, by outcome; the keys sum to `records` minus `dryRuns`.",
                                "type": "object",
                                "additionalProperties": false,
                                "required": [
                                  "ok",
                                  "failed",
                                  "error",
                                  "cancelled",
                                  "noop",
                                  "none"
                                ],
                                "properties": {
                                  "ok": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Records with status ok."
                                  },
                                  "failed": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Records with status failed (the action did not go through)."
                                  },
                                  "error": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Records with status error (the run itself broke)."
                                  },
                                  "cancelled": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Records with status cancelled."
                                  },
                                  "noop": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Records with status noop (nothing to do)."
                                  },
                                  "none": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Records that carry no status."
                                  }
                                }
                              },
                              "counts": {
                                "description": "Each count summed over the records that are not dry runs and carry it; a count none of them carries is absent, not zero.",
                                "type": "object",
                                "additionalProperties": false,
                                "properties": {
                                  "attempted": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Actions the run attempted."
                                  },
                                  "confirmed": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Actions whose outcome the run confirmed on the platform."
                                  },
                                  "skipped": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Actions the run skipped (for example already done)."
                                  },
                                  "failed": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Actions that failed."
                                  },
                                  "unconfirmed": {
                                    "type": "integer",
                                    "minimum": 0,
                                    "description": "Actions taken whose outcome the run could not read."
                                  }
                                }
                              },
                              "earliestTs": {
                                "type": "string",
                                "format": "date-time",
                                "nullable": true,
                                "description": "The oldest `ts` among the records that are not dry runs; null when there are none."
                              },
                              "latestTs": {
                                "type": "string",
                                "format": "date-time",
                                "nullable": true,
                                "description": "The newest `ts` among the records that are not dry runs; null when there are none."
                              }
                            }
                          }
                        }
                      }
                    },
                    "groupsTruncated": {
                      "type": "boolean",
                      "description": "True when more groups existed than were answered. `totals` always covers every matching record."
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
    "/api/analytics/run-kinds": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "runs"
        ],
        "summary": "List the run kinds present",
        "operationId": "listRunKinds",
        "x-mcp": {
          "expose": true,
          "title": "List run kinds",
          "scope": "events:read",
          "description": "Read-only. Returns the distinct kinds of run the posting client has recorded, never the records themselves: one row per distinct (`kind`, `command`, `platform`) among run records whose `command` is not blank, with `records` (how many, dry runs included) and `latestTs` (the newest), sorted by `command`, `platform` and `kind`, at most 500 rows; `truncated` is true when more existed. Use it to offer filters for `listRuns` and `getRunSummary`. Filter by `kind` and by `since` and `until` times (RFC 3339, inclusive). Scope `user` (the default) covers the runs the signed-in person's computers recorded in the organization and their hosted runs (`source` hosted); scope `organization` covers every member's and needs organization administration permission (Edit Organization), which no AI app scope carries, so through an AI app it answers 403. An `X-Current-Orgid` that is not a UUID, a malformed time, `since` after `until` or an unknown value answers 400."
        },
        "description": "Returns the distinct (`kind`, `command`, `platform`) triples present\namong the run records of the session organization, each with how\nmany records carry it and the newest `ts` among them. `command` values\nare trimmed of surrounding whitespace before blank-checking,\ndistinct grouping and sorting; a record whose `command` is blank\nonce trimmed (a tick that ran nothing) is no kind and is left out; a record with no platform contributes an\nempty `platform`. Dry runs count. The records considered are those\n`listRuns` answers for the same `kind`, `since`, `until` and\n`scope`, with the same meaning, validation and 400 rules: a record\nwhose `organization_id` differs from its event's organization is\nleft out, and of two records with the same (runId, kind, ts,\nprofile, platform) only the first recorded is counted. Rows come\nsorted by `command`, then `platform`, then `kind`; at most 500 are\nanswered and `truncated` says whether more existed.\n`scope` `user` (the default) covers the records of events the\ncaller owns in the session organization; `organization` covers\nevery member's, and requires organization administration permission\nin the session organization (Edit Organization), as `listRuns`\ndoes: a caller whose effective keys lack it receives a 403.\nAn `X-Current-Orgid` that is not a UUID, a malformed time, `since`\nafter `until`, or a value outside an enum answers 400.\n",
        "parameters": [
          {
            "name": "kind",
            "in": "query",
            "required": false,
            "description": "Only action runs (`run`) or only scheduler ticks (`tick`).",
            "schema": {
              "type": "string",
              "enum": [
                "run",
                "tick"
              ]
            }
          },
          {
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only records whose `ts` is at or after this time (RFC 3339).",
            "schema": {
              "type": "string",
              "format": "date-time"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only records whose `ts` is at or before this time (RFC 3339).",
            "schema": {
              "type": "string",
              "format": "date-time"
            }
          },
          {
            "name": "scope",
            "in": "query",
            "required": false,
            "description": "Whose records to list. `user` (the default) lists the records of the caller's own runs; `organization` lists every member's and requires organization administration permission (Edit Organization) in the organization, else 403.",
            "schema": {
              "type": "string",
              "enum": [
                "user",
                "organization"
              ],
              "default": "user"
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
            "description": "The run kinds present",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The distinct run kinds present, sorted by command, platform and kind.",
                  "additionalProperties": false,
                  "required": [
                    "runKinds",
                    "truncated"
                  ],
                  "properties": {
                    "runKinds": {
                      "type": "array",
                      "description": "The kinds present; at most 500.",
                      "maxItems": 500,
                      "items": {
                        "type": "object",
                        "description": "One distinct (kind, command, platform) present among the run records.",
                        "additionalProperties": false,
                        "required": [
                          "kind",
                          "command",
                          "platform",
                          "records",
                          "latestTs"
                        ],
                        "properties": {
                          "kind": {
                            "type": "string",
                            "enum": [
                              "run",
                              "tick"
                            ],
                            "description": "An action run (`run`) or a scheduler tick (`tick`)."
                          },
                          "command": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 255,
                            "description": "The action the records performed (for example `post`); never blank."
                          },
                          "platform": {
                            "type": "string",
                            "maxLength": 64,
                            "description": "The platform the records are for; empty for records that cover no single platform."
                          },
                          "records": {
                            "type": "integer",
                            "minimum": 1,
                            "description": "How many records carry this kind, dry runs included."
                          },
                          "latestTs": {
                            "type": "string",
                            "format": "date-time",
                            "description": "The newest `ts` among them."
                          }
                        }
                      }
                    },
                    "truncated": {
                      "type": "boolean",
                      "description": "True when more kinds existed than were answered."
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
      "profile": {
        "name": "profile",
        "in": "query",
        "required": false,
        "description": "Only records of this profile, by its name as the record carries it.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 255
        }
      },
      "platform": {
        "name": "platform",
        "in": "query",
        "required": false,
        "description": "Only records on this platform (for example `linkedin`).",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 64
        }
      },
      "status": {
        "name": "status",
        "in": "query",
        "required": false,
        "description": "Only records with this outcome.",
        "schema": {
          "type": "string",
          "enum": [
            "ok",
            "failed",
            "error",
            "cancelled",
            "noop"
          ]
        }
      },
      "kind": {
        "name": "kind",
        "in": "query",
        "required": false,
        "description": "Only action runs (`run`) or only scheduler ticks (`tick`).",
        "schema": {
          "type": "string",
          "enum": [
            "run",
            "tick"
          ]
        }
      },
      "command": {
        "name": "command",
        "in": "query",
        "required": false,
        "description": "Only records of this action (for example `post`).",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 255
        }
      },
      "since": {
        "name": "since",
        "in": "query",
        "required": false,
        "description": "Only records whose `ts` is at or after this time (RFC 3339).",
        "schema": {
          "type": "string",
          "format": "date-time"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": false,
        "description": "Only records whose `ts` is at or before this time (RFC 3339).",
        "schema": {
          "type": "string",
          "format": "date-time"
        }
      },
      "scope": {
        "name": "scope",
        "in": "query",
        "required": false,
        "description": "Whose records to list. `user` (the default) lists the records of the caller's own runs; `organization` lists every member's and requires organization administration permission (Edit Organization) in the organization, else 403.",
        "schema": {
          "type": "string",
          "enum": [
            "user",
            "organization"
          ],
          "default": "user"
        }
      },
      "groupBy": {
        "name": "groupBy",
        "in": "query",
        "required": false,
        "description": "The dimensions `getRunSummary` breaks its figures down by: one or two of `command`, `profile`, `platform`, `host`, `source` and `kind`, separated by a comma (`groupBy=profile,command`, the form the generated clients send); `command` when omitted. An unknown dimension, a repeated one or more than two answers 400.",
        "style": "form",
        "explode": false,
        "schema": {
          "type": "array",
          "minItems": 1,
          "maxItems": 2,
          "uniqueItems": true,
          "default": [
            "command"
          ],
          "items": {
            "type": "string",
            "description": "A run record field `getRunSummary` can group by.",
            "enum": [
              "command",
              "profile",
              "platform",
              "host",
              "source",
              "kind"
            ]
          }
        }
      }
    },
    "schemas": {
      "RunRecord": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Run Record Schema",
        "description": "One run record of the posting client: an action run for one profile and\nplatform, or a scheduler tick. The posting client writes each record to\nits local run log first and then records it in the `metadata` of an event\n(category `blowhorn`, action `run`) with an idempotency key built from\n(runId, kind, ts, profile, platform), so a resent record is stored once;\nthe event construct carries the envelope and this construct names the\nmetadata's shape. The metadata carries these fields in the store's\nsnake_case column names (`run_id`, `dry_run`, `duration_s`); the typed\nread (`listRuns`) answers them in the camelCase below. A record whose\n`organization_id` is not its event's organization was filed in the wrong\norganization and is never answered.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "ts",
          "kind",
          "runId",
          "command",
          "profile",
          "platform",
          "source",
          "dryRun",
          "counts",
          "host"
        ],
        "properties": {
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "The organization the run belongs to.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID",
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id"
            },
            "x-order": 1
          },
          "version": {
            "type": "integer",
            "minimum": 1,
            "description": "Version of the run record shape the posting client wrote (1 today).",
            "x-oapi-codegen-extra-tags": {
              "db": "version"
            },
            "x-order": 2
          },
          "ts": {
            "type": "string",
            "format": "date-time",
            "description": "When the record was written, in UTC. For an action run this is when the run ended; for a tick, when the scheduler ticked.",
            "x-oapi-codegen-extra-tags": {
              "db": "ts"
            },
            "x-order": 3
          },
          "kind": {
            "type": "string",
            "enum": [
              "run",
              "tick"
            ],
            "description": "An action run (`run`), one record per profile and platform it acted for, or a scheduler tick (`tick`).",
            "x-oapi-codegen-extra-tags": {
              "db": "kind"
            },
            "x-order": 4
          },
          "runId": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "Identifier of the run; the records one run wrote for several profiles or platforms share it.",
            "x-id-format": "external",
            "x-oapi-codegen-extra-tags": {
              "db": "run_id"
            },
            "x-order": 5
          },
          "command": {
            "type": "string",
            "maxLength": 255,
            "description": "The action the run performed (for example `post`, `comment`, `analytics`); empty for a tick that ran nothing.",
            "x-oapi-codegen-extra-tags": {
              "db": "command"
            },
            "x-order": 6
          },
          "profile": {
            "type": "string",
            "maxLength": 255,
            "description": "The profile the record is for; empty when the record covers no single profile.",
            "x-oapi-codegen-extra-tags": {
              "db": "profile"
            },
            "x-order": 7
          },
          "platform": {
            "type": "string",
            "maxLength": 64,
            "description": "The platform the record is for; empty when the record covers no single platform.",
            "x-oapi-codegen-extra-tags": {
              "db": "platform"
            },
            "x-order": 8
          },
          "source": {
            "type": "string",
            "maxLength": 64,
            "description": "What started the run (`cli`, `scheduler`, `desktop` or `hosted`, a hosted runner); empty when unknown.",
            "x-oapi-codegen-extra-tags": {
              "db": "source"
            },
            "x-order": 9
          },
          "scheduleRow": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The row number of the schedule that started the run; null when no schedule did.",
            "x-oapi-codegen-extra-tags": {
              "db": "schedule_row"
            },
            "x-order": 10
          },
          "dryRun": {
            "type": "boolean",
            "description": "Whether the run was a dry run, which publishes nothing.",
            "x-oapi-codegen-extra-tags": {
              "db": "dry_run"
            },
            "x-order": 11
          },
          "status": {
            "type": "string",
            "nullable": true,
            "enum": [
              "ok",
              "failed",
              "error",
              "cancelled",
              "noop"
            ],
            "description": "The outcome: ok, failed (the action did not go through), error (the run itself broke), cancelled, or noop (nothing to do). Null when the record carries none.",
            "x-oapi-codegen-extra-tags": {
              "db": "status"
            },
            "x-order": 12
          },
          "exitCode": {
            "type": "integer",
            "nullable": true,
            "minimum": -2147483648,
            "maximum": 2147483647,
            "description": "The run's process exit code; null when the record carries none.",
            "x-oapi-codegen-extra-tags": {
              "db": "exit_code"
            },
            "x-order": 13
          },
          "durationS": {
            "type": "number",
            "nullable": true,
            "minimum": 0,
            "description": "How long the run took, in seconds; null when the record carries none.",
            "x-oapi-codegen-extra-tags": {
              "db": "duration_s"
            },
            "x-order": 14
          },
          "counts": {
            "description": "What the run did, by outcome.",
            "x-order": 15,
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "attempted": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions the run attempted."
              },
              "confirmed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions whose outcome the run confirmed on the platform."
              },
              "skipped": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions the run skipped (for example already done)."
              },
              "failed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions that failed."
              },
              "unconfirmed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions taken whose outcome the run could not read."
              }
            }
          },
          "error": {
            "type": "string",
            "nullable": true,
            "maxLength": 4096,
            "description": "The error the run reported; null when it reported none.",
            "x-oapi-codegen-extra-tags": {
              "db": "error"
            },
            "x-order": 16
          },
          "logPath": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "The run's log file, on the computer that ran it; null when unknown.",
            "x-oapi-codegen-extra-tags": {
              "db": "log_path"
            },
            "x-order": 17
          },
          "host": {
            "type": "string",
            "maxLength": 255,
            "description": "Host name of the computer that ran it, or the name of the hosted runner when `source` is `hosted`; empty when unknown.",
            "x-oapi-codegen-extra-tags": {
              "db": "host"
            },
            "x-order": 18
          },
          "note": {
            "type": "string",
            "nullable": true,
            "maxLength": 4096,
            "description": "One plain sentence a person reads beside a run that went through cleanly but did less than its counts suggest (for example, a page with no invite credits left); null when the run carried none. Information, never an error: the status stays `ok`.",
            "x-oapi-codegen-extra-tags": {
              "db": "note"
            },
            "x-order": 19
          }
        }
      },
      "RunRecordPayload": {
        "type": "object",
        "description": "One run record as the posting client records it, the `metadata` of\na `createEvent` call with category `blowhorn` and action `run`.\nContains only client-settable fields; the record has no\nserver-generated fields, because the events service stores the\nmetadata as sent (the event envelope carries the event's own id and\ntimestamps), so the payload and the stored record (RunRecord) share\none field set.\n",
        "additionalProperties": false,
        "required": [
          "organizationId",
          "ts",
          "kind",
          "runId",
          "command",
          "profile",
          "platform",
          "source",
          "dryRun",
          "counts",
          "host"
        ],
        "properties": {
          "organizationId": {
            "type": "string",
            "format": "uuid",
            "description": "The organization the run belongs to.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "OrganizationID"
          },
          "version": {
            "type": "integer",
            "minimum": 1,
            "description": "Version of the run record shape the posting client wrote (1 today)."
          },
          "ts": {
            "type": "string",
            "format": "date-time",
            "description": "When the record was written, in UTC. For an action run this is when the run ended; for a tick, when the scheduler ticked."
          },
          "kind": {
            "type": "string",
            "enum": [
              "run",
              "tick"
            ],
            "description": "An action run (`run`), one record per profile and platform it acted for, or a scheduler tick (`tick`)."
          },
          "runId": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "Identifier of the run; the records one run wrote for several profiles or platforms share it.",
            "x-id-format": "external"
          },
          "command": {
            "type": "string",
            "maxLength": 255,
            "description": "The action the run performed (for example `post`, `comment`, `analytics`); empty for a tick that ran nothing."
          },
          "profile": {
            "type": "string",
            "maxLength": 255,
            "description": "The profile the record is for; empty when the record covers no single profile."
          },
          "platform": {
            "type": "string",
            "maxLength": 64,
            "description": "The platform the record is for; empty when the record covers no single platform."
          },
          "source": {
            "type": "string",
            "maxLength": 64,
            "description": "What started the run (`cli`, `scheduler`, `desktop` or `hosted`, a hosted runner); empty when unknown."
          },
          "scheduleRow": {
            "type": "integer",
            "nullable": true,
            "minimum": 0,
            "description": "The row number of the schedule that started the run; null when no schedule did."
          },
          "dryRun": {
            "type": "boolean",
            "description": "Whether the run was a dry run, which publishes nothing."
          },
          "status": {
            "type": "string",
            "nullable": true,
            "enum": [
              "ok",
              "failed",
              "error",
              "cancelled",
              "noop"
            ],
            "description": "The outcome: ok, failed (the action did not go through), error (the run itself broke), cancelled, or noop (nothing to do). Null when the record carries none."
          },
          "exitCode": {
            "type": "integer",
            "nullable": true,
            "minimum": -2147483648,
            "maximum": 2147483647,
            "description": "The run's process exit code; null when the record carries none."
          },
          "durationS": {
            "type": "number",
            "nullable": true,
            "minimum": 0,
            "description": "How long the run took, in seconds; null when the record carries none."
          },
          "counts": {
            "description": "What the run did, by outcome.",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "attempted": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions the run attempted."
              },
              "confirmed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions whose outcome the run confirmed on the platform."
              },
              "skipped": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions the run skipped (for example already done)."
              },
              "failed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions that failed."
              },
              "unconfirmed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions taken whose outcome the run could not read."
              }
            }
          },
          "error": {
            "type": "string",
            "nullable": true,
            "maxLength": 4096,
            "description": "The error the run reported; null when it reported none."
          },
          "logPath": {
            "type": "string",
            "nullable": true,
            "maxLength": 2048,
            "description": "The run's log file, on the computer that ran it; null when unknown."
          },
          "host": {
            "type": "string",
            "maxLength": 255,
            "description": "Host name of the computer that ran it, or the name of the hosted runner when `source` is `hosted`; empty when unknown."
          },
          "note": {
            "type": "string",
            "nullable": true,
            "maxLength": 4096,
            "description": "One plain sentence a person reads beside a run that went through cleanly but did less than its counts suggest (for example, a page with no invite credits left); null when the run carried none. Information, never an error: the status stays `ok`."
          }
        }
      },
      "RunRecordCounts": {
        "type": "object",
        "description": "What the run did, by outcome. A count the record does not carry is absent, not zero.",
        "additionalProperties": false,
        "properties": {
          "attempted": {
            "type": "integer",
            "minimum": 0,
            "description": "Actions the run attempted."
          },
          "confirmed": {
            "type": "integer",
            "minimum": 0,
            "description": "Actions whose outcome the run confirmed on the platform."
          },
          "skipped": {
            "type": "integer",
            "minimum": 0,
            "description": "Actions the run skipped (for example already done)."
          },
          "failed": {
            "type": "integer",
            "minimum": 0,
            "description": "Actions that failed."
          },
          "unconfirmed": {
            "type": "integer",
            "minimum": 0,
            "description": "Actions taken whose outcome the run could not read."
          }
        }
      },
      "RunRecordPage": {
        "type": "object",
        "description": "One cursor page of run records.",
        "additionalProperties": false,
        "required": [
          "runs",
          "nextCursor"
        ],
        "properties": {
          "runs": {
            "type": "array",
            "description": "The records on this page, newest first.",
            "items": {
              "x-go-type": "RunRecord",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Run Record Schema",
              "description": "One run record of the posting client: an action run for one profile and\nplatform, or a scheduler tick. The posting client writes each record to\nits local run log first and then records it in the `metadata` of an event\n(category `blowhorn`, action `run`) with an idempotency key built from\n(runId, kind, ts, profile, platform), so a resent record is stored once;\nthe event construct carries the envelope and this construct names the\nmetadata's shape. The metadata carries these fields in the store's\nsnake_case column names (`run_id`, `dry_run`, `duration_s`); the typed\nread (`listRuns`) answers them in the camelCase below. A record whose\n`organization_id` is not its event's organization was filed in the wrong\norganization and is never answered.\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "organizationId",
                "ts",
                "kind",
                "runId",
                "command",
                "profile",
                "platform",
                "source",
                "dryRun",
                "counts",
                "host"
              ],
              "properties": {
                "organizationId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "The organization the run belongs to.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 1
                },
                "version": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "Version of the run record shape the posting client wrote (1 today).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "version"
                  },
                  "x-order": 2
                },
                "ts": {
                  "type": "string",
                  "format": "date-time",
                  "description": "When the record was written, in UTC. For an action run this is when the run ended; for a tick, when the scheduler ticked.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "ts"
                  },
                  "x-order": 3
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "run",
                    "tick"
                  ],
                  "description": "An action run (`run`), one record per profile and platform it acted for, or a scheduler tick (`tick`).",
                  "x-oapi-codegen-extra-tags": {
                    "db": "kind"
                  },
                  "x-order": 4
                },
                "runId": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 255,
                  "description": "Identifier of the run; the records one run wrote for several profiles or platforms share it.",
                  "x-id-format": "external",
                  "x-oapi-codegen-extra-tags": {
                    "db": "run_id"
                  },
                  "x-order": 5
                },
                "command": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The action the run performed (for example `post`, `comment`, `analytics`); empty for a tick that ran nothing.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "command"
                  },
                  "x-order": 6
                },
                "profile": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "The profile the record is for; empty when the record covers no single profile.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "profile"
                  },
                  "x-order": 7
                },
                "platform": {
                  "type": "string",
                  "maxLength": 64,
                  "description": "The platform the record is for; empty when the record covers no single platform.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "platform"
                  },
                  "x-order": 8
                },
                "source": {
                  "type": "string",
                  "maxLength": 64,
                  "description": "What started the run (`cli`, `scheduler`, `desktop` or `hosted`, a hosted runner); empty when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "source"
                  },
                  "x-order": 9
                },
                "scheduleRow": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": 0,
                  "description": "The row number of the schedule that started the run; null when no schedule did.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "schedule_row"
                  },
                  "x-order": 10
                },
                "dryRun": {
                  "type": "boolean",
                  "description": "Whether the run was a dry run, which publishes nothing.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "dry_run"
                  },
                  "x-order": 11
                },
                "status": {
                  "type": "string",
                  "nullable": true,
                  "enum": [
                    "ok",
                    "failed",
                    "error",
                    "cancelled",
                    "noop"
                  ],
                  "description": "The outcome: ok, failed (the action did not go through), error (the run itself broke), cancelled, or noop (nothing to do). Null when the record carries none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "status"
                  },
                  "x-order": 12
                },
                "exitCode": {
                  "type": "integer",
                  "nullable": true,
                  "minimum": -2147483648,
                  "maximum": 2147483647,
                  "description": "The run's process exit code; null when the record carries none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "exit_code"
                  },
                  "x-order": 13
                },
                "durationS": {
                  "type": "number",
                  "nullable": true,
                  "minimum": 0,
                  "description": "How long the run took, in seconds; null when the record carries none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "duration_s"
                  },
                  "x-order": 14
                },
                "counts": {
                  "description": "What the run did, by outcome.",
                  "x-order": 15,
                  "type": "object",
                  "additionalProperties": false,
                  "properties": {
                    "attempted": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "Actions the run attempted."
                    },
                    "confirmed": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "Actions whose outcome the run confirmed on the platform."
                    },
                    "skipped": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "Actions the run skipped (for example already done)."
                    },
                    "failed": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "Actions that failed."
                    },
                    "unconfirmed": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "Actions taken whose outcome the run could not read."
                    }
                  }
                },
                "error": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 4096,
                  "description": "The error the run reported; null when it reported none.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "error"
                  },
                  "x-order": 16
                },
                "logPath": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 2048,
                  "description": "The run's log file, on the computer that ran it; null when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "log_path"
                  },
                  "x-order": 17
                },
                "host": {
                  "type": "string",
                  "maxLength": 255,
                  "description": "Host name of the computer that ran it, or the name of the hosted runner when `source` is `hosted`; empty when unknown.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "host"
                  },
                  "x-order": 18
                },
                "note": {
                  "type": "string",
                  "nullable": true,
                  "maxLength": 4096,
                  "description": "One plain sentence a person reads beside a run that went through cleanly but did less than its counts suggest (for example, a page with no invite credits left); null when the run carried none. Information, never an error: the status stays `ok`.",
                  "x-oapi-codegen-extra-tags": {
                    "db": "note"
                  },
                  "x-order": 19
                }
              }
            }
          },
          "nextCursor": {
            "type": "string",
            "nullable": true,
            "maxLength": 512,
            "description": "Send it back as `cursor`, with the same filters, for the next page; null on the last page."
          }
        }
      },
      "RunSummaryDimension": {
        "type": "string",
        "description": "A run record field `getRunSummary` can group by.",
        "enum": [
          "command",
          "profile",
          "platform",
          "host",
          "source",
          "kind"
        ]
      },
      "RunOutcomeCounts": {
        "type": "object",
        "description": "How many records ended in each outcome (`status`). Every key is\npresent, 0 when no record ended that way; `none` counts the records\nthat carry no status.\n",
        "additionalProperties": false,
        "required": [
          "ok",
          "failed",
          "error",
          "cancelled",
          "noop",
          "none"
        ],
        "properties": {
          "ok": {
            "type": "integer",
            "minimum": 0,
            "description": "Records with status ok."
          },
          "failed": {
            "type": "integer",
            "minimum": 0,
            "description": "Records with status failed (the action did not go through)."
          },
          "error": {
            "type": "integer",
            "minimum": 0,
            "description": "Records with status error (the run itself broke)."
          },
          "cancelled": {
            "type": "integer",
            "minimum": 0,
            "description": "Records with status cancelled."
          },
          "noop": {
            "type": "integer",
            "minimum": 0,
            "description": "Records with status noop (nothing to do)."
          },
          "none": {
            "type": "integer",
            "minimum": 0,
            "description": "Records that carry no status."
          }
        }
      },
      "RunSummaryFigures": {
        "type": "object",
        "description": "Figures over a set of run records. `records` and `dryRuns` count\nevery record in the set and the dry runs among them; every other\nfigure describes only the records that are not dry runs, because a\ndry run publishes nothing.\n",
        "additionalProperties": false,
        "required": [
          "records",
          "dryRuns",
          "outcomes",
          "counts",
          "earliestTs",
          "latestTs"
        ],
        "properties": {
          "records": {
            "type": "integer",
            "minimum": 0,
            "description": "Every record in the set, dry runs included."
          },
          "dryRuns": {
            "type": "integer",
            "minimum": 0,
            "description": "The records in the set that are dry runs."
          },
          "outcomes": {
            "description": "The records that are not dry runs, by outcome; the keys sum to `records` minus `dryRuns`.",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "ok",
              "failed",
              "error",
              "cancelled",
              "noop",
              "none"
            ],
            "properties": {
              "ok": {
                "type": "integer",
                "minimum": 0,
                "description": "Records with status ok."
              },
              "failed": {
                "type": "integer",
                "minimum": 0,
                "description": "Records with status failed (the action did not go through)."
              },
              "error": {
                "type": "integer",
                "minimum": 0,
                "description": "Records with status error (the run itself broke)."
              },
              "cancelled": {
                "type": "integer",
                "minimum": 0,
                "description": "Records with status cancelled."
              },
              "noop": {
                "type": "integer",
                "minimum": 0,
                "description": "Records with status noop (nothing to do)."
              },
              "none": {
                "type": "integer",
                "minimum": 0,
                "description": "Records that carry no status."
              }
            }
          },
          "counts": {
            "description": "Each count summed over the records that are not dry runs and carry it; a count none of them carries is absent, not zero.",
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "attempted": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions the run attempted."
              },
              "confirmed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions whose outcome the run confirmed on the platform."
              },
              "skipped": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions the run skipped (for example already done)."
              },
              "failed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions that failed."
              },
              "unconfirmed": {
                "type": "integer",
                "minimum": 0,
                "description": "Actions taken whose outcome the run could not read."
              }
            }
          },
          "earliestTs": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "The oldest `ts` among the records that are not dry runs; null when there are none."
          },
          "latestTs": {
            "type": "string",
            "format": "date-time",
            "nullable": true,
            "description": "The newest `ts` among the records that are not dry runs; null when there are none."
          }
        }
      },
      "RunSummaryGroupKey": {
        "type": "object",
        "description": "The value of each `groupBy` dimension that one group shares. Only\nthe dimensions named in `groupBy` are present. A text value the\nrecords leave out is the empty string.\n",
        "additionalProperties": false,
        "properties": {
          "command": {
            "type": "string",
            "maxLength": 255,
            "description": "The records' `command`."
          },
          "profile": {
            "type": "string",
            "maxLength": 255,
            "description": "The records' `profile`."
          },
          "platform": {
            "type": "string",
            "maxLength": 64,
            "description": "The records' `platform`."
          },
          "host": {
            "type": "string",
            "maxLength": 255,
            "description": "The records' `host`."
          },
          "source": {
            "type": "string",
            "maxLength": 64,
            "description": "The records' `source`."
          },
          "kind": {
            "type": "string",
            "enum": [
              "run",
              "tick"
            ],
            "description": "The records' `kind`."
          }
        }
      },
      "RunSummaryGroup": {
        "type": "object",
        "description": "The figures of the matching records that share one key.",
        "additionalProperties": false,
        "required": [
          "key",
          "totals"
        ],
        "properties": {
          "key": {
            "type": "object",
            "description": "The value of each `groupBy` dimension that one group shares. Only\nthe dimensions named in `groupBy` are present. A text value the\nrecords leave out is the empty string.\n",
            "additionalProperties": false,
            "properties": {
              "command": {
                "type": "string",
                "maxLength": 255,
                "description": "The records' `command`."
              },
              "profile": {
                "type": "string",
                "maxLength": 255,
                "description": "The records' `profile`."
              },
              "platform": {
                "type": "string",
                "maxLength": 64,
                "description": "The records' `platform`."
              },
              "host": {
                "type": "string",
                "maxLength": 255,
                "description": "The records' `host`."
              },
              "source": {
                "type": "string",
                "maxLength": 64,
                "description": "The records' `source`."
              },
              "kind": {
                "type": "string",
                "enum": [
                  "run",
                  "tick"
                ],
                "description": "The records' `kind`."
              }
            }
          },
          "totals": {
            "type": "object",
            "description": "Figures over a set of run records. `records` and `dryRuns` count\nevery record in the set and the dry runs among them; every other\nfigure describes only the records that are not dry runs, because a\ndry run publishes nothing.\n",
            "additionalProperties": false,
            "required": [
              "records",
              "dryRuns",
              "outcomes",
              "counts",
              "earliestTs",
              "latestTs"
            ],
            "properties": {
              "records": {
                "type": "integer",
                "minimum": 0,
                "description": "Every record in the set, dry runs included."
              },
              "dryRuns": {
                "type": "integer",
                "minimum": 0,
                "description": "The records in the set that are dry runs."
              },
              "outcomes": {
                "description": "The records that are not dry runs, by outcome; the keys sum to `records` minus `dryRuns`.",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "ok",
                  "failed",
                  "error",
                  "cancelled",
                  "noop",
                  "none"
                ],
                "properties": {
                  "ok": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status ok."
                  },
                  "failed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status failed (the action did not go through)."
                  },
                  "error": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status error (the run itself broke)."
                  },
                  "cancelled": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status cancelled."
                  },
                  "noop": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status noop (nothing to do)."
                  },
                  "none": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records that carry no status."
                  }
                }
              },
              "counts": {
                "description": "Each count summed over the records that are not dry runs and carry it; a count none of them carries is absent, not zero.",
                "type": "object",
                "additionalProperties": false,
                "properties": {
                  "attempted": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions the run attempted."
                  },
                  "confirmed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions whose outcome the run confirmed on the platform."
                  },
                  "skipped": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions the run skipped (for example already done)."
                  },
                  "failed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions that failed."
                  },
                  "unconfirmed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions taken whose outcome the run could not read."
                  }
                }
              },
              "earliestTs": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "description": "The oldest `ts` among the records that are not dry runs; null when there are none."
              },
              "latestTs": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "description": "The newest `ts` among the records that are not dry runs; null when there are none."
              }
            }
          }
        }
      },
      "RunSummary": {
        "type": "object",
        "description": "The figures of the run records `listRuns` would answer for the same\nfilters, computed on the server, with a breakdown by `groupBy`. It\ncarries no record and no field of one.\n",
        "additionalProperties": false,
        "required": [
          "totals",
          "groupBy",
          "groups",
          "groupsTruncated"
        ],
        "properties": {
          "totals": {
            "type": "object",
            "description": "Figures over a set of run records. `records` and `dryRuns` count\nevery record in the set and the dry runs among them; every other\nfigure describes only the records that are not dry runs, because a\ndry run publishes nothing.\n",
            "additionalProperties": false,
            "required": [
              "records",
              "dryRuns",
              "outcomes",
              "counts",
              "earliestTs",
              "latestTs"
            ],
            "properties": {
              "records": {
                "type": "integer",
                "minimum": 0,
                "description": "Every record in the set, dry runs included."
              },
              "dryRuns": {
                "type": "integer",
                "minimum": 0,
                "description": "The records in the set that are dry runs."
              },
              "outcomes": {
                "description": "The records that are not dry runs, by outcome; the keys sum to `records` minus `dryRuns`.",
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "ok",
                  "failed",
                  "error",
                  "cancelled",
                  "noop",
                  "none"
                ],
                "properties": {
                  "ok": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status ok."
                  },
                  "failed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status failed (the action did not go through)."
                  },
                  "error": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status error (the run itself broke)."
                  },
                  "cancelled": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status cancelled."
                  },
                  "noop": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records with status noop (nothing to do)."
                  },
                  "none": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Records that carry no status."
                  }
                }
              },
              "counts": {
                "description": "Each count summed over the records that are not dry runs and carry it; a count none of them carries is absent, not zero.",
                "type": "object",
                "additionalProperties": false,
                "properties": {
                  "attempted": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions the run attempted."
                  },
                  "confirmed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions whose outcome the run confirmed on the platform."
                  },
                  "skipped": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions the run skipped (for example already done)."
                  },
                  "failed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions that failed."
                  },
                  "unconfirmed": {
                    "type": "integer",
                    "minimum": 0,
                    "description": "Actions taken whose outcome the run could not read."
                  }
                }
              },
              "earliestTs": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "description": "The oldest `ts` among the records that are not dry runs; null when there are none."
              },
              "latestTs": {
                "type": "string",
                "format": "date-time",
                "nullable": true,
                "description": "The newest `ts` among the records that are not dry runs; null when there are none."
              }
            }
          },
          "groupBy": {
            "type": "array",
            "description": "The dimensions the groups are keyed by, as applied (`command` when the request named none).",
            "minItems": 1,
            "maxItems": 2,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "description": "A run record field `getRunSummary` can group by.",
              "enum": [
                "command",
                "profile",
                "platform",
                "host",
                "source",
                "kind"
              ]
            }
          },
          "groups": {
            "type": "array",
            "description": "One entry per distinct key among the matching records, most records first, then by key values in `groupBy` order; at most 500.",
            "maxItems": 500,
            "items": {
              "type": "object",
              "description": "The figures of the matching records that share one key.",
              "additionalProperties": false,
              "required": [
                "key",
                "totals"
              ],
              "properties": {
                "key": {
                  "type": "object",
                  "description": "The value of each `groupBy` dimension that one group shares. Only\nthe dimensions named in `groupBy` are present. A text value the\nrecords leave out is the empty string.\n",
                  "additionalProperties": false,
                  "properties": {
                    "command": {
                      "type": "string",
                      "maxLength": 255,
                      "description": "The records' `command`."
                    },
                    "profile": {
                      "type": "string",
                      "maxLength": 255,
                      "description": "The records' `profile`."
                    },
                    "platform": {
                      "type": "string",
                      "maxLength": 64,
                      "description": "The records' `platform`."
                    },
                    "host": {
                      "type": "string",
                      "maxLength": 255,
                      "description": "The records' `host`."
                    },
                    "source": {
                      "type": "string",
                      "maxLength": 64,
                      "description": "The records' `source`."
                    },
                    "kind": {
                      "type": "string",
                      "enum": [
                        "run",
                        "tick"
                      ],
                      "description": "The records' `kind`."
                    }
                  }
                },
                "totals": {
                  "type": "object",
                  "description": "Figures over a set of run records. `records` and `dryRuns` count\nevery record in the set and the dry runs among them; every other\nfigure describes only the records that are not dry runs, because a\ndry run publishes nothing.\n",
                  "additionalProperties": false,
                  "required": [
                    "records",
                    "dryRuns",
                    "outcomes",
                    "counts",
                    "earliestTs",
                    "latestTs"
                  ],
                  "properties": {
                    "records": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "Every record in the set, dry runs included."
                    },
                    "dryRuns": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "The records in the set that are dry runs."
                    },
                    "outcomes": {
                      "description": "The records that are not dry runs, by outcome; the keys sum to `records` minus `dryRuns`.",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "ok",
                        "failed",
                        "error",
                        "cancelled",
                        "noop",
                        "none"
                      ],
                      "properties": {
                        "ok": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Records with status ok."
                        },
                        "failed": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Records with status failed (the action did not go through)."
                        },
                        "error": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Records with status error (the run itself broke)."
                        },
                        "cancelled": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Records with status cancelled."
                        },
                        "noop": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Records with status noop (nothing to do)."
                        },
                        "none": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Records that carry no status."
                        }
                      }
                    },
                    "counts": {
                      "description": "Each count summed over the records that are not dry runs and carry it; a count none of them carries is absent, not zero.",
                      "type": "object",
                      "additionalProperties": false,
                      "properties": {
                        "attempted": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Actions the run attempted."
                        },
                        "confirmed": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Actions whose outcome the run confirmed on the platform."
                        },
                        "skipped": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Actions the run skipped (for example already done)."
                        },
                        "failed": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Actions that failed."
                        },
                        "unconfirmed": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Actions taken whose outcome the run could not read."
                        }
                      }
                    },
                    "earliestTs": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "description": "The oldest `ts` among the records that are not dry runs; null when there are none."
                    },
                    "latestTs": {
                      "type": "string",
                      "format": "date-time",
                      "nullable": true,
                      "description": "The newest `ts` among the records that are not dry runs; null when there are none."
                    }
                  }
                }
              }
            }
          },
          "groupsTruncated": {
            "type": "boolean",
            "description": "True when more groups existed than were answered. `totals` always covers every matching record."
          }
        }
      },
      "RunKind": {
        "type": "object",
        "description": "One distinct (kind, command, platform) present among the run records.",
        "additionalProperties": false,
        "required": [
          "kind",
          "command",
          "platform",
          "records",
          "latestTs"
        ],
        "properties": {
          "kind": {
            "type": "string",
            "enum": [
              "run",
              "tick"
            ],
            "description": "An action run (`run`) or a scheduler tick (`tick`)."
          },
          "command": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "The action the records performed (for example `post`); never blank."
          },
          "platform": {
            "type": "string",
            "maxLength": 64,
            "description": "The platform the records are for; empty for records that cover no single platform."
          },
          "records": {
            "type": "integer",
            "minimum": 1,
            "description": "How many records carry this kind, dry runs included."
          },
          "latestTs": {
            "type": "string",
            "format": "date-time",
            "description": "The newest `ts` among them."
          }
        }
      },
      "RunKindList": {
        "type": "object",
        "description": "The distinct run kinds present, sorted by command, platform and kind.",
        "additionalProperties": false,
        "required": [
          "runKinds",
          "truncated"
        ],
        "properties": {
          "runKinds": {
            "type": "array",
            "description": "The kinds present; at most 500.",
            "maxItems": 500,
            "items": {
              "type": "object",
              "description": "One distinct (kind, command, platform) present among the run records.",
              "additionalProperties": false,
              "required": [
                "kind",
                "command",
                "platform",
                "records",
                "latestTs"
              ],
              "properties": {
                "kind": {
                  "type": "string",
                  "enum": [
                    "run",
                    "tick"
                  ],
                  "description": "An action run (`run`) or a scheduler tick (`tick`)."
                },
                "command": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 255,
                  "description": "The action the records performed (for example `post`); never blank."
                },
                "platform": {
                  "type": "string",
                  "maxLength": 64,
                  "description": "The platform the records are for; empty for records that cover no single platform."
                },
                "records": {
                  "type": "integer",
                  "minimum": 1,
                  "description": "How many records carry this kind, dry runs included."
                },
                "latestTs": {
                  "type": "string",
                  "format": "date-time",
                  "description": "The newest `ts` among them."
                }
              }
            }
          },
          "truncated": {
            "type": "boolean",
            "description": "True when more kinds existed than were answered."
          }
        }
      }
    }
  }
};

export default RunRecordSchema;
