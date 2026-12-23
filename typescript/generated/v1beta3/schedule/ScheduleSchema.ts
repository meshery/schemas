/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ScheduleSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Schedule",
    "description": "OpenAPI schema for organization schedules. A schedule is a job: an action\nwith a typed target and parameters, a due time, an optional recurrence in\nan IANA timezone, a retry budget and a status. Schedules belong to an\norganization and may be linked to a workspace. The action is one of the\nschedulable commands of the posting client (`ScheduleAction`), and\n`params` has a typed layout (`ScheduleParamsPayload` on writes,\n`ScheduleParams` on reads): the profile, the platform, the driver mode,\nand the action's own arguments (`args`, a per-action whitelist).\n`params.rowNumber`, the schedule's activity number, is\nassigned by the server in the create transaction, unique among the\nlive schedules of the organization, and never written by a client.\nWorkers take a schedule through the generic `claim` construct, with\n`resourceType` `schedule` on `POST /api/claims`; there is one claim\npath and no schedule-specific claim route. The race between workers is\ndecided server-side in a single statement, only the holder renews, and\na claim past its `expiresAt` is stale so the schedule is claimable\nagain. Taking a schedule's claim sets its `status` to `running` in the\nsame statement. A schedule whose `status` is `cancelled` is never\nclaimed (409). Releasing a schedule's claim records the run's outcome\non the schedule in the same transaction: `lastRunAt` becomes the\nrelease time, `lastError` the claim's `outcomeError`, `lastOutcome` the\nclaim's `outcome` and `lastOutcomeEventId` its `outcomeEventId`; a\n`failed` outcome with retries left increments `retryCount`, sets\n`status` `retrying` and makes the schedule due again after\n`retryDelayMinutes`. Any other outcome (`completed`, `cancelled`, or\n`failed` with no retries left) resets `retryCount`; a recurring\nschedule then returns to `status` `scheduled` with `nextRunAt` at its\nnext occurrence, and a run-once schedule takes the outcome as its\n`status` with no `nextRunAt`. A schedule cancelled while its claim was\nheld stays `cancelled` with no `nextRunAt` whatever the outcome.\nCancelling is a state change, never a delete: `status` `cancelled` on\n`PUT /api/schedules/{scheduleId}`. Deleting a schedule expires its live\nclaim. Pausing has two server scopes, the organization-wide pause\nand a per-schedule pause; a schedule is claimed only when neither says\npaused. Pause state is data, never a path: a schedule is paused or\nresumed with `paused` on `PUT /api/schedules/{scheduleId}`, and the\norganization-wide pause is the `schedulePause` organization preference\n(v1beta2 organization), written alone through updateOrgSchedulePause.\nThe organization-wide stop is `v1beta3/schedule_stop`. Supersedes the\nper-user `/user/schedules` routes of v1beta2, which remain as a\ndeprecated alias. The contract is docs/schedule-contract.md.\nOrganization scope: every operation acts only in the organization the\nsession resolved to (X-Current-Orgid, then the user's selected\norganization), and only when the caller is a live member of it. A\ncaller who is not a member receives the same 404 as an unknown id, so\nthe existence of another organization's schedules is never disclosed.\nAuthorization: each operation requires one permission key in that\norganization (Workflow Management / Schedules: View Schedules for the\nreads, Create schedule, Edit schedule and Delete schedule for the\nwrites); a write that moves a schedule into `status` `cancelled` also\nrequires Cancel schedule, and a write that creates or arms a `watch`\nwhose `platform` is `reddit`, `all` or omitted requires Read Reddit (Workflow\nManagement / Platforms, scope `platforms:read`). A caller without the\nkey receives a 403 before any row is read.\n",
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
      "description": "Operations related to organization schedules."
    }
  ],
  "paths": {
    "/api/schedules": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "List schedules",
        "operationId": "listSchedules",
        "x-mcp": {
          "expose": true,
          "title": "List schedules",
          "scope": "schedule:read",
          "description": "Read-only. Returns a paginated list of the schedules in the organization of the authenticated session, optionally filtered by workspace or status. If a worker currently holds a schedule, that entry includes the live claim, which names the connection (typically a desktop app install) that is running it."
        },
        "description": "Returns a paginated list of the schedules in the organization of the\nauthenticated session, optionally filtered by workspace or status. Each\nschedule carries its live claim, when one is held. The live claim names\nthe connection (typically a desktop app install) that is currently\nrunning the schedule.\nOptional keyset paging (`cursor` and `limit`, docs/http-api-design.md)\norders rows by `updatedAt DESC, id DESC` and returns `nextCursor`;\nomitting both keeps offset paging unchanged. Combining `cursor` or\n`limit` with `page`, `pageSize`, or `order` answers 400.\n",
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
            "description": "Number of items per page.",
            "schema": {
              "type": "integer",
              "minimum": 1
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
            "description": "Most rows a cursor-paged list returns in one page, 1 to 500; 100 when omitted. A page can hold fewer rows than the limit and still have a `nextCursor`; only a null `nextCursor` ends the list.",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 500,
              "default": 100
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
            "name": "workspaceId",
            "in": "query",
            "required": false,
            "description": "Only schedules linked to this workspace.",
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
            "name": "status",
            "in": "query",
            "required": false,
            "description": "Only schedules in this status.",
            "schema": {
              "type": "string",
              "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
              "enum": [
                "pending",
                "scheduled",
                "assigned",
                "claimed",
                "running",
                "retrying",
                "completed",
                "failed",
                "cancelled"
              ],
              "x-enum-varnames": [
                "Pending",
                "Scheduled",
                "Assigned",
                "Claimed",
                "Running",
                "Retrying",
                "Completed",
                "Failed",
                "Cancelled"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Schedules page",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated collection of schedules.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "schedules"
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
                    "schedules": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Schedule",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Schedule Schema",
                        "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "name",
                          "action",
                          "enabled",
                          "timezone",
                          "status",
                          "retryCount",
                          "maxRetries",
                          "visibility",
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
                            "readOnly": true,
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
                            "readOnly": true,
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 2
                          },
                          "workspaceId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId,omitempty"
                            },
                            "x-order": 3
                          },
                          "createdBy": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "readOnly": true,
                            "x-go-name": "CreatedBy",
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner"
                            },
                            "x-order": 4
                          },
                          "name": {
                            "type": "string",
                            "description": "Human-readable name for the schedule.",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "name"
                            },
                            "x-order": 5
                          },
                          "action": {
                            "type": "string",
                            "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "action"
                            },
                            "x-order": 6
                          },
                          "targetType": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "target_type",
                              "json": "targetType,omitempty"
                            },
                            "x-order": 7,
                            "type": "string",
                            "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                            "pattern": "^[a-z][a-z0-9_]*$",
                            "minLength": 1,
                            "maxLength": 64
                          },
                          "targetId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "TargetID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "target_id",
                              "json": "targetId,omitempty"
                            },
                            "x-order": 8
                          },
                          "params": {
                            "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "params"
                            },
                            "x-order": 9,
                            "type": "object",
                            "required": [
                              "rowNumber"
                            ],
                            "properties": {
                              "rowNumber": {
                                "type": "integer",
                                "format": "int64",
                                "minimum": 1,
                                "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                                "x-order": 1
                              },
                              "profile": {
                                "type": "string",
                                "description": "Name of the publishing profile the action runs as.",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-order": 2
                              },
                              "platform": {
                                "x-order": 3,
                                "type": "string",
                                "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                                "enum": [
                                  "all",
                                  "bluesky",
                                  "github",
                                  "hn",
                                  "layer5",
                                  "linkedin",
                                  "meshery",
                                  "reddit",
                                  "slack",
                                  "x",
                                  "youtube",
                                  "tiktok"
                                ],
                                "x-enum-varnames": [
                                  "SchedulePlatformAll",
                                  "SchedulePlatformBluesky",
                                  "SchedulePlatformGithub",
                                  "SchedulePlatformHn",
                                  "SchedulePlatformLayer5",
                                  "SchedulePlatformLinkedin",
                                  "SchedulePlatformMeshery",
                                  "SchedulePlatformReddit",
                                  "SchedulePlatformSlack",
                                  "SchedulePlatformX",
                                  "SchedulePlatformYoutube",
                                  "SchedulePlatformTiktok"
                                ]
                              },
                              "driverMode": {
                                "x-order": 4,
                                "type": "string",
                                "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                                "enum": [
                                  "default",
                                  "extension",
                                  "extension-classic",
                                  "extension-background",
                                  "cdp",
                                  "persistent"
                                ],
                                "x-enum-varnames": [
                                  "ScheduleDriverModeDefault",
                                  "ScheduleDriverModeExtension",
                                  "ScheduleDriverModeExtensionClassic",
                                  "ScheduleDriverModeExtensionBackground",
                                  "ScheduleDriverModeCdp",
                                  "ScheduleDriverModePersistent"
                                ]
                              },
                              "args": {
                                "x-order": 5,
                                "type": "object",
                                "additionalProperties": false,
                                "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                                "properties": {
                                  "target": {
                                    "type": "string",
                                    "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "amplify": {
                                    "type": "string",
                                    "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "message": {
                                    "type": "string",
                                    "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                                    "minLength": 1,
                                    "maxLength": 10000
                                  },
                                  "page": {
                                    "type": "string",
                                    "description": "The page `invite` invites connections to follow.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "source": {
                                    "type": "string",
                                    "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                                    "minLength": 1,
                                    "maxLength": 255
                                  },
                                  "limit": {
                                    "type": "integer",
                                    "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                                    "minimum": 0
                                  },
                                  "olderThan": {
                                    "type": "integer",
                                    "description": "For `withdraw`, the age in days an invitation must exceed.",
                                    "minimum": 0
                                  },
                                  "lookback": {
                                    "type": "integer",
                                    "description": "For `analytics`, how many days back to collect.",
                                    "minimum": 0
                                  },
                                  "sample": {
                                    "type": "integer",
                                    "description": "How many roster entries `connect` or `reconcile` samples.",
                                    "minimum": 0
                                  },
                                  "apply": {
                                    "type": "boolean",
                                    "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                                  },
                                  "reconcile": {
                                    "type": "boolean",
                                    "description": "For `connect`, reconcile the roster first."
                                  },
                                  "connections": {
                                    "type": "string",
                                    "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                                    "minLength": 1,
                                    "maxLength": 255,
                                    "pattern": "^[^/\\\\.][^/\\\\]*$"
                                  },
                                  "exclude": {
                                    "type": "string",
                                    "description": "Comma-separated accounts or items the run leaves alone.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "headless": {
                                    "type": "boolean",
                                    "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                                  },
                                  "verbose": {
                                    "type": "boolean",
                                    "description": "Write a detailed run log."
                                  },
                                  "query": {
                                    "type": "string",
                                    "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "subreddit": {
                                    "type": "string",
                                    "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                                    "minLength": 1,
                                    "maxLength": 255
                                  },
                                  "sort": {
                                    "type": "string",
                                    "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                                    "enum": [
                                      "top",
                                      "latest"
                                    ],
                                    "x-enum-varnames": [
                                      "ScheduleWatchSortTop",
                                      "ScheduleWatchSortLatest"
                                    ]
                                  },
                                  "window": {
                                    "type": "string",
                                    "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                                    "enum": [
                                      "hour",
                                      "day",
                                      "week",
                                      "month",
                                      "year",
                                      "all"
                                    ],
                                    "x-enum-varnames": [
                                      "ScheduleWatchWindowHour",
                                      "ScheduleWatchWindowDay",
                                      "ScheduleWatchWindowWeek",
                                      "ScheduleWatchWindowMonth",
                                      "ScheduleWatchWindowYear",
                                      "ScheduleWatchWindowAll"
                                    ]
                                  },
                                  "redditConsent": {
                                    "type": "boolean",
                                    "deprecated": true,
                                    "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                                  }
                                }
                              },
                              "heldMaxRetries": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                                "x-order": 6
                              }
                            }
                          },
                          "enabled": {
                            "type": "boolean",
                            "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                            "default": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "enabled"
                            },
                            "x-order": 10
                          },
                          "runAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the schedule first becomes due.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "run_at"
                            },
                            "x-order": 11
                          },
                          "nextRunAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Next time the schedule becomes due. Null when it is never due again.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "next_run"
                            },
                            "x-order": 12
                          },
                          "recurrence": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "recurrence"
                            },
                            "x-order": 13,
                            "type": "string",
                            "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                            "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                            "maxLength": 255,
                            "default": ""
                          },
                          "timezone": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "timezone"
                            },
                            "x-order": 14,
                            "type": "string",
                            "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                            "minLength": 1,
                            "maxLength": 64,
                            "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                            "default": "UTC"
                          },
                          "status": {
                            "type": "string",
                            "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                            "enum": [
                              "pending",
                              "scheduled",
                              "assigned",
                              "claimed",
                              "running",
                              "retrying",
                              "completed",
                              "failed",
                              "cancelled"
                            ],
                            "x-enum-varnames": [
                              "Pending",
                              "Scheduled",
                              "Assigned",
                              "Claimed",
                              "Running",
                              "Retrying",
                              "Completed",
                              "Failed",
                              "Cancelled"
                            ],
                            "x-oapi-codegen-extra-tags": {
                              "db": "status"
                            },
                            "x-order": 15
                          },
                          "retryCount": {
                            "type": "integer",
                            "description": "Attempts already retried for the current run.",
                            "minimum": 0,
                            "default": 0,
                            "x-oapi-codegen-extra-tags": {
                              "db": "retry_count"
                            },
                            "x-order": 16
                          },
                          "maxRetries": {
                            "type": "integer",
                            "description": "Maximum retries before the run is marked failed.",
                            "minimum": 0,
                            "default": 0,
                            "x-oapi-codegen-extra-tags": {
                              "db": "max_retries"
                            },
                            "x-order": 17
                          },
                          "retryDelayMinutes": {
                            "type": "integer",
                            "description": "Minutes to wait before a retry becomes due.",
                            "minimum": 0,
                            "default": 0,
                            "x-oapi-codegen-extra-tags": {
                              "db": "retry_delay_minutes"
                            },
                            "x-order": 18
                          },
                          "lastRunAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                            "nullable": true,
                            "readOnly": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_run"
                            },
                            "x-order": 19
                          },
                          "lastError": {
                            "type": "string",
                            "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                            "maxLength": 5000,
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_error"
                            },
                            "x-order": 20
                          },
                          "claim": {
                            "x-go-type": "*claimv1beta3.Claim",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/claim",
                              "name": "claimv1beta3"
                            },
                            "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "-",
                              "json": "claim,omitempty"
                            },
                            "x-order": 21,
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Claim Schema",
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "organizationId",
                              "resourceType",
                              "resourceId",
                              "status",
                              "claimedAt",
                              "expiresAt",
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
                              "resourceType": {
                                "type": "string",
                                "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                                "minLength": 1,
                                "maxLength": 64,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "resource_type"
                                },
                                "x-order": 3
                              },
                              "resourceId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "resource_id"
                                },
                                "x-order": 4
                              },
                              "claimantConnectionId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "ClaimantConnectionID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimant_connection_id",
                                  "json": "claimantConnectionId,omitempty"
                                },
                                "x-order": 5
                              },
                              "claimantUserId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "ClaimantUserID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimant_user_id",
                                  "json": "claimantUserId,omitempty"
                                },
                                "x-order": 6
                              },
                              "status": {
                                "type": "string",
                                "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                                "enum": [
                                  "active",
                                  "released",
                                  "expired"
                                ],
                                "x-oapi-codegen-extra-tags": {
                                  "db": "status"
                                },
                                "x-order": 7
                              },
                              "claimedAt": {
                                "description": "Time the claim was taken.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimed_at"
                                },
                                "x-order": 8,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "expiresAt": {
                                "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "expires_at"
                                },
                                "x-order": 9,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "renewedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time of the last renewal. Null until the claim is first renewed.",
                                "nullable": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "renewed_at"
                                },
                                "x-order": 10
                              },
                              "releasedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time the claim was released. Null while the claim is active or after it expired.",
                                "nullable": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "released_at"
                                },
                                "x-order": 11
                              },
                              "outcome": {
                                "type": "string",
                                "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                                "enum": [
                                  "completed",
                                  "failed",
                                  "cancelled"
                                ],
                                "x-oapi-codegen-extra-tags": {
                                  "db": "outcome",
                                  "json": "outcome,omitempty"
                                },
                                "x-order": 12
                              },
                              "outcomeError": {
                                "type": "string",
                                "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                                "maxLength": 5000,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "outcome_error",
                                  "json": "outcomeError,omitempty"
                                },
                                "x-order": 13
                              },
                              "outcomeEventId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "OutcomeEventID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "outcome_event_id",
                                  "json": "outcomeEventId,omitempty"
                                },
                                "x-order": 14
                              },
                              "releasedBy": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "ReleasedBy",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "released_by",
                                  "json": "releasedBy,omitempty"
                                },
                                "x-order": 15
                              },
                              "createdAt": {
                                "description": "Timestamp of claim creation.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at"
                                },
                                "x-order": 16,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updatedAt": {
                                "description": "Timestamp of last claim modification.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at"
                                },
                                "x-order": 17,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              }
                            }
                          },
                          "pausedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                            "nullable": true,
                            "readOnly": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "paused_at"
                            },
                            "x-order": 22
                          },
                          "pausedBy": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "paused_by",
                              "json": "pausedBy,omitempty"
                            },
                            "x-order": 23
                          },
                          "pauseReason": {
                            "type": "string",
                            "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                            "maxLength": 1000,
                            "x-oapi-codegen-extra-tags": {
                              "db": "pause_reason"
                            },
                            "x-order": 24
                          },
                          "createdAt": {
                            "description": "Timestamp of schedule creation.",
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 25,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of last schedule modification.",
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 26,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                            "nullable": true,
                            "readOnly": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at"
                            },
                            "x-order": 27
                          },
                          "posture": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "posture",
                              "json": "posture,omitempty"
                            },
                            "x-order": 28,
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "visibility": {
                            "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                            "default": "public",
                            "x-oapi-codegen-extra-tags": {
                              "db": "visibility"
                            },
                            "x-order": 29,
                            "type": "string",
                            "enum": [
                              "public",
                              "org",
                              "private"
                            ],
                            "x-enum-varnames": [
                              "ScheduleVisibilityPublic",
                              "ScheduleVisibilityOrg",
                              "ScheduleVisibilityPrivate"
                            ]
                          },
                          "dryRun": {
                            "type": "boolean",
                            "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                            "default": false,
                            "x-oapi-codegen-extra-tags": {
                              "db": "dry_run"
                            },
                            "x-order": 30
                          },
                          "createdByClient": {
                            "type": "string",
                            "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_by_client",
                              "json": "createdByClient,omitempty"
                            },
                            "x-order": 31
                          },
                          "lastOutcome": {
                            "type": "string",
                            "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                            "enum": [
                              "completed",
                              "failed",
                              "cancelled"
                            ],
                            "x-enum-varnames": [
                              "ScheduleLastOutcomeCompleted",
                              "ScheduleLastOutcomeFailed",
                              "ScheduleLastOutcomeCancelled"
                            ],
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_outcome",
                              "json": "lastOutcome,omitempty"
                            },
                            "x-order": 32
                          },
                          "lastOutcomeEventId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "LastOutcomeEventID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_outcome_event_id",
                              "json": "lastOutcomeEventId,omitempty"
                            },
                            "x-order": 33
                          }
                        }
                      },
                      "description": "Schedules included on this page of results."
                    },
                    "nextCursor": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 512,
                      "description": "Opaque keyset cursor for the next page when paged with `cursor` or `limit`. Send it back unchanged as `cursor` with the same filters; null or omitted on the last cursor page, and omitted in offset mode."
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
          "schedules"
        ],
        "summary": "Create a schedule",
        "operationId": "createSchedule",
        "x-mcp": {
          "expose": true,
          "title": "Create a schedule",
          "scope": "schedule:write",
          "description": "Creates a schedule: one action that a signed-in desktop app of the organization runs when it is due. Send `name`, `action` (`post`, `invite`, `connect`, `accept`, `withdraw`, `reconcile`, `follow`, `comment`, `analytics`, `report` or `watch`) and `params`: `profile` (required unless the action is `report`), `platform` (omit for every platform the action supports) and `args`, the action's own options; a key the action does not accept, a platform it does not run on, or `params.rowNumber` answers 400. For a one-time run leave `recurrence` empty and set `runAt`; a `runAt` of now runs as soon as a desktop app of the organization picks it up, usually within about a minute, while one is online and the organization is not paused or stopped. For a recurring run set `recurrence` (`hourly`, `daily`, `weekly`, `monthly` or `every:<minutes>`) and `timezone`. Set `dryRun` to true to rehearse the action without acting on any platform. `posture` and `visibility` are schedule fields, never args; a server that does not store them yet answers 400, so retry without them. A `post` schedule posts every approved, due queue item of its profile and platform; `targetType` and `targetId` are stored but not acted on until the desktop app supports a `content_item` target. When the organization's plan has publish approval, a write that arms a live ad-hoc engagement schedule (`follow`, `invite`, `connect`, `accept`, a `comment` with `args.message`, a `post` with `args.amplify`; not a dry run) answers 403 without the key Decide Content Item Approvals. An `Idempotency-Key` makes a retry safe: the same request returns the first result, a different one 422. A `reddit`, `all` or platformless `watch` needs `platforms:read`, else 403. The plan's SchedulesPerDay quantity reached (every create since UTC midnight counts, deleted included) answers 429. Follow a run with `getScheduleById`: `status`, `lastOutcome`, `lastError` and `lastOutcomeEventId`. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "parameters": [
          {
            "name": "Idempotency-Key",
            "in": "header",
            "required": false,
            "description": "Client-chosen key that makes a create safe to retry. The server keeps the organization, the user, the key, a hash of the request and the final response for 24 hours. Only a final response that is not a 5xx is stored. The server answers a 5xx only after it has rolled back the write; a 5xx it answers is not stored and releases the key's claim, so a retry with the same key is processed as new. A response the server has committed is final and is stored, even if a gateway in front of the server later fails the client's connection. A retry with the same key and the same request hash returns the stored response without creating anything again. A retry with the same key and a different request hash answers 422 and creates nothing. A retry with the same key that arrives while the earlier request with that key is still being processed answers 409 with the body `code` `idempotency_key_in_flight` and creates nothing. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new. Precedence: while the first request with a key is in flight, every retry with that key answers 409 whatever its body; only once the first request has finished does a retry with a different body answer 422. The in-flight claim of a request that never finished expires 24 hours after it was taken, the same TTL as the stored response; no shorter in-flight lease applies. A retry after that expiry is processed as new. Omitted, the create is not deduplicated. Use a fresh random value (a UUID) per intended create.",
            "schema": {
              "type": "string",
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
        "description": "Creates a schedule in the organization of the authenticated session,\nowned by the session user (`createdBy`). `status` accepts only\n`pending`, `scheduled` and `cancelled`; omitted, the server picks\n`scheduled` when the schedule has a due time and `pending` otherwise.\n`nextRunAt` defaults to `runAt`. A `targetId` must name a live\nresource of `targetType` in the organization, else 400. Send\n`paused: true` to create the schedule already paused. `visibility`\ndefaults to `public`. `createdByClient` is set from the access\ntoken's OAuth client; it records provenance only and decides nothing.\n`params.rowNumber` is assigned by the server in the same transaction\nas the insert: one more than the highest row number the\norganization's schedules have used, counting soft-deleted schedules,\nso concurrent creates never receive the same number. A payload that\ncarries `params.rowNumber` is refused with 400. `action`, `params`\nand the action's `args` are validated against the schedulable\ncommands (`ScheduleAction` and the `x-args-schema` and `x-platforms`\nmaps on it): an unknown action, an argument the action does not\naccept, a missing required argument, a platform the action does not\nrun on, a missing `params.profile` (unless the action is `report`),\na profile list or `all` for an action that acts as one profile, and\n`args.subreddit` or `args.window` unless `platform` is `reddit`, and\n`args.window` unless `args.sort` is `top` are each refused with 400,\nso a schedule the posting client would skip as invalid is never\nstored.\nApproval: when the organization's plan has publish approval, a write\nthat stores a live ad-hoc engagement schedule (`ScheduleAction`\n`x-ad-hoc`) with `dryRun` false is refused with 403 and nothing is\nstored unless the caller holds the Decide Content Item Approvals key;\na token's scopes narrow the key like any other, so a token whose\nscopes do not carry it does not hold it. Any write when the plan has\nno publish approval, and any dry run, is stored. The daily limit is a\nplan entitlement, not a permission: `SchedulesPerDay` is the\nmost schedules the organization may create per UTC day, counting\nevery create since UTC midnight, deleted schedules included, whoever\nmade it. At the quantity a create answers 429 for any caller, and no\nkey lifts it.\nA `watch` whose `platform` is `reddit`, `all` or omitted also needs the Read\nReddit key (scope `platforms:read`) of the writer, for every caller\nand for a dry run too; without it the write answers 403\nand nothing is stored. `args.redditConsent` is deprecated and ignored.\nThe optional `Idempotency-Key` header makes the create safe to\nretry: within 24 hours the same key with the same request hash\nreturns the first response without creating another schedule, and\nthe same key with a different request hash answers 422 and creates\nnothing. A retry with the same key that arrives while the first request\nwith that key is still being processed answers 409 and creates nothing.\nOnce the first request has finished without a 5xx, a retry receives the\nstored response; after a 5xx, a retry is processed as new.\n",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "additionalProperties": false,
                "description": "Payload for creating or updating a schedule. Contains only\nclient-settable fields; the owning `organizationId`, `createdBy`, the\nclaim, `pausedAt`, `pausedBy`, `lastRunAt`, `lastError` and the\ntimestamps are server-managed and refused as unknown fields, as are\n`createdByClient`, `lastOutcome`, `lastOutcomeEventId` and\n`params.rowNumber`. Pausing is a field, not an operation: `paused`\npauses or resumes the schedule. `status` accepts only `pending`,\n`scheduled` and `cancelled` here (otherwise 400); the other values\nare set by the server as the schedule is claimed and released.\n`expectedUpdatedAt` is a precondition, not a stored field.\n",
                "required": [
                  "name",
                  "action"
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
                      "json": "id,omitempty"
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
                    "x-oapi-codegen-extra-tags": {
                      "json": "workspaceId,omitempty"
                    }
                  },
                  "name": {
                    "type": "string",
                    "description": "Human-readable name for the schedule.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "action": {
                    "type": "string",
                    "description": "The command the posting client runs when it holds the schedule's\nclaim: one of its schedulable commands. Commands that are not here\n(unfollow, find, star, send, session checks, sign-in) cannot be\nscheduled. Three maps keyed by action carry the rest of the\ncontract as data: `x-args-schema` names the component schema of the\naction's `args` (the keys it accepts, their types and the ones it\nrequires), `x-platforms` lists the platforms it may run on (`all`\namong them where it may run on every platform it supports), and\n`x-multi-profile` lists the actions whose `params.profile` may be a\ncomma-separated list or `all`; every other action acts as one\nprofile. `x-ad-hoc` marks the ad-hoc engagement schedules, the ones\nthat act on an audience the person did not queue content for: an\naction mapped to an empty list is always ad-hoc, and an action mapped\nto argument names is ad-hoc when `args` carries any of them. A server\nvalidates a write against these maps, and a live ad-hoc write (not a dry\nrun) follows the approval rule (createSchedule).\n",
                    "enum": [
                      "post",
                      "invite",
                      "connect",
                      "accept",
                      "withdraw",
                      "reconcile",
                      "follow",
                      "comment",
                      "analytics",
                      "report",
                      "watch"
                    ],
                    "x-enum-varnames": [
                      "ScheduleActionPost",
                      "ScheduleActionInvite",
                      "ScheduleActionConnect",
                      "ScheduleActionAccept",
                      "ScheduleActionWithdraw",
                      "ScheduleActionReconcile",
                      "ScheduleActionFollow",
                      "ScheduleActionComment",
                      "ScheduleActionAnalytics",
                      "ScheduleActionReport",
                      "ScheduleActionWatch"
                    ],
                    "x-enumDescriptions": {
                      "post": "Post the queue - every approved, due content item of the profile and platform - or, with `args.amplify`, amplify one URL.",
                      "invite": "Invite connections to follow a page (`args.page`).",
                      "connect": "Connect with suggested people.",
                      "accept": "Accept pending invitations.",
                      "withdraw": "Withdraw sent invitations older than `args.olderThan` days; without `args.apply` it only previews.",
                      "reconcile": "Reconcile the connection roster; without `args.apply` it only reports.",
                      "follow": "Follow the accounts `args.target` names.",
                      "comment": "Comment on a post - the queued comment item, or `args.message` on `args.target`.",
                      "analytics": "Collect analytics for the profile.",
                      "report": "Build the activity report.",
                      "watch": "Search for the keywords `args.query` as one profile and keep what each run finds; on a `reddit`, `all` or no-platform watch, creating, arming or claiming it needs the Read Reddit key (scope `platforms:read`)."
                    },
                    "x-args-schema": {
                      "post": "ScheduleArgsPost",
                      "invite": "ScheduleArgsInvite",
                      "connect": "ScheduleArgsConnect",
                      "accept": "ScheduleArgsAccept",
                      "withdraw": "ScheduleArgsWithdraw",
                      "reconcile": "ScheduleArgsReconcile",
                      "follow": "ScheduleArgsFollow",
                      "comment": "ScheduleArgsComment",
                      "analytics": "ScheduleArgsAnalytics",
                      "report": "ScheduleArgsReport",
                      "watch": "ScheduleArgsWatch"
                    },
                    "x-platforms": {
                      "post": [
                        "all",
                        "bluesky",
                        "github",
                        "hn",
                        "layer5",
                        "linkedin",
                        "meshery",
                        "reddit",
                        "slack",
                        "x",
                        "youtube",
                        "tiktok"
                      ],
                      "invite": [
                        "all",
                        "linkedin"
                      ],
                      "connect": [
                        "all",
                        "linkedin"
                      ],
                      "accept": [
                        "all",
                        "linkedin"
                      ],
                      "withdraw": [
                        "all",
                        "linkedin"
                      ],
                      "reconcile": [
                        "all",
                        "linkedin"
                      ],
                      "follow": [
                        "all",
                        "bluesky",
                        "github",
                        "x"
                      ],
                      "comment": [
                        "all",
                        "bluesky",
                        "linkedin",
                        "reddit"
                      ],
                      "analytics": [
                        "all",
                        "bluesky",
                        "github",
                        "linkedin",
                        "x",
                        "youtube"
                      ],
                      "report": [
                        "all"
                      ],
                      "watch": [
                        "all",
                        "bluesky",
                        "github",
                        "reddit"
                      ]
                    },
                    "x-multi-profile": [
                      "post",
                      "invite",
                      "accept",
                      "follow",
                      "comment",
                      "analytics",
                      "report"
                    ],
                    "x-ad-hoc": {
                      "follow": [],
                      "invite": [],
                      "connect": [],
                      "accept": [],
                      "post": [
                        "amplify"
                      ],
                      "comment": [
                        "message"
                      ]
                    }
                  },
                  "targetType": {
                    "description": "Type of the resource the schedule acts on (`content_item` or\n`profile` where the server serves them). Stored and checked, but\nthe posting client does not act on it yet: a `post` schedule\nposts every approved, due queue item of its profile and platform\nuntil the client supports a `content_item` target.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "targetType,omitempty"
                    },
                    "type": "string",
                    "pattern": "^[a-z][a-z0-9_]*$",
                    "minLength": 1,
                    "maxLength": 64
                  },
                  "targetId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "TargetID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "targetId,omitempty"
                    }
                  },
                  "params": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "Client-settable schedule parameters. Sent on a write, it replaces the\nstored parameters as a whole, except `rowNumber`, which the server\nassigns on create and keeps on every update; a payload that carries\n`rowNumber` is refused with 400, as is any other key not listed here.\n`profile` is required unless the action is `report`, and the server\nchecks `platform` and `args` against the action (`ScheduleAction`).\n`args.subreddit` and `args.window` are refused with 400 unless\n`platform` is `reddit`: the posting client refuses them on a Bluesky\nor GitHub leg before it searches, so a watch on those platforms would\nnever run, and one on `all` (or with no platform) would read only\nReddit and fail its other legs on every run.\n",
                    "not": {
                      "required": [
                        "args"
                      ],
                      "properties": {
                        "platform": {
                          "not": {
                            "enum": [
                              "reddit"
                            ]
                          }
                        },
                        "args": {
                          "anyOf": [
                            {
                              "required": [
                                "subreddit"
                              ]
                            },
                            {
                              "required": [
                                "window"
                              ]
                            }
                          ]
                        }
                      }
                    },
                    "properties": {
                      "profile": {
                        "type": "string",
                        "description": "Name of the publishing profile the action runs as. A\ncomma-separated list or `all` is accepted only for the actions in\n`x-multi-profile` on `ScheduleAction`. Required unless the action\nis `report`.\n",
                        "minLength": 1,
                        "maxLength": 255,
                        "x-order": 1
                      },
                      "platform": {
                        "x-order": 2,
                        "type": "string",
                        "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                        "enum": [
                          "all",
                          "bluesky",
                          "github",
                          "hn",
                          "layer5",
                          "linkedin",
                          "meshery",
                          "reddit",
                          "slack",
                          "x",
                          "youtube",
                          "tiktok"
                        ],
                        "x-enum-varnames": [
                          "SchedulePlatformAll",
                          "SchedulePlatformBluesky",
                          "SchedulePlatformGithub",
                          "SchedulePlatformHn",
                          "SchedulePlatformLayer5",
                          "SchedulePlatformLinkedin",
                          "SchedulePlatformMeshery",
                          "SchedulePlatformReddit",
                          "SchedulePlatformSlack",
                          "SchedulePlatformX",
                          "SchedulePlatformYoutube",
                          "SchedulePlatformTiktok"
                        ]
                      },
                      "driverMode": {
                        "x-order": 3,
                        "type": "string",
                        "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                        "enum": [
                          "default",
                          "extension",
                          "extension-classic",
                          "extension-background",
                          "cdp",
                          "persistent"
                        ],
                        "x-enum-varnames": [
                          "ScheduleDriverModeDefault",
                          "ScheduleDriverModeExtension",
                          "ScheduleDriverModeExtensionClassic",
                          "ScheduleDriverModeExtensionBackground",
                          "ScheduleDriverModeCdp",
                          "ScheduleDriverModePersistent"
                        ]
                      },
                      "args": {
                        "x-order": 4,
                        "type": "object",
                        "additionalProperties": false,
                        "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                        "properties": {
                          "target": {
                            "type": "string",
                            "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "amplify": {
                            "type": "string",
                            "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "message": {
                            "type": "string",
                            "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                            "minLength": 1,
                            "maxLength": 10000
                          },
                          "page": {
                            "type": "string",
                            "description": "The page `invite` invites connections to follow.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "source": {
                            "type": "string",
                            "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "limit": {
                            "type": "integer",
                            "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                            "minimum": 0
                          },
                          "olderThan": {
                            "type": "integer",
                            "description": "For `withdraw`, the age in days an invitation must exceed.",
                            "minimum": 0
                          },
                          "lookback": {
                            "type": "integer",
                            "description": "For `analytics`, how many days back to collect.",
                            "minimum": 0
                          },
                          "sample": {
                            "type": "integer",
                            "description": "How many roster entries `connect` or `reconcile` samples.",
                            "minimum": 0
                          },
                          "apply": {
                            "type": "boolean",
                            "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                          },
                          "reconcile": {
                            "type": "boolean",
                            "description": "For `connect`, reconcile the roster first."
                          },
                          "connections": {
                            "type": "string",
                            "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "pattern": "^[^/\\\\.][^/\\\\]*$"
                          },
                          "exclude": {
                            "type": "string",
                            "description": "Comma-separated accounts or items the run leaves alone.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "headless": {
                            "type": "boolean",
                            "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                          },
                          "verbose": {
                            "type": "boolean",
                            "description": "Write a detailed run log."
                          },
                          "query": {
                            "type": "string",
                            "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "subreddit": {
                            "type": "string",
                            "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "sort": {
                            "type": "string",
                            "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                            "enum": [
                              "top",
                              "latest"
                            ],
                            "x-enum-varnames": [
                              "ScheduleWatchSortTop",
                              "ScheduleWatchSortLatest"
                            ]
                          },
                          "window": {
                            "type": "string",
                            "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                            "enum": [
                              "hour",
                              "day",
                              "week",
                              "month",
                              "year",
                              "all"
                            ],
                            "x-enum-varnames": [
                              "ScheduleWatchWindowHour",
                              "ScheduleWatchWindowDay",
                              "ScheduleWatchWindowWeek",
                              "ScheduleWatchWindowMonth",
                              "ScheduleWatchWindowYear",
                              "ScheduleWatchWindowAll"
                            ]
                          },
                          "redditConsent": {
                            "type": "boolean",
                            "deprecated": true,
                            "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                          }
                        }
                      },
                      "heldMaxRetries": {
                        "type": "integer",
                        "minimum": 0,
                        "description": "Bookkeeping of the posting client: the schedule's own\n`maxRetries` while the client raised it for one retry its Posture\ngranted. Written and removed by that client only; other clients\nleave it out.\n",
                        "x-order": 5
                      }
                    }
                  },
                  "dryRun": {
                    "type": "boolean",
                    "description": "`true` makes every run a rehearsal: the posting client walks the\naction without acting on any platform and records nothing as\ndone, then releases the claim with the rehearsal's outcome and\nevent. Omitted on create it is false; omitted on update it is\nkept. A dry-run schedule is never held by the approval rule.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "dryRun,omitempty"
                    }
                  },
                  "expectedUpdatedAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Precondition for an update: the `updatedAt` the schedule carried\nwhen it was last read. When it no longer equals the stored\n`updatedAt` the update is refused with 412 and nothing is\nwritten. Ignored on create.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "expectedUpdatedAt,omitempty"
                    }
                  },
                  "enabled": {
                    "type": "boolean",
                    "description": "Whether the schedule is eligible to run.",
                    "default": true
                  },
                  "runAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time the schedule first becomes due.",
                    "nullable": true,
                    "x-go-type": "core.NullTime",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    }
                  },
                  "nextRunAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Next time the schedule becomes due. Omitted on create, it defaults to `runAt`; omitted on update, it is kept. Send null for never due again.",
                    "nullable": true,
                    "x-go-type": "core.NullTime",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    }
                  },
                  "recurrence": {
                    "type": "string",
                    "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                    "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                    "maxLength": 255,
                    "default": ""
                  },
                  "timezone": {
                    "type": "string",
                    "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                    "minLength": 1,
                    "maxLength": 64,
                    "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                    "default": "UTC"
                  },
                  "status": {
                    "type": "string",
                    "description": "The statuses a client may write. `pending` and `scheduled` arm the\nschedule; `cancelled` ends it without deleting it (moving a schedule\ninto `cancelled` needs the Cancel schedule key). Every other\n`ScheduleStatus` value is set by the server as the schedule is\nclaimed and released.\n",
                    "enum": [
                      "pending",
                      "scheduled",
                      "cancelled"
                    ],
                    "x-enum-varnames": [
                      "ScheduleWritableStatusPending",
                      "ScheduleWritableStatusScheduled",
                      "ScheduleWritableStatusCancelled"
                    ]
                  },
                  "retryCount": {
                    "type": "integer",
                    "description": "Retries used so far for the current run, for example 0 to re-arm a schedule. Omitted on update, it is kept.",
                    "minimum": 0
                  },
                  "maxRetries": {
                    "type": "integer",
                    "description": "Maximum retries before the run is marked failed.",
                    "minimum": 0,
                    "default": 0
                  },
                  "retryDelayMinutes": {
                    "type": "integer",
                    "description": "Minutes to wait before a retry becomes due.",
                    "minimum": 0,
                    "default": 0
                  },
                  "paused": {
                    "type": "boolean",
                    "description": "`true` pauses the schedule so it is never claimed; `false`\nresumes it. Omit to leave the pause unchanged. The server records\n`pausedAt` and `pausedBy`.\n"
                  },
                  "pauseReason": {
                    "type": "string",
                    "description": "Reason for pausing; stored only while `paused` is true and cleared on resume.",
                    "maxLength": 1000
                  },
                  "posture": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "description": "Optional Posture this schedule runs under, resolved above\nthe profile x platform resolution and below an explicit per-run\nflag. Omit to inherit: the schedule then runs under whatever\nprofile x platform, configuration, environment, account or\ndefault resolves to, exactly as before.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "posture,omitempty"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "visibility": {
                    "description": "Visibility of the schedule: `public`, `org`, or `private`.\nDefaults to `public` on creation. Omitted on update, the existing\nvisibility is preserved.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "visibility,omitempty"
                    },
                    "type": "string",
                    "enum": [
                      "public",
                      "org",
                      "private"
                    ],
                    "x-enum-varnames": [
                      "ScheduleVisibilityPublic",
                      "ScheduleVisibilityOrg",
                      "ScheduleVisibilityPrivate"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Schedule created",
            "headers": {
              "ETag": {
                "description": "Strong entity tag of the schedule. It changes whenever the schedule changes; send it back as `If-Match` to make updateSchedule conditional.",
                "schema": {
                  "type": "string"
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Schedule Schema",
                  "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "name",
                    "action",
                    "enabled",
                    "timezone",
                    "status",
                    "retryCount",
                    "maxRetries",
                    "visibility",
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
                      "readOnly": true,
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
                      "readOnly": true,
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2
                    },
                    "workspaceId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId,omitempty"
                      },
                      "x-order": 3
                    },
                    "createdBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 4
                    },
                    "name": {
                      "type": "string",
                      "description": "Human-readable name for the schedule.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name"
                      },
                      "x-order": 5
                    },
                    "action": {
                      "type": "string",
                      "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "action"
                      },
                      "x-order": 6
                    },
                    "targetType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_type",
                        "json": "targetType,omitempty"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                      "pattern": "^[a-z][a-z0-9_]*$",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "targetId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "TargetID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_id",
                        "json": "targetId,omitempty"
                      },
                      "x-order": 8
                    },
                    "params": {
                      "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "params"
                      },
                      "x-order": 9,
                      "type": "object",
                      "required": [
                        "rowNumber"
                      ],
                      "properties": {
                        "rowNumber": {
                          "type": "integer",
                          "format": "int64",
                          "minimum": 1,
                          "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                          "x-order": 1
                        },
                        "profile": {
                          "type": "string",
                          "description": "Name of the publishing profile the action runs as.",
                          "minLength": 1,
                          "maxLength": 255,
                          "x-order": 2
                        },
                        "platform": {
                          "x-order": 3,
                          "type": "string",
                          "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                          "enum": [
                            "all",
                            "bluesky",
                            "github",
                            "hn",
                            "layer5",
                            "linkedin",
                            "meshery",
                            "reddit",
                            "slack",
                            "x",
                            "youtube",
                            "tiktok"
                          ],
                          "x-enum-varnames": [
                            "SchedulePlatformAll",
                            "SchedulePlatformBluesky",
                            "SchedulePlatformGithub",
                            "SchedulePlatformHn",
                            "SchedulePlatformLayer5",
                            "SchedulePlatformLinkedin",
                            "SchedulePlatformMeshery",
                            "SchedulePlatformReddit",
                            "SchedulePlatformSlack",
                            "SchedulePlatformX",
                            "SchedulePlatformYoutube",
                            "SchedulePlatformTiktok"
                          ]
                        },
                        "driverMode": {
                          "x-order": 4,
                          "type": "string",
                          "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                          "enum": [
                            "default",
                            "extension",
                            "extension-classic",
                            "extension-background",
                            "cdp",
                            "persistent"
                          ],
                          "x-enum-varnames": [
                            "ScheduleDriverModeDefault",
                            "ScheduleDriverModeExtension",
                            "ScheduleDriverModeExtensionClassic",
                            "ScheduleDriverModeExtensionBackground",
                            "ScheduleDriverModeCdp",
                            "ScheduleDriverModePersistent"
                          ]
                        },
                        "args": {
                          "x-order": 5,
                          "type": "object",
                          "additionalProperties": false,
                          "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                          "properties": {
                            "target": {
                              "type": "string",
                              "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "amplify": {
                              "type": "string",
                              "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "message": {
                              "type": "string",
                              "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 10000
                            },
                            "page": {
                              "type": "string",
                              "description": "The page `invite` invites connections to follow.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "source": {
                              "type": "string",
                              "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "limit": {
                              "type": "integer",
                              "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                              "minimum": 0
                            },
                            "olderThan": {
                              "type": "integer",
                              "description": "For `withdraw`, the age in days an invitation must exceed.",
                              "minimum": 0
                            },
                            "lookback": {
                              "type": "integer",
                              "description": "For `analytics`, how many days back to collect.",
                              "minimum": 0
                            },
                            "sample": {
                              "type": "integer",
                              "description": "How many roster entries `connect` or `reconcile` samples.",
                              "minimum": 0
                            },
                            "apply": {
                              "type": "boolean",
                              "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                            },
                            "reconcile": {
                              "type": "boolean",
                              "description": "For `connect`, reconcile the roster first."
                            },
                            "connections": {
                              "type": "string",
                              "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                              "minLength": 1,
                              "maxLength": 255,
                              "pattern": "^[^/\\\\.][^/\\\\]*$"
                            },
                            "exclude": {
                              "type": "string",
                              "description": "Comma-separated accounts or items the run leaves alone.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "headless": {
                              "type": "boolean",
                              "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                            },
                            "verbose": {
                              "type": "boolean",
                              "description": "Write a detailed run log."
                            },
                            "query": {
                              "type": "string",
                              "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "subreddit": {
                              "type": "string",
                              "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "sort": {
                              "type": "string",
                              "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                              "enum": [
                                "top",
                                "latest"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchSortTop",
                                "ScheduleWatchSortLatest"
                              ]
                            },
                            "window": {
                              "type": "string",
                              "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                              "enum": [
                                "hour",
                                "day",
                                "week",
                                "month",
                                "year",
                                "all"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchWindowHour",
                                "ScheduleWatchWindowDay",
                                "ScheduleWatchWindowWeek",
                                "ScheduleWatchWindowMonth",
                                "ScheduleWatchWindowYear",
                                "ScheduleWatchWindowAll"
                              ]
                            },
                            "redditConsent": {
                              "type": "boolean",
                              "deprecated": true,
                              "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                            }
                          }
                        },
                        "heldMaxRetries": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                          "x-order": 6
                        }
                      }
                    },
                    "enabled": {
                      "type": "boolean",
                      "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                      "default": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "enabled"
                      },
                      "x-order": 10
                    },
                    "runAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule first becomes due.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "run_at"
                      },
                      "x-order": 11
                    },
                    "nextRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Next time the schedule becomes due. Null when it is never due again.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "next_run"
                      },
                      "x-order": 12
                    },
                    "recurrence": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "recurrence"
                      },
                      "x-order": 13,
                      "type": "string",
                      "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                      "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                      "maxLength": 255,
                      "default": ""
                    },
                    "timezone": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "timezone"
                      },
                      "x-order": 14,
                      "type": "string",
                      "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                      "default": "UTC"
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                      "enum": [
                        "pending",
                        "scheduled",
                        "assigned",
                        "claimed",
                        "running",
                        "retrying",
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "Pending",
                        "Scheduled",
                        "Assigned",
                        "Claimed",
                        "Running",
                        "Retrying",
                        "Completed",
                        "Failed",
                        "Cancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 15
                    },
                    "retryCount": {
                      "type": "integer",
                      "description": "Attempts already retried for the current run.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_count"
                      },
                      "x-order": 16
                    },
                    "maxRetries": {
                      "type": "integer",
                      "description": "Maximum retries before the run is marked failed.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "max_retries"
                      },
                      "x-order": 17
                    },
                    "retryDelayMinutes": {
                      "type": "integer",
                      "description": "Minutes to wait before a retry becomes due.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_delay_minutes"
                      },
                      "x-order": 18
                    },
                    "lastRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_run"
                      },
                      "x-order": 19
                    },
                    "lastError": {
                      "type": "string",
                      "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                      "maxLength": 5000,
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_error"
                      },
                      "x-order": 20
                    },
                    "claim": {
                      "x-go-type": "*claimv1beta3.Claim",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/claim",
                        "name": "claimv1beta3"
                      },
                      "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "claim,omitempty"
                      },
                      "x-order": 21,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Claim Schema",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "organizationId",
                        "resourceType",
                        "resourceId",
                        "status",
                        "claimedAt",
                        "expiresAt",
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
                        "resourceType": {
                          "type": "string",
                          "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                          "minLength": 1,
                          "maxLength": 64,
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_type"
                          },
                          "x-order": 3
                        },
                        "resourceId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_id"
                          },
                          "x-order": 4
                        },
                        "claimantConnectionId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantConnectionID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_connection_id",
                            "json": "claimantConnectionId,omitempty"
                          },
                          "x-order": 5
                        },
                        "claimantUserId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantUserID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_user_id",
                            "json": "claimantUserId,omitempty"
                          },
                          "x-order": 6
                        },
                        "status": {
                          "type": "string",
                          "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                          "enum": [
                            "active",
                            "released",
                            "expired"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "status"
                          },
                          "x-order": 7
                        },
                        "claimedAt": {
                          "description": "Time the claim was taken.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimed_at"
                          },
                          "x-order": 8,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "expiresAt": {
                          "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "expires_at"
                          },
                          "x-order": 9,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "renewedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time of the last renewal. Null until the claim is first renewed.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "renewed_at"
                          },
                          "x-order": 10
                        },
                        "releasedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the claim was released. Null while the claim is active or after it expired.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_at"
                          },
                          "x-order": 11
                        },
                        "outcome": {
                          "type": "string",
                          "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                          "enum": [
                            "completed",
                            "failed",
                            "cancelled"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome",
                            "json": "outcome,omitempty"
                          },
                          "x-order": 12
                        },
                        "outcomeError": {
                          "type": "string",
                          "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                          "maxLength": 5000,
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_error",
                            "json": "outcomeError,omitempty"
                          },
                          "x-order": 13
                        },
                        "outcomeEventId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OutcomeEventID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_event_id",
                            "json": "outcomeEventId,omitempty"
                          },
                          "x-order": 14
                        },
                        "releasedBy": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ReleasedBy",
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_by",
                            "json": "releasedBy,omitempty"
                          },
                          "x-order": 15
                        },
                        "createdAt": {
                          "description": "Timestamp of claim creation.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at"
                          },
                          "x-order": 16,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "updatedAt": {
                          "description": "Timestamp of last claim modification.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at"
                          },
                          "x-order": 17,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      }
                    },
                    "pausedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_at"
                      },
                      "x-order": 22
                    },
                    "pausedBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_by",
                        "json": "pausedBy,omitempty"
                      },
                      "x-order": 23
                    },
                    "pauseReason": {
                      "type": "string",
                      "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                      "maxLength": 1000,
                      "x-oapi-codegen-extra-tags": {
                        "db": "pause_reason"
                      },
                      "x-order": 24
                    },
                    "createdAt": {
                      "description": "Timestamp of schedule creation.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 25,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last schedule modification.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 26,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at"
                      },
                      "x-order": 27
                    },
                    "posture": {
                      "x-go-type": "*posturev1beta3.Posture",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/posture",
                        "name": "posturev1beta3"
                      },
                      "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "posture",
                        "json": "posture,omitempty"
                      },
                      "x-order": 28,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Posture Schema",
                      "type": "string",
                      "enum": [
                        "cautious",
                        "standard",
                        "brisk"
                      ]
                    },
                    "visibility": {
                      "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                      "default": "public",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility"
                      },
                      "x-order": 29,
                      "type": "string",
                      "enum": [
                        "public",
                        "org",
                        "private"
                      ],
                      "x-enum-varnames": [
                        "ScheduleVisibilityPublic",
                        "ScheduleVisibilityOrg",
                        "ScheduleVisibilityPrivate"
                      ]
                    },
                    "dryRun": {
                      "type": "boolean",
                      "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                      "default": false,
                      "x-oapi-codegen-extra-tags": {
                        "db": "dry_run"
                      },
                      "x-order": 30
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 31
                    },
                    "lastOutcome": {
                      "type": "string",
                      "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                      "enum": [
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "ScheduleLastOutcomeCompleted",
                        "ScheduleLastOutcomeFailed",
                        "ScheduleLastOutcomeCancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome",
                        "json": "lastOutcome,omitempty"
                      },
                      "x-order": 32
                    },
                    "lastOutcomeEventId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "LastOutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome_event_id",
                        "json": "lastOutcomeEventId,omitempty"
                      },
                      "x-order": 33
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
            "description": "Forbidden - the caller lacks the Create schedule key; or the plan has publish approval and the write arms a live ad-hoc engagement schedule (`dryRun` false) for a caller without the Decide Content Item Approvals key (narrowed by a token's scopes); or a `watch` on `reddit`, `all` or no platform needs the Read Reddit key the caller lacks. Nothing is stored. When the organization's plan does not list `SchedulesPerDay`, the refusal is a plan miss: a `MeshkitError` body that carries `planRequirement`.",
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
              },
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
            "description": "Conflict on create. The body's `code` says which: `idempotency_key_in_flight` is a retry whose first request with the same Idempotency-Key is still being processed (once it has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new), and `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing is created in either case.\n",
            "content": {
              "application/json": {
                "schema": {
                  "oneOf": [
                    {
                      "type": "object",
                      "description": "A retry whose Idempotency-Key is still in flight. Nothing was created by this request. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new.",
                      "required": [
                        "code",
                        "message"
                      ],
                      "additionalProperties": false,
                      "properties": {
                        "code": {
                          "type": "string",
                          "description": "Machine-readable reason. Always `idempotency_key_in_flight` for this body.",
                          "enum": [
                            "idempotency_key_in_flight"
                          ]
                        },
                        "message": {
                          "type": "string",
                          "minLength": 1,
                          "description": "The sentence the caller is shown."
                        }
                      }
                    },
                    {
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
                  ]
                }
              }
            }
          },
          "422": {
            "description": "Unprocessable - the Idempotency-Key was already used with a different request body",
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
    "/api/schedules/{scheduleId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "Get a schedule by ID",
        "operationId": "getScheduleById",
        "x-mcp": {
          "expose": true,
          "title": "Get a schedule by ID",
          "scope": "schedule:read",
          "description": "Read-only. Returns the schedule in the organization of the authenticated session. If a worker currently holds it, the result includes the live claim, which names the connection (typically a desktop app install) that is running it."
        },
        "description": "Returns the schedule with its live claim, when one is held, and its\nentity tag in the `ETag` header.\n",
        "parameters": [
          {
            "name": "scheduleId",
            "in": "path",
            "description": "Schedule ID",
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
            "description": "Schedule response",
            "headers": {
              "ETag": {
                "description": "Strong entity tag of the schedule. It changes whenever the schedule changes; send it back as `If-Match` to make updateSchedule conditional.",
                "schema": {
                  "type": "string"
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Schedule Schema",
                  "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "name",
                    "action",
                    "enabled",
                    "timezone",
                    "status",
                    "retryCount",
                    "maxRetries",
                    "visibility",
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
                      "readOnly": true,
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
                      "readOnly": true,
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2
                    },
                    "workspaceId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId,omitempty"
                      },
                      "x-order": 3
                    },
                    "createdBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 4
                    },
                    "name": {
                      "type": "string",
                      "description": "Human-readable name for the schedule.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name"
                      },
                      "x-order": 5
                    },
                    "action": {
                      "type": "string",
                      "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "action"
                      },
                      "x-order": 6
                    },
                    "targetType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_type",
                        "json": "targetType,omitempty"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                      "pattern": "^[a-z][a-z0-9_]*$",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "targetId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "TargetID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_id",
                        "json": "targetId,omitempty"
                      },
                      "x-order": 8
                    },
                    "params": {
                      "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "params"
                      },
                      "x-order": 9,
                      "type": "object",
                      "required": [
                        "rowNumber"
                      ],
                      "properties": {
                        "rowNumber": {
                          "type": "integer",
                          "format": "int64",
                          "minimum": 1,
                          "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                          "x-order": 1
                        },
                        "profile": {
                          "type": "string",
                          "description": "Name of the publishing profile the action runs as.",
                          "minLength": 1,
                          "maxLength": 255,
                          "x-order": 2
                        },
                        "platform": {
                          "x-order": 3,
                          "type": "string",
                          "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                          "enum": [
                            "all",
                            "bluesky",
                            "github",
                            "hn",
                            "layer5",
                            "linkedin",
                            "meshery",
                            "reddit",
                            "slack",
                            "x",
                            "youtube",
                            "tiktok"
                          ],
                          "x-enum-varnames": [
                            "SchedulePlatformAll",
                            "SchedulePlatformBluesky",
                            "SchedulePlatformGithub",
                            "SchedulePlatformHn",
                            "SchedulePlatformLayer5",
                            "SchedulePlatformLinkedin",
                            "SchedulePlatformMeshery",
                            "SchedulePlatformReddit",
                            "SchedulePlatformSlack",
                            "SchedulePlatformX",
                            "SchedulePlatformYoutube",
                            "SchedulePlatformTiktok"
                          ]
                        },
                        "driverMode": {
                          "x-order": 4,
                          "type": "string",
                          "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                          "enum": [
                            "default",
                            "extension",
                            "extension-classic",
                            "extension-background",
                            "cdp",
                            "persistent"
                          ],
                          "x-enum-varnames": [
                            "ScheduleDriverModeDefault",
                            "ScheduleDriverModeExtension",
                            "ScheduleDriverModeExtensionClassic",
                            "ScheduleDriverModeExtensionBackground",
                            "ScheduleDriverModeCdp",
                            "ScheduleDriverModePersistent"
                          ]
                        },
                        "args": {
                          "x-order": 5,
                          "type": "object",
                          "additionalProperties": false,
                          "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                          "properties": {
                            "target": {
                              "type": "string",
                              "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "amplify": {
                              "type": "string",
                              "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "message": {
                              "type": "string",
                              "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 10000
                            },
                            "page": {
                              "type": "string",
                              "description": "The page `invite` invites connections to follow.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "source": {
                              "type": "string",
                              "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "limit": {
                              "type": "integer",
                              "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                              "minimum": 0
                            },
                            "olderThan": {
                              "type": "integer",
                              "description": "For `withdraw`, the age in days an invitation must exceed.",
                              "minimum": 0
                            },
                            "lookback": {
                              "type": "integer",
                              "description": "For `analytics`, how many days back to collect.",
                              "minimum": 0
                            },
                            "sample": {
                              "type": "integer",
                              "description": "How many roster entries `connect` or `reconcile` samples.",
                              "minimum": 0
                            },
                            "apply": {
                              "type": "boolean",
                              "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                            },
                            "reconcile": {
                              "type": "boolean",
                              "description": "For `connect`, reconcile the roster first."
                            },
                            "connections": {
                              "type": "string",
                              "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                              "minLength": 1,
                              "maxLength": 255,
                              "pattern": "^[^/\\\\.][^/\\\\]*$"
                            },
                            "exclude": {
                              "type": "string",
                              "description": "Comma-separated accounts or items the run leaves alone.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "headless": {
                              "type": "boolean",
                              "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                            },
                            "verbose": {
                              "type": "boolean",
                              "description": "Write a detailed run log."
                            },
                            "query": {
                              "type": "string",
                              "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "subreddit": {
                              "type": "string",
                              "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "sort": {
                              "type": "string",
                              "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                              "enum": [
                                "top",
                                "latest"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchSortTop",
                                "ScheduleWatchSortLatest"
                              ]
                            },
                            "window": {
                              "type": "string",
                              "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                              "enum": [
                                "hour",
                                "day",
                                "week",
                                "month",
                                "year",
                                "all"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchWindowHour",
                                "ScheduleWatchWindowDay",
                                "ScheduleWatchWindowWeek",
                                "ScheduleWatchWindowMonth",
                                "ScheduleWatchWindowYear",
                                "ScheduleWatchWindowAll"
                              ]
                            },
                            "redditConsent": {
                              "type": "boolean",
                              "deprecated": true,
                              "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                            }
                          }
                        },
                        "heldMaxRetries": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                          "x-order": 6
                        }
                      }
                    },
                    "enabled": {
                      "type": "boolean",
                      "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                      "default": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "enabled"
                      },
                      "x-order": 10
                    },
                    "runAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule first becomes due.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "run_at"
                      },
                      "x-order": 11
                    },
                    "nextRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Next time the schedule becomes due. Null when it is never due again.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "next_run"
                      },
                      "x-order": 12
                    },
                    "recurrence": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "recurrence"
                      },
                      "x-order": 13,
                      "type": "string",
                      "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                      "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                      "maxLength": 255,
                      "default": ""
                    },
                    "timezone": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "timezone"
                      },
                      "x-order": 14,
                      "type": "string",
                      "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                      "default": "UTC"
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                      "enum": [
                        "pending",
                        "scheduled",
                        "assigned",
                        "claimed",
                        "running",
                        "retrying",
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "Pending",
                        "Scheduled",
                        "Assigned",
                        "Claimed",
                        "Running",
                        "Retrying",
                        "Completed",
                        "Failed",
                        "Cancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 15
                    },
                    "retryCount": {
                      "type": "integer",
                      "description": "Attempts already retried for the current run.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_count"
                      },
                      "x-order": 16
                    },
                    "maxRetries": {
                      "type": "integer",
                      "description": "Maximum retries before the run is marked failed.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "max_retries"
                      },
                      "x-order": 17
                    },
                    "retryDelayMinutes": {
                      "type": "integer",
                      "description": "Minutes to wait before a retry becomes due.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_delay_minutes"
                      },
                      "x-order": 18
                    },
                    "lastRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_run"
                      },
                      "x-order": 19
                    },
                    "lastError": {
                      "type": "string",
                      "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                      "maxLength": 5000,
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_error"
                      },
                      "x-order": 20
                    },
                    "claim": {
                      "x-go-type": "*claimv1beta3.Claim",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/claim",
                        "name": "claimv1beta3"
                      },
                      "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "claim,omitempty"
                      },
                      "x-order": 21,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Claim Schema",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "organizationId",
                        "resourceType",
                        "resourceId",
                        "status",
                        "claimedAt",
                        "expiresAt",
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
                        "resourceType": {
                          "type": "string",
                          "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                          "minLength": 1,
                          "maxLength": 64,
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_type"
                          },
                          "x-order": 3
                        },
                        "resourceId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_id"
                          },
                          "x-order": 4
                        },
                        "claimantConnectionId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantConnectionID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_connection_id",
                            "json": "claimantConnectionId,omitempty"
                          },
                          "x-order": 5
                        },
                        "claimantUserId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantUserID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_user_id",
                            "json": "claimantUserId,omitempty"
                          },
                          "x-order": 6
                        },
                        "status": {
                          "type": "string",
                          "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                          "enum": [
                            "active",
                            "released",
                            "expired"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "status"
                          },
                          "x-order": 7
                        },
                        "claimedAt": {
                          "description": "Time the claim was taken.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimed_at"
                          },
                          "x-order": 8,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "expiresAt": {
                          "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "expires_at"
                          },
                          "x-order": 9,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "renewedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time of the last renewal. Null until the claim is first renewed.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "renewed_at"
                          },
                          "x-order": 10
                        },
                        "releasedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the claim was released. Null while the claim is active or after it expired.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_at"
                          },
                          "x-order": 11
                        },
                        "outcome": {
                          "type": "string",
                          "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                          "enum": [
                            "completed",
                            "failed",
                            "cancelled"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome",
                            "json": "outcome,omitempty"
                          },
                          "x-order": 12
                        },
                        "outcomeError": {
                          "type": "string",
                          "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                          "maxLength": 5000,
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_error",
                            "json": "outcomeError,omitempty"
                          },
                          "x-order": 13
                        },
                        "outcomeEventId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OutcomeEventID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_event_id",
                            "json": "outcomeEventId,omitempty"
                          },
                          "x-order": 14
                        },
                        "releasedBy": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ReleasedBy",
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_by",
                            "json": "releasedBy,omitempty"
                          },
                          "x-order": 15
                        },
                        "createdAt": {
                          "description": "Timestamp of claim creation.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at"
                          },
                          "x-order": 16,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "updatedAt": {
                          "description": "Timestamp of last claim modification.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at"
                          },
                          "x-order": 17,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      }
                    },
                    "pausedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_at"
                      },
                      "x-order": 22
                    },
                    "pausedBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_by",
                        "json": "pausedBy,omitempty"
                      },
                      "x-order": 23
                    },
                    "pauseReason": {
                      "type": "string",
                      "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                      "maxLength": 1000,
                      "x-oapi-codegen-extra-tags": {
                        "db": "pause_reason"
                      },
                      "x-order": 24
                    },
                    "createdAt": {
                      "description": "Timestamp of schedule creation.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 25,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last schedule modification.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 26,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at"
                      },
                      "x-order": 27
                    },
                    "posture": {
                      "x-go-type": "*posturev1beta3.Posture",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/posture",
                        "name": "posturev1beta3"
                      },
                      "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "posture",
                        "json": "posture,omitempty"
                      },
                      "x-order": 28,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Posture Schema",
                      "type": "string",
                      "enum": [
                        "cautious",
                        "standard",
                        "brisk"
                      ]
                    },
                    "visibility": {
                      "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                      "default": "public",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility"
                      },
                      "x-order": 29,
                      "type": "string",
                      "enum": [
                        "public",
                        "org",
                        "private"
                      ],
                      "x-enum-varnames": [
                        "ScheduleVisibilityPublic",
                        "ScheduleVisibilityOrg",
                        "ScheduleVisibilityPrivate"
                      ]
                    },
                    "dryRun": {
                      "type": "boolean",
                      "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                      "default": false,
                      "x-oapi-codegen-extra-tags": {
                        "db": "dry_run"
                      },
                      "x-order": 30
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 31
                    },
                    "lastOutcome": {
                      "type": "string",
                      "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                      "enum": [
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "ScheduleLastOutcomeCompleted",
                        "ScheduleLastOutcomeFailed",
                        "ScheduleLastOutcomeCancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome",
                        "json": "lastOutcome,omitempty"
                      },
                      "x-order": 32
                    },
                    "lastOutcomeEventId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "LastOutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome_event_id",
                        "json": "lastOutcomeEventId,omitempty"
                      },
                      "x-order": 33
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
      "put": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "Update a schedule",
        "operationId": "updateSchedule",
        "x-mcp": {
          "expose": true,
          "title": "Change, pause, cancel or re-run a schedule",
          "scope": "schedule:write",
          "destructive": true,
          "description": "Changes the schedule with the given ID. Send `name` and `action` on every call; any other field you omit keeps its stored value. Send `expectedUpdatedAt` with the `updatedAt` of your latest read: a stale value answers 412 and changes nothing. `params`, when sent, replaces the stored params as a whole, so send `profile`, `platform` and `args` together; never send `params.rowNumber`, which the server keeps (sending it answers 400). Pause or resume the schedule with `paused` (and an optional `pauseReason`). Cancel it with `status` `cancelled`: it is never claimed again, a run already in progress finishes, and it stays readable; cancelling needs the Cancel schedule permission. Run a schedule again now with `status` `scheduled`, `nextRunAt` now and `retryCount` 0; a desktop app of the organization usually picks it up within about a minute. Set `dryRun` to rehearse runs without acting on any platform. `posture` and `visibility` are schedule fields, never args; a server that does not store them yet answers 400, so retry without them. When the organization's plan has publish approval, a change that leaves an ad-hoc engagement schedule (`follow`, `invite`, `connect`, `accept`, a `comment` with `args.message`, or a `post` with `args.amplify`) that is not a dry run answers 403 unless the caller holds Decide Content Item Approvals (a token's scopes narrow it) when the write adds or re-arms engagement (it changes `action`, `params`, `dryRun`, `runAt` or `nextRunAt`, or sets `status` scheduled or pending, `paused` false or `enabled` true); a write that only cancels, pauses or disables is never refused for approval. A change that adds or re-arms a `watch` on `reddit`, `all` or no platform (the same writes) also needs the Read Reddit permission (scope `platforms:read`) and answers 403 without it. An `X-Current-Orgid` that is not a UUID answers 400."
        },
        "description": "Updates the client-settable fields present in the payload; an\nomitted optional field keeps its stored value, and `null` clears a\nnullable one (`workspaceId`, `runAt`, `nextRunAt`, and `targetType`\nwith `targetId`). `name` and `action` are sent on every update.\n`params`, when present, replaces the stored params as a whole except\n`params.rowNumber`, which the server keeps; a payload that carries\n`params.rowNumber` is refused with 400. `action`, `params` and the\naction's `args` are validated as on create. `status` accepts only\n`pending`, `scheduled` and `cancelled`. A write that moves a\nschedule into `cancelled` also requires the Cancel schedule key\n(403 otherwise, and nothing is written); it clears `nextRunAt`, the\nschedule is never claimed again while it stays cancelled, and a\nclaim already held runs to its release, which leaves the schedule\n`cancelled`. Re-arm a cancelled or finished schedule with `status`\n`scheduled` and a `nextRunAt` (and `retryCount` 0). Pause or resume\nthe schedule by setting `paused` (with an optional `pauseReason`);\nthe server then records `pausedAt` and `pausedBy`. Pausing a paused\nschedule keeps its original `pausedAt`; omitting `paused` leaves the\npause unchanged.\nA write that leaves a `watch` on `platform` `reddit`, `all` or omitted and\nadds or re-arms it also needs the Read Reddit key (scope\n`platforms:read`) of the writer, for every caller and\nfor a dry run too: it changes `action`, `params`, `dryRun`, `runAt` or\n`nextRunAt`, or sets `status` scheduled or pending, `paused` false or\n`enabled` true. Without the key it answers 403 and nothing is written.\nA write that only cancels, pauses or disables never needs it.\nApproval: when the organization's plan has publish approval, a write\nthat leaves the schedule a live ad-hoc engagement schedule with\n`dryRun` false is refused with 403 and nothing is written unless the\ncaller holds the Decide Content Item Approvals key (narrowed by a\ntoken's scopes), but\nonly when the write adds or re-arms engagement: it changes `action`,\n`params`, `dryRun`, `runAt` or `nextRunAt`, or sets `status`\nscheduled or pending, `paused` false or `enabled` true. A write that\nonly cancels (`status` cancelled, guarded by Cancel schedule), pauses\n(`paused` true) or disables (`enabled` false) is never refused for\napproval.\nTwo preconditions make the write conditional, and either may be\nsent: the optional `If-Match` header carries the entity tag the\nschedule had when it was read, and the optional `expectedUpdatedAt`\nbody field carries its `updatedAt`. When the one sent no longer\nmatches, the request is refused with 412 and nothing is written.\nWithout either the write is unconditional. A tool sends\n`expectedUpdatedAt`; `If-Match` is for HTTP clients that read the\n`ETag` header.\n",
        "parameters": [
          {
            "name": "scheduleId",
            "in": "path",
            "description": "Schedule ID",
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
            "name": "If-Match",
            "in": "header",
            "required": false,
            "description": "Entity tag of the schedule as last read, from the `ETag` header of getScheduleById, createSchedule or updateSchedule. When present the write applies only if it still matches; otherwise 412.",
            "schema": {
              "type": "string",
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
                "additionalProperties": false,
                "description": "Payload for creating or updating a schedule. Contains only\nclient-settable fields; the owning `organizationId`, `createdBy`, the\nclaim, `pausedAt`, `pausedBy`, `lastRunAt`, `lastError` and the\ntimestamps are server-managed and refused as unknown fields, as are\n`createdByClient`, `lastOutcome`, `lastOutcomeEventId` and\n`params.rowNumber`. Pausing is a field, not an operation: `paused`\npauses or resumes the schedule. `status` accepts only `pending`,\n`scheduled` and `cancelled` here (otherwise 400); the other values\nare set by the server as the schedule is claimed and released.\n`expectedUpdatedAt` is a precondition, not a stored field.\n",
                "required": [
                  "name",
                  "action"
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
                      "json": "id,omitempty"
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
                    "x-oapi-codegen-extra-tags": {
                      "json": "workspaceId,omitempty"
                    }
                  },
                  "name": {
                    "type": "string",
                    "description": "Human-readable name for the schedule.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "action": {
                    "type": "string",
                    "description": "The command the posting client runs when it holds the schedule's\nclaim: one of its schedulable commands. Commands that are not here\n(unfollow, find, star, send, session checks, sign-in) cannot be\nscheduled. Three maps keyed by action carry the rest of the\ncontract as data: `x-args-schema` names the component schema of the\naction's `args` (the keys it accepts, their types and the ones it\nrequires), `x-platforms` lists the platforms it may run on (`all`\namong them where it may run on every platform it supports), and\n`x-multi-profile` lists the actions whose `params.profile` may be a\ncomma-separated list or `all`; every other action acts as one\nprofile. `x-ad-hoc` marks the ad-hoc engagement schedules, the ones\nthat act on an audience the person did not queue content for: an\naction mapped to an empty list is always ad-hoc, and an action mapped\nto argument names is ad-hoc when `args` carries any of them. A server\nvalidates a write against these maps, and a live ad-hoc write (not a dry\nrun) follows the approval rule (createSchedule).\n",
                    "enum": [
                      "post",
                      "invite",
                      "connect",
                      "accept",
                      "withdraw",
                      "reconcile",
                      "follow",
                      "comment",
                      "analytics",
                      "report",
                      "watch"
                    ],
                    "x-enum-varnames": [
                      "ScheduleActionPost",
                      "ScheduleActionInvite",
                      "ScheduleActionConnect",
                      "ScheduleActionAccept",
                      "ScheduleActionWithdraw",
                      "ScheduleActionReconcile",
                      "ScheduleActionFollow",
                      "ScheduleActionComment",
                      "ScheduleActionAnalytics",
                      "ScheduleActionReport",
                      "ScheduleActionWatch"
                    ],
                    "x-enumDescriptions": {
                      "post": "Post the queue - every approved, due content item of the profile and platform - or, with `args.amplify`, amplify one URL.",
                      "invite": "Invite connections to follow a page (`args.page`).",
                      "connect": "Connect with suggested people.",
                      "accept": "Accept pending invitations.",
                      "withdraw": "Withdraw sent invitations older than `args.olderThan` days; without `args.apply` it only previews.",
                      "reconcile": "Reconcile the connection roster; without `args.apply` it only reports.",
                      "follow": "Follow the accounts `args.target` names.",
                      "comment": "Comment on a post - the queued comment item, or `args.message` on `args.target`.",
                      "analytics": "Collect analytics for the profile.",
                      "report": "Build the activity report.",
                      "watch": "Search for the keywords `args.query` as one profile and keep what each run finds; on a `reddit`, `all` or no-platform watch, creating, arming or claiming it needs the Read Reddit key (scope `platforms:read`)."
                    },
                    "x-args-schema": {
                      "post": "ScheduleArgsPost",
                      "invite": "ScheduleArgsInvite",
                      "connect": "ScheduleArgsConnect",
                      "accept": "ScheduleArgsAccept",
                      "withdraw": "ScheduleArgsWithdraw",
                      "reconcile": "ScheduleArgsReconcile",
                      "follow": "ScheduleArgsFollow",
                      "comment": "ScheduleArgsComment",
                      "analytics": "ScheduleArgsAnalytics",
                      "report": "ScheduleArgsReport",
                      "watch": "ScheduleArgsWatch"
                    },
                    "x-platforms": {
                      "post": [
                        "all",
                        "bluesky",
                        "github",
                        "hn",
                        "layer5",
                        "linkedin",
                        "meshery",
                        "reddit",
                        "slack",
                        "x",
                        "youtube",
                        "tiktok"
                      ],
                      "invite": [
                        "all",
                        "linkedin"
                      ],
                      "connect": [
                        "all",
                        "linkedin"
                      ],
                      "accept": [
                        "all",
                        "linkedin"
                      ],
                      "withdraw": [
                        "all",
                        "linkedin"
                      ],
                      "reconcile": [
                        "all",
                        "linkedin"
                      ],
                      "follow": [
                        "all",
                        "bluesky",
                        "github",
                        "x"
                      ],
                      "comment": [
                        "all",
                        "bluesky",
                        "linkedin",
                        "reddit"
                      ],
                      "analytics": [
                        "all",
                        "bluesky",
                        "github",
                        "linkedin",
                        "x",
                        "youtube"
                      ],
                      "report": [
                        "all"
                      ],
                      "watch": [
                        "all",
                        "bluesky",
                        "github",
                        "reddit"
                      ]
                    },
                    "x-multi-profile": [
                      "post",
                      "invite",
                      "accept",
                      "follow",
                      "comment",
                      "analytics",
                      "report"
                    ],
                    "x-ad-hoc": {
                      "follow": [],
                      "invite": [],
                      "connect": [],
                      "accept": [],
                      "post": [
                        "amplify"
                      ],
                      "comment": [
                        "message"
                      ]
                    }
                  },
                  "targetType": {
                    "description": "Type of the resource the schedule acts on (`content_item` or\n`profile` where the server serves them). Stored and checked, but\nthe posting client does not act on it yet: a `post` schedule\nposts every approved, due queue item of its profile and platform\nuntil the client supports a `content_item` target.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "targetType,omitempty"
                    },
                    "type": "string",
                    "pattern": "^[a-z][a-z0-9_]*$",
                    "minLength": 1,
                    "maxLength": 64
                  },
                  "targetId": {
                    "type": "string",
                    "format": "uuid",
                    "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                    "x-go-type": "uuid.UUID",
                    "x-go-type-import": {
                      "path": "github.com/gofrs/uuid"
                    },
                    "x-go-name": "TargetID",
                    "x-oapi-codegen-extra-tags": {
                      "json": "targetId,omitempty"
                    }
                  },
                  "params": {
                    "type": "object",
                    "additionalProperties": false,
                    "description": "Client-settable schedule parameters. Sent on a write, it replaces the\nstored parameters as a whole, except `rowNumber`, which the server\nassigns on create and keeps on every update; a payload that carries\n`rowNumber` is refused with 400, as is any other key not listed here.\n`profile` is required unless the action is `report`, and the server\nchecks `platform` and `args` against the action (`ScheduleAction`).\n`args.subreddit` and `args.window` are refused with 400 unless\n`platform` is `reddit`: the posting client refuses them on a Bluesky\nor GitHub leg before it searches, so a watch on those platforms would\nnever run, and one on `all` (or with no platform) would read only\nReddit and fail its other legs on every run.\n",
                    "not": {
                      "required": [
                        "args"
                      ],
                      "properties": {
                        "platform": {
                          "not": {
                            "enum": [
                              "reddit"
                            ]
                          }
                        },
                        "args": {
                          "anyOf": [
                            {
                              "required": [
                                "subreddit"
                              ]
                            },
                            {
                              "required": [
                                "window"
                              ]
                            }
                          ]
                        }
                      }
                    },
                    "properties": {
                      "profile": {
                        "type": "string",
                        "description": "Name of the publishing profile the action runs as. A\ncomma-separated list or `all` is accepted only for the actions in\n`x-multi-profile` on `ScheduleAction`. Required unless the action\nis `report`.\n",
                        "minLength": 1,
                        "maxLength": 255,
                        "x-order": 1
                      },
                      "platform": {
                        "x-order": 2,
                        "type": "string",
                        "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                        "enum": [
                          "all",
                          "bluesky",
                          "github",
                          "hn",
                          "layer5",
                          "linkedin",
                          "meshery",
                          "reddit",
                          "slack",
                          "x",
                          "youtube",
                          "tiktok"
                        ],
                        "x-enum-varnames": [
                          "SchedulePlatformAll",
                          "SchedulePlatformBluesky",
                          "SchedulePlatformGithub",
                          "SchedulePlatformHn",
                          "SchedulePlatformLayer5",
                          "SchedulePlatformLinkedin",
                          "SchedulePlatformMeshery",
                          "SchedulePlatformReddit",
                          "SchedulePlatformSlack",
                          "SchedulePlatformX",
                          "SchedulePlatformYoutube",
                          "SchedulePlatformTiktok"
                        ]
                      },
                      "driverMode": {
                        "x-order": 3,
                        "type": "string",
                        "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                        "enum": [
                          "default",
                          "extension",
                          "extension-classic",
                          "extension-background",
                          "cdp",
                          "persistent"
                        ],
                        "x-enum-varnames": [
                          "ScheduleDriverModeDefault",
                          "ScheduleDriverModeExtension",
                          "ScheduleDriverModeExtensionClassic",
                          "ScheduleDriverModeExtensionBackground",
                          "ScheduleDriverModeCdp",
                          "ScheduleDriverModePersistent"
                        ]
                      },
                      "args": {
                        "x-order": 4,
                        "type": "object",
                        "additionalProperties": false,
                        "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                        "properties": {
                          "target": {
                            "type": "string",
                            "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "amplify": {
                            "type": "string",
                            "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "message": {
                            "type": "string",
                            "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                            "minLength": 1,
                            "maxLength": 10000
                          },
                          "page": {
                            "type": "string",
                            "description": "The page `invite` invites connections to follow.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "source": {
                            "type": "string",
                            "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "limit": {
                            "type": "integer",
                            "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                            "minimum": 0
                          },
                          "olderThan": {
                            "type": "integer",
                            "description": "For `withdraw`, the age in days an invitation must exceed.",
                            "minimum": 0
                          },
                          "lookback": {
                            "type": "integer",
                            "description": "For `analytics`, how many days back to collect.",
                            "minimum": 0
                          },
                          "sample": {
                            "type": "integer",
                            "description": "How many roster entries `connect` or `reconcile` samples.",
                            "minimum": 0
                          },
                          "apply": {
                            "type": "boolean",
                            "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                          },
                          "reconcile": {
                            "type": "boolean",
                            "description": "For `connect`, reconcile the roster first."
                          },
                          "connections": {
                            "type": "string",
                            "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "pattern": "^[^/\\\\.][^/\\\\]*$"
                          },
                          "exclude": {
                            "type": "string",
                            "description": "Comma-separated accounts or items the run leaves alone.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "headless": {
                            "type": "boolean",
                            "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                          },
                          "verbose": {
                            "type": "boolean",
                            "description": "Write a detailed run log."
                          },
                          "query": {
                            "type": "string",
                            "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                            "minLength": 1,
                            "maxLength": 2048
                          },
                          "subreddit": {
                            "type": "string",
                            "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "sort": {
                            "type": "string",
                            "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                            "enum": [
                              "top",
                              "latest"
                            ],
                            "x-enum-varnames": [
                              "ScheduleWatchSortTop",
                              "ScheduleWatchSortLatest"
                            ]
                          },
                          "window": {
                            "type": "string",
                            "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                            "enum": [
                              "hour",
                              "day",
                              "week",
                              "month",
                              "year",
                              "all"
                            ],
                            "x-enum-varnames": [
                              "ScheduleWatchWindowHour",
                              "ScheduleWatchWindowDay",
                              "ScheduleWatchWindowWeek",
                              "ScheduleWatchWindowMonth",
                              "ScheduleWatchWindowYear",
                              "ScheduleWatchWindowAll"
                            ]
                          },
                          "redditConsent": {
                            "type": "boolean",
                            "deprecated": true,
                            "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                          }
                        }
                      },
                      "heldMaxRetries": {
                        "type": "integer",
                        "minimum": 0,
                        "description": "Bookkeeping of the posting client: the schedule's own\n`maxRetries` while the client raised it for one retry its Posture\ngranted. Written and removed by that client only; other clients\nleave it out.\n",
                        "x-order": 5
                      }
                    }
                  },
                  "dryRun": {
                    "type": "boolean",
                    "description": "`true` makes every run a rehearsal: the posting client walks the\naction without acting on any platform and records nothing as\ndone, then releases the claim with the rehearsal's outcome and\nevent. Omitted on create it is false; omitted on update it is\nkept. A dry-run schedule is never held by the approval rule.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "dryRun,omitempty"
                    }
                  },
                  "expectedUpdatedAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Precondition for an update: the `updatedAt` the schedule carried\nwhen it was last read. When it no longer equals the stored\n`updatedAt` the update is refused with 412 and nothing is\nwritten. Ignored on create.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "expectedUpdatedAt,omitempty"
                    }
                  },
                  "enabled": {
                    "type": "boolean",
                    "description": "Whether the schedule is eligible to run.",
                    "default": true
                  },
                  "runAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Time the schedule first becomes due.",
                    "nullable": true,
                    "x-go-type": "core.NullTime",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    }
                  },
                  "nextRunAt": {
                    "type": "string",
                    "format": "date-time",
                    "description": "Next time the schedule becomes due. Omitted on create, it defaults to `runAt`; omitted on update, it is kept. Send null for never due again.",
                    "nullable": true,
                    "x-go-type": "core.NullTime",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/core",
                      "name": "core"
                    }
                  },
                  "recurrence": {
                    "type": "string",
                    "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                    "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                    "maxLength": 255,
                    "default": ""
                  },
                  "timezone": {
                    "type": "string",
                    "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                    "minLength": 1,
                    "maxLength": 64,
                    "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                    "default": "UTC"
                  },
                  "status": {
                    "type": "string",
                    "description": "The statuses a client may write. `pending` and `scheduled` arm the\nschedule; `cancelled` ends it without deleting it (moving a schedule\ninto `cancelled` needs the Cancel schedule key). Every other\n`ScheduleStatus` value is set by the server as the schedule is\nclaimed and released.\n",
                    "enum": [
                      "pending",
                      "scheduled",
                      "cancelled"
                    ],
                    "x-enum-varnames": [
                      "ScheduleWritableStatusPending",
                      "ScheduleWritableStatusScheduled",
                      "ScheduleWritableStatusCancelled"
                    ]
                  },
                  "retryCount": {
                    "type": "integer",
                    "description": "Retries used so far for the current run, for example 0 to re-arm a schedule. Omitted on update, it is kept.",
                    "minimum": 0
                  },
                  "maxRetries": {
                    "type": "integer",
                    "description": "Maximum retries before the run is marked failed.",
                    "minimum": 0,
                    "default": 0
                  },
                  "retryDelayMinutes": {
                    "type": "integer",
                    "description": "Minutes to wait before a retry becomes due.",
                    "minimum": 0,
                    "default": 0
                  },
                  "paused": {
                    "type": "boolean",
                    "description": "`true` pauses the schedule so it is never claimed; `false`\nresumes it. Omit to leave the pause unchanged. The server records\n`pausedAt` and `pausedBy`.\n"
                  },
                  "pauseReason": {
                    "type": "string",
                    "description": "Reason for pausing; stored only while `paused` is true and cleared on resume.",
                    "maxLength": 1000
                  },
                  "posture": {
                    "x-go-type": "*posturev1beta3.Posture",
                    "x-go-type-import": {
                      "path": "github.com/meshery/schemas/models/v1beta3/posture",
                      "name": "posturev1beta3"
                    },
                    "description": "Optional Posture this schedule runs under, resolved above\nthe profile x platform resolution and below an explicit per-run\nflag. Omit to inherit: the schedule then runs under whatever\nprofile x platform, configuration, environment, account or\ndefault resolves to, exactly as before.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "posture,omitempty"
                    },
                    "$schema": "http://json-schema.org/draft-07/schema#",
                    "title": "Posture Schema",
                    "type": "string",
                    "enum": [
                      "cautious",
                      "standard",
                      "brisk"
                    ]
                  },
                  "visibility": {
                    "description": "Visibility of the schedule: `public`, `org`, or `private`.\nDefaults to `public` on creation. Omitted on update, the existing\nvisibility is preserved.\n",
                    "x-oapi-codegen-extra-tags": {
                      "json": "visibility,omitempty"
                    },
                    "type": "string",
                    "enum": [
                      "public",
                      "org",
                      "private"
                    ],
                    "x-enum-varnames": [
                      "ScheduleVisibilityPublic",
                      "ScheduleVisibilityOrg",
                      "ScheduleVisibilityPrivate"
                    ]
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Schedule updated",
            "headers": {
              "ETag": {
                "description": "Strong entity tag of the schedule. It changes whenever the schedule changes; send it back as `If-Match` to make updateSchedule conditional.",
                "schema": {
                  "type": "string"
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Schedule Schema",
                  "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "name",
                    "action",
                    "enabled",
                    "timezone",
                    "status",
                    "retryCount",
                    "maxRetries",
                    "visibility",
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
                      "readOnly": true,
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
                      "readOnly": true,
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2
                    },
                    "workspaceId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId,omitempty"
                      },
                      "x-order": 3
                    },
                    "createdBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 4
                    },
                    "name": {
                      "type": "string",
                      "description": "Human-readable name for the schedule.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name"
                      },
                      "x-order": 5
                    },
                    "action": {
                      "type": "string",
                      "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "action"
                      },
                      "x-order": 6
                    },
                    "targetType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_type",
                        "json": "targetType,omitempty"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                      "pattern": "^[a-z][a-z0-9_]*$",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "targetId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "TargetID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_id",
                        "json": "targetId,omitempty"
                      },
                      "x-order": 8
                    },
                    "params": {
                      "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "params"
                      },
                      "x-order": 9,
                      "type": "object",
                      "required": [
                        "rowNumber"
                      ],
                      "properties": {
                        "rowNumber": {
                          "type": "integer",
                          "format": "int64",
                          "minimum": 1,
                          "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                          "x-order": 1
                        },
                        "profile": {
                          "type": "string",
                          "description": "Name of the publishing profile the action runs as.",
                          "minLength": 1,
                          "maxLength": 255,
                          "x-order": 2
                        },
                        "platform": {
                          "x-order": 3,
                          "type": "string",
                          "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                          "enum": [
                            "all",
                            "bluesky",
                            "github",
                            "hn",
                            "layer5",
                            "linkedin",
                            "meshery",
                            "reddit",
                            "slack",
                            "x",
                            "youtube",
                            "tiktok"
                          ],
                          "x-enum-varnames": [
                            "SchedulePlatformAll",
                            "SchedulePlatformBluesky",
                            "SchedulePlatformGithub",
                            "SchedulePlatformHn",
                            "SchedulePlatformLayer5",
                            "SchedulePlatformLinkedin",
                            "SchedulePlatformMeshery",
                            "SchedulePlatformReddit",
                            "SchedulePlatformSlack",
                            "SchedulePlatformX",
                            "SchedulePlatformYoutube",
                            "SchedulePlatformTiktok"
                          ]
                        },
                        "driverMode": {
                          "x-order": 4,
                          "type": "string",
                          "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                          "enum": [
                            "default",
                            "extension",
                            "extension-classic",
                            "extension-background",
                            "cdp",
                            "persistent"
                          ],
                          "x-enum-varnames": [
                            "ScheduleDriverModeDefault",
                            "ScheduleDriverModeExtension",
                            "ScheduleDriverModeExtensionClassic",
                            "ScheduleDriverModeExtensionBackground",
                            "ScheduleDriverModeCdp",
                            "ScheduleDriverModePersistent"
                          ]
                        },
                        "args": {
                          "x-order": 5,
                          "type": "object",
                          "additionalProperties": false,
                          "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                          "properties": {
                            "target": {
                              "type": "string",
                              "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "amplify": {
                              "type": "string",
                              "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "message": {
                              "type": "string",
                              "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 10000
                            },
                            "page": {
                              "type": "string",
                              "description": "The page `invite` invites connections to follow.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "source": {
                              "type": "string",
                              "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "limit": {
                              "type": "integer",
                              "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                              "minimum": 0
                            },
                            "olderThan": {
                              "type": "integer",
                              "description": "For `withdraw`, the age in days an invitation must exceed.",
                              "minimum": 0
                            },
                            "lookback": {
                              "type": "integer",
                              "description": "For `analytics`, how many days back to collect.",
                              "minimum": 0
                            },
                            "sample": {
                              "type": "integer",
                              "description": "How many roster entries `connect` or `reconcile` samples.",
                              "minimum": 0
                            },
                            "apply": {
                              "type": "boolean",
                              "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                            },
                            "reconcile": {
                              "type": "boolean",
                              "description": "For `connect`, reconcile the roster first."
                            },
                            "connections": {
                              "type": "string",
                              "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                              "minLength": 1,
                              "maxLength": 255,
                              "pattern": "^[^/\\\\.][^/\\\\]*$"
                            },
                            "exclude": {
                              "type": "string",
                              "description": "Comma-separated accounts or items the run leaves alone.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "headless": {
                              "type": "boolean",
                              "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                            },
                            "verbose": {
                              "type": "boolean",
                              "description": "Write a detailed run log."
                            },
                            "query": {
                              "type": "string",
                              "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "subreddit": {
                              "type": "string",
                              "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "sort": {
                              "type": "string",
                              "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                              "enum": [
                                "top",
                                "latest"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchSortTop",
                                "ScheduleWatchSortLatest"
                              ]
                            },
                            "window": {
                              "type": "string",
                              "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                              "enum": [
                                "hour",
                                "day",
                                "week",
                                "month",
                                "year",
                                "all"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchWindowHour",
                                "ScheduleWatchWindowDay",
                                "ScheduleWatchWindowWeek",
                                "ScheduleWatchWindowMonth",
                                "ScheduleWatchWindowYear",
                                "ScheduleWatchWindowAll"
                              ]
                            },
                            "redditConsent": {
                              "type": "boolean",
                              "deprecated": true,
                              "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                            }
                          }
                        },
                        "heldMaxRetries": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                          "x-order": 6
                        }
                      }
                    },
                    "enabled": {
                      "type": "boolean",
                      "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                      "default": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "enabled"
                      },
                      "x-order": 10
                    },
                    "runAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule first becomes due.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "run_at"
                      },
                      "x-order": 11
                    },
                    "nextRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Next time the schedule becomes due. Null when it is never due again.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "next_run"
                      },
                      "x-order": 12
                    },
                    "recurrence": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "recurrence"
                      },
                      "x-order": 13,
                      "type": "string",
                      "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                      "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                      "maxLength": 255,
                      "default": ""
                    },
                    "timezone": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "timezone"
                      },
                      "x-order": 14,
                      "type": "string",
                      "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                      "default": "UTC"
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                      "enum": [
                        "pending",
                        "scheduled",
                        "assigned",
                        "claimed",
                        "running",
                        "retrying",
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "Pending",
                        "Scheduled",
                        "Assigned",
                        "Claimed",
                        "Running",
                        "Retrying",
                        "Completed",
                        "Failed",
                        "Cancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 15
                    },
                    "retryCount": {
                      "type": "integer",
                      "description": "Attempts already retried for the current run.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_count"
                      },
                      "x-order": 16
                    },
                    "maxRetries": {
                      "type": "integer",
                      "description": "Maximum retries before the run is marked failed.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "max_retries"
                      },
                      "x-order": 17
                    },
                    "retryDelayMinutes": {
                      "type": "integer",
                      "description": "Minutes to wait before a retry becomes due.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_delay_minutes"
                      },
                      "x-order": 18
                    },
                    "lastRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_run"
                      },
                      "x-order": 19
                    },
                    "lastError": {
                      "type": "string",
                      "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                      "maxLength": 5000,
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_error"
                      },
                      "x-order": 20
                    },
                    "claim": {
                      "x-go-type": "*claimv1beta3.Claim",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/claim",
                        "name": "claimv1beta3"
                      },
                      "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "claim,omitempty"
                      },
                      "x-order": 21,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Claim Schema",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "organizationId",
                        "resourceType",
                        "resourceId",
                        "status",
                        "claimedAt",
                        "expiresAt",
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
                        "resourceType": {
                          "type": "string",
                          "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                          "minLength": 1,
                          "maxLength": 64,
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_type"
                          },
                          "x-order": 3
                        },
                        "resourceId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_id"
                          },
                          "x-order": 4
                        },
                        "claimantConnectionId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantConnectionID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_connection_id",
                            "json": "claimantConnectionId,omitempty"
                          },
                          "x-order": 5
                        },
                        "claimantUserId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantUserID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_user_id",
                            "json": "claimantUserId,omitempty"
                          },
                          "x-order": 6
                        },
                        "status": {
                          "type": "string",
                          "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                          "enum": [
                            "active",
                            "released",
                            "expired"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "status"
                          },
                          "x-order": 7
                        },
                        "claimedAt": {
                          "description": "Time the claim was taken.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimed_at"
                          },
                          "x-order": 8,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "expiresAt": {
                          "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "expires_at"
                          },
                          "x-order": 9,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "renewedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time of the last renewal. Null until the claim is first renewed.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "renewed_at"
                          },
                          "x-order": 10
                        },
                        "releasedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the claim was released. Null while the claim is active or after it expired.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_at"
                          },
                          "x-order": 11
                        },
                        "outcome": {
                          "type": "string",
                          "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                          "enum": [
                            "completed",
                            "failed",
                            "cancelled"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome",
                            "json": "outcome,omitempty"
                          },
                          "x-order": 12
                        },
                        "outcomeError": {
                          "type": "string",
                          "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                          "maxLength": 5000,
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_error",
                            "json": "outcomeError,omitempty"
                          },
                          "x-order": 13
                        },
                        "outcomeEventId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OutcomeEventID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_event_id",
                            "json": "outcomeEventId,omitempty"
                          },
                          "x-order": 14
                        },
                        "releasedBy": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ReleasedBy",
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_by",
                            "json": "releasedBy,omitempty"
                          },
                          "x-order": 15
                        },
                        "createdAt": {
                          "description": "Timestamp of claim creation.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at"
                          },
                          "x-order": 16,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "updatedAt": {
                          "description": "Timestamp of last claim modification.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at"
                          },
                          "x-order": 17,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      }
                    },
                    "pausedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_at"
                      },
                      "x-order": 22
                    },
                    "pausedBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_by",
                        "json": "pausedBy,omitempty"
                      },
                      "x-order": 23
                    },
                    "pauseReason": {
                      "type": "string",
                      "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                      "maxLength": 1000,
                      "x-oapi-codegen-extra-tags": {
                        "db": "pause_reason"
                      },
                      "x-order": 24
                    },
                    "createdAt": {
                      "description": "Timestamp of schedule creation.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 25,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last schedule modification.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 26,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at"
                      },
                      "x-order": 27
                    },
                    "posture": {
                      "x-go-type": "*posturev1beta3.Posture",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/posture",
                        "name": "posturev1beta3"
                      },
                      "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "posture",
                        "json": "posture,omitempty"
                      },
                      "x-order": 28,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Posture Schema",
                      "type": "string",
                      "enum": [
                        "cautious",
                        "standard",
                        "brisk"
                      ]
                    },
                    "visibility": {
                      "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                      "default": "public",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility"
                      },
                      "x-order": 29,
                      "type": "string",
                      "enum": [
                        "public",
                        "org",
                        "private"
                      ],
                      "x-enum-varnames": [
                        "ScheduleVisibilityPublic",
                        "ScheduleVisibilityOrg",
                        "ScheduleVisibilityPrivate"
                      ]
                    },
                    "dryRun": {
                      "type": "boolean",
                      "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                      "default": false,
                      "x-oapi-codegen-extra-tags": {
                        "db": "dry_run"
                      },
                      "x-order": 30
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 31
                    },
                    "lastOutcome": {
                      "type": "string",
                      "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                      "enum": [
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "ScheduleLastOutcomeCompleted",
                        "ScheduleLastOutcomeFailed",
                        "ScheduleLastOutcomeCancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome",
                        "json": "lastOutcome,omitempty"
                      },
                      "x-order": 32
                    },
                    "lastOutcomeEventId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "LastOutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome_event_id",
                        "json": "lastOutcomeEventId,omitempty"
                      },
                      "x-order": 33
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
            "description": "Forbidden - the caller lacks the Edit schedule key; or the plan has publish approval and the write arms a live ad-hoc engagement schedule (`dryRun` false) for a caller without the Decide Content Item Approvals key (narrowed by a token's scopes); or a write that cancels needs the Cancel schedule key, or a `watch` write needs the Read Reddit key the caller lacks. Nothing is written.",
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
          "412": {
            "description": "Precondition failed - `If-Match` does not match the schedule's current entity tag, or `expectedUpdatedAt` does not match its current `updatedAt`, so nothing was written. Read the schedule again and reapply the change."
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
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "Delete a schedule",
        "operationId": "deleteScheduleById",
        "description": "Soft-deletes the schedule. A schedule with a live claim is deleted\nall the same, and that claim is expired in the same transaction.\n",
        "parameters": [
          {
            "name": "scheduleId",
            "in": "path",
            "description": "Schedule ID",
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
            "description": "Schedule deleted"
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
    "/api/workspaces/{workspaceId}/schedules": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "List a workspace's schedules",
        "operationId": "getSchedulesOfWorkspace",
        "description": "Returns a paginated list of the schedules linked to the workspace.\n",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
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
            "description": "Number of items per page.",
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
            "name": "status",
            "in": "query",
            "required": false,
            "description": "Only schedules in this status.",
            "schema": {
              "type": "string",
              "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
              "enum": [
                "pending",
                "scheduled",
                "assigned",
                "claimed",
                "running",
                "retrying",
                "completed",
                "failed",
                "cancelled"
              ],
              "x-enum-varnames": [
                "Pending",
                "Scheduled",
                "Assigned",
                "Claimed",
                "Running",
                "Retrying",
                "Completed",
                "Failed",
                "Cancelled"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Schedules page",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "Paginated collection of schedules.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "schedules"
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
                    "schedules": {
                      "type": "array",
                      "items": {
                        "x-go-type": "Schedule",
                        "$schema": "http://json-schema.org/draft-07/schema#",
                        "title": "Schedule Schema",
                        "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
                        "type": "object",
                        "additionalProperties": false,
                        "required": [
                          "id",
                          "organizationId",
                          "name",
                          "action",
                          "enabled",
                          "timezone",
                          "status",
                          "retryCount",
                          "maxRetries",
                          "visibility",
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
                            "readOnly": true,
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
                            "readOnly": true,
                            "x-go-name": "OrganizationID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "organization_id"
                            },
                            "x-order": 2
                          },
                          "workspaceId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "workspace_id",
                              "json": "workspaceId,omitempty"
                            },
                            "x-order": 3
                          },
                          "createdBy": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "readOnly": true,
                            "x-go-name": "CreatedBy",
                            "x-oapi-codegen-extra-tags": {
                              "db": "owner"
                            },
                            "x-order": 4
                          },
                          "name": {
                            "type": "string",
                            "description": "Human-readable name for the schedule.",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "name"
                            },
                            "x-order": 5
                          },
                          "action": {
                            "type": "string",
                            "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                            "minLength": 1,
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "action"
                            },
                            "x-order": 6
                          },
                          "targetType": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "target_type",
                              "json": "targetType,omitempty"
                            },
                            "x-order": 7,
                            "type": "string",
                            "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                            "pattern": "^[a-z][a-z0-9_]*$",
                            "minLength": 1,
                            "maxLength": 64
                          },
                          "targetId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "TargetID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "target_id",
                              "json": "targetId,omitempty"
                            },
                            "x-order": 8
                          },
                          "params": {
                            "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                            "x-go-type": "core.Map",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-go-type-skip-optional-pointer": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "params"
                            },
                            "x-order": 9,
                            "type": "object",
                            "required": [
                              "rowNumber"
                            ],
                            "properties": {
                              "rowNumber": {
                                "type": "integer",
                                "format": "int64",
                                "minimum": 1,
                                "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                                "x-order": 1
                              },
                              "profile": {
                                "type": "string",
                                "description": "Name of the publishing profile the action runs as.",
                                "minLength": 1,
                                "maxLength": 255,
                                "x-order": 2
                              },
                              "platform": {
                                "x-order": 3,
                                "type": "string",
                                "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                                "enum": [
                                  "all",
                                  "bluesky",
                                  "github",
                                  "hn",
                                  "layer5",
                                  "linkedin",
                                  "meshery",
                                  "reddit",
                                  "slack",
                                  "x",
                                  "youtube",
                                  "tiktok"
                                ],
                                "x-enum-varnames": [
                                  "SchedulePlatformAll",
                                  "SchedulePlatformBluesky",
                                  "SchedulePlatformGithub",
                                  "SchedulePlatformHn",
                                  "SchedulePlatformLayer5",
                                  "SchedulePlatformLinkedin",
                                  "SchedulePlatformMeshery",
                                  "SchedulePlatformReddit",
                                  "SchedulePlatformSlack",
                                  "SchedulePlatformX",
                                  "SchedulePlatformYoutube",
                                  "SchedulePlatformTiktok"
                                ]
                              },
                              "driverMode": {
                                "x-order": 4,
                                "type": "string",
                                "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                                "enum": [
                                  "default",
                                  "extension",
                                  "extension-classic",
                                  "extension-background",
                                  "cdp",
                                  "persistent"
                                ],
                                "x-enum-varnames": [
                                  "ScheduleDriverModeDefault",
                                  "ScheduleDriverModeExtension",
                                  "ScheduleDriverModeExtensionClassic",
                                  "ScheduleDriverModeExtensionBackground",
                                  "ScheduleDriverModeCdp",
                                  "ScheduleDriverModePersistent"
                                ]
                              },
                              "args": {
                                "x-order": 5,
                                "type": "object",
                                "additionalProperties": false,
                                "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                                "properties": {
                                  "target": {
                                    "type": "string",
                                    "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "amplify": {
                                    "type": "string",
                                    "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "message": {
                                    "type": "string",
                                    "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                                    "minLength": 1,
                                    "maxLength": 10000
                                  },
                                  "page": {
                                    "type": "string",
                                    "description": "The page `invite` invites connections to follow.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "source": {
                                    "type": "string",
                                    "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                                    "minLength": 1,
                                    "maxLength": 255
                                  },
                                  "limit": {
                                    "type": "integer",
                                    "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                                    "minimum": 0
                                  },
                                  "olderThan": {
                                    "type": "integer",
                                    "description": "For `withdraw`, the age in days an invitation must exceed.",
                                    "minimum": 0
                                  },
                                  "lookback": {
                                    "type": "integer",
                                    "description": "For `analytics`, how many days back to collect.",
                                    "minimum": 0
                                  },
                                  "sample": {
                                    "type": "integer",
                                    "description": "How many roster entries `connect` or `reconcile` samples.",
                                    "minimum": 0
                                  },
                                  "apply": {
                                    "type": "boolean",
                                    "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                                  },
                                  "reconcile": {
                                    "type": "boolean",
                                    "description": "For `connect`, reconcile the roster first."
                                  },
                                  "connections": {
                                    "type": "string",
                                    "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                                    "minLength": 1,
                                    "maxLength": 255,
                                    "pattern": "^[^/\\\\.][^/\\\\]*$"
                                  },
                                  "exclude": {
                                    "type": "string",
                                    "description": "Comma-separated accounts or items the run leaves alone.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "headless": {
                                    "type": "boolean",
                                    "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                                  },
                                  "verbose": {
                                    "type": "boolean",
                                    "description": "Write a detailed run log."
                                  },
                                  "query": {
                                    "type": "string",
                                    "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                                    "minLength": 1,
                                    "maxLength": 2048
                                  },
                                  "subreddit": {
                                    "type": "string",
                                    "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                                    "minLength": 1,
                                    "maxLength": 255
                                  },
                                  "sort": {
                                    "type": "string",
                                    "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                                    "enum": [
                                      "top",
                                      "latest"
                                    ],
                                    "x-enum-varnames": [
                                      "ScheduleWatchSortTop",
                                      "ScheduleWatchSortLatest"
                                    ]
                                  },
                                  "window": {
                                    "type": "string",
                                    "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                                    "enum": [
                                      "hour",
                                      "day",
                                      "week",
                                      "month",
                                      "year",
                                      "all"
                                    ],
                                    "x-enum-varnames": [
                                      "ScheduleWatchWindowHour",
                                      "ScheduleWatchWindowDay",
                                      "ScheduleWatchWindowWeek",
                                      "ScheduleWatchWindowMonth",
                                      "ScheduleWatchWindowYear",
                                      "ScheduleWatchWindowAll"
                                    ]
                                  },
                                  "redditConsent": {
                                    "type": "boolean",
                                    "deprecated": true,
                                    "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                                  }
                                }
                              },
                              "heldMaxRetries": {
                                "type": "integer",
                                "minimum": 0,
                                "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                                "x-order": 6
                              }
                            }
                          },
                          "enabled": {
                            "type": "boolean",
                            "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                            "default": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "enabled"
                            },
                            "x-order": 10
                          },
                          "runAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the schedule first becomes due.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "run_at"
                            },
                            "x-order": 11
                          },
                          "nextRunAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Next time the schedule becomes due. Null when it is never due again.",
                            "nullable": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "next_run"
                            },
                            "x-order": 12
                          },
                          "recurrence": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "recurrence"
                            },
                            "x-order": 13,
                            "type": "string",
                            "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                            "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                            "maxLength": 255,
                            "default": ""
                          },
                          "timezone": {
                            "x-oapi-codegen-extra-tags": {
                              "db": "timezone"
                            },
                            "x-order": 14,
                            "type": "string",
                            "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                            "minLength": 1,
                            "maxLength": 64,
                            "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                            "default": "UTC"
                          },
                          "status": {
                            "type": "string",
                            "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                            "enum": [
                              "pending",
                              "scheduled",
                              "assigned",
                              "claimed",
                              "running",
                              "retrying",
                              "completed",
                              "failed",
                              "cancelled"
                            ],
                            "x-enum-varnames": [
                              "Pending",
                              "Scheduled",
                              "Assigned",
                              "Claimed",
                              "Running",
                              "Retrying",
                              "Completed",
                              "Failed",
                              "Cancelled"
                            ],
                            "x-oapi-codegen-extra-tags": {
                              "db": "status"
                            },
                            "x-order": 15
                          },
                          "retryCount": {
                            "type": "integer",
                            "description": "Attempts already retried for the current run.",
                            "minimum": 0,
                            "default": 0,
                            "x-oapi-codegen-extra-tags": {
                              "db": "retry_count"
                            },
                            "x-order": 16
                          },
                          "maxRetries": {
                            "type": "integer",
                            "description": "Maximum retries before the run is marked failed.",
                            "minimum": 0,
                            "default": 0,
                            "x-oapi-codegen-extra-tags": {
                              "db": "max_retries"
                            },
                            "x-order": 17
                          },
                          "retryDelayMinutes": {
                            "type": "integer",
                            "description": "Minutes to wait before a retry becomes due.",
                            "minimum": 0,
                            "default": 0,
                            "x-oapi-codegen-extra-tags": {
                              "db": "retry_delay_minutes"
                            },
                            "x-order": 18
                          },
                          "lastRunAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                            "nullable": true,
                            "readOnly": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_run"
                            },
                            "x-order": 19
                          },
                          "lastError": {
                            "type": "string",
                            "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                            "maxLength": 5000,
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_error"
                            },
                            "x-order": 20
                          },
                          "claim": {
                            "x-go-type": "*claimv1beta3.Claim",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/claim",
                              "name": "claimv1beta3"
                            },
                            "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "-",
                              "json": "claim,omitempty"
                            },
                            "x-order": 21,
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Claim Schema",
                            "type": "object",
                            "additionalProperties": false,
                            "required": [
                              "id",
                              "organizationId",
                              "resourceType",
                              "resourceId",
                              "status",
                              "claimedAt",
                              "expiresAt",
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
                              "resourceType": {
                                "type": "string",
                                "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                                "minLength": 1,
                                "maxLength": 64,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "resource_type"
                                },
                                "x-order": 3
                              },
                              "resourceId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "resource_id"
                                },
                                "x-order": 4
                              },
                              "claimantConnectionId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "ClaimantConnectionID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimant_connection_id",
                                  "json": "claimantConnectionId,omitempty"
                                },
                                "x-order": 5
                              },
                              "claimantUserId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "ClaimantUserID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimant_user_id",
                                  "json": "claimantUserId,omitempty"
                                },
                                "x-order": 6
                              },
                              "status": {
                                "type": "string",
                                "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                                "enum": [
                                  "active",
                                  "released",
                                  "expired"
                                ],
                                "x-oapi-codegen-extra-tags": {
                                  "db": "status"
                                },
                                "x-order": 7
                              },
                              "claimedAt": {
                                "description": "Time the claim was taken.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "claimed_at"
                                },
                                "x-order": 8,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "expiresAt": {
                                "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "expires_at"
                                },
                                "x-order": 9,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "renewedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time of the last renewal. Null until the claim is first renewed.",
                                "nullable": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "renewed_at"
                                },
                                "x-order": 10
                              },
                              "releasedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "Time the claim was released. Null while the claim is active or after it expired.",
                                "nullable": true,
                                "x-go-type": "core.NullTime",
                                "x-go-type-import": {
                                  "path": "github.com/meshery/schemas/models/core",
                                  "name": "core"
                                },
                                "x-oapi-codegen-extra-tags": {
                                  "db": "released_at"
                                },
                                "x-order": 11
                              },
                              "outcome": {
                                "type": "string",
                                "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                                "enum": [
                                  "completed",
                                  "failed",
                                  "cancelled"
                                ],
                                "x-oapi-codegen-extra-tags": {
                                  "db": "outcome",
                                  "json": "outcome,omitempty"
                                },
                                "x-order": 12
                              },
                              "outcomeError": {
                                "type": "string",
                                "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                                "maxLength": 5000,
                                "x-oapi-codegen-extra-tags": {
                                  "db": "outcome_error",
                                  "json": "outcomeError,omitempty"
                                },
                                "x-order": 13
                              },
                              "outcomeEventId": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "OutcomeEventID",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "outcome_event_id",
                                  "json": "outcomeEventId,omitempty"
                                },
                                "x-order": 14
                              },
                              "releasedBy": {
                                "type": "string",
                                "format": "uuid",
                                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                                "x-go-type": "uuid.UUID",
                                "x-go-type-import": {
                                  "path": "github.com/gofrs/uuid"
                                },
                                "x-go-name": "ReleasedBy",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "released_by",
                                  "json": "releasedBy,omitempty"
                                },
                                "x-order": 15
                              },
                              "createdAt": {
                                "description": "Timestamp of claim creation.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "created_at"
                                },
                                "x-order": 16,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              },
                              "updatedAt": {
                                "description": "Timestamp of last claim modification.",
                                "x-oapi-codegen-extra-tags": {
                                  "db": "updated_at"
                                },
                                "x-order": 17,
                                "type": "string",
                                "format": "date-time",
                                "x-go-type-skip-optional-pointer": true
                              }
                            }
                          },
                          "pausedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                            "nullable": true,
                            "readOnly": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "paused_at"
                            },
                            "x-order": 22
                          },
                          "pausedBy": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "paused_by",
                              "json": "pausedBy,omitempty"
                            },
                            "x-order": 23
                          },
                          "pauseReason": {
                            "type": "string",
                            "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                            "maxLength": 1000,
                            "x-oapi-codegen-extra-tags": {
                              "db": "pause_reason"
                            },
                            "x-order": 24
                          },
                          "createdAt": {
                            "description": "Timestamp of schedule creation.",
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_at"
                            },
                            "x-order": 25,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "updatedAt": {
                            "description": "Timestamp of last schedule modification.",
                            "readOnly": true,
                            "x-oapi-codegen-extra-tags": {
                              "db": "updated_at"
                            },
                            "x-order": 26,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "deletedAt": {
                            "type": "string",
                            "format": "date-time",
                            "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                            "nullable": true,
                            "readOnly": true,
                            "x-go-type": "core.NullTime",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/core",
                              "name": "core"
                            },
                            "x-oapi-codegen-extra-tags": {
                              "db": "deleted_at"
                            },
                            "x-order": 27
                          },
                          "posture": {
                            "x-go-type": "*posturev1beta3.Posture",
                            "x-go-type-import": {
                              "path": "github.com/meshery/schemas/models/v1beta3/posture",
                              "name": "posturev1beta3"
                            },
                            "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                            "x-oapi-codegen-extra-tags": {
                              "db": "posture",
                              "json": "posture,omitempty"
                            },
                            "x-order": 28,
                            "$schema": "http://json-schema.org/draft-07/schema#",
                            "title": "Posture Schema",
                            "type": "string",
                            "enum": [
                              "cautious",
                              "standard",
                              "brisk"
                            ]
                          },
                          "visibility": {
                            "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                            "default": "public",
                            "x-oapi-codegen-extra-tags": {
                              "db": "visibility"
                            },
                            "x-order": 29,
                            "type": "string",
                            "enum": [
                              "public",
                              "org",
                              "private"
                            ],
                            "x-enum-varnames": [
                              "ScheduleVisibilityPublic",
                              "ScheduleVisibilityOrg",
                              "ScheduleVisibilityPrivate"
                            ]
                          },
                          "dryRun": {
                            "type": "boolean",
                            "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                            "default": false,
                            "x-oapi-codegen-extra-tags": {
                              "db": "dry_run"
                            },
                            "x-order": 30
                          },
                          "createdByClient": {
                            "type": "string",
                            "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "db": "created_by_client",
                              "json": "createdByClient,omitempty"
                            },
                            "x-order": 31
                          },
                          "lastOutcome": {
                            "type": "string",
                            "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                            "enum": [
                              "completed",
                              "failed",
                              "cancelled"
                            ],
                            "x-enum-varnames": [
                              "ScheduleLastOutcomeCompleted",
                              "ScheduleLastOutcomeFailed",
                              "ScheduleLastOutcomeCancelled"
                            ],
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_outcome",
                              "json": "lastOutcome,omitempty"
                            },
                            "x-order": 32
                          },
                          "lastOutcomeEventId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "LastOutcomeEventID",
                            "x-oapi-codegen-extra-tags": {
                              "db": "last_outcome_event_id",
                              "json": "lastOutcomeEventId,omitempty"
                            },
                            "x-order": 33
                          }
                        }
                      },
                      "description": "Schedules included on this page of results."
                    },
                    "nextCursor": {
                      "type": "string",
                      "nullable": true,
                      "maxLength": 512,
                      "description": "Opaque keyset cursor for the next page when paged with `cursor` or `limit`. Send it back unchanged as `cursor` with the same filters; null or omitted on the last cursor page, and omitted in offset mode."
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
    "/api/workspaces/{workspaceId}/schedules/{scheduleId}": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "Link a schedule to a workspace",
        "operationId": "assignScheduleToWorkspace",
        "description": "Links the schedule to the workspace, replacing any previous\nworkspace link: a schedule belongs to at most one workspace. The\nworkspace must be in the schedule's organization.\n",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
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
            "name": "scheduleId",
            "in": "path",
            "description": "Schedule ID",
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
          "200": {
            "description": "The linked schedule",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Schedule Schema",
                  "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "name",
                    "action",
                    "enabled",
                    "timezone",
                    "status",
                    "retryCount",
                    "maxRetries",
                    "visibility",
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
                      "readOnly": true,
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
                      "readOnly": true,
                      "x-go-name": "OrganizationID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "organization_id"
                      },
                      "x-order": 2
                    },
                    "workspaceId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "workspace_id",
                        "json": "workspaceId,omitempty"
                      },
                      "x-order": 3
                    },
                    "createdBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-go-name": "CreatedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "owner"
                      },
                      "x-order": 4
                    },
                    "name": {
                      "type": "string",
                      "description": "Human-readable name for the schedule.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "name"
                      },
                      "x-order": 5
                    },
                    "action": {
                      "type": "string",
                      "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "action"
                      },
                      "x-order": 6
                    },
                    "targetType": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_type",
                        "json": "targetType,omitempty"
                      },
                      "x-order": 7,
                      "type": "string",
                      "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                      "pattern": "^[a-z][a-z0-9_]*$",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "targetId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "TargetID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "target_id",
                        "json": "targetId,omitempty"
                      },
                      "x-order": 8
                    },
                    "params": {
                      "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                      "x-go-type": "core.Map",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-go-type-skip-optional-pointer": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "params"
                      },
                      "x-order": 9,
                      "type": "object",
                      "required": [
                        "rowNumber"
                      ],
                      "properties": {
                        "rowNumber": {
                          "type": "integer",
                          "format": "int64",
                          "minimum": 1,
                          "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                          "x-order": 1
                        },
                        "profile": {
                          "type": "string",
                          "description": "Name of the publishing profile the action runs as.",
                          "minLength": 1,
                          "maxLength": 255,
                          "x-order": 2
                        },
                        "platform": {
                          "x-order": 3,
                          "type": "string",
                          "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                          "enum": [
                            "all",
                            "bluesky",
                            "github",
                            "hn",
                            "layer5",
                            "linkedin",
                            "meshery",
                            "reddit",
                            "slack",
                            "x",
                            "youtube",
                            "tiktok"
                          ],
                          "x-enum-varnames": [
                            "SchedulePlatformAll",
                            "SchedulePlatformBluesky",
                            "SchedulePlatformGithub",
                            "SchedulePlatformHn",
                            "SchedulePlatformLayer5",
                            "SchedulePlatformLinkedin",
                            "SchedulePlatformMeshery",
                            "SchedulePlatformReddit",
                            "SchedulePlatformSlack",
                            "SchedulePlatformX",
                            "SchedulePlatformYoutube",
                            "SchedulePlatformTiktok"
                          ]
                        },
                        "driverMode": {
                          "x-order": 4,
                          "type": "string",
                          "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                          "enum": [
                            "default",
                            "extension",
                            "extension-classic",
                            "extension-background",
                            "cdp",
                            "persistent"
                          ],
                          "x-enum-varnames": [
                            "ScheduleDriverModeDefault",
                            "ScheduleDriverModeExtension",
                            "ScheduleDriverModeExtensionClassic",
                            "ScheduleDriverModeExtensionBackground",
                            "ScheduleDriverModeCdp",
                            "ScheduleDriverModePersistent"
                          ]
                        },
                        "args": {
                          "x-order": 5,
                          "type": "object",
                          "additionalProperties": false,
                          "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                          "properties": {
                            "target": {
                              "type": "string",
                              "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "amplify": {
                              "type": "string",
                              "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "message": {
                              "type": "string",
                              "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                              "minLength": 1,
                              "maxLength": 10000
                            },
                            "page": {
                              "type": "string",
                              "description": "The page `invite` invites connections to follow.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "source": {
                              "type": "string",
                              "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "limit": {
                              "type": "integer",
                              "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                              "minimum": 0
                            },
                            "olderThan": {
                              "type": "integer",
                              "description": "For `withdraw`, the age in days an invitation must exceed.",
                              "minimum": 0
                            },
                            "lookback": {
                              "type": "integer",
                              "description": "For `analytics`, how many days back to collect.",
                              "minimum": 0
                            },
                            "sample": {
                              "type": "integer",
                              "description": "How many roster entries `connect` or `reconcile` samples.",
                              "minimum": 0
                            },
                            "apply": {
                              "type": "boolean",
                              "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                            },
                            "reconcile": {
                              "type": "boolean",
                              "description": "For `connect`, reconcile the roster first."
                            },
                            "connections": {
                              "type": "string",
                              "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                              "minLength": 1,
                              "maxLength": 255,
                              "pattern": "^[^/\\\\.][^/\\\\]*$"
                            },
                            "exclude": {
                              "type": "string",
                              "description": "Comma-separated accounts or items the run leaves alone.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "headless": {
                              "type": "boolean",
                              "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                            },
                            "verbose": {
                              "type": "boolean",
                              "description": "Write a detailed run log."
                            },
                            "query": {
                              "type": "string",
                              "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                              "minLength": 1,
                              "maxLength": 2048
                            },
                            "subreddit": {
                              "type": "string",
                              "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                              "minLength": 1,
                              "maxLength": 255
                            },
                            "sort": {
                              "type": "string",
                              "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                              "enum": [
                                "top",
                                "latest"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchSortTop",
                                "ScheduleWatchSortLatest"
                              ]
                            },
                            "window": {
                              "type": "string",
                              "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                              "enum": [
                                "hour",
                                "day",
                                "week",
                                "month",
                                "year",
                                "all"
                              ],
                              "x-enum-varnames": [
                                "ScheduleWatchWindowHour",
                                "ScheduleWatchWindowDay",
                                "ScheduleWatchWindowWeek",
                                "ScheduleWatchWindowMonth",
                                "ScheduleWatchWindowYear",
                                "ScheduleWatchWindowAll"
                              ]
                            },
                            "redditConsent": {
                              "type": "boolean",
                              "deprecated": true,
                              "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                            }
                          }
                        },
                        "heldMaxRetries": {
                          "type": "integer",
                          "minimum": 0,
                          "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                          "x-order": 6
                        }
                      }
                    },
                    "enabled": {
                      "type": "boolean",
                      "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                      "default": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "enabled"
                      },
                      "x-order": 10
                    },
                    "runAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule first becomes due.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "run_at"
                      },
                      "x-order": 11
                    },
                    "nextRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Next time the schedule becomes due. Null when it is never due again.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "next_run"
                      },
                      "x-order": 12
                    },
                    "recurrence": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "recurrence"
                      },
                      "x-order": 13,
                      "type": "string",
                      "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                      "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                      "maxLength": 255,
                      "default": ""
                    },
                    "timezone": {
                      "x-oapi-codegen-extra-tags": {
                        "db": "timezone"
                      },
                      "x-order": 14,
                      "type": "string",
                      "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                      "minLength": 1,
                      "maxLength": 64,
                      "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                      "default": "UTC"
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                      "enum": [
                        "pending",
                        "scheduled",
                        "assigned",
                        "claimed",
                        "running",
                        "retrying",
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "Pending",
                        "Scheduled",
                        "Assigned",
                        "Claimed",
                        "Running",
                        "Retrying",
                        "Completed",
                        "Failed",
                        "Cancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 15
                    },
                    "retryCount": {
                      "type": "integer",
                      "description": "Attempts already retried for the current run.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_count"
                      },
                      "x-order": 16
                    },
                    "maxRetries": {
                      "type": "integer",
                      "description": "Maximum retries before the run is marked failed.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "max_retries"
                      },
                      "x-order": 17
                    },
                    "retryDelayMinutes": {
                      "type": "integer",
                      "description": "Minutes to wait before a retry becomes due.",
                      "minimum": 0,
                      "default": 0,
                      "x-oapi-codegen-extra-tags": {
                        "db": "retry_delay_minutes"
                      },
                      "x-order": 18
                    },
                    "lastRunAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_run"
                      },
                      "x-order": 19
                    },
                    "lastError": {
                      "type": "string",
                      "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                      "maxLength": 5000,
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_error"
                      },
                      "x-order": 20
                    },
                    "claim": {
                      "x-go-type": "*claimv1beta3.Claim",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/claim",
                        "name": "claimv1beta3"
                      },
                      "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "-",
                        "json": "claim,omitempty"
                      },
                      "x-order": 21,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Claim Schema",
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "organizationId",
                        "resourceType",
                        "resourceId",
                        "status",
                        "claimedAt",
                        "expiresAt",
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
                        "resourceType": {
                          "type": "string",
                          "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                          "minLength": 1,
                          "maxLength": 64,
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_type"
                          },
                          "x-order": 3
                        },
                        "resourceId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "resource_id"
                          },
                          "x-order": 4
                        },
                        "claimantConnectionId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantConnectionID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_connection_id",
                            "json": "claimantConnectionId,omitempty"
                          },
                          "x-order": 5
                        },
                        "claimantUserId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ClaimantUserID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimant_user_id",
                            "json": "claimantUserId,omitempty"
                          },
                          "x-order": 6
                        },
                        "status": {
                          "type": "string",
                          "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                          "enum": [
                            "active",
                            "released",
                            "expired"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "status"
                          },
                          "x-order": 7
                        },
                        "claimedAt": {
                          "description": "Time the claim was taken.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "claimed_at"
                          },
                          "x-order": 8,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "expiresAt": {
                          "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "expires_at"
                          },
                          "x-order": 9,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "renewedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time of the last renewal. Null until the claim is first renewed.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "renewed_at"
                          },
                          "x-order": 10
                        },
                        "releasedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time the claim was released. Null while the claim is active or after it expired.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_at"
                          },
                          "x-order": 11
                        },
                        "outcome": {
                          "type": "string",
                          "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                          "enum": [
                            "completed",
                            "failed",
                            "cancelled"
                          ],
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome",
                            "json": "outcome,omitempty"
                          },
                          "x-order": 12
                        },
                        "outcomeError": {
                          "type": "string",
                          "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                          "maxLength": 5000,
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_error",
                            "json": "outcomeError,omitempty"
                          },
                          "x-order": 13
                        },
                        "outcomeEventId": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "OutcomeEventID",
                          "x-oapi-codegen-extra-tags": {
                            "db": "outcome_event_id",
                            "json": "outcomeEventId,omitempty"
                          },
                          "x-order": 14
                        },
                        "releasedBy": {
                          "type": "string",
                          "format": "uuid",
                          "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          },
                          "x-go-name": "ReleasedBy",
                          "x-oapi-codegen-extra-tags": {
                            "db": "released_by",
                            "json": "releasedBy,omitempty"
                          },
                          "x-order": 15
                        },
                        "createdAt": {
                          "description": "Timestamp of claim creation.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at"
                          },
                          "x-order": 16,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        },
                        "updatedAt": {
                          "description": "Timestamp of last claim modification.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at"
                          },
                          "x-order": 17,
                          "type": "string",
                          "format": "date-time",
                          "x-go-type-skip-optional-pointer": true
                        }
                      }
                    },
                    "pausedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_at"
                      },
                      "x-order": 22
                    },
                    "pausedBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "paused_by",
                        "json": "pausedBy,omitempty"
                      },
                      "x-order": 23
                    },
                    "pauseReason": {
                      "type": "string",
                      "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                      "maxLength": 1000,
                      "x-oapi-codegen-extra-tags": {
                        "db": "pause_reason"
                      },
                      "x-order": 24
                    },
                    "createdAt": {
                      "description": "Timestamp of schedule creation.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 25,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last schedule modification.",
                      "readOnly": true,
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 26,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "deletedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                      "nullable": true,
                      "readOnly": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "deleted_at"
                      },
                      "x-order": 27
                    },
                    "posture": {
                      "x-go-type": "*posturev1beta3.Posture",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/posture",
                        "name": "posturev1beta3"
                      },
                      "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                      "x-oapi-codegen-extra-tags": {
                        "db": "posture",
                        "json": "posture,omitempty"
                      },
                      "x-order": 28,
                      "$schema": "http://json-schema.org/draft-07/schema#",
                      "title": "Posture Schema",
                      "type": "string",
                      "enum": [
                        "cautious",
                        "standard",
                        "brisk"
                      ]
                    },
                    "visibility": {
                      "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                      "default": "public",
                      "x-oapi-codegen-extra-tags": {
                        "db": "visibility"
                      },
                      "x-order": 29,
                      "type": "string",
                      "enum": [
                        "public",
                        "org",
                        "private"
                      ],
                      "x-enum-varnames": [
                        "ScheduleVisibilityPublic",
                        "ScheduleVisibilityOrg",
                        "ScheduleVisibilityPrivate"
                      ]
                    },
                    "dryRun": {
                      "type": "boolean",
                      "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                      "default": false,
                      "x-oapi-codegen-extra-tags": {
                        "db": "dry_run"
                      },
                      "x-order": 30
                    },
                    "createdByClient": {
                      "type": "string",
                      "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                      "maxLength": 255,
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_by_client",
                        "json": "createdByClient,omitempty"
                      },
                      "x-order": 31
                    },
                    "lastOutcome": {
                      "type": "string",
                      "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                      "enum": [
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-enum-varnames": [
                        "ScheduleLastOutcomeCompleted",
                        "ScheduleLastOutcomeFailed",
                        "ScheduleLastOutcomeCancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome",
                        "json": "lastOutcome,omitempty"
                      },
                      "x-order": 32
                    },
                    "lastOutcomeEventId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "LastOutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "last_outcome_event_id",
                        "json": "lastOutcomeEventId,omitempty"
                      },
                      "x-order": 33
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
      "delete": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "Unlink a schedule from a workspace",
        "operationId": "unassignScheduleFromWorkspace",
        "description": "Removes the schedule's link to the workspace. The schedule itself is\nkept. A schedule that is not linked to this workspace answers 404.\n",
        "parameters": [
          {
            "name": "workspaceId",
            "in": "path",
            "description": "Workspace ID",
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
            "name": "scheduleId",
            "in": "path",
            "description": "Schedule ID",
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
            "description": "Schedule unlinked"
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
    "/api/public/activity-feed": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "schedules"
        ],
        "summary": "Get public activity feed",
        "operationId": "getPublicActivityFeed",
        "description": "Returns a paginated, unauthenticated feed of completed schedule runs\nwhose visibility is `public` and whose owner's `shareActivityPublicly`\npreference is on at read time. Results are ordered newest first by\n`completedAt`. Rate limited per client IP; an over-limit client\nreceives 429 with `Retry-After`. Responses carry\n`Cache-Control: public, max-age=N` where N is at most 30 seconds.\nBrowsers may call this route cross-origin (CORS-enabled GET/OPTIONS\nonly, without credentials).\n",
        "security": [],
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "Page number.",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 1
            }
          },
          {
            "name": "pageSize",
            "in": "query",
            "description": "Number of items per page.",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 50,
              "default": 20
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Public activity feed page",
            "headers": {
              "Cache-Control": {
                "description": "`public, max-age=N` with N from 0 to 30; max-age never exceeds 30 seconds.",
                "required": true,
                "schema": {
                  "type": "string",
                  "pattern": "^public, max-age=([0-9]|[12][0-9]|30)$"
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": false,
                  "description": "One page of public activity feed items, newest first.",
                  "required": [
                    "page",
                    "pageSize",
                    "totalCount",
                    "data"
                  ],
                  "properties": {
                    "page": {
                      "type": "integer",
                      "description": "Current page number.",
                      "minimum": 1
                    },
                    "pageSize": {
                      "type": "integer",
                      "description": "Number of items per page; maximum 50.",
                      "minimum": 1,
                      "maximum": 50
                    },
                    "totalCount": {
                      "type": "integer",
                      "description": "Total number of items available.",
                      "minimum": 0
                    },
                    "data": {
                      "type": "array",
                      "description": "Feed items included on this page, newest first.",
                      "items": {
                        "type": "object",
                        "additionalProperties": false,
                        "description": "A completed schedule run projected into the public feed. Never includes\nemail addresses, real names, or raw metadata. Public profile fields are\nresolved at read time for every served owner (live, active, and\nshareActivityPublicly on).\n",
                        "required": [
                          "userId",
                          "platform",
                          "roleResult",
                          "completedAt",
                          "visibility"
                        ],
                        "properties": {
                          "userId": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            },
                            "x-go-name": "UserID",
                            "x-order": 1
                          },
                          "platform": {
                            "type": "string",
                            "description": "Social platform the schedule ran on.",
                            "enum": [
                              "linkedin",
                              "x",
                              "reddit",
                              "hacker-news",
                              "slack",
                              "bluesky",
                              "github"
                            ],
                            "x-order": 2
                          },
                          "roleResult": {
                            "type": "string",
                            "description": "One-line role and result summary from the completed run.",
                            "minLength": 3,
                            "maxLength": 120,
                            "x-order": 3
                          },
                          "completedAt": {
                            "description": "Time the schedule run completed; feed is ordered newest first.",
                            "x-order": 4,
                            "type": "string",
                            "format": "date-time",
                            "x-go-type-skip-optional-pointer": true
                          },
                          "visibility": {
                            "type": "string",
                            "description": "Always `public` in this feed.",
                            "enum": [
                              "public"
                            ],
                            "default": "public",
                            "x-order": 5
                          },
                          "displayName": {
                            "type": "string",
                            "description": "The same value PublicUser.username carries for the owner. Never email. Resolved for every served owner; omitted when empty.\n",
                            "maxLength": 200,
                            "x-oapi-codegen-extra-tags": {
                              "json": "displayName,omitempty"
                            },
                            "x-order": 6
                          },
                          "avatarUrl": {
                            "type": "string",
                            "format": "uri",
                            "description": "Public avatar URL; resolved for every served owner, omitted when empty.",
                            "maxLength": 500,
                            "x-go-name": "AvatarURL",
                            "x-oapi-codegen-extra-tags": {
                              "json": "avatarUrl,omitempty"
                            },
                            "x-order": 7
                          },
                          "organizationName": {
                            "type": "string",
                            "description": "Public organization name; omitted when organization memberships are not public to an anonymous caller.",
                            "maxLength": 255,
                            "x-oapi-codegen-extra-tags": {
                              "json": "organizationName,omitempty"
                            },
                            "x-order": 8
                          },
                          "publicProfileUrl": {
                            "type": "string",
                            "format": "uri",
                            "description": "HTTPS URL of the user's public profile.",
                            "pattern": "^https://",
                            "maxLength": 2048,
                            "x-go-name": "PublicProfileURL",
                            "x-oapi-codegen-extra-tags": {
                              "json": "publicProfileUrl,omitempty"
                            },
                            "x-order": 9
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
      "422": {
        "description": "Unprocessable - the Idempotency-Key was already used with a different request body",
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
      "IdempotencyKeyInFlight": {
        "description": "Conflict - an earlier request with the same Idempotency-Key is still being processed. Nothing is created by this request. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new. The body's `code` is `idempotency_key_in_flight`.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A retry whose Idempotency-Key is still in flight. Nothing was created by this request. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new.",
              "required": [
                "code",
                "message"
              ],
              "additionalProperties": false,
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. Always `idempotency_key_in_flight` for this body.",
                  "enum": [
                    "idempotency_key_in_flight"
                  ]
                },
                "message": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The sentence the caller is shown."
                }
              }
            }
          }
        }
      },
      "CreateConflict": {
        "description": "Conflict on create. The body's `code` says which: `idempotency_key_in_flight` is a retry whose first request with the same Idempotency-Key is still being processed (once it has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new), and `organization_selection_required` means the call needs an organization, none was named, and more than one of the caller's organizations qualifies: repeat the call with one of `choices[].id` as `X-Current-Orgid` (the `organizationId` tool argument). Nothing is created in either case.\n",
        "content": {
          "application/json": {
            "schema": {
              "oneOf": [
                {
                  "type": "object",
                  "description": "A retry whose Idempotency-Key is still in flight. Nothing was created by this request. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new.",
                  "required": [
                    "code",
                    "message"
                  ],
                  "additionalProperties": false,
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. Always `idempotency_key_in_flight` for this body.",
                      "enum": [
                        "idempotency_key_in_flight"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "minLength": 1,
                      "description": "The sentence the caller is shown."
                    }
                  }
                },
                {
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
              ]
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
    "headers": {
      "ScheduleETag": {
        "description": "Strong entity tag of the schedule. It changes whenever the schedule changes; send it back as `If-Match` to make updateSchedule conditional.",
        "schema": {
          "type": "string"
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
      "idempotencyKey": {
        "name": "Idempotency-Key",
        "in": "header",
        "required": false,
        "description": "Client-chosen key that makes a create safe to retry. The server keeps the organization, the user, the key, a hash of the request and the final response for 24 hours. Only a final response that is not a 5xx is stored. The server answers a 5xx only after it has rolled back the write; a 5xx it answers is not stored and releases the key's claim, so a retry with the same key is processed as new. A response the server has committed is final and is stored, even if a gateway in front of the server later fails the client's connection. A retry with the same key and the same request hash returns the stored response without creating anything again. A retry with the same key and a different request hash answers 422 and creates nothing. A retry with the same key that arrives while the earlier request with that key is still being processed answers 409 with the body `code` `idempotency_key_in_flight` and creates nothing. Once the first request has finished without a 5xx, a retry receives the stored response; after a 5xx, a retry is processed as new. Precedence: while the first request with a key is in flight, every retry with that key answers 409 whatever its body; only once the first request has finished does a retry with a different body answer 422. The in-flight claim of a request that never finished expires 24 hours after it was taken, the same TTL as the stored response; no shorter in-flight lease applies. A retry after that expiry is processed as new. Omitted, the create is not deduplicated. Use a fresh random value (a UUID) per intended create.",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 255
        }
      },
      "ifMatch": {
        "name": "If-Match",
        "in": "header",
        "required": false,
        "description": "Entity tag of the schedule as last read, from the `ETag` header of getScheduleById, createSchedule or updateSchedule. When present the write applies only if it still matches; otherwise 412.",
        "schema": {
          "type": "string",
          "maxLength": 255
        }
      },
      "scheduleId": {
        "name": "scheduleId",
        "in": "path",
        "description": "Schedule ID",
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
      "workspaceId": {
        "name": "workspaceId",
        "in": "path",
        "description": "Workspace ID",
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
      "workspaceIdQuery": {
        "name": "workspaceId",
        "in": "query",
        "required": false,
        "description": "Only schedules linked to this workspace.",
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
      "statusQuery": {
        "name": "status",
        "in": "query",
        "required": false,
        "description": "Only schedules in this status.",
        "schema": {
          "type": "string",
          "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
          "enum": [
            "pending",
            "scheduled",
            "assigned",
            "claimed",
            "running",
            "retrying",
            "completed",
            "failed",
            "cancelled"
          ],
          "x-enum-varnames": [
            "Pending",
            "Scheduled",
            "Assigned",
            "Claimed",
            "Running",
            "Retrying",
            "Completed",
            "Failed",
            "Cancelled"
          ]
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
        "description": "Most rows a cursor-paged list returns in one page, 1 to 500; 100 when omitted. A page can hold fewer rows than the limit and still have a `nextCursor`; only a null `nextCursor` ends the list.",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "maximum": 500,
          "default": 100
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
        "description": "Number of items per page.",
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
      }
    },
    "schemas": {
      "Schedule": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Schedule Schema",
        "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "organizationId",
          "name",
          "action",
          "enabled",
          "timezone",
          "status",
          "retryCount",
          "maxRetries",
          "visibility",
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
            "readOnly": true,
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
            "readOnly": true,
            "x-go-name": "OrganizationID",
            "x-oapi-codegen-extra-tags": {
              "db": "organization_id"
            },
            "x-order": 2
          },
          "workspaceId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "workspace_id",
              "json": "workspaceId,omitempty"
            },
            "x-order": 3
          },
          "createdBy": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "readOnly": true,
            "x-go-name": "CreatedBy",
            "x-oapi-codegen-extra-tags": {
              "db": "owner"
            },
            "x-order": 4
          },
          "name": {
            "type": "string",
            "description": "Human-readable name for the schedule.",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "name"
            },
            "x-order": 5
          },
          "action": {
            "type": "string",
            "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
            "minLength": 1,
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "action"
            },
            "x-order": 6
          },
          "targetType": {
            "x-oapi-codegen-extra-tags": {
              "db": "target_type",
              "json": "targetType,omitempty"
            },
            "x-order": 7,
            "type": "string",
            "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
            "pattern": "^[a-z][a-z0-9_]*$",
            "minLength": 1,
            "maxLength": 64
          },
          "targetId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "TargetID",
            "x-oapi-codegen-extra-tags": {
              "db": "target_id",
              "json": "targetId,omitempty"
            },
            "x-order": 8
          },
          "params": {
            "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
            "x-go-type": "core.Map",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-go-type-skip-optional-pointer": true,
            "x-oapi-codegen-extra-tags": {
              "db": "params"
            },
            "x-order": 9,
            "type": "object",
            "required": [
              "rowNumber"
            ],
            "properties": {
              "rowNumber": {
                "type": "integer",
                "format": "int64",
                "minimum": 1,
                "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                "x-order": 1
              },
              "profile": {
                "type": "string",
                "description": "Name of the publishing profile the action runs as.",
                "minLength": 1,
                "maxLength": 255,
                "x-order": 2
              },
              "platform": {
                "x-order": 3,
                "type": "string",
                "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                "enum": [
                  "all",
                  "bluesky",
                  "github",
                  "hn",
                  "layer5",
                  "linkedin",
                  "meshery",
                  "reddit",
                  "slack",
                  "x",
                  "youtube",
                  "tiktok"
                ],
                "x-enum-varnames": [
                  "SchedulePlatformAll",
                  "SchedulePlatformBluesky",
                  "SchedulePlatformGithub",
                  "SchedulePlatformHn",
                  "SchedulePlatformLayer5",
                  "SchedulePlatformLinkedin",
                  "SchedulePlatformMeshery",
                  "SchedulePlatformReddit",
                  "SchedulePlatformSlack",
                  "SchedulePlatformX",
                  "SchedulePlatformYoutube",
                  "SchedulePlatformTiktok"
                ]
              },
              "driverMode": {
                "x-order": 4,
                "type": "string",
                "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                "enum": [
                  "default",
                  "extension",
                  "extension-classic",
                  "extension-background",
                  "cdp",
                  "persistent"
                ],
                "x-enum-varnames": [
                  "ScheduleDriverModeDefault",
                  "ScheduleDriverModeExtension",
                  "ScheduleDriverModeExtensionClassic",
                  "ScheduleDriverModeExtensionBackground",
                  "ScheduleDriverModeCdp",
                  "ScheduleDriverModePersistent"
                ]
              },
              "args": {
                "x-order": 5,
                "type": "object",
                "additionalProperties": false,
                "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                "properties": {
                  "target": {
                    "type": "string",
                    "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "amplify": {
                    "type": "string",
                    "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "message": {
                    "type": "string",
                    "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                    "minLength": 1,
                    "maxLength": 10000
                  },
                  "page": {
                    "type": "string",
                    "description": "The page `invite` invites connections to follow.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "source": {
                    "type": "string",
                    "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "limit": {
                    "type": "integer",
                    "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                    "minimum": 0
                  },
                  "olderThan": {
                    "type": "integer",
                    "description": "For `withdraw`, the age in days an invitation must exceed.",
                    "minimum": 0
                  },
                  "lookback": {
                    "type": "integer",
                    "description": "For `analytics`, how many days back to collect.",
                    "minimum": 0
                  },
                  "sample": {
                    "type": "integer",
                    "description": "How many roster entries `connect` or `reconcile` samples.",
                    "minimum": 0
                  },
                  "apply": {
                    "type": "boolean",
                    "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                  },
                  "reconcile": {
                    "type": "boolean",
                    "description": "For `connect`, reconcile the roster first."
                  },
                  "connections": {
                    "type": "string",
                    "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "^[^/\\\\.][^/\\\\]*$"
                  },
                  "exclude": {
                    "type": "string",
                    "description": "Comma-separated accounts or items the run leaves alone.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "headless": {
                    "type": "boolean",
                    "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                  },
                  "verbose": {
                    "type": "boolean",
                    "description": "Write a detailed run log."
                  },
                  "query": {
                    "type": "string",
                    "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "subreddit": {
                    "type": "string",
                    "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "sort": {
                    "type": "string",
                    "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                    "enum": [
                      "top",
                      "latest"
                    ],
                    "x-enum-varnames": [
                      "ScheduleWatchSortTop",
                      "ScheduleWatchSortLatest"
                    ]
                  },
                  "window": {
                    "type": "string",
                    "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                    "enum": [
                      "hour",
                      "day",
                      "week",
                      "month",
                      "year",
                      "all"
                    ],
                    "x-enum-varnames": [
                      "ScheduleWatchWindowHour",
                      "ScheduleWatchWindowDay",
                      "ScheduleWatchWindowWeek",
                      "ScheduleWatchWindowMonth",
                      "ScheduleWatchWindowYear",
                      "ScheduleWatchWindowAll"
                    ]
                  },
                  "redditConsent": {
                    "type": "boolean",
                    "deprecated": true,
                    "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                  }
                }
              },
              "heldMaxRetries": {
                "type": "integer",
                "minimum": 0,
                "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                "x-order": 6
              }
            }
          },
          "enabled": {
            "type": "boolean",
            "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
            "default": true,
            "x-oapi-codegen-extra-tags": {
              "db": "enabled"
            },
            "x-order": 10
          },
          "runAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the schedule first becomes due.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "run_at"
            },
            "x-order": 11
          },
          "nextRunAt": {
            "type": "string",
            "format": "date-time",
            "description": "Next time the schedule becomes due. Null when it is never due again.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "next_run"
            },
            "x-order": 12
          },
          "recurrence": {
            "x-oapi-codegen-extra-tags": {
              "db": "recurrence"
            },
            "x-order": 13,
            "type": "string",
            "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
            "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
            "maxLength": 255,
            "default": ""
          },
          "timezone": {
            "x-oapi-codegen-extra-tags": {
              "db": "timezone"
            },
            "x-order": 14,
            "type": "string",
            "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
            "minLength": 1,
            "maxLength": 64,
            "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
            "default": "UTC"
          },
          "status": {
            "type": "string",
            "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
            "enum": [
              "pending",
              "scheduled",
              "assigned",
              "claimed",
              "running",
              "retrying",
              "completed",
              "failed",
              "cancelled"
            ],
            "x-enum-varnames": [
              "Pending",
              "Scheduled",
              "Assigned",
              "Claimed",
              "Running",
              "Retrying",
              "Completed",
              "Failed",
              "Cancelled"
            ],
            "x-oapi-codegen-extra-tags": {
              "db": "status"
            },
            "x-order": 15
          },
          "retryCount": {
            "type": "integer",
            "description": "Attempts already retried for the current run.",
            "minimum": 0,
            "default": 0,
            "x-oapi-codegen-extra-tags": {
              "db": "retry_count"
            },
            "x-order": 16
          },
          "maxRetries": {
            "type": "integer",
            "description": "Maximum retries before the run is marked failed.",
            "minimum": 0,
            "default": 0,
            "x-oapi-codegen-extra-tags": {
              "db": "max_retries"
            },
            "x-order": 17
          },
          "retryDelayMinutes": {
            "type": "integer",
            "description": "Minutes to wait before a retry becomes due.",
            "minimum": 0,
            "default": 0,
            "x-oapi-codegen-extra-tags": {
              "db": "retry_delay_minutes"
            },
            "x-order": 18
          },
          "lastRunAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
            "nullable": true,
            "readOnly": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "last_run"
            },
            "x-order": 19
          },
          "lastError": {
            "type": "string",
            "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
            "maxLength": 5000,
            "readOnly": true,
            "x-oapi-codegen-extra-tags": {
              "db": "last_error"
            },
            "x-order": 20
          },
          "claim": {
            "x-go-type": "*claimv1beta3.Claim",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/claim",
              "name": "claimv1beta3"
            },
            "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
            "readOnly": true,
            "x-oapi-codegen-extra-tags": {
              "db": "-",
              "json": "claim,omitempty"
            },
            "x-order": 21,
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Claim Schema",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id",
              "organizationId",
              "resourceType",
              "resourceId",
              "status",
              "claimedAt",
              "expiresAt",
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
              "resourceType": {
                "type": "string",
                "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                "minLength": 1,
                "maxLength": 64,
                "x-oapi-codegen-extra-tags": {
                  "db": "resource_type"
                },
                "x-order": 3
              },
              "resourceId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "resource_id"
                },
                "x-order": 4
              },
              "claimantConnectionId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "ClaimantConnectionID",
                "x-oapi-codegen-extra-tags": {
                  "db": "claimant_connection_id",
                  "json": "claimantConnectionId,omitempty"
                },
                "x-order": 5
              },
              "claimantUserId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "ClaimantUserID",
                "x-oapi-codegen-extra-tags": {
                  "db": "claimant_user_id",
                  "json": "claimantUserId,omitempty"
                },
                "x-order": 6
              },
              "status": {
                "type": "string",
                "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                "enum": [
                  "active",
                  "released",
                  "expired"
                ],
                "x-oapi-codegen-extra-tags": {
                  "db": "status"
                },
                "x-order": 7
              },
              "claimedAt": {
                "description": "Time the claim was taken.",
                "x-oapi-codegen-extra-tags": {
                  "db": "claimed_at"
                },
                "x-order": 8,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "expiresAt": {
                "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                "x-oapi-codegen-extra-tags": {
                  "db": "expires_at"
                },
                "x-order": 9,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "renewedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time of the last renewal. Null until the claim is first renewed.",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "renewed_at"
                },
                "x-order": 10
              },
              "releasedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time the claim was released. Null while the claim is active or after it expired.",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "released_at"
                },
                "x-order": 11
              },
              "outcome": {
                "type": "string",
                "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                "enum": [
                  "completed",
                  "failed",
                  "cancelled"
                ],
                "x-oapi-codegen-extra-tags": {
                  "db": "outcome",
                  "json": "outcome,omitempty"
                },
                "x-order": 12
              },
              "outcomeError": {
                "type": "string",
                "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                "maxLength": 5000,
                "x-oapi-codegen-extra-tags": {
                  "db": "outcome_error",
                  "json": "outcomeError,omitempty"
                },
                "x-order": 13
              },
              "outcomeEventId": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "OutcomeEventID",
                "x-oapi-codegen-extra-tags": {
                  "db": "outcome_event_id",
                  "json": "outcomeEventId,omitempty"
                },
                "x-order": 14
              },
              "releasedBy": {
                "type": "string",
                "format": "uuid",
                "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                },
                "x-go-name": "ReleasedBy",
                "x-oapi-codegen-extra-tags": {
                  "db": "released_by",
                  "json": "releasedBy,omitempty"
                },
                "x-order": 15
              },
              "createdAt": {
                "description": "Timestamp of claim creation.",
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at"
                },
                "x-order": 16,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              },
              "updatedAt": {
                "description": "Timestamp of last claim modification.",
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at"
                },
                "x-order": 17,
                "type": "string",
                "format": "date-time",
                "x-go-type-skip-optional-pointer": true
              }
            }
          },
          "pausedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
            "nullable": true,
            "readOnly": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "paused_at"
            },
            "x-order": 22
          },
          "pausedBy": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "readOnly": true,
            "x-oapi-codegen-extra-tags": {
              "db": "paused_by",
              "json": "pausedBy,omitempty"
            },
            "x-order": 23
          },
          "pauseReason": {
            "type": "string",
            "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
            "maxLength": 1000,
            "x-oapi-codegen-extra-tags": {
              "db": "pause_reason"
            },
            "x-order": 24
          },
          "createdAt": {
            "description": "Timestamp of schedule creation.",
            "readOnly": true,
            "x-oapi-codegen-extra-tags": {
              "db": "created_at"
            },
            "x-order": 25,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "updatedAt": {
            "description": "Timestamp of last schedule modification.",
            "readOnly": true,
            "x-oapi-codegen-extra-tags": {
              "db": "updated_at"
            },
            "x-order": 26,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "deletedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the schedule was soft-deleted. Null while live.",
            "nullable": true,
            "readOnly": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            },
            "x-oapi-codegen-extra-tags": {
              "db": "deleted_at"
            },
            "x-order": 27
          },
          "posture": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
            "x-oapi-codegen-extra-tags": {
              "db": "posture",
              "json": "posture,omitempty"
            },
            "x-order": 28,
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "visibility": {
            "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
            "default": "public",
            "x-oapi-codegen-extra-tags": {
              "db": "visibility"
            },
            "x-order": 29,
            "type": "string",
            "enum": [
              "public",
              "org",
              "private"
            ],
            "x-enum-varnames": [
              "ScheduleVisibilityPublic",
              "ScheduleVisibilityOrg",
              "ScheduleVisibilityPrivate"
            ]
          },
          "dryRun": {
            "type": "boolean",
            "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
            "default": false,
            "x-oapi-codegen-extra-tags": {
              "db": "dry_run"
            },
            "x-order": 30
          },
          "createdByClient": {
            "type": "string",
            "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "db": "created_by_client",
              "json": "createdByClient,omitempty"
            },
            "x-order": 31
          },
          "lastOutcome": {
            "type": "string",
            "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
            "enum": [
              "completed",
              "failed",
              "cancelled"
            ],
            "x-enum-varnames": [
              "ScheduleLastOutcomeCompleted",
              "ScheduleLastOutcomeFailed",
              "ScheduleLastOutcomeCancelled"
            ],
            "x-oapi-codegen-extra-tags": {
              "db": "last_outcome",
              "json": "lastOutcome,omitempty"
            },
            "x-order": 32
          },
          "lastOutcomeEventId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "LastOutcomeEventID",
            "x-oapi-codegen-extra-tags": {
              "db": "last_outcome_event_id",
              "json": "lastOutcomeEventId,omitempty"
            },
            "x-order": 33
          }
        }
      },
      "ScheduleStatus": {
        "type": "string",
        "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
        "enum": [
          "pending",
          "scheduled",
          "assigned",
          "claimed",
          "running",
          "retrying",
          "completed",
          "failed",
          "cancelled"
        ],
        "x-enum-varnames": [
          "Pending",
          "Scheduled",
          "Assigned",
          "Claimed",
          "Running",
          "Retrying",
          "Completed",
          "Failed",
          "Cancelled"
        ]
      },
      "ScheduleWritableStatus": {
        "type": "string",
        "description": "The statuses a client may write. `pending` and `scheduled` arm the\nschedule; `cancelled` ends it without deleting it (moving a schedule\ninto `cancelled` needs the Cancel schedule key). Every other\n`ScheduleStatus` value is set by the server as the schedule is\nclaimed and released.\n",
        "enum": [
          "pending",
          "scheduled",
          "cancelled"
        ],
        "x-enum-varnames": [
          "ScheduleWritableStatusPending",
          "ScheduleWritableStatusScheduled",
          "ScheduleWritableStatusCancelled"
        ]
      },
      "ScheduleRecurrence": {
        "type": "string",
        "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
        "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
        "maxLength": 255,
        "default": ""
      },
      "ScheduleTimezone": {
        "type": "string",
        "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
        "minLength": 1,
        "maxLength": 64,
        "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
        "default": "UTC"
      },
      "ScheduleTargetType": {
        "type": "string",
        "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
        "pattern": "^[a-z][a-z0-9_]*$",
        "minLength": 1,
        "maxLength": 64
      },
      "ScheduleVisibility": {
        "type": "string",
        "description": "Visibility of the schedule: `public` allows completed runs to appear on\nthe unauthenticated public activity feed (subject to user preferences),\n`org` restricts visibility to members of the owning organization, and\n`private` restricts it to the schedule owner.\n",
        "enum": [
          "public",
          "org",
          "private"
        ],
        "x-enum-varnames": [
          "ScheduleVisibilityPublic",
          "ScheduleVisibilityOrg",
          "ScheduleVisibilityPrivate"
        ]
      },
      "ScheduleAction": {
        "type": "string",
        "description": "The command the posting client runs when it holds the schedule's\nclaim: one of its schedulable commands. Commands that are not here\n(unfollow, find, star, send, session checks, sign-in) cannot be\nscheduled. Three maps keyed by action carry the rest of the\ncontract as data: `x-args-schema` names the component schema of the\naction's `args` (the keys it accepts, their types and the ones it\nrequires), `x-platforms` lists the platforms it may run on (`all`\namong them where it may run on every platform it supports), and\n`x-multi-profile` lists the actions whose `params.profile` may be a\ncomma-separated list or `all`; every other action acts as one\nprofile. `x-ad-hoc` marks the ad-hoc engagement schedules, the ones\nthat act on an audience the person did not queue content for: an\naction mapped to an empty list is always ad-hoc, and an action mapped\nto argument names is ad-hoc when `args` carries any of them. A server\nvalidates a write against these maps, and a live ad-hoc write (not a dry\nrun) follows the approval rule (createSchedule).\n",
        "enum": [
          "post",
          "invite",
          "connect",
          "accept",
          "withdraw",
          "reconcile",
          "follow",
          "comment",
          "analytics",
          "report",
          "watch"
        ],
        "x-enum-varnames": [
          "ScheduleActionPost",
          "ScheduleActionInvite",
          "ScheduleActionConnect",
          "ScheduleActionAccept",
          "ScheduleActionWithdraw",
          "ScheduleActionReconcile",
          "ScheduleActionFollow",
          "ScheduleActionComment",
          "ScheduleActionAnalytics",
          "ScheduleActionReport",
          "ScheduleActionWatch"
        ],
        "x-enumDescriptions": {
          "post": "Post the queue - every approved, due content item of the profile and platform - or, with `args.amplify`, amplify one URL.",
          "invite": "Invite connections to follow a page (`args.page`).",
          "connect": "Connect with suggested people.",
          "accept": "Accept pending invitations.",
          "withdraw": "Withdraw sent invitations older than `args.olderThan` days; without `args.apply` it only previews.",
          "reconcile": "Reconcile the connection roster; without `args.apply` it only reports.",
          "follow": "Follow the accounts `args.target` names.",
          "comment": "Comment on a post - the queued comment item, or `args.message` on `args.target`.",
          "analytics": "Collect analytics for the profile.",
          "report": "Build the activity report.",
          "watch": "Search for the keywords `args.query` as one profile and keep what each run finds; on a `reddit`, `all` or no-platform watch, creating, arming or claiming it needs the Read Reddit key (scope `platforms:read`)."
        },
        "x-args-schema": {
          "post": "ScheduleArgsPost",
          "invite": "ScheduleArgsInvite",
          "connect": "ScheduleArgsConnect",
          "accept": "ScheduleArgsAccept",
          "withdraw": "ScheduleArgsWithdraw",
          "reconcile": "ScheduleArgsReconcile",
          "follow": "ScheduleArgsFollow",
          "comment": "ScheduleArgsComment",
          "analytics": "ScheduleArgsAnalytics",
          "report": "ScheduleArgsReport",
          "watch": "ScheduleArgsWatch"
        },
        "x-platforms": {
          "post": [
            "all",
            "bluesky",
            "github",
            "hn",
            "layer5",
            "linkedin",
            "meshery",
            "reddit",
            "slack",
            "x",
            "youtube",
            "tiktok"
          ],
          "invite": [
            "all",
            "linkedin"
          ],
          "connect": [
            "all",
            "linkedin"
          ],
          "accept": [
            "all",
            "linkedin"
          ],
          "withdraw": [
            "all",
            "linkedin"
          ],
          "reconcile": [
            "all",
            "linkedin"
          ],
          "follow": [
            "all",
            "bluesky",
            "github",
            "x"
          ],
          "comment": [
            "all",
            "bluesky",
            "linkedin",
            "reddit"
          ],
          "analytics": [
            "all",
            "bluesky",
            "github",
            "linkedin",
            "x",
            "youtube"
          ],
          "report": [
            "all"
          ],
          "watch": [
            "all",
            "bluesky",
            "github",
            "reddit"
          ]
        },
        "x-multi-profile": [
          "post",
          "invite",
          "accept",
          "follow",
          "comment",
          "analytics",
          "report"
        ],
        "x-ad-hoc": {
          "follow": [],
          "invite": [],
          "connect": [],
          "accept": [],
          "post": [
            "amplify"
          ],
          "comment": [
            "message"
          ]
        }
      },
      "SchedulePlatform": {
        "type": "string",
        "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
        "enum": [
          "all",
          "bluesky",
          "github",
          "hn",
          "layer5",
          "linkedin",
          "meshery",
          "reddit",
          "slack",
          "x",
          "youtube",
          "tiktok"
        ],
        "x-enum-varnames": [
          "SchedulePlatformAll",
          "SchedulePlatformBluesky",
          "SchedulePlatformGithub",
          "SchedulePlatformHn",
          "SchedulePlatformLayer5",
          "SchedulePlatformLinkedin",
          "SchedulePlatformMeshery",
          "SchedulePlatformReddit",
          "SchedulePlatformSlack",
          "SchedulePlatformX",
          "SchedulePlatformYoutube",
          "SchedulePlatformTiktok"
        ]
      },
      "ScheduleDriverMode": {
        "type": "string",
        "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
        "enum": [
          "default",
          "extension",
          "extension-classic",
          "extension-background",
          "cdp",
          "persistent"
        ],
        "x-enum-varnames": [
          "ScheduleDriverModeDefault",
          "ScheduleDriverModeExtension",
          "ScheduleDriverModeExtensionClassic",
          "ScheduleDriverModeExtensionBackground",
          "ScheduleDriverModeCdp",
          "ScheduleDriverModePersistent"
        ]
      },
      "ScheduleParamsPayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Client-settable schedule parameters. Sent on a write, it replaces the\nstored parameters as a whole, except `rowNumber`, which the server\nassigns on create and keeps on every update; a payload that carries\n`rowNumber` is refused with 400, as is any other key not listed here.\n`profile` is required unless the action is `report`, and the server\nchecks `platform` and `args` against the action (`ScheduleAction`).\n`args.subreddit` and `args.window` are refused with 400 unless\n`platform` is `reddit`: the posting client refuses them on a Bluesky\nor GitHub leg before it searches, so a watch on those platforms would\nnever run, and one on `all` (or with no platform) would read only\nReddit and fail its other legs on every run.\n",
        "not": {
          "required": [
            "args"
          ],
          "properties": {
            "platform": {
              "not": {
                "enum": [
                  "reddit"
                ]
              }
            },
            "args": {
              "anyOf": [
                {
                  "required": [
                    "subreddit"
                  ]
                },
                {
                  "required": [
                    "window"
                  ]
                }
              ]
            }
          }
        },
        "properties": {
          "profile": {
            "type": "string",
            "description": "Name of the publishing profile the action runs as. A\ncomma-separated list or `all` is accepted only for the actions in\n`x-multi-profile` on `ScheduleAction`. Required unless the action\nis `report`.\n",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 1
          },
          "platform": {
            "x-order": 2,
            "type": "string",
            "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
            "enum": [
              "all",
              "bluesky",
              "github",
              "hn",
              "layer5",
              "linkedin",
              "meshery",
              "reddit",
              "slack",
              "x",
              "youtube",
              "tiktok"
            ],
            "x-enum-varnames": [
              "SchedulePlatformAll",
              "SchedulePlatformBluesky",
              "SchedulePlatformGithub",
              "SchedulePlatformHn",
              "SchedulePlatformLayer5",
              "SchedulePlatformLinkedin",
              "SchedulePlatformMeshery",
              "SchedulePlatformReddit",
              "SchedulePlatformSlack",
              "SchedulePlatformX",
              "SchedulePlatformYoutube",
              "SchedulePlatformTiktok"
            ]
          },
          "driverMode": {
            "x-order": 3,
            "type": "string",
            "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
            "enum": [
              "default",
              "extension",
              "extension-classic",
              "extension-background",
              "cdp",
              "persistent"
            ],
            "x-enum-varnames": [
              "ScheduleDriverModeDefault",
              "ScheduleDriverModeExtension",
              "ScheduleDriverModeExtensionClassic",
              "ScheduleDriverModeExtensionBackground",
              "ScheduleDriverModeCdp",
              "ScheduleDriverModePersistent"
            ]
          },
          "args": {
            "x-order": 4,
            "type": "object",
            "additionalProperties": false,
            "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
            "properties": {
              "target": {
                "type": "string",
                "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                "minLength": 1,
                "maxLength": 2048
              },
              "amplify": {
                "type": "string",
                "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                "minLength": 1,
                "maxLength": 2048
              },
              "message": {
                "type": "string",
                "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                "minLength": 1,
                "maxLength": 10000
              },
              "page": {
                "type": "string",
                "description": "The page `invite` invites connections to follow.",
                "minLength": 1,
                "maxLength": 2048
              },
              "source": {
                "type": "string",
                "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                "minLength": 1,
                "maxLength": 255
              },
              "limit": {
                "type": "integer",
                "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                "minimum": 0
              },
              "olderThan": {
                "type": "integer",
                "description": "For `withdraw`, the age in days an invitation must exceed.",
                "minimum": 0
              },
              "lookback": {
                "type": "integer",
                "description": "For `analytics`, how many days back to collect.",
                "minimum": 0
              },
              "sample": {
                "type": "integer",
                "description": "How many roster entries `connect` or `reconcile` samples.",
                "minimum": 0
              },
              "apply": {
                "type": "boolean",
                "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
              },
              "reconcile": {
                "type": "boolean",
                "description": "For `connect`, reconcile the roster first."
              },
              "connections": {
                "type": "string",
                "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                "minLength": 1,
                "maxLength": 255,
                "pattern": "^[^/\\\\.][^/\\\\]*$"
              },
              "exclude": {
                "type": "string",
                "description": "Comma-separated accounts or items the run leaves alone.",
                "minLength": 1,
                "maxLength": 2048
              },
              "headless": {
                "type": "boolean",
                "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
              },
              "verbose": {
                "type": "boolean",
                "description": "Write a detailed run log."
              },
              "query": {
                "type": "string",
                "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                "minLength": 1,
                "maxLength": 2048
              },
              "subreddit": {
                "type": "string",
                "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                "minLength": 1,
                "maxLength": 255
              },
              "sort": {
                "type": "string",
                "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                "enum": [
                  "top",
                  "latest"
                ],
                "x-enum-varnames": [
                  "ScheduleWatchSortTop",
                  "ScheduleWatchSortLatest"
                ]
              },
              "window": {
                "type": "string",
                "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                "enum": [
                  "hour",
                  "day",
                  "week",
                  "month",
                  "year",
                  "all"
                ],
                "x-enum-varnames": [
                  "ScheduleWatchWindowHour",
                  "ScheduleWatchWindowDay",
                  "ScheduleWatchWindowWeek",
                  "ScheduleWatchWindowMonth",
                  "ScheduleWatchWindowYear",
                  "ScheduleWatchWindowAll"
                ]
              },
              "redditConsent": {
                "type": "boolean",
                "deprecated": true,
                "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
              }
            }
          },
          "heldMaxRetries": {
            "type": "integer",
            "minimum": 0,
            "description": "Bookkeeping of the posting client: the schedule's own\n`maxRetries` while the client raised it for one retry its Posture\ngranted. Written and removed by that client only; other clients\nleave it out.\n",
            "x-order": 5
          }
        }
      },
      "ScheduleParams": {
        "type": "object",
        "description": "A schedule's parameters as stored and returned: the client-settable\nparameters (`ScheduleParamsPayload`) plus `rowNumber`, which the\nserver assigns.\n",
        "required": [
          "rowNumber"
        ],
        "properties": {
          "rowNumber": {
            "type": "integer",
            "format": "int64",
            "minimum": 1,
            "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
            "x-order": 1
          },
          "profile": {
            "type": "string",
            "description": "Name of the publishing profile the action runs as.",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 2
          },
          "platform": {
            "x-order": 3,
            "type": "string",
            "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
            "enum": [
              "all",
              "bluesky",
              "github",
              "hn",
              "layer5",
              "linkedin",
              "meshery",
              "reddit",
              "slack",
              "x",
              "youtube",
              "tiktok"
            ],
            "x-enum-varnames": [
              "SchedulePlatformAll",
              "SchedulePlatformBluesky",
              "SchedulePlatformGithub",
              "SchedulePlatformHn",
              "SchedulePlatformLayer5",
              "SchedulePlatformLinkedin",
              "SchedulePlatformMeshery",
              "SchedulePlatformReddit",
              "SchedulePlatformSlack",
              "SchedulePlatformX",
              "SchedulePlatformYoutube",
              "SchedulePlatformTiktok"
            ]
          },
          "driverMode": {
            "x-order": 4,
            "type": "string",
            "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
            "enum": [
              "default",
              "extension",
              "extension-classic",
              "extension-background",
              "cdp",
              "persistent"
            ],
            "x-enum-varnames": [
              "ScheduleDriverModeDefault",
              "ScheduleDriverModeExtension",
              "ScheduleDriverModeExtensionClassic",
              "ScheduleDriverModeExtensionBackground",
              "ScheduleDriverModeCdp",
              "ScheduleDriverModePersistent"
            ]
          },
          "args": {
            "x-order": 5,
            "type": "object",
            "additionalProperties": false,
            "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
            "properties": {
              "target": {
                "type": "string",
                "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                "minLength": 1,
                "maxLength": 2048
              },
              "amplify": {
                "type": "string",
                "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                "minLength": 1,
                "maxLength": 2048
              },
              "message": {
                "type": "string",
                "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                "minLength": 1,
                "maxLength": 10000
              },
              "page": {
                "type": "string",
                "description": "The page `invite` invites connections to follow.",
                "minLength": 1,
                "maxLength": 2048
              },
              "source": {
                "type": "string",
                "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                "minLength": 1,
                "maxLength": 255
              },
              "limit": {
                "type": "integer",
                "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                "minimum": 0
              },
              "olderThan": {
                "type": "integer",
                "description": "For `withdraw`, the age in days an invitation must exceed.",
                "minimum": 0
              },
              "lookback": {
                "type": "integer",
                "description": "For `analytics`, how many days back to collect.",
                "minimum": 0
              },
              "sample": {
                "type": "integer",
                "description": "How many roster entries `connect` or `reconcile` samples.",
                "minimum": 0
              },
              "apply": {
                "type": "boolean",
                "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
              },
              "reconcile": {
                "type": "boolean",
                "description": "For `connect`, reconcile the roster first."
              },
              "connections": {
                "type": "string",
                "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                "minLength": 1,
                "maxLength": 255,
                "pattern": "^[^/\\\\.][^/\\\\]*$"
              },
              "exclude": {
                "type": "string",
                "description": "Comma-separated accounts or items the run leaves alone.",
                "minLength": 1,
                "maxLength": 2048
              },
              "headless": {
                "type": "boolean",
                "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
              },
              "verbose": {
                "type": "boolean",
                "description": "Write a detailed run log."
              },
              "query": {
                "type": "string",
                "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                "minLength": 1,
                "maxLength": 2048
              },
              "subreddit": {
                "type": "string",
                "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                "minLength": 1,
                "maxLength": 255
              },
              "sort": {
                "type": "string",
                "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                "enum": [
                  "top",
                  "latest"
                ],
                "x-enum-varnames": [
                  "ScheduleWatchSortTop",
                  "ScheduleWatchSortLatest"
                ]
              },
              "window": {
                "type": "string",
                "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                "enum": [
                  "hour",
                  "day",
                  "week",
                  "month",
                  "year",
                  "all"
                ],
                "x-enum-varnames": [
                  "ScheduleWatchWindowHour",
                  "ScheduleWatchWindowDay",
                  "ScheduleWatchWindowWeek",
                  "ScheduleWatchWindowMonth",
                  "ScheduleWatchWindowYear",
                  "ScheduleWatchWindowAll"
                ]
              },
              "redditConsent": {
                "type": "boolean",
                "deprecated": true,
                "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
              }
            }
          },
          "heldMaxRetries": {
            "type": "integer",
            "minimum": 0,
            "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
            "x-order": 6
          }
        }
      },
      "ScheduleArgs": {
        "type": "object",
        "additionalProperties": false,
        "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
        "properties": {
          "target": {
            "type": "string",
            "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
            "minLength": 1,
            "maxLength": 2048
          },
          "amplify": {
            "type": "string",
            "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
            "minLength": 1,
            "maxLength": 2048
          },
          "message": {
            "type": "string",
            "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
            "minLength": 1,
            "maxLength": 10000
          },
          "page": {
            "type": "string",
            "description": "The page `invite` invites connections to follow.",
            "minLength": 1,
            "maxLength": 2048
          },
          "source": {
            "type": "string",
            "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
            "minLength": 1,
            "maxLength": 255
          },
          "limit": {
            "type": "integer",
            "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
            "minimum": 0
          },
          "olderThan": {
            "type": "integer",
            "description": "For `withdraw`, the age in days an invitation must exceed.",
            "minimum": 0
          },
          "lookback": {
            "type": "integer",
            "description": "For `analytics`, how many days back to collect.",
            "minimum": 0
          },
          "sample": {
            "type": "integer",
            "description": "How many roster entries `connect` or `reconcile` samples.",
            "minimum": 0
          },
          "apply": {
            "type": "boolean",
            "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
          },
          "reconcile": {
            "type": "boolean",
            "description": "For `connect`, reconcile the roster first."
          },
          "connections": {
            "type": "string",
            "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[^/\\\\.][^/\\\\]*$"
          },
          "exclude": {
            "type": "string",
            "description": "Comma-separated accounts or items the run leaves alone.",
            "minLength": 1,
            "maxLength": 2048
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          },
          "query": {
            "type": "string",
            "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
            "minLength": 1,
            "maxLength": 2048
          },
          "subreddit": {
            "type": "string",
            "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
            "minLength": 1,
            "maxLength": 255
          },
          "sort": {
            "type": "string",
            "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
            "enum": [
              "top",
              "latest"
            ],
            "x-enum-varnames": [
              "ScheduleWatchSortTop",
              "ScheduleWatchSortLatest"
            ]
          },
          "window": {
            "type": "string",
            "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
            "enum": [
              "hour",
              "day",
              "week",
              "month",
              "year",
              "all"
            ],
            "x-enum-varnames": [
              "ScheduleWatchWindowHour",
              "ScheduleWatchWindowDay",
              "ScheduleWatchWindowWeek",
              "ScheduleWatchWindowMonth",
              "ScheduleWatchWindowYear",
              "ScheduleWatchWindowAll"
            ]
          },
          "redditConsent": {
            "type": "boolean",
            "deprecated": true,
            "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
          }
        }
      },
      "ScheduleArgsPost": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `post` accepts.",
        "properties": {
          "target": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "The channel or thread to post to."
          },
          "amplify": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "A URL to amplify instead of posting the queue."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "Items the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsInvite": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `invite` accepts. `page` is required.",
        "required": [
          "page"
        ],
        "properties": {
          "page": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "The page to invite connections to follow."
          },
          "source": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "Where to find the people to invite."
          },
          "limit": {
            "type": "integer",
            "minimum": 0,
            "description": "The most people one run invites."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "People the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsConnect": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `connect` accepts.",
        "properties": {
          "limit": {
            "type": "integer",
            "minimum": 0,
            "description": "The most people one run connects with."
          },
          "reconcile": {
            "type": "boolean",
            "description": "Reconcile the roster first."
          },
          "apply": {
            "type": "boolean",
            "description": "Act instead of previewing the reconcile."
          },
          "connections": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[^/\\\\.][^/\\\\]*$",
            "description": "File name of a connections export in the desktop app's data folder; a path is refused."
          },
          "sample": {
            "type": "integer",
            "minimum": 0,
            "description": "How many roster entries to sample."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "People the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsAccept": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `accept` accepts.",
        "properties": {
          "limit": {
            "type": "integer",
            "minimum": 0,
            "description": "The most invitations one run accepts."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "People the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsWithdraw": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `withdraw` accepts. It takes no Posture.",
        "properties": {
          "olderThan": {
            "type": "integer",
            "minimum": 0,
            "description": "The age in days an invitation must exceed."
          },
          "limit": {
            "type": "integer",
            "minimum": 0,
            "description": "The most invitations one run withdraws."
          },
          "apply": {
            "type": "boolean",
            "description": "Withdraw instead of previewing."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "People the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsReconcile": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `reconcile` accepts. It takes no Posture.",
        "properties": {
          "apply": {
            "type": "boolean",
            "description": "Act instead of reporting."
          },
          "connections": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "pattern": "^[^/\\\\.][^/\\\\]*$",
            "description": "File name of a connections export in the desktop app's data folder; a path is refused."
          },
          "sample": {
            "type": "integer",
            "minimum": 0,
            "description": "How many roster entries to sample."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "People the run leaves alone."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsFollow": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `follow` accepts. `target` is required.",
        "required": [
          "target"
        ],
        "properties": {
          "target": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "The accounts to follow."
          },
          "limit": {
            "type": "integer",
            "minimum": 0,
            "description": "The most accounts one run follows; 0 follows the target alone."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "Accounts the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsComment": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `comment` accepts. Without `target` and `message` it posts the queued comment item.",
        "properties": {
          "target": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "The URL of the post to comment on."
          },
          "message": {
            "type": "string",
            "minLength": 1,
            "maxLength": 10000,
            "description": "The comment text."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "Items the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsAnalytics": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `analytics` accepts. It takes no Posture.",
        "properties": {
          "lookback": {
            "type": "integer",
            "minimum": 0,
            "description": "How many days back to collect."
          },
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "Items the run leaves alone."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsReport": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `report` accepts. It takes no Posture.",
        "properties": {
          "exclude": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "Items the report leaves out."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleArgsWatch": {
        "type": "object",
        "additionalProperties": false,
        "description": "The `args` `watch` accepts. `query` is required: an unattended watch\nhas nothing to search for without it. `window` is refused with 400\nunless `sort` is `top`, the only order the posting client reads a\nReddit time window with. The schedule's `posture` sets the pace of\nits reads.\n",
        "required": [
          "query"
        ],
        "not": {
          "required": [
            "window"
          ],
          "properties": {
            "sort": {
              "not": {
                "enum": [
                  "top"
                ]
              }
            }
          }
        },
        "properties": {
          "query": {
            "type": "string",
            "minLength": 1,
            "maxLength": 2048,
            "description": "The words to search for; the posting client accepts Lucene syntax."
          },
          "subreddit": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255,
            "description": "With `platform` `reddit` only, refused with 400 otherwise: the one subreddit to search, named without the `r/` prefix."
          },
          "sort": {
            "type": "string",
            "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
            "enum": [
              "top",
              "latest"
            ],
            "x-enum-varnames": [
              "ScheduleWatchSortTop",
              "ScheduleWatchSortLatest"
            ]
          },
          "window": {
            "type": "string",
            "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
            "enum": [
              "hour",
              "day",
              "week",
              "month",
              "year",
              "all"
            ],
            "x-enum-varnames": [
              "ScheduleWatchWindowHour",
              "ScheduleWatchWindowDay",
              "ScheduleWatchWindowWeek",
              "ScheduleWatchWindowMonth",
              "ScheduleWatchWindowYear",
              "ScheduleWatchWindowAll"
            ]
          },
          "limit": {
            "type": "integer",
            "minimum": 1,
            "maximum": 100,
            "description": "The most results each platform reads per run, 1 to 100; the posting client reads 25 when it is left out."
          },
          "redditConsent": {
            "type": "boolean",
            "deprecated": true,
            "description": "Deprecated and ignored; still accepted, slated for removal. The Read Reddit key (scope `platforms:read`) alone decides whether Reddit is read."
          },
          "headless": {
            "type": "boolean",
            "description": "Run the browser without a window (true) or with one (false); omitted lets the app choose."
          },
          "verbose": {
            "type": "boolean",
            "description": "Write a detailed run log."
          }
        }
      },
      "ScheduleWatchSort": {
        "type": "string",
        "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
        "enum": [
          "top",
          "latest"
        ],
        "x-enum-varnames": [
          "ScheduleWatchSortTop",
          "ScheduleWatchSortLatest"
        ]
      },
      "ScheduleWatchWindow": {
        "type": "string",
        "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
        "enum": [
          "hour",
          "day",
          "week",
          "month",
          "year",
          "all"
        ],
        "x-enum-varnames": [
          "ScheduleWatchWindowHour",
          "ScheduleWatchWindowDay",
          "ScheduleWatchWindowWeek",
          "ScheduleWatchWindowMonth",
          "ScheduleWatchWindowYear",
          "ScheduleWatchWindowAll"
        ]
      },
      "SchedulePayload": {
        "type": "object",
        "additionalProperties": false,
        "description": "Payload for creating or updating a schedule. Contains only\nclient-settable fields; the owning `organizationId`, `createdBy`, the\nclaim, `pausedAt`, `pausedBy`, `lastRunAt`, `lastError` and the\ntimestamps are server-managed and refused as unknown fields, as are\n`createdByClient`, `lastOutcome`, `lastOutcomeEventId` and\n`params.rowNumber`. Pausing is a field, not an operation: `paused`\npauses or resumes the schedule. `status` accepts only `pending`,\n`scheduled` and `cancelled` here (otherwise 400); the other values\nare set by the server as the schedule is claimed and released.\n`expectedUpdatedAt` is a precondition, not a stored field.\n",
        "required": [
          "name",
          "action"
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
              "json": "id,omitempty"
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
            "x-oapi-codegen-extra-tags": {
              "json": "workspaceId,omitempty"
            }
          },
          "name": {
            "type": "string",
            "description": "Human-readable name for the schedule.",
            "minLength": 1,
            "maxLength": 255
          },
          "action": {
            "type": "string",
            "description": "The command the posting client runs when it holds the schedule's\nclaim: one of its schedulable commands. Commands that are not here\n(unfollow, find, star, send, session checks, sign-in) cannot be\nscheduled. Three maps keyed by action carry the rest of the\ncontract as data: `x-args-schema` names the component schema of the\naction's `args` (the keys it accepts, their types and the ones it\nrequires), `x-platforms` lists the platforms it may run on (`all`\namong them where it may run on every platform it supports), and\n`x-multi-profile` lists the actions whose `params.profile` may be a\ncomma-separated list or `all`; every other action acts as one\nprofile. `x-ad-hoc` marks the ad-hoc engagement schedules, the ones\nthat act on an audience the person did not queue content for: an\naction mapped to an empty list is always ad-hoc, and an action mapped\nto argument names is ad-hoc when `args` carries any of them. A server\nvalidates a write against these maps, and a live ad-hoc write (not a dry\nrun) follows the approval rule (createSchedule).\n",
            "enum": [
              "post",
              "invite",
              "connect",
              "accept",
              "withdraw",
              "reconcile",
              "follow",
              "comment",
              "analytics",
              "report",
              "watch"
            ],
            "x-enum-varnames": [
              "ScheduleActionPost",
              "ScheduleActionInvite",
              "ScheduleActionConnect",
              "ScheduleActionAccept",
              "ScheduleActionWithdraw",
              "ScheduleActionReconcile",
              "ScheduleActionFollow",
              "ScheduleActionComment",
              "ScheduleActionAnalytics",
              "ScheduleActionReport",
              "ScheduleActionWatch"
            ],
            "x-enumDescriptions": {
              "post": "Post the queue - every approved, due content item of the profile and platform - or, with `args.amplify`, amplify one URL.",
              "invite": "Invite connections to follow a page (`args.page`).",
              "connect": "Connect with suggested people.",
              "accept": "Accept pending invitations.",
              "withdraw": "Withdraw sent invitations older than `args.olderThan` days; without `args.apply` it only previews.",
              "reconcile": "Reconcile the connection roster; without `args.apply` it only reports.",
              "follow": "Follow the accounts `args.target` names.",
              "comment": "Comment on a post - the queued comment item, or `args.message` on `args.target`.",
              "analytics": "Collect analytics for the profile.",
              "report": "Build the activity report.",
              "watch": "Search for the keywords `args.query` as one profile and keep what each run finds; on a `reddit`, `all` or no-platform watch, creating, arming or claiming it needs the Read Reddit key (scope `platforms:read`)."
            },
            "x-args-schema": {
              "post": "ScheduleArgsPost",
              "invite": "ScheduleArgsInvite",
              "connect": "ScheduleArgsConnect",
              "accept": "ScheduleArgsAccept",
              "withdraw": "ScheduleArgsWithdraw",
              "reconcile": "ScheduleArgsReconcile",
              "follow": "ScheduleArgsFollow",
              "comment": "ScheduleArgsComment",
              "analytics": "ScheduleArgsAnalytics",
              "report": "ScheduleArgsReport",
              "watch": "ScheduleArgsWatch"
            },
            "x-platforms": {
              "post": [
                "all",
                "bluesky",
                "github",
                "hn",
                "layer5",
                "linkedin",
                "meshery",
                "reddit",
                "slack",
                "x",
                "youtube",
                "tiktok"
              ],
              "invite": [
                "all",
                "linkedin"
              ],
              "connect": [
                "all",
                "linkedin"
              ],
              "accept": [
                "all",
                "linkedin"
              ],
              "withdraw": [
                "all",
                "linkedin"
              ],
              "reconcile": [
                "all",
                "linkedin"
              ],
              "follow": [
                "all",
                "bluesky",
                "github",
                "x"
              ],
              "comment": [
                "all",
                "bluesky",
                "linkedin",
                "reddit"
              ],
              "analytics": [
                "all",
                "bluesky",
                "github",
                "linkedin",
                "x",
                "youtube"
              ],
              "report": [
                "all"
              ],
              "watch": [
                "all",
                "bluesky",
                "github",
                "reddit"
              ]
            },
            "x-multi-profile": [
              "post",
              "invite",
              "accept",
              "follow",
              "comment",
              "analytics",
              "report"
            ],
            "x-ad-hoc": {
              "follow": [],
              "invite": [],
              "connect": [],
              "accept": [],
              "post": [
                "amplify"
              ],
              "comment": [
                "message"
              ]
            }
          },
          "targetType": {
            "description": "Type of the resource the schedule acts on (`content_item` or\n`profile` where the server serves them). Stored and checked, but\nthe posting client does not act on it yet: a `post` schedule\nposts every approved, due queue item of its profile and platform\nuntil the client supports a `content_item` target.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "targetType,omitempty"
            },
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*$",
            "minLength": 1,
            "maxLength": 64
          },
          "targetId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "TargetID",
            "x-oapi-codegen-extra-tags": {
              "json": "targetId,omitempty"
            }
          },
          "params": {
            "type": "object",
            "additionalProperties": false,
            "description": "Client-settable schedule parameters. Sent on a write, it replaces the\nstored parameters as a whole, except `rowNumber`, which the server\nassigns on create and keeps on every update; a payload that carries\n`rowNumber` is refused with 400, as is any other key not listed here.\n`profile` is required unless the action is `report`, and the server\nchecks `platform` and `args` against the action (`ScheduleAction`).\n`args.subreddit` and `args.window` are refused with 400 unless\n`platform` is `reddit`: the posting client refuses them on a Bluesky\nor GitHub leg before it searches, so a watch on those platforms would\nnever run, and one on `all` (or with no platform) would read only\nReddit and fail its other legs on every run.\n",
            "not": {
              "required": [
                "args"
              ],
              "properties": {
                "platform": {
                  "not": {
                    "enum": [
                      "reddit"
                    ]
                  }
                },
                "args": {
                  "anyOf": [
                    {
                      "required": [
                        "subreddit"
                      ]
                    },
                    {
                      "required": [
                        "window"
                      ]
                    }
                  ]
                }
              }
            },
            "properties": {
              "profile": {
                "type": "string",
                "description": "Name of the publishing profile the action runs as. A\ncomma-separated list or `all` is accepted only for the actions in\n`x-multi-profile` on `ScheduleAction`. Required unless the action\nis `report`.\n",
                "minLength": 1,
                "maxLength": 255,
                "x-order": 1
              },
              "platform": {
                "x-order": 2,
                "type": "string",
                "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                "enum": [
                  "all",
                  "bluesky",
                  "github",
                  "hn",
                  "layer5",
                  "linkedin",
                  "meshery",
                  "reddit",
                  "slack",
                  "x",
                  "youtube",
                  "tiktok"
                ],
                "x-enum-varnames": [
                  "SchedulePlatformAll",
                  "SchedulePlatformBluesky",
                  "SchedulePlatformGithub",
                  "SchedulePlatformHn",
                  "SchedulePlatformLayer5",
                  "SchedulePlatformLinkedin",
                  "SchedulePlatformMeshery",
                  "SchedulePlatformReddit",
                  "SchedulePlatformSlack",
                  "SchedulePlatformX",
                  "SchedulePlatformYoutube",
                  "SchedulePlatformTiktok"
                ]
              },
              "driverMode": {
                "x-order": 3,
                "type": "string",
                "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                "enum": [
                  "default",
                  "extension",
                  "extension-classic",
                  "extension-background",
                  "cdp",
                  "persistent"
                ],
                "x-enum-varnames": [
                  "ScheduleDriverModeDefault",
                  "ScheduleDriverModeExtension",
                  "ScheduleDriverModeExtensionClassic",
                  "ScheduleDriverModeExtensionBackground",
                  "ScheduleDriverModeCdp",
                  "ScheduleDriverModePersistent"
                ]
              },
              "args": {
                "x-order": 4,
                "type": "object",
                "additionalProperties": false,
                "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                "properties": {
                  "target": {
                    "type": "string",
                    "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "amplify": {
                    "type": "string",
                    "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "message": {
                    "type": "string",
                    "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                    "minLength": 1,
                    "maxLength": 10000
                  },
                  "page": {
                    "type": "string",
                    "description": "The page `invite` invites connections to follow.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "source": {
                    "type": "string",
                    "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "limit": {
                    "type": "integer",
                    "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                    "minimum": 0
                  },
                  "olderThan": {
                    "type": "integer",
                    "description": "For `withdraw`, the age in days an invitation must exceed.",
                    "minimum": 0
                  },
                  "lookback": {
                    "type": "integer",
                    "description": "For `analytics`, how many days back to collect.",
                    "minimum": 0
                  },
                  "sample": {
                    "type": "integer",
                    "description": "How many roster entries `connect` or `reconcile` samples.",
                    "minimum": 0
                  },
                  "apply": {
                    "type": "boolean",
                    "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                  },
                  "reconcile": {
                    "type": "boolean",
                    "description": "For `connect`, reconcile the roster first."
                  },
                  "connections": {
                    "type": "string",
                    "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                    "minLength": 1,
                    "maxLength": 255,
                    "pattern": "^[^/\\\\.][^/\\\\]*$"
                  },
                  "exclude": {
                    "type": "string",
                    "description": "Comma-separated accounts or items the run leaves alone.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "headless": {
                    "type": "boolean",
                    "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                  },
                  "verbose": {
                    "type": "boolean",
                    "description": "Write a detailed run log."
                  },
                  "query": {
                    "type": "string",
                    "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                    "minLength": 1,
                    "maxLength": 2048
                  },
                  "subreddit": {
                    "type": "string",
                    "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "sort": {
                    "type": "string",
                    "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                    "enum": [
                      "top",
                      "latest"
                    ],
                    "x-enum-varnames": [
                      "ScheduleWatchSortTop",
                      "ScheduleWatchSortLatest"
                    ]
                  },
                  "window": {
                    "type": "string",
                    "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                    "enum": [
                      "hour",
                      "day",
                      "week",
                      "month",
                      "year",
                      "all"
                    ],
                    "x-enum-varnames": [
                      "ScheduleWatchWindowHour",
                      "ScheduleWatchWindowDay",
                      "ScheduleWatchWindowWeek",
                      "ScheduleWatchWindowMonth",
                      "ScheduleWatchWindowYear",
                      "ScheduleWatchWindowAll"
                    ]
                  },
                  "redditConsent": {
                    "type": "boolean",
                    "deprecated": true,
                    "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                  }
                }
              },
              "heldMaxRetries": {
                "type": "integer",
                "minimum": 0,
                "description": "Bookkeeping of the posting client: the schedule's own\n`maxRetries` while the client raised it for one retry its Posture\ngranted. Written and removed by that client only; other clients\nleave it out.\n",
                "x-order": 5
              }
            }
          },
          "dryRun": {
            "type": "boolean",
            "description": "`true` makes every run a rehearsal: the posting client walks the\naction without acting on any platform and records nothing as\ndone, then releases the claim with the rehearsal's outcome and\nevent. Omitted on create it is false; omitted on update it is\nkept. A dry-run schedule is never held by the approval rule.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "dryRun,omitempty"
            }
          },
          "expectedUpdatedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Precondition for an update: the `updatedAt` the schedule carried\nwhen it was last read. When it no longer equals the stored\n`updatedAt` the update is refused with 412 and nothing is\nwritten. Ignored on create.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "expectedUpdatedAt,omitempty"
            }
          },
          "enabled": {
            "type": "boolean",
            "description": "Whether the schedule is eligible to run.",
            "default": true
          },
          "runAt": {
            "type": "string",
            "format": "date-time",
            "description": "Time the schedule first becomes due.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            }
          },
          "nextRunAt": {
            "type": "string",
            "format": "date-time",
            "description": "Next time the schedule becomes due. Omitted on create, it defaults to `runAt`; omitted on update, it is kept. Send null for never due again.",
            "nullable": true,
            "x-go-type": "core.NullTime",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/core",
              "name": "core"
            }
          },
          "recurrence": {
            "type": "string",
            "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
            "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
            "maxLength": 255,
            "default": ""
          },
          "timezone": {
            "type": "string",
            "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
            "minLength": 1,
            "maxLength": 64,
            "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
            "default": "UTC"
          },
          "status": {
            "type": "string",
            "description": "The statuses a client may write. `pending` and `scheduled` arm the\nschedule; `cancelled` ends it without deleting it (moving a schedule\ninto `cancelled` needs the Cancel schedule key). Every other\n`ScheduleStatus` value is set by the server as the schedule is\nclaimed and released.\n",
            "enum": [
              "pending",
              "scheduled",
              "cancelled"
            ],
            "x-enum-varnames": [
              "ScheduleWritableStatusPending",
              "ScheduleWritableStatusScheduled",
              "ScheduleWritableStatusCancelled"
            ]
          },
          "retryCount": {
            "type": "integer",
            "description": "Retries used so far for the current run, for example 0 to re-arm a schedule. Omitted on update, it is kept.",
            "minimum": 0
          },
          "maxRetries": {
            "type": "integer",
            "description": "Maximum retries before the run is marked failed.",
            "minimum": 0,
            "default": 0
          },
          "retryDelayMinutes": {
            "type": "integer",
            "description": "Minutes to wait before a retry becomes due.",
            "minimum": 0,
            "default": 0
          },
          "paused": {
            "type": "boolean",
            "description": "`true` pauses the schedule so it is never claimed; `false`\nresumes it. Omit to leave the pause unchanged. The server records\n`pausedAt` and `pausedBy`.\n"
          },
          "pauseReason": {
            "type": "string",
            "description": "Reason for pausing; stored only while `paused` is true and cleared on resume.",
            "maxLength": 1000
          },
          "posture": {
            "x-go-type": "*posturev1beta3.Posture",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/posture",
              "name": "posturev1beta3"
            },
            "description": "Optional Posture this schedule runs under, resolved above\nthe profile x platform resolution and below an explicit per-run\nflag. Omit to inherit: the schedule then runs under whatever\nprofile x platform, configuration, environment, account or\ndefault resolves to, exactly as before.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "posture,omitempty"
            },
            "$schema": "http://json-schema.org/draft-07/schema#",
            "title": "Posture Schema",
            "type": "string",
            "enum": [
              "cautious",
              "standard",
              "brisk"
            ]
          },
          "visibility": {
            "description": "Visibility of the schedule: `public`, `org`, or `private`.\nDefaults to `public` on creation. Omitted on update, the existing\nvisibility is preserved.\n",
            "x-oapi-codegen-extra-tags": {
              "json": "visibility,omitempty"
            },
            "type": "string",
            "enum": [
              "public",
              "org",
              "private"
            ],
            "x-enum-varnames": [
              "ScheduleVisibilityPublic",
              "ScheduleVisibilityOrg",
              "ScheduleVisibilityPrivate"
            ]
          }
        }
      },
      "SchedulePage": {
        "type": "object",
        "description": "Paginated collection of schedules.",
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "schedules"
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
          "schedules": {
            "type": "array",
            "items": {
              "x-go-type": "Schedule",
              "$schema": "http://json-schema.org/draft-07/schema#",
              "title": "Schedule Schema",
              "description": "Server-returned schedule. A schedule is a job: an action to run, what it\nacts on (`targetType`, `targetId`) and its parameters, when it is due\n(`runAt`, `nextRunAt`, `recurrence` in `timezone`), its retry budget and\nits outcome. Schedules belong to an organization and may be linked to a\nworkspace. A worker takes a schedule through the generic `claim`\nconstruct (`POST /api/claims` with `resourceType` `schedule`); there is\nno schedule-specific claim route. While the claim is live no other worker\ncan take the schedule, and a claim past its `expiresAt` is stale so the\nschedule is claimable again. Releasing the claim records the run's\noutcome on the schedule in the same transaction (see `status`,\n`lastOutcome` and `lastOutcomeEventId`). The `claim` and the status\nvalues `assigned`, `claimed` and `running` are server-managed; taking the\nclaim sets `running`. Pausing is data, not an operation: a client sets\n`paused` (and optionally `pauseReason`) on create or update, and the\nserver records `pausedAt` and `pausedBy`. Cancelling is data too: a\nclient sets `status` `cancelled`, and the schedule is never claimed\nagain until it is re-armed. Server-managed fields are absent from\nSchedulePayload, so a write that carries one is refused\n(docs/schedule-contract.md).\n",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "id",
                "organizationId",
                "name",
                "action",
                "enabled",
                "timezone",
                "status",
                "retryCount",
                "maxRetries",
                "visibility",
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
                  "readOnly": true,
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
                  "readOnly": true,
                  "x-go-name": "OrganizationID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "organization_id"
                  },
                  "x-order": 2
                },
                "workspaceId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "workspace_id",
                    "json": "workspaceId,omitempty"
                  },
                  "x-order": 3
                },
                "createdBy": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "readOnly": true,
                  "x-go-name": "CreatedBy",
                  "x-oapi-codegen-extra-tags": {
                    "db": "owner"
                  },
                  "x-order": 4
                },
                "name": {
                  "type": "string",
                  "description": "Human-readable name for the schedule.",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "name"
                  },
                  "x-order": 5
                },
                "action": {
                  "type": "string",
                  "description": "The command the posting client runs when it holds the schedule's claim, one of `ScheduleAction` (a write refuses any other). A schedule stored before writes were checked may carry another value; the posting client skips such a schedule as invalid.\n",
                  "minLength": 1,
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "action"
                  },
                  "x-order": 6
                },
                "targetType": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "target_type",
                    "json": "targetType,omitempty"
                  },
                  "x-order": 7,
                  "type": "string",
                  "description": "Type of the resource the schedule acts on, named the way a claim's\n`resourceType` is (lowercase snake_case construct name, for example\n`content_item` or `profile`). A server verifies the target types it\nserves and refuses others with 400. Set together with `targetId` or\nnot at all.\n",
                  "pattern": "^[a-z][a-z0-9_]*$",
                  "minLength": 1,
                  "maxLength": 64
                },
                "targetId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "TargetID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "target_id",
                    "json": "targetId,omitempty"
                  },
                  "x-order": 8
                },
                "params": {
                  "description": "The action's parameters in the typed layout of `ScheduleParams`: the server-assigned `rowNumber`, the `profile`, `platform`, `driverMode`, and the action's own `args`. Stored as one JSON document, so the Go type stays a map. What the schedule acts on belongs in `targetType` and `targetId`, not here.\n",
                  "x-go-type": "core.Map",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-go-type-skip-optional-pointer": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "params"
                  },
                  "x-order": 9,
                  "type": "object",
                  "required": [
                    "rowNumber"
                  ],
                  "properties": {
                    "rowNumber": {
                      "type": "integer",
                      "format": "int64",
                      "minimum": 1,
                      "description": "The schedule's activity number: assigned by the server in the\ncreate transaction (one more than the highest number the\norganization's schedules have used, soft-deleted ones included)\nand unique among the live schedules of the organization. Never\nclient-settable and never changed by an update.\n",
                      "x-order": 1
                    },
                    "profile": {
                      "type": "string",
                      "description": "Name of the publishing profile the action runs as.",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 2
                    },
                    "platform": {
                      "x-order": 3,
                      "type": "string",
                      "description": "The platform a schedule's action runs on. `all` runs it on every\nplatform the action supports; an omitted `params.platform` reads as\n`all`. `tiktok` is accepted for `post` only. Which platforms each\naction accepts is the `x-platforms` map on `ScheduleAction`.\n",
                      "enum": [
                        "all",
                        "bluesky",
                        "github",
                        "hn",
                        "layer5",
                        "linkedin",
                        "meshery",
                        "reddit",
                        "slack",
                        "x",
                        "youtube",
                        "tiktok"
                      ],
                      "x-enum-varnames": [
                        "SchedulePlatformAll",
                        "SchedulePlatformBluesky",
                        "SchedulePlatformGithub",
                        "SchedulePlatformHn",
                        "SchedulePlatformLayer5",
                        "SchedulePlatformLinkedin",
                        "SchedulePlatformMeshery",
                        "SchedulePlatformReddit",
                        "SchedulePlatformSlack",
                        "SchedulePlatformX",
                        "SchedulePlatformYoutube",
                        "SchedulePlatformTiktok"
                      ]
                    },
                    "driverMode": {
                      "x-order": 4,
                      "type": "string",
                      "description": "How the desktop app drives the browser for the run. `default` (the\nvalue an omitted `params.driverMode` reads as) lets the app choose.\n",
                      "enum": [
                        "default",
                        "extension",
                        "extension-classic",
                        "extension-background",
                        "cdp",
                        "persistent"
                      ],
                      "x-enum-varnames": [
                        "ScheduleDriverModeDefault",
                        "ScheduleDriverModeExtension",
                        "ScheduleDriverModeExtensionClassic",
                        "ScheduleDriverModeExtensionBackground",
                        "ScheduleDriverModeCdp",
                        "ScheduleDriverModePersistent"
                      ]
                    },
                    "args": {
                      "x-order": 5,
                      "type": "object",
                      "additionalProperties": false,
                      "description": "The action's own options, in camelCase; the posting client maps\neach key to its command's flag (`olderThan` to `--older-than`).\nThis schema is the union of every action's keys; the keys one\naction accepts, and the ones it requires, are the component\n`x-args-schema` names for it on `ScheduleAction`, and a server\nrefuses a key the action does not accept with 400. The run's Posture\nand visibility are not arguments: they are the schedule's `posture`\nand `visibility`.\n",
                      "properties": {
                        "target": {
                          "type": "string",
                          "description": "What the action acts on - a channel or thread for `post`, the accounts for `follow`, a post URL for `comment`.",
                          "minLength": 1,
                          "maxLength": 2048
                        },
                        "amplify": {
                          "type": "string",
                          "description": "A URL `post` amplifies instead of posting the queue. Makes the schedule ad-hoc.",
                          "minLength": 1,
                          "maxLength": 2048
                        },
                        "message": {
                          "type": "string",
                          "description": "The text `comment` posts on `target` instead of the queued comment. Makes the schedule ad-hoc.",
                          "minLength": 1,
                          "maxLength": 10000
                        },
                        "page": {
                          "type": "string",
                          "description": "The page `invite` invites connections to follow.",
                          "minLength": 1,
                          "maxLength": 2048
                        },
                        "source": {
                          "type": "string",
                          "description": "Where `invite` finds the people to invite. The client's default is `scrape`.",
                          "minLength": 1,
                          "maxLength": 255
                        },
                        "limit": {
                          "type": "integer",
                          "description": "The most people, accounts or results one run acts on. For `follow`, 0 follows the target alone; for `watch`, it is the most results each platform reads, 1 to 100.",
                          "minimum": 0
                        },
                        "olderThan": {
                          "type": "integer",
                          "description": "For `withdraw`, the age in days an invitation must exceed.",
                          "minimum": 0
                        },
                        "lookback": {
                          "type": "integer",
                          "description": "For `analytics`, how many days back to collect.",
                          "minimum": 0
                        },
                        "sample": {
                          "type": "integer",
                          "description": "How many roster entries `connect` or `reconcile` samples.",
                          "minimum": 0
                        },
                        "apply": {
                          "type": "boolean",
                          "description": "For `withdraw`, `reconcile` and `connect`, act instead of previewing."
                        },
                        "reconcile": {
                          "type": "boolean",
                          "description": "For `connect`, reconcile the roster first."
                        },
                        "connections": {
                          "type": "string",
                          "description": "File name of a connections export in the desktop app's own data\nfolder, where the app resolves it. A name only: a path (a `/` or\n`\\`, or a leading `.`) is refused, so a write cannot point the app\nat any other file on the computer that runs the schedule.\n",
                          "minLength": 1,
                          "maxLength": 255,
                          "pattern": "^[^/\\\\.][^/\\\\]*$"
                        },
                        "exclude": {
                          "type": "string",
                          "description": "Comma-separated accounts or items the run leaves alone.",
                          "minLength": 1,
                          "maxLength": 2048
                        },
                        "headless": {
                          "type": "boolean",
                          "description": "Run the browser without a window (true) or with one (false). Omitted lets the app choose."
                        },
                        "verbose": {
                          "type": "boolean",
                          "description": "Write a detailed run log."
                        },
                        "query": {
                          "type": "string",
                          "description": "The words `watch` searches for. The posting client accepts Lucene syntax.",
                          "minLength": 1,
                          "maxLength": 2048
                        },
                        "subreddit": {
                          "type": "string",
                          "description": "For `watch` with `platform` `reddit`, the one subreddit to search, named without the `r/` prefix. A write that sets it with any other platform, or with none, is refused with 400.",
                          "minLength": 1,
                          "maxLength": 255
                        },
                        "sort": {
                          "type": "string",
                          "description": "The order a `watch` ranks results in. The posting client reads `top`\nor `latest` on every platform, and `latest` when it is left out; its\nReddit and GitHub searches refuse any other value.\n",
                          "enum": [
                            "top",
                            "latest"
                          ],
                          "x-enum-varnames": [
                            "ScheduleWatchSortTop",
                            "ScheduleWatchSortLatest"
                          ]
                        },
                        "window": {
                          "type": "string",
                          "description": "The time window of a `watch` on `platform` `reddit` that sorts by\n`top`. A write that sets it with any other platform, or without\n`sort` `top`, is refused with 400.\n",
                          "enum": [
                            "hour",
                            "day",
                            "week",
                            "month",
                            "year",
                            "all"
                          ],
                          "x-enum-varnames": [
                            "ScheduleWatchWindowHour",
                            "ScheduleWatchWindowDay",
                            "ScheduleWatchWindowWeek",
                            "ScheduleWatchWindowMonth",
                            "ScheduleWatchWindowYear",
                            "ScheduleWatchWindowAll"
                          ]
                        },
                        "redditConsent": {
                          "type": "boolean",
                          "deprecated": true,
                          "description": "Deprecated and ignored: it grants nothing and withholds nothing.\nStill accepted so existing clients are not refused, and slated\nfor removal in a later API version. Whether Reddit is read is\ndecided by the Read Reddit permission key (scope `platforms:read`)\nalone; see docs/schedule-contract.md.\n"
                        }
                      }
                    },
                    "heldMaxRetries": {
                      "type": "integer",
                      "minimum": 0,
                      "description": "Bookkeeping of the posting client while it raised `maxRetries` for one granted retry.",
                      "x-order": 6
                    }
                  }
                },
                "enabled": {
                  "type": "boolean",
                  "description": "Whether the schedule is eligible to run. A disabled schedule is never claimed.",
                  "default": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "enabled"
                  },
                  "x-order": 10
                },
                "runAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the schedule first becomes due.",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "run_at"
                  },
                  "x-order": 11
                },
                "nextRunAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Next time the schedule becomes due. Null when it is never due again.",
                  "nullable": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "next_run"
                  },
                  "x-order": 12
                },
                "recurrence": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "recurrence"
                  },
                  "x-order": 13,
                  "type": "string",
                  "description": "How the schedule repeats once it has run. Empty, `once` and `none`\nmean run once. `hourly` repeats every hour; `daily`, `weekly` and\n`monthly` repeat at the same wall-clock time one calendar day, week\nor month later in the schedule's `timezone`, so a daily schedule\nkeeps its local time across daylight-saving changes. `every:<n>`\nrepeats every `n` minutes (1 to 999999). Occurrences are counted\nfrom `runAt` (else from the current `nextRunAt`); the next due time\nis the first occurrence after the run is released, so missed runs\nare not replayed.\n",
                  "pattern": "^(|once|none|hourly|daily|weekly|monthly|every:[1-9][0-9]{0,5})$",
                  "maxLength": 255,
                  "default": ""
                },
                "timezone": {
                  "x-oapi-codegen-extra-tags": {
                    "db": "timezone"
                  },
                  "x-order": 14,
                  "type": "string",
                  "description": "IANA time zone name (for example `UTC` or `America/Chicago`) in which\n`daily`, `weekly` and `monthly` recurrences keep their wall-clock\ntime. Instants (`runAt`, `nextRunAt`) are always absolute. The server\nrefuses a name it does not know with 400.\n",
                  "minLength": 1,
                  "maxLength": 64,
                  "pattern": "^[A-Za-z][A-Za-z0-9_+-]*(/[A-Za-z0-9_+-]+)*$",
                  "default": "UTC"
                },
                "status": {
                  "type": "string",
                  "description": "Lifecycle status of a schedule. `pending`: created, not yet\ndue-scheduled. `scheduled`: waiting for its due time. `assigned`:\ndesignated for a particular worker but not yet claimed. `claimed`: a\nworker holds the claim and has not started. `running`: a worker\ntook the claim (the claim sets it) and has not released it; once\nthat claim is stale the schedule is claimable again whatever its\nstored `running`. `retrying`: the last attempt failed and\nanother is due. `completed` and `failed` are terminal for a run-once\nschedule; a recurring schedule returns to `scheduled` when its claim\nis released. `cancelled` is set by a client (it needs the Cancel\nschedule key) or by a run-once release with a `cancelled` outcome; a\ncancelled schedule is never claimed until a client re-arms it with\n`scheduled`.\n",
                  "enum": [
                    "pending",
                    "scheduled",
                    "assigned",
                    "claimed",
                    "running",
                    "retrying",
                    "completed",
                    "failed",
                    "cancelled"
                  ],
                  "x-enum-varnames": [
                    "Pending",
                    "Scheduled",
                    "Assigned",
                    "Claimed",
                    "Running",
                    "Retrying",
                    "Completed",
                    "Failed",
                    "Cancelled"
                  ],
                  "x-oapi-codegen-extra-tags": {
                    "db": "status"
                  },
                  "x-order": 15
                },
                "retryCount": {
                  "type": "integer",
                  "description": "Attempts already retried for the current run.",
                  "minimum": 0,
                  "default": 0,
                  "x-oapi-codegen-extra-tags": {
                    "db": "retry_count"
                  },
                  "x-order": 16
                },
                "maxRetries": {
                  "type": "integer",
                  "description": "Maximum retries before the run is marked failed.",
                  "minimum": 0,
                  "default": 0,
                  "x-oapi-codegen-extra-tags": {
                    "db": "max_retries"
                  },
                  "x-order": 17
                },
                "retryDelayMinutes": {
                  "type": "integer",
                  "description": "Minutes to wait before a retry becomes due.",
                  "minimum": 0,
                  "default": 0,
                  "x-oapi-codegen-extra-tags": {
                    "db": "retry_delay_minutes"
                  },
                  "x-order": 18
                },
                "lastRunAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the most recent attempt ended (the release time of its claim). Server-managed.",
                  "nullable": true,
                  "readOnly": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "last_run"
                  },
                  "x-order": 19
                },
                "lastError": {
                  "type": "string",
                  "description": "Error reported by the most recent attempt; empty after a successful one. Server-managed.",
                  "maxLength": 5000,
                  "readOnly": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "last_error"
                  },
                  "x-order": 20
                },
                "claim": {
                  "x-go-type": "*claimv1beta3.Claim",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/claim",
                    "name": "claimv1beta3"
                  },
                  "description": "The schedule's live claim, when one is held. A read-only view of the claim construct; omitted when the schedule is unclaimed.",
                  "readOnly": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "-",
                    "json": "claim,omitempty"
                  },
                  "x-order": 21,
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Claim Schema",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "organizationId",
                    "resourceType",
                    "resourceId",
                    "status",
                    "claimedAt",
                    "expiresAt",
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
                    "resourceType": {
                      "type": "string",
                      "description": "Type of the claimed resource, the construct name in snake_case, for example `content_item` or `schedule`.",
                      "minLength": 1,
                      "maxLength": 64,
                      "x-oapi-codegen-extra-tags": {
                        "db": "resource_type"
                      },
                      "x-order": 3
                    },
                    "resourceId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "resource_id"
                      },
                      "x-order": 4
                    },
                    "claimantConnectionId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ClaimantConnectionID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "claimant_connection_id",
                        "json": "claimantConnectionId,omitempty"
                      },
                      "x-order": 5
                    },
                    "claimantUserId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ClaimantUserID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "claimant_user_id",
                        "json": "claimantUserId,omitempty"
                      },
                      "x-order": 6
                    },
                    "status": {
                      "type": "string",
                      "description": "Lifecycle of the claim. `active` while held, `released` once the holder (or a member allowed to release it) lets it go, `expired` once `expiresAt` passed without a renewal or the holding connection was deleted. Expiry is evaluated when the claim is read, so a claim never reads `active` past its `expiresAt`.\n",
                      "enum": [
                        "active",
                        "released",
                        "expired"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "status"
                      },
                      "x-order": 7
                    },
                    "claimedAt": {
                      "description": "Time the claim was taken.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "claimed_at"
                      },
                      "x-order": 8,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "expiresAt": {
                      "description": "Time the claim lapses unless the holder renews it. Always set by the server; a claim past this time is stale.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "expires_at"
                      },
                      "x-order": 9,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "renewedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time of the last renewal. Null until the claim is first renewed.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "renewed_at"
                      },
                      "x-order": 10
                    },
                    "releasedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "Time the claim was released. Null while the claim is active or after it expired.",
                      "nullable": true,
                      "x-go-type": "core.NullTime",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/core",
                        "name": "core"
                      },
                      "x-oapi-codegen-extra-tags": {
                        "db": "released_at"
                      },
                      "x-order": 11
                    },
                    "outcome": {
                      "type": "string",
                      "description": "What the releaser reported when the claim was released: `completed` when the work behind it finished, `failed` when it was attempted and did not succeed, `cancelled` when it was let go without the work being done (including a release by another member). Omitted while the claim is active and on an expired claim.\n",
                      "enum": [
                        "completed",
                        "failed",
                        "cancelled"
                      ],
                      "x-oapi-codegen-extra-tags": {
                        "db": "outcome",
                        "json": "outcome,omitempty"
                      },
                      "x-order": 12
                    },
                    "outcomeError": {
                      "type": "string",
                      "description": "Error reported with a `failed` outcome. Omitted otherwise.",
                      "maxLength": 5000,
                      "x-oapi-codegen-extra-tags": {
                        "db": "outcome_error",
                        "json": "outcomeError,omitempty"
                      },
                      "x-order": 13
                    },
                    "outcomeEventId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "OutcomeEventID",
                      "x-oapi-codegen-extra-tags": {
                        "db": "outcome_event_id",
                        "json": "outcomeEventId,omitempty"
                      },
                      "x-order": 14
                    },
                    "releasedBy": {
                      "type": "string",
                      "format": "uuid",
                      "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ReleasedBy",
                      "x-oapi-codegen-extra-tags": {
                        "db": "released_by",
                        "json": "releasedBy,omitempty"
                      },
                      "x-order": 15
                    },
                    "createdAt": {
                      "description": "Timestamp of claim creation.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "created_at"
                      },
                      "x-order": 16,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "updatedAt": {
                      "description": "Timestamp of last claim modification.",
                      "x-oapi-codegen-extra-tags": {
                        "db": "updated_at"
                      },
                      "x-order": 17,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    }
                  }
                },
                "pausedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Time the schedule was paused. Null when the schedule is not paused. Server-managed.",
                  "nullable": true,
                  "readOnly": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "paused_at"
                  },
                  "x-order": 22
                },
                "pausedBy": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "readOnly": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "paused_by",
                    "json": "pausedBy,omitempty"
                  },
                  "x-order": 23
                },
                "pauseReason": {
                  "type": "string",
                  "description": "Reason given for pausing the schedule, set with `paused` on create or update. Empty when not paused.",
                  "maxLength": 1000,
                  "x-oapi-codegen-extra-tags": {
                    "db": "pause_reason"
                  },
                  "x-order": 24
                },
                "createdAt": {
                  "description": "Timestamp of schedule creation.",
                  "readOnly": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_at"
                  },
                  "x-order": 25,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "updatedAt": {
                  "description": "Timestamp of last schedule modification.",
                  "readOnly": true,
                  "x-oapi-codegen-extra-tags": {
                    "db": "updated_at"
                  },
                  "x-order": 26,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "deletedAt": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Timestamp when the schedule was soft-deleted. Null while live.",
                  "nullable": true,
                  "readOnly": true,
                  "x-go-type": "core.NullTime",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/core",
                    "name": "core"
                  },
                  "x-oapi-codegen-extra-tags": {
                    "db": "deleted_at"
                  },
                  "x-order": 27
                },
                "posture": {
                  "x-go-type": "*posturev1beta3.Posture",
                  "x-go-type-import": {
                    "path": "github.com/meshery/schemas/models/v1beta3/posture",
                    "name": "posturev1beta3"
                  },
                  "description": "Optional Posture this schedule runs under, resolved above the\nprofile x platform resolution and below an explicit per-run flag.\nOmitted when the schedule has no override: it then runs under whatever\nprofile x platform, configuration, environment, account or default\nresolves to, exactly as before. Any value outside the Posture\nenum is refused with 400.\n",
                  "x-oapi-codegen-extra-tags": {
                    "db": "posture",
                    "json": "posture,omitempty"
                  },
                  "x-order": 28,
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Posture Schema",
                  "type": "string",
                  "enum": [
                    "cautious",
                    "standard",
                    "brisk"
                  ]
                },
                "visibility": {
                  "description": "Visibility of the schedule: `public` (the default) allows completed runs\nto appear on the unauthenticated public activity feed (subject to user\npreferences), `org` restricts visibility to members of the schedule's\norganization, and `private` restricts it to the schedule owner.\n",
                  "default": "public",
                  "x-oapi-codegen-extra-tags": {
                    "db": "visibility"
                  },
                  "x-order": 29,
                  "type": "string",
                  "enum": [
                    "public",
                    "org",
                    "private"
                  ],
                  "x-enum-varnames": [
                    "ScheduleVisibilityPublic",
                    "ScheduleVisibilityOrg",
                    "ScheduleVisibilityPrivate"
                  ]
                },
                "dryRun": {
                  "type": "boolean",
                  "description": "Whether every run is a rehearsal: the posting client walks the action without acting on any platform and records nothing as done, then releases the claim with the rehearsal's outcome and event. A client that runs schedules and cannot rehearse the action never claims a dry-run schedule.\n",
                  "default": false,
                  "x-oapi-codegen-extra-tags": {
                    "db": "dry_run"
                  },
                  "x-order": 30
                },
                "createdByClient": {
                  "type": "string",
                  "description": "OAuth client ID of the access token that created the schedule. Provenance only: no approval rule, limit or permission reads it. Server-set from the access token, never client-settable, and never changed by an update. Empty or omitted on a schedule created without an OAuth client.\n",
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "db": "created_by_client",
                    "json": "createdByClient,omitempty"
                  },
                  "x-order": 31
                },
                "lastOutcome": {
                  "type": "string",
                  "description": "The `outcome` of the claim release that recorded the most recent attempt: `completed`, `failed` or `cancelled`. Kept across a recurring schedule's return to `scheduled`, so it says how the last run went. Omitted before the first release. Server-managed.\n",
                  "enum": [
                    "completed",
                    "failed",
                    "cancelled"
                  ],
                  "x-enum-varnames": [
                    "ScheduleLastOutcomeCompleted",
                    "ScheduleLastOutcomeFailed",
                    "ScheduleLastOutcomeCancelled"
                  ],
                  "x-oapi-codegen-extra-tags": {
                    "db": "last_outcome",
                    "json": "lastOutcome,omitempty"
                  },
                  "x-order": 32
                },
                "lastOutcomeEventId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "LastOutcomeEventID",
                  "x-oapi-codegen-extra-tags": {
                    "db": "last_outcome_event_id",
                    "json": "lastOutcomeEventId,omitempty"
                  },
                  "x-order": 33
                }
              }
            },
            "description": "Schedules included on this page of results."
          },
          "nextCursor": {
            "type": "string",
            "nullable": true,
            "maxLength": 512,
            "description": "Opaque keyset cursor for the next page when paged with `cursor` or `limit`. Send it back unchanged as `cursor` with the same filters; null or omitted on the last cursor page, and omitted in offset mode."
          }
        }
      },
      "PublicActivityFeedItem": {
        "type": "object",
        "additionalProperties": false,
        "description": "A completed schedule run projected into the public feed. Never includes\nemail addresses, real names, or raw metadata. Public profile fields are\nresolved at read time for every served owner (live, active, and\nshareActivityPublicly on).\n",
        "required": [
          "userId",
          "platform",
          "roleResult",
          "completedAt",
          "visibility"
        ],
        "properties": {
          "userId": {
            "type": "string",
            "format": "uuid",
            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "UserID",
            "x-order": 1
          },
          "platform": {
            "type": "string",
            "description": "Social platform the schedule ran on.",
            "enum": [
              "linkedin",
              "x",
              "reddit",
              "hacker-news",
              "slack",
              "bluesky",
              "github"
            ],
            "x-order": 2
          },
          "roleResult": {
            "type": "string",
            "description": "One-line role and result summary from the completed run.",
            "minLength": 3,
            "maxLength": 120,
            "x-order": 3
          },
          "completedAt": {
            "description": "Time the schedule run completed; feed is ordered newest first.",
            "x-order": 4,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "visibility": {
            "type": "string",
            "description": "Always `public` in this feed.",
            "enum": [
              "public"
            ],
            "default": "public",
            "x-order": 5
          },
          "displayName": {
            "type": "string",
            "description": "The same value PublicUser.username carries for the owner. Never email. Resolved for every served owner; omitted when empty.\n",
            "maxLength": 200,
            "x-oapi-codegen-extra-tags": {
              "json": "displayName,omitempty"
            },
            "x-order": 6
          },
          "avatarUrl": {
            "type": "string",
            "format": "uri",
            "description": "Public avatar URL; resolved for every served owner, omitted when empty.",
            "maxLength": 500,
            "x-go-name": "AvatarURL",
            "x-oapi-codegen-extra-tags": {
              "json": "avatarUrl,omitempty"
            },
            "x-order": 7
          },
          "organizationName": {
            "type": "string",
            "description": "Public organization name; omitted when organization memberships are not public to an anonymous caller.",
            "maxLength": 255,
            "x-oapi-codegen-extra-tags": {
              "json": "organizationName,omitempty"
            },
            "x-order": 8
          },
          "publicProfileUrl": {
            "type": "string",
            "format": "uri",
            "description": "HTTPS URL of the user's public profile.",
            "pattern": "^https://",
            "maxLength": 2048,
            "x-go-name": "PublicProfileURL",
            "x-oapi-codegen-extra-tags": {
              "json": "publicProfileUrl,omitempty"
            },
            "x-order": 9
          }
        }
      },
      "PublicActivityFeedPage": {
        "type": "object",
        "additionalProperties": false,
        "description": "One page of public activity feed items, newest first.",
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "data"
        ],
        "properties": {
          "page": {
            "type": "integer",
            "description": "Current page number.",
            "minimum": 1
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page; maximum 50.",
            "minimum": 1,
            "maximum": 50
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items available.",
            "minimum": 0
          },
          "data": {
            "type": "array",
            "description": "Feed items included on this page, newest first.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "A completed schedule run projected into the public feed. Never includes\nemail addresses, real names, or raw metadata. Public profile fields are\nresolved at read time for every served owner (live, active, and\nshareActivityPublicly on).\n",
              "required": [
                "userId",
                "platform",
                "roleResult",
                "completedAt",
                "visibility"
              ],
              "properties": {
                "userId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "UserID",
                  "x-order": 1
                },
                "platform": {
                  "type": "string",
                  "description": "Social platform the schedule ran on.",
                  "enum": [
                    "linkedin",
                    "x",
                    "reddit",
                    "hacker-news",
                    "slack",
                    "bluesky",
                    "github"
                  ],
                  "x-order": 2
                },
                "roleResult": {
                  "type": "string",
                  "description": "One-line role and result summary from the completed run.",
                  "minLength": 3,
                  "maxLength": 120,
                  "x-order": 3
                },
                "completedAt": {
                  "description": "Time the schedule run completed; feed is ordered newest first.",
                  "x-order": 4,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "visibility": {
                  "type": "string",
                  "description": "Always `public` in this feed.",
                  "enum": [
                    "public"
                  ],
                  "default": "public",
                  "x-order": 5
                },
                "displayName": {
                  "type": "string",
                  "description": "The same value PublicUser.username carries for the owner. Never email. Resolved for every served owner; omitted when empty.\n",
                  "maxLength": 200,
                  "x-oapi-codegen-extra-tags": {
                    "json": "displayName,omitempty"
                  },
                  "x-order": 6
                },
                "avatarUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "Public avatar URL; resolved for every served owner, omitted when empty.",
                  "maxLength": 500,
                  "x-go-name": "AvatarURL",
                  "x-oapi-codegen-extra-tags": {
                    "json": "avatarUrl,omitempty"
                  },
                  "x-order": 7
                },
                "organizationName": {
                  "type": "string",
                  "description": "Public organization name; omitted when organization memberships are not public to an anonymous caller.",
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "json": "organizationName,omitempty"
                  },
                  "x-order": 8
                },
                "publicProfileUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "HTTPS URL of the user's public profile.",
                  "pattern": "^https://",
                  "maxLength": 2048,
                  "x-go-name": "PublicProfileURL",
                  "x-oapi-codegen-extra-tags": {
                    "json": "publicProfileUrl,omitempty"
                  },
                  "x-order": 9
                }
              }
            }
          }
        }
      },
      "PublicActivityFeed": {
        "type": "object",
        "additionalProperties": false,
        "description": "One page of public activity feed items, newest first.",
        "required": [
          "page",
          "pageSize",
          "totalCount",
          "data"
        ],
        "properties": {
          "page": {
            "type": "integer",
            "description": "Current page number.",
            "minimum": 1
          },
          "pageSize": {
            "type": "integer",
            "description": "Number of items per page; maximum 50.",
            "minimum": 1,
            "maximum": 50
          },
          "totalCount": {
            "type": "integer",
            "description": "Total number of items available.",
            "minimum": 0
          },
          "data": {
            "type": "array",
            "description": "Feed items included on this page, newest first.",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "description": "A completed schedule run projected into the public feed. Never includes\nemail addresses, real names, or raw metadata. Public profile fields are\nresolved at read time for every served owner (live, active, and\nshareActivityPublicly on).\n",
              "required": [
                "userId",
                "platform",
                "roleResult",
                "completedAt",
                "visibility"
              ],
              "properties": {
                "userId": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  },
                  "x-go-name": "UserID",
                  "x-order": 1
                },
                "platform": {
                  "type": "string",
                  "description": "Social platform the schedule ran on.",
                  "enum": [
                    "linkedin",
                    "x",
                    "reddit",
                    "hacker-news",
                    "slack",
                    "bluesky",
                    "github"
                  ],
                  "x-order": 2
                },
                "roleResult": {
                  "type": "string",
                  "description": "One-line role and result summary from the completed run.",
                  "minLength": 3,
                  "maxLength": 120,
                  "x-order": 3
                },
                "completedAt": {
                  "description": "Time the schedule run completed; feed is ordered newest first.",
                  "x-order": 4,
                  "type": "string",
                  "format": "date-time",
                  "x-go-type-skip-optional-pointer": true
                },
                "visibility": {
                  "type": "string",
                  "description": "Always `public` in this feed.",
                  "enum": [
                    "public"
                  ],
                  "default": "public",
                  "x-order": 5
                },
                "displayName": {
                  "type": "string",
                  "description": "The same value PublicUser.username carries for the owner. Never email. Resolved for every served owner; omitted when empty.\n",
                  "maxLength": 200,
                  "x-oapi-codegen-extra-tags": {
                    "json": "displayName,omitempty"
                  },
                  "x-order": 6
                },
                "avatarUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "Public avatar URL; resolved for every served owner, omitted when empty.",
                  "maxLength": 500,
                  "x-go-name": "AvatarURL",
                  "x-oapi-codegen-extra-tags": {
                    "json": "avatarUrl,omitempty"
                  },
                  "x-order": 7
                },
                "organizationName": {
                  "type": "string",
                  "description": "Public organization name; omitted when organization memberships are not public to an anonymous caller.",
                  "maxLength": 255,
                  "x-oapi-codegen-extra-tags": {
                    "json": "organizationName,omitempty"
                  },
                  "x-order": 8
                },
                "publicProfileUrl": {
                  "type": "string",
                  "format": "uri",
                  "description": "HTTPS URL of the user's public profile.",
                  "pattern": "^https://",
                  "maxLength": 2048,
                  "x-go-name": "PublicProfileURL",
                  "x-oapi-codegen-extra-tags": {
                    "json": "publicProfileUrl,omitempty"
                  },
                  "x-order": 9
                }
              }
            }
          }
        }
      }
    }
  }
};

export default ScheduleSchema;
