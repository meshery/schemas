/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const ActivityResultSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "ActivityResult",
    "description": "OpenAPI schema for the result of one activity: delivery per profile and\nplatform, reception where it is collected, and derived follower context.\nClients that assemble a result locally (a command line, a desktop panel)\nand the server that serves `getActivityResult` share these types, and\nthe server's result follows the same join rules, stated on the\noperation. Nothing is stored: every call assembles the result from the\ncontent item, the organization's run records and its analytics ledgers.\nOrganization scope: the read acts only in the organization the session\nresolved to (X-Current-Orgid, then the user's selected organization),\nand only when the caller is a live member of it.\nAuthorization: the read requires View Ledger Entries (Workflow\nManagement / Ledgers) in that organization; a caller without it\nreceives a 403 before any row is read.\nSee docs/analytics-contract.md.\n",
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
      "name": "analytics",
      "description": "Typed reads over the organization's analytics ledgers."
    }
  ],
  "paths": {
    "/api/analytics/activity-results/{contentItemId}": {
      "get": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "analytics"
        ],
        "summary": "Get the result of a content item",
        "operationId": "getActivityResult",
        "x-mcp": {
          "expose": true,
          "title": "Read what happened to a post",
          "scope": "analytics:read",
          "description": "Read-only. Returns what happened to one content item after it was queued, with one entry per profile and platform it addresses. `delivery` says whether it went out: `status` is delivered, unconfirmed (the action ran but its outcome could not be read), failed, scheduled, pending (due, not yet run) or draft (not ready, so it will not run), with `deliveredAt`, the live `link`, the matched run's `runId` and `attemptedAt` and, for a failure, the `error` and a `fix`. `reception` is the post's latest figures from the page's analytics export (LinkedIn only today) with `asOf` and a `comparison` to the median of the page's other posts. `followerChange` is the subject's followers at the reading before the post and the first reading at least `windowDays` after it: correlation, not cause. Anything not collected has `collected` false and a `reason` (`platform`, `notdelivered`, `nolink`, `notmatched`, `noreadings` or `unavailable`) and a `message`, never zeros. Narrow the entries with `profile` and `platform`. `limit` (1 to 500) answers at most that many entries, the first in profile, then platform order; a result with exactly `limit` entries may have been cut, so narrow by `profile` or ask again with a larger `limit`. `since` and `until` (RFC 3339, inclusive) bound what the join considers: run records whose `ts` is outside them, and readings whose day is outside them, are not used, so a fact from outside the range reads as not collected. Without these three the result is the same as before they existed. The ledger key (View Ledger Entries) covers the whole join: it is about one item of the organization's own queue and shows only the facts of the run that delivered or attempted that item, so it needs neither View Events nor View Content Items. An `X-Current-Orgid` or `contentItemId` that is not a UUID, a `limit` outside 1 to 500, a malformed time or `since` after `until` answers 400; an ID that names no live content item of the organization answers 404."
        },
        "description": "Assembles the result of one live content item of the session\norganization, the same result the posting client's `analytics\nactivity` assembles. One entry per profile and platform the item\naddresses, narrowed by `profile` and `platform` when sent. The join\nrules:\n- Delivery: the item's recorded outcome (`date_promoted` and\n  `promotion_link`) is `recorded` evidence. The delivering run is the\n  organization's `post` or `comment` run record of that profile and\n  platform that ended closest after the recorded `date_promoted`\n  stamp, within 6 hours (60 seconds of slack before it). An item that\n  has not gone out shows the latest failed run since it was due (the\n  last 30 days when it has no due time), with its error and a fix.\n  Only run records that match the item contribute, so the result\n  never lists another item's runs.\n- Reception: the latest `activity-metrics` reading whose\n  `activityRef` is the URN in the item's `promotion_link`, LinkedIn\n  only, compared with the median of the same subject's other\n  activities when at least 3 exist (otherwise `comparison` is null).\n- Follower change: the subject's `analytics-history` reading on or\n  before the delivery day against the first reading at least 7 days\n  after it.\nAuthorization: View Ledger Entries (`analytics:read`) covers the whole\njoin, the content item and run records included. The result is about\none item of the organization's own queue, and the run facts it shows\n(`runId`, `attemptedAt`, `durationSeconds`, `error`, `fix`) are only\nthose of the run that delivered or attempted that item, which members\nalready see as its delivery. The run join is organization-wide, not\nlimited to the caller's own runs, because one desktop often posts the\norganization's queue.\nBounds: `limit`, `since` and `until` are optional and bound the\nwork and the answer. When none is sent the result is the one this\noperation answered before they existed, the same join and the same\nbytes for the same data and time, so a client that never sends them\nsees no change.\n- `limit` (1 to 500, no default) answers at most that many entries:\n  the first `limit` in the order entries are always answered\n  (profile order, then platform). It never changes an answered\n  entry. The response carries no truncation field: the client knows\n  the profiles the item addresses, and a result with exactly\n  `limit` entries may have been cut; `profile` reads any one entry.\n- `since` and `until` (RFC 3339, each inclusive) narrow what the\n  join considers, on top of the windows above: a run record joins\n  only when its `ts` is within them, and an `activity-metrics` or\n  `analytics-history` reading is used only when its `readingDate`\n  is on or after the UTC day of `since` and on or before the UTC\n  day of `until`, for reception, its median comparison and the\n  follower change alike. A fact outside the range reads as not\n  found (for example `notmatched` or `noreadings`), never as zero.\n  The item's recorded outcome (`date_promoted`, `promotion_link`)\n  is on the item, not in a range, and always counts.\n`activityId` is the item's row number as a string and\n`contentItemId` its ID. An `X-Current-Orgid` or `contentItemId` that\nis not a UUID, a `limit` that is not an integer from 1 to 500, a\nmalformed time, or `since` after `until` answers 400; an ID that\nnames no live content item of the organization answers 404, the\nsame answer as another organization's item.\n",
        "parameters": [
          {
            "name": "contentItemId",
            "in": "path",
            "required": true,
            "description": "The content item ID.",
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
            "name": "profile",
            "in": "query",
            "required": false,
            "description": "Only the entry of this profile, by the profile the item names.",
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
            "description": "Only the entry on this platform (for example `linkedin`).",
            "schema": {
              "type": "string",
              "minLength": 1,
              "maxLength": 64
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "description": "Most entries to answer, 1 to 500: the first that many in the order entries are always answered. Omitted, every entry is answered, as before this parameter existed. A result with exactly `limit` entries may have been cut.",
            "schema": {
              "type": "integer",
              "minimum": 1,
              "maximum": 500
            }
          },
          {
            "name": "since",
            "in": "query",
            "required": false,
            "description": "Only run records whose `ts` is at or after this time (RFC 3339), and readings on or after its UTC day, join. Omitted, the join's own windows alone apply, as before this parameter existed.",
            "schema": {
              "type": "string",
              "format": "date-time"
            }
          },
          {
            "name": "until",
            "in": "query",
            "required": false,
            "description": "Only run records whose `ts` is at or before this time (RFC 3339), and readings on or before its UTC day, join. Omitted, the join's own windows alone apply, as before this parameter existed. A `since` after it answers 400.",
            "schema": {
              "type": "string",
              "format": "date-time"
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
            "description": "The result of the content item",
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Activity Result Schema",
                  "description": "The result of one activity: whether it went out on each platform and for\neach profile it was addressed to, how it was received where reception is\ncollected, and the follower change around it. One entry per profile and\nplatform. Every figure says whether it was measured or derived, and\nanything not collected says so with a reason instead of a zero.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "activityId",
                    "kind",
                    "platform",
                    "generatedAt",
                    "entries"
                  ],
                  "properties": {
                    "activityId": {
                      "type": "string",
                      "description": "Identifier of the activity the result describes (for a content item, its row number as a string).",
                      "minLength": 1,
                      "maxLength": 255,
                      "x-order": 1
                    },
                    "kind": {
                      "type": "string",
                      "description": "What the activity does, such as post, repost, comment, like, connect or invite.",
                      "minLength": 1,
                      "maxLength": 64,
                      "x-order": 2
                    },
                    "platform": {
                      "type": "string",
                      "description": "Platform the activity targets (for example linkedin, x, bluesky).",
                      "minLength": 1,
                      "maxLength": 64,
                      "x-order": 3
                    },
                    "title": {
                      "type": "string",
                      "description": "Short human-readable preview of the activity.",
                      "maxLength": 512,
                      "x-order": 4
                    },
                    "state": {
                      "type": "string",
                      "description": "The activity's queue state when the result was read (for example done, partial, pending, scheduled, draft).",
                      "maxLength": 64,
                      "x-order": 5
                    },
                    "generatedAt": {
                      "description": "When this result was assembled.",
                      "x-order": 6,
                      "type": "string",
                      "format": "date-time",
                      "x-go-type-skip-optional-pointer": true
                    },
                    "contentItemId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "The content item the result describes, when the activity is a content item. A client that assembles a result locally may leave it out.",
                      "x-go-type": "uuid.UUID",
                      "x-go-type-import": {
                        "path": "github.com/gofrs/uuid"
                      },
                      "x-go-name": "ContentItemID",
                      "x-order": 7
                    },
                    "entries": {
                      "type": "array",
                      "description": "One entry per profile and platform the activity is addressed to.",
                      "items": {
                        "type": "object",
                        "description": "The result of an activity for one profile on one platform.",
                        "additionalProperties": false,
                        "required": [
                          "profile",
                          "platform",
                          "delivery",
                          "reception",
                          "followerChange"
                        ],
                        "properties": {
                          "profile": {
                            "type": "string",
                            "description": "Profile the entry is for.",
                            "minLength": 1,
                            "maxLength": 255
                          },
                          "platform": {
                            "type": "string",
                            "description": "Platform the entry is for.",
                            "minLength": 1,
                            "maxLength": 64
                          },
                          "delivery": {
                            "type": "object",
                            "description": "Whether the activity went out for this profile and platform, from the\nrecorded outcome and the run log. Measured, never derived.\n",
                            "additionalProperties": false,
                            "required": [
                              "status",
                              "evidence"
                            ],
                            "properties": {
                              "status": {
                                "type": "string",
                                "description": "delivered (it went out), unconfirmed (the action was taken but its\noutcome could not be read), failed (the last attempt failed and it\nhas not gone out), scheduled (due later), pending (due and not yet\nrun), draft (not approved, so it will not run).\n",
                                "enum": [
                                  "delivered",
                                  "unconfirmed",
                                  "failed",
                                  "scheduled",
                                  "pending",
                                  "draft"
                                ]
                              },
                              "evidence": {
                                "type": "string",
                                "description": "What the status rests on: recorded (the outcome stored on the\nactivity), run (a run log entry), or none (nothing has happened yet).\n",
                                "enum": [
                                  "recorded",
                                  "run",
                                  "none"
                                ]
                              },
                              "deliveredAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "When it went out, as recorded.",
                                "nullable": true
                              },
                              "scheduledFor": {
                                "type": "string",
                                "format": "date-time",
                                "description": "When it is due, for a scheduled or pending activity.",
                                "nullable": true
                              },
                              "link": {
                                "type": "string",
                                "description": "Link to the live item on the platform.",
                                "maxLength": 2048,
                                "nullable": true
                              },
                              "computer": {
                                "type": "string",
                                "description": "Host name of the computer whose run delivered or attempted it, or the name of the hosted runner when a hosted runner ran it.",
                                "maxLength": 255,
                                "nullable": true
                              },
                              "browserProfile": {
                                "type": "object",
                                "description": "The browser profile a run used on its computer, when one was mapped. Null when unknown.",
                                "nullable": true,
                                "additionalProperties": false,
                                "required": [
                                  "directory"
                                ],
                                "properties": {
                                  "directory": {
                                    "type": "string",
                                    "description": "Browser profile directory name.",
                                    "minLength": 1,
                                    "maxLength": 255
                                  },
                                  "displayName": {
                                    "type": "string",
                                    "description": "Name the browser showed for the profile.",
                                    "maxLength": 255
                                  }
                                }
                              },
                              "runId": {
                                "type": "string",
                                "description": "Run log identifier of the run that delivered or attempted it.",
                                "maxLength": 255,
                                "nullable": true
                              },
                              "attemptedAt": {
                                "type": "string",
                                "format": "date-time",
                                "description": "When the matched run ended.",
                                "nullable": true
                              },
                              "durationSeconds": {
                                "type": "number",
                                "description": "How long the matched run took.",
                                "minimum": 0,
                                "nullable": true
                              },
                              "error": {
                                "type": "string",
                                "description": "The error the last failed attempt reported.",
                                "maxLength": 4096,
                                "nullable": true
                              },
                              "fix": {
                                "type": "object",
                                "description": "What to do about a failed delivery. Null when nothing failed.",
                                "nullable": true,
                                "additionalProperties": false,
                                "required": [
                                  "summary"
                                ],
                                "properties": {
                                  "summary": {
                                    "type": "string",
                                    "description": "One plain sentence saying what to do next.",
                                    "minLength": 1,
                                    "maxLength": 1024
                                  },
                                  "command": {
                                    "type": "string",
                                    "description": "A command line that performs the fix, when there is one.",
                                    "maxLength": 1024,
                                    "nullable": true
                                  }
                                }
                              },
                              "logPath": {
                                "type": "string",
                                "description": "Log file of the matched run, on the computer that ran it.",
                                "maxLength": 2048,
                                "nullable": true
                              }
                            }
                          },
                          "reception": {
                            "type": "object",
                            "description": "How the activity was received. Measured figures with the date they were\nread, or collected false with a reason. Never zeros for missing data.\n",
                            "additionalProperties": false,
                            "required": [
                              "collected",
                              "measured"
                            ],
                            "properties": {
                              "collected": {
                                "type": "boolean",
                                "description": "Whether any reception figures exist for this entry."
                              },
                              "measured": {
                                "type": "boolean",
                                "description": "Always true; reception figures are read from the platform, not computed."
                              },
                              "reason": {
                                "type": "string",
                                "description": "Why reception is not collected: platform (nothing collects reception\nfor this platform yet), notdelivered (it has not gone out),\nnolink (no live link to match on), notmatched (no collected figures\nmatch its link yet), unavailable (the store does not hold reception\nfigures).\n",
                                "enum": [
                                  "platform",
                                  "notdelivered",
                                  "nolink",
                                  "notmatched",
                                  "unavailable"
                                ]
                              },
                              "message": {
                                "type": "string",
                                "description": "One plain sentence for a person explaining the reason.",
                                "maxLength": 1024
                              },
                              "subject": {
                                "type": "string",
                                "description": "Account or page the figures belong to.",
                                "maxLength": 255
                              },
                              "source": {
                                "type": "string",
                                "description": "Where the figures came from, for example a platform analytics export.",
                                "maxLength": 255
                              },
                              "asOf": {
                                "type": "string",
                                "format": "date",
                                "description": "Date the figures were read; they do not change after it.",
                                "nullable": true
                              },
                              "metrics": {
                                "type": "object",
                                "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                                "additionalProperties": true,
                                "properties": {
                                  "impressions": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Times the activity was shown."
                                  },
                                  "views": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Views, for media activities."
                                  },
                                  "offsiteViews": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Views outside the platform."
                                  },
                                  "clicks": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Clicks on the activity."
                                  },
                                  "clickThroughRate": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Clicks divided by impressions, as a fraction."
                                  },
                                  "likes": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Likes or reactions."
                                  },
                                  "comments": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Comments."
                                  },
                                  "reposts": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Reposts or shares."
                                  },
                                  "follows": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Follows attributed to the activity."
                                  },
                                  "engagementRate": {
                                    "type": "number",
                                    "nullable": true,
                                    "description": "Engagements divided by impressions, as a fraction."
                                  }
                                }
                              },
                              "comparison": {
                                "type": "object",
                                "description": "Derived. How this activity's figures compare with the same subject's\nother activities: the median of each figure and this activity's ratio\nto it. Null when there are too few other activities to compare with.\n",
                                "nullable": true,
                                "additionalProperties": false,
                                "required": [
                                  "basis",
                                  "sampleSize",
                                  "median",
                                  "ratio"
                                ],
                                "properties": {
                                  "basis": {
                                    "type": "string",
                                    "description": "How the typical activity is computed.",
                                    "enum": [
                                      "median"
                                    ]
                                  },
                                  "sampleSize": {
                                    "type": "integer",
                                    "description": "How many other activities the median is taken over.",
                                    "minimum": 0
                                  },
                                  "median": {
                                    "type": "object",
                                    "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                                    "additionalProperties": true,
                                    "properties": {
                                      "impressions": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Times the activity was shown."
                                      },
                                      "views": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Views, for media activities."
                                      },
                                      "offsiteViews": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Views outside the platform."
                                      },
                                      "clicks": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Clicks on the activity."
                                      },
                                      "clickThroughRate": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Clicks divided by impressions, as a fraction."
                                      },
                                      "likes": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Likes or reactions."
                                      },
                                      "comments": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Comments."
                                      },
                                      "reposts": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Reposts or shares."
                                      },
                                      "follows": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Follows attributed to the activity."
                                      },
                                      "engagementRate": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Engagements divided by impressions, as a fraction."
                                      }
                                    }
                                  },
                                  "ratio": {
                                    "type": "object",
                                    "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                                    "additionalProperties": true,
                                    "properties": {
                                      "impressions": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Times the activity was shown."
                                      },
                                      "views": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Views, for media activities."
                                      },
                                      "offsiteViews": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Views outside the platform."
                                      },
                                      "clicks": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Clicks on the activity."
                                      },
                                      "clickThroughRate": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Clicks divided by impressions, as a fraction."
                                      },
                                      "likes": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Likes or reactions."
                                      },
                                      "comments": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Comments."
                                      },
                                      "reposts": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Reposts or shares."
                                      },
                                      "follows": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Follows attributed to the activity."
                                      },
                                      "engagementRate": {
                                        "type": "number",
                                        "nullable": true,
                                        "description": "Engagements divided by impressions, as a fraction."
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "followerChange": {
                            "type": "object",
                            "description": "Derived. The subject's follower count at the reading before the activity\nand the first reading at least the stated number of days after it.\nCorrelation only; it does not claim the activity caused the change.\n",
                            "additionalProperties": false,
                            "required": [
                              "collected",
                              "derived"
                            ],
                            "properties": {
                              "collected": {
                                "type": "boolean",
                                "description": "Whether follower readings exist on both sides of the activity."
                              },
                              "derived": {
                                "type": "boolean",
                                "description": "Always true; the change is computed from two measured readings."
                              },
                              "reason": {
                                "type": "string",
                                "description": "Why there is no change: platform (followers are not collected for\nthis subject's platform), notdelivered, noreadings (no reading on\none side of the activity yet).\n",
                                "enum": [
                                  "platform",
                                  "notdelivered",
                                  "noreadings"
                                ]
                              },
                              "message": {
                                "type": "string",
                                "description": "One plain sentence for a person explaining the reason.",
                                "maxLength": 1024
                              },
                              "subject": {
                                "type": "string",
                                "description": "Account or page whose followers were read.",
                                "maxLength": 255
                              },
                              "formula": {
                                "type": "string",
                                "description": "How the change is computed.",
                                "maxLength": 512
                              },
                              "windowDays": {
                                "type": "integer",
                                "description": "Days after the activity the later reading is taken from, at least.",
                                "minimum": 0
                              },
                              "before": {
                                "type": "object",
                                "description": "One measured follower reading. Null when there is none.",
                                "nullable": true,
                                "additionalProperties": false,
                                "required": [
                                  "date",
                                  "followers"
                                ],
                                "properties": {
                                  "date": {
                                    "type": "string",
                                    "format": "date",
                                    "description": "Date of the reading."
                                  },
                                  "followers": {
                                    "type": "integer",
                                    "description": "Followers at that reading.",
                                    "minimum": 0
                                  }
                                }
                              },
                              "after": {
                                "type": "object",
                                "description": "One measured follower reading. Null when there is none.",
                                "nullable": true,
                                "additionalProperties": false,
                                "required": [
                                  "date",
                                  "followers"
                                ],
                                "properties": {
                                  "date": {
                                    "type": "string",
                                    "format": "date",
                                    "description": "Date of the reading."
                                  },
                                  "followers": {
                                    "type": "integer",
                                    "description": "Followers at that reading.",
                                    "minimum": 0
                                  }
                                }
                              },
                              "change": {
                                "type": "integer",
                                "description": "after.followers minus before.followers.",
                                "nullable": true
                              }
                            }
                          }
                        }
                      },
                      "x-order": 8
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
      "contentItemId": {
        "name": "contentItemId",
        "in": "path",
        "required": true,
        "description": "The content item ID.",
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
      "profile": {
        "name": "profile",
        "in": "query",
        "required": false,
        "description": "Only the entry of this profile, by the profile the item names.",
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
        "description": "Only the entry on this platform (for example `linkedin`).",
        "schema": {
          "type": "string",
          "minLength": 1,
          "maxLength": 64
        }
      },
      "limit": {
        "name": "limit",
        "in": "query",
        "required": false,
        "description": "Most entries to answer, 1 to 500: the first that many in the order entries are always answered. Omitted, every entry is answered, as before this parameter existed. A result with exactly `limit` entries may have been cut.",
        "schema": {
          "type": "integer",
          "minimum": 1,
          "maximum": 500
        }
      },
      "since": {
        "name": "since",
        "in": "query",
        "required": false,
        "description": "Only run records whose `ts` is at or after this time (RFC 3339), and readings on or after its UTC day, join. Omitted, the join's own windows alone apply, as before this parameter existed.",
        "schema": {
          "type": "string",
          "format": "date-time"
        }
      },
      "until": {
        "name": "until",
        "in": "query",
        "required": false,
        "description": "Only run records whose `ts` is at or before this time (RFC 3339), and readings on or before its UTC day, join. Omitted, the join's own windows alone apply, as before this parameter existed. A `since` after it answers 400.",
        "schema": {
          "type": "string",
          "format": "date-time"
        }
      }
    },
    "schemas": {
      "ActivityResult": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Activity Result Schema",
        "description": "The result of one activity: whether it went out on each platform and for\neach profile it was addressed to, how it was received where reception is\ncollected, and the follower change around it. One entry per profile and\nplatform. Every figure says whether it was measured or derived, and\nanything not collected says so with a reason instead of a zero.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "activityId",
          "kind",
          "platform",
          "generatedAt",
          "entries"
        ],
        "properties": {
          "activityId": {
            "type": "string",
            "description": "Identifier of the activity the result describes (for a content item, its row number as a string).",
            "minLength": 1,
            "maxLength": 255,
            "x-order": 1
          },
          "kind": {
            "type": "string",
            "description": "What the activity does, such as post, repost, comment, like, connect or invite.",
            "minLength": 1,
            "maxLength": 64,
            "x-order": 2
          },
          "platform": {
            "type": "string",
            "description": "Platform the activity targets (for example linkedin, x, bluesky).",
            "minLength": 1,
            "maxLength": 64,
            "x-order": 3
          },
          "title": {
            "type": "string",
            "description": "Short human-readable preview of the activity.",
            "maxLength": 512,
            "x-order": 4
          },
          "state": {
            "type": "string",
            "description": "The activity's queue state when the result was read (for example done, partial, pending, scheduled, draft).",
            "maxLength": 64,
            "x-order": 5
          },
          "generatedAt": {
            "description": "When this result was assembled.",
            "x-order": 6,
            "type": "string",
            "format": "date-time",
            "x-go-type-skip-optional-pointer": true
          },
          "contentItemId": {
            "type": "string",
            "format": "uuid",
            "description": "The content item the result describes, when the activity is a content item. A client that assembles a result locally may leave it out.",
            "x-go-type": "uuid.UUID",
            "x-go-type-import": {
              "path": "github.com/gofrs/uuid"
            },
            "x-go-name": "ContentItemID",
            "x-order": 7
          },
          "entries": {
            "type": "array",
            "description": "One entry per profile and platform the activity is addressed to.",
            "items": {
              "type": "object",
              "description": "The result of an activity for one profile on one platform.",
              "additionalProperties": false,
              "required": [
                "profile",
                "platform",
                "delivery",
                "reception",
                "followerChange"
              ],
              "properties": {
                "profile": {
                  "type": "string",
                  "description": "Profile the entry is for.",
                  "minLength": 1,
                  "maxLength": 255
                },
                "platform": {
                  "type": "string",
                  "description": "Platform the entry is for.",
                  "minLength": 1,
                  "maxLength": 64
                },
                "delivery": {
                  "type": "object",
                  "description": "Whether the activity went out for this profile and platform, from the\nrecorded outcome and the run log. Measured, never derived.\n",
                  "additionalProperties": false,
                  "required": [
                    "status",
                    "evidence"
                  ],
                  "properties": {
                    "status": {
                      "type": "string",
                      "description": "delivered (it went out), unconfirmed (the action was taken but its\noutcome could not be read), failed (the last attempt failed and it\nhas not gone out), scheduled (due later), pending (due and not yet\nrun), draft (not approved, so it will not run).\n",
                      "enum": [
                        "delivered",
                        "unconfirmed",
                        "failed",
                        "scheduled",
                        "pending",
                        "draft"
                      ]
                    },
                    "evidence": {
                      "type": "string",
                      "description": "What the status rests on: recorded (the outcome stored on the\nactivity), run (a run log entry), or none (nothing has happened yet).\n",
                      "enum": [
                        "recorded",
                        "run",
                        "none"
                      ]
                    },
                    "deliveredAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When it went out, as recorded.",
                      "nullable": true
                    },
                    "scheduledFor": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When it is due, for a scheduled or pending activity.",
                      "nullable": true
                    },
                    "link": {
                      "type": "string",
                      "description": "Link to the live item on the platform.",
                      "maxLength": 2048,
                      "nullable": true
                    },
                    "computer": {
                      "type": "string",
                      "description": "Host name of the computer whose run delivered or attempted it, or the name of the hosted runner when a hosted runner ran it.",
                      "maxLength": 255,
                      "nullable": true
                    },
                    "browserProfile": {
                      "type": "object",
                      "description": "The browser profile a run used on its computer, when one was mapped. Null when unknown.",
                      "nullable": true,
                      "additionalProperties": false,
                      "required": [
                        "directory"
                      ],
                      "properties": {
                        "directory": {
                          "type": "string",
                          "description": "Browser profile directory name.",
                          "minLength": 1,
                          "maxLength": 255
                        },
                        "displayName": {
                          "type": "string",
                          "description": "Name the browser showed for the profile.",
                          "maxLength": 255
                        }
                      }
                    },
                    "runId": {
                      "type": "string",
                      "description": "Run log identifier of the run that delivered or attempted it.",
                      "maxLength": 255,
                      "nullable": true
                    },
                    "attemptedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the matched run ended.",
                      "nullable": true
                    },
                    "durationSeconds": {
                      "type": "number",
                      "description": "How long the matched run took.",
                      "minimum": 0,
                      "nullable": true
                    },
                    "error": {
                      "type": "string",
                      "description": "The error the last failed attempt reported.",
                      "maxLength": 4096,
                      "nullable": true
                    },
                    "fix": {
                      "type": "object",
                      "description": "What to do about a failed delivery. Null when nothing failed.",
                      "nullable": true,
                      "additionalProperties": false,
                      "required": [
                        "summary"
                      ],
                      "properties": {
                        "summary": {
                          "type": "string",
                          "description": "One plain sentence saying what to do next.",
                          "minLength": 1,
                          "maxLength": 1024
                        },
                        "command": {
                          "type": "string",
                          "description": "A command line that performs the fix, when there is one.",
                          "maxLength": 1024,
                          "nullable": true
                        }
                      }
                    },
                    "logPath": {
                      "type": "string",
                      "description": "Log file of the matched run, on the computer that ran it.",
                      "maxLength": 2048,
                      "nullable": true
                    }
                  }
                },
                "reception": {
                  "type": "object",
                  "description": "How the activity was received. Measured figures with the date they were\nread, or collected false with a reason. Never zeros for missing data.\n",
                  "additionalProperties": false,
                  "required": [
                    "collected",
                    "measured"
                  ],
                  "properties": {
                    "collected": {
                      "type": "boolean",
                      "description": "Whether any reception figures exist for this entry."
                    },
                    "measured": {
                      "type": "boolean",
                      "description": "Always true; reception figures are read from the platform, not computed."
                    },
                    "reason": {
                      "type": "string",
                      "description": "Why reception is not collected: platform (nothing collects reception\nfor this platform yet), notdelivered (it has not gone out),\nnolink (no live link to match on), notmatched (no collected figures\nmatch its link yet), unavailable (the store does not hold reception\nfigures).\n",
                      "enum": [
                        "platform",
                        "notdelivered",
                        "nolink",
                        "notmatched",
                        "unavailable"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "description": "One plain sentence for a person explaining the reason.",
                      "maxLength": 1024
                    },
                    "subject": {
                      "type": "string",
                      "description": "Account or page the figures belong to.",
                      "maxLength": 255
                    },
                    "source": {
                      "type": "string",
                      "description": "Where the figures came from, for example a platform analytics export.",
                      "maxLength": 255
                    },
                    "asOf": {
                      "type": "string",
                      "format": "date",
                      "description": "Date the figures were read; they do not change after it.",
                      "nullable": true
                    },
                    "metrics": {
                      "type": "object",
                      "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                      "additionalProperties": true,
                      "properties": {
                        "impressions": {
                          "type": "number",
                          "nullable": true,
                          "description": "Times the activity was shown."
                        },
                        "views": {
                          "type": "number",
                          "nullable": true,
                          "description": "Views, for media activities."
                        },
                        "offsiteViews": {
                          "type": "number",
                          "nullable": true,
                          "description": "Views outside the platform."
                        },
                        "clicks": {
                          "type": "number",
                          "nullable": true,
                          "description": "Clicks on the activity."
                        },
                        "clickThroughRate": {
                          "type": "number",
                          "nullable": true,
                          "description": "Clicks divided by impressions, as a fraction."
                        },
                        "likes": {
                          "type": "number",
                          "nullable": true,
                          "description": "Likes or reactions."
                        },
                        "comments": {
                          "type": "number",
                          "nullable": true,
                          "description": "Comments."
                        },
                        "reposts": {
                          "type": "number",
                          "nullable": true,
                          "description": "Reposts or shares."
                        },
                        "follows": {
                          "type": "number",
                          "nullable": true,
                          "description": "Follows attributed to the activity."
                        },
                        "engagementRate": {
                          "type": "number",
                          "nullable": true,
                          "description": "Engagements divided by impressions, as a fraction."
                        }
                      }
                    },
                    "comparison": {
                      "type": "object",
                      "description": "Derived. How this activity's figures compare with the same subject's\nother activities: the median of each figure and this activity's ratio\nto it. Null when there are too few other activities to compare with.\n",
                      "nullable": true,
                      "additionalProperties": false,
                      "required": [
                        "basis",
                        "sampleSize",
                        "median",
                        "ratio"
                      ],
                      "properties": {
                        "basis": {
                          "type": "string",
                          "description": "How the typical activity is computed.",
                          "enum": [
                            "median"
                          ]
                        },
                        "sampleSize": {
                          "type": "integer",
                          "description": "How many other activities the median is taken over.",
                          "minimum": 0
                        },
                        "median": {
                          "type": "object",
                          "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                          "additionalProperties": true,
                          "properties": {
                            "impressions": {
                              "type": "number",
                              "nullable": true,
                              "description": "Times the activity was shown."
                            },
                            "views": {
                              "type": "number",
                              "nullable": true,
                              "description": "Views, for media activities."
                            },
                            "offsiteViews": {
                              "type": "number",
                              "nullable": true,
                              "description": "Views outside the platform."
                            },
                            "clicks": {
                              "type": "number",
                              "nullable": true,
                              "description": "Clicks on the activity."
                            },
                            "clickThroughRate": {
                              "type": "number",
                              "nullable": true,
                              "description": "Clicks divided by impressions, as a fraction."
                            },
                            "likes": {
                              "type": "number",
                              "nullable": true,
                              "description": "Likes or reactions."
                            },
                            "comments": {
                              "type": "number",
                              "nullable": true,
                              "description": "Comments."
                            },
                            "reposts": {
                              "type": "number",
                              "nullable": true,
                              "description": "Reposts or shares."
                            },
                            "follows": {
                              "type": "number",
                              "nullable": true,
                              "description": "Follows attributed to the activity."
                            },
                            "engagementRate": {
                              "type": "number",
                              "nullable": true,
                              "description": "Engagements divided by impressions, as a fraction."
                            }
                          }
                        },
                        "ratio": {
                          "type": "object",
                          "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                          "additionalProperties": true,
                          "properties": {
                            "impressions": {
                              "type": "number",
                              "nullable": true,
                              "description": "Times the activity was shown."
                            },
                            "views": {
                              "type": "number",
                              "nullable": true,
                              "description": "Views, for media activities."
                            },
                            "offsiteViews": {
                              "type": "number",
                              "nullable": true,
                              "description": "Views outside the platform."
                            },
                            "clicks": {
                              "type": "number",
                              "nullable": true,
                              "description": "Clicks on the activity."
                            },
                            "clickThroughRate": {
                              "type": "number",
                              "nullable": true,
                              "description": "Clicks divided by impressions, as a fraction."
                            },
                            "likes": {
                              "type": "number",
                              "nullable": true,
                              "description": "Likes or reactions."
                            },
                            "comments": {
                              "type": "number",
                              "nullable": true,
                              "description": "Comments."
                            },
                            "reposts": {
                              "type": "number",
                              "nullable": true,
                              "description": "Reposts or shares."
                            },
                            "follows": {
                              "type": "number",
                              "nullable": true,
                              "description": "Follows attributed to the activity."
                            },
                            "engagementRate": {
                              "type": "number",
                              "nullable": true,
                              "description": "Engagements divided by impressions, as a fraction."
                            }
                          }
                        }
                      }
                    }
                  }
                },
                "followerChange": {
                  "type": "object",
                  "description": "Derived. The subject's follower count at the reading before the activity\nand the first reading at least the stated number of days after it.\nCorrelation only; it does not claim the activity caused the change.\n",
                  "additionalProperties": false,
                  "required": [
                    "collected",
                    "derived"
                  ],
                  "properties": {
                    "collected": {
                      "type": "boolean",
                      "description": "Whether follower readings exist on both sides of the activity."
                    },
                    "derived": {
                      "type": "boolean",
                      "description": "Always true; the change is computed from two measured readings."
                    },
                    "reason": {
                      "type": "string",
                      "description": "Why there is no change: platform (followers are not collected for\nthis subject's platform), notdelivered, noreadings (no reading on\none side of the activity yet).\n",
                      "enum": [
                        "platform",
                        "notdelivered",
                        "noreadings"
                      ]
                    },
                    "message": {
                      "type": "string",
                      "description": "One plain sentence for a person explaining the reason.",
                      "maxLength": 1024
                    },
                    "subject": {
                      "type": "string",
                      "description": "Account or page whose followers were read.",
                      "maxLength": 255
                    },
                    "formula": {
                      "type": "string",
                      "description": "How the change is computed.",
                      "maxLength": 512
                    },
                    "windowDays": {
                      "type": "integer",
                      "description": "Days after the activity the later reading is taken from, at least.",
                      "minimum": 0
                    },
                    "before": {
                      "type": "object",
                      "description": "One measured follower reading. Null when there is none.",
                      "nullable": true,
                      "additionalProperties": false,
                      "required": [
                        "date",
                        "followers"
                      ],
                      "properties": {
                        "date": {
                          "type": "string",
                          "format": "date",
                          "description": "Date of the reading."
                        },
                        "followers": {
                          "type": "integer",
                          "description": "Followers at that reading.",
                          "minimum": 0
                        }
                      }
                    },
                    "after": {
                      "type": "object",
                      "description": "One measured follower reading. Null when there is none.",
                      "nullable": true,
                      "additionalProperties": false,
                      "required": [
                        "date",
                        "followers"
                      ],
                      "properties": {
                        "date": {
                          "type": "string",
                          "format": "date",
                          "description": "Date of the reading."
                        },
                        "followers": {
                          "type": "integer",
                          "description": "Followers at that reading.",
                          "minimum": 0
                        }
                      }
                    },
                    "change": {
                      "type": "integer",
                      "description": "after.followers minus before.followers.",
                      "nullable": true
                    }
                  }
                }
              }
            },
            "x-order": 8
          }
        }
      },
      "ActivityResultEntry": {
        "type": "object",
        "description": "The result of an activity for one profile on one platform.",
        "additionalProperties": false,
        "required": [
          "profile",
          "platform",
          "delivery",
          "reception",
          "followerChange"
        ],
        "properties": {
          "profile": {
            "type": "string",
            "description": "Profile the entry is for.",
            "minLength": 1,
            "maxLength": 255
          },
          "platform": {
            "type": "string",
            "description": "Platform the entry is for.",
            "minLength": 1,
            "maxLength": 64
          },
          "delivery": {
            "type": "object",
            "description": "Whether the activity went out for this profile and platform, from the\nrecorded outcome and the run log. Measured, never derived.\n",
            "additionalProperties": false,
            "required": [
              "status",
              "evidence"
            ],
            "properties": {
              "status": {
                "type": "string",
                "description": "delivered (it went out), unconfirmed (the action was taken but its\noutcome could not be read), failed (the last attempt failed and it\nhas not gone out), scheduled (due later), pending (due and not yet\nrun), draft (not approved, so it will not run).\n",
                "enum": [
                  "delivered",
                  "unconfirmed",
                  "failed",
                  "scheduled",
                  "pending",
                  "draft"
                ]
              },
              "evidence": {
                "type": "string",
                "description": "What the status rests on: recorded (the outcome stored on the\nactivity), run (a run log entry), or none (nothing has happened yet).\n",
                "enum": [
                  "recorded",
                  "run",
                  "none"
                ]
              },
              "deliveredAt": {
                "type": "string",
                "format": "date-time",
                "description": "When it went out, as recorded.",
                "nullable": true
              },
              "scheduledFor": {
                "type": "string",
                "format": "date-time",
                "description": "When it is due, for a scheduled or pending activity.",
                "nullable": true
              },
              "link": {
                "type": "string",
                "description": "Link to the live item on the platform.",
                "maxLength": 2048,
                "nullable": true
              },
              "computer": {
                "type": "string",
                "description": "Host name of the computer whose run delivered or attempted it, or the name of the hosted runner when a hosted runner ran it.",
                "maxLength": 255,
                "nullable": true
              },
              "browserProfile": {
                "type": "object",
                "description": "The browser profile a run used on its computer, when one was mapped. Null when unknown.",
                "nullable": true,
                "additionalProperties": false,
                "required": [
                  "directory"
                ],
                "properties": {
                  "directory": {
                    "type": "string",
                    "description": "Browser profile directory name.",
                    "minLength": 1,
                    "maxLength": 255
                  },
                  "displayName": {
                    "type": "string",
                    "description": "Name the browser showed for the profile.",
                    "maxLength": 255
                  }
                }
              },
              "runId": {
                "type": "string",
                "description": "Run log identifier of the run that delivered or attempted it.",
                "maxLength": 255,
                "nullable": true
              },
              "attemptedAt": {
                "type": "string",
                "format": "date-time",
                "description": "When the matched run ended.",
                "nullable": true
              },
              "durationSeconds": {
                "type": "number",
                "description": "How long the matched run took.",
                "minimum": 0,
                "nullable": true
              },
              "error": {
                "type": "string",
                "description": "The error the last failed attempt reported.",
                "maxLength": 4096,
                "nullable": true
              },
              "fix": {
                "type": "object",
                "description": "What to do about a failed delivery. Null when nothing failed.",
                "nullable": true,
                "additionalProperties": false,
                "required": [
                  "summary"
                ],
                "properties": {
                  "summary": {
                    "type": "string",
                    "description": "One plain sentence saying what to do next.",
                    "minLength": 1,
                    "maxLength": 1024
                  },
                  "command": {
                    "type": "string",
                    "description": "A command line that performs the fix, when there is one.",
                    "maxLength": 1024,
                    "nullable": true
                  }
                }
              },
              "logPath": {
                "type": "string",
                "description": "Log file of the matched run, on the computer that ran it.",
                "maxLength": 2048,
                "nullable": true
              }
            }
          },
          "reception": {
            "type": "object",
            "description": "How the activity was received. Measured figures with the date they were\nread, or collected false with a reason. Never zeros for missing data.\n",
            "additionalProperties": false,
            "required": [
              "collected",
              "measured"
            ],
            "properties": {
              "collected": {
                "type": "boolean",
                "description": "Whether any reception figures exist for this entry."
              },
              "measured": {
                "type": "boolean",
                "description": "Always true; reception figures are read from the platform, not computed."
              },
              "reason": {
                "type": "string",
                "description": "Why reception is not collected: platform (nothing collects reception\nfor this platform yet), notdelivered (it has not gone out),\nnolink (no live link to match on), notmatched (no collected figures\nmatch its link yet), unavailable (the store does not hold reception\nfigures).\n",
                "enum": [
                  "platform",
                  "notdelivered",
                  "nolink",
                  "notmatched",
                  "unavailable"
                ]
              },
              "message": {
                "type": "string",
                "description": "One plain sentence for a person explaining the reason.",
                "maxLength": 1024
              },
              "subject": {
                "type": "string",
                "description": "Account or page the figures belong to.",
                "maxLength": 255
              },
              "source": {
                "type": "string",
                "description": "Where the figures came from, for example a platform analytics export.",
                "maxLength": 255
              },
              "asOf": {
                "type": "string",
                "format": "date",
                "description": "Date the figures were read; they do not change after it.",
                "nullable": true
              },
              "metrics": {
                "type": "object",
                "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                "additionalProperties": true,
                "properties": {
                  "impressions": {
                    "type": "number",
                    "nullable": true,
                    "description": "Times the activity was shown."
                  },
                  "views": {
                    "type": "number",
                    "nullable": true,
                    "description": "Views, for media activities."
                  },
                  "offsiteViews": {
                    "type": "number",
                    "nullable": true,
                    "description": "Views outside the platform."
                  },
                  "clicks": {
                    "type": "number",
                    "nullable": true,
                    "description": "Clicks on the activity."
                  },
                  "clickThroughRate": {
                    "type": "number",
                    "nullable": true,
                    "description": "Clicks divided by impressions, as a fraction."
                  },
                  "likes": {
                    "type": "number",
                    "nullable": true,
                    "description": "Likes or reactions."
                  },
                  "comments": {
                    "type": "number",
                    "nullable": true,
                    "description": "Comments."
                  },
                  "reposts": {
                    "type": "number",
                    "nullable": true,
                    "description": "Reposts or shares."
                  },
                  "follows": {
                    "type": "number",
                    "nullable": true,
                    "description": "Follows attributed to the activity."
                  },
                  "engagementRate": {
                    "type": "number",
                    "nullable": true,
                    "description": "Engagements divided by impressions, as a fraction."
                  }
                }
              },
              "comparison": {
                "type": "object",
                "description": "Derived. How this activity's figures compare with the same subject's\nother activities: the median of each figure and this activity's ratio\nto it. Null when there are too few other activities to compare with.\n",
                "nullable": true,
                "additionalProperties": false,
                "required": [
                  "basis",
                  "sampleSize",
                  "median",
                  "ratio"
                ],
                "properties": {
                  "basis": {
                    "type": "string",
                    "description": "How the typical activity is computed.",
                    "enum": [
                      "median"
                    ]
                  },
                  "sampleSize": {
                    "type": "integer",
                    "description": "How many other activities the median is taken over.",
                    "minimum": 0
                  },
                  "median": {
                    "type": "object",
                    "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                    "additionalProperties": true,
                    "properties": {
                      "impressions": {
                        "type": "number",
                        "nullable": true,
                        "description": "Times the activity was shown."
                      },
                      "views": {
                        "type": "number",
                        "nullable": true,
                        "description": "Views, for media activities."
                      },
                      "offsiteViews": {
                        "type": "number",
                        "nullable": true,
                        "description": "Views outside the platform."
                      },
                      "clicks": {
                        "type": "number",
                        "nullable": true,
                        "description": "Clicks on the activity."
                      },
                      "clickThroughRate": {
                        "type": "number",
                        "nullable": true,
                        "description": "Clicks divided by impressions, as a fraction."
                      },
                      "likes": {
                        "type": "number",
                        "nullable": true,
                        "description": "Likes or reactions."
                      },
                      "comments": {
                        "type": "number",
                        "nullable": true,
                        "description": "Comments."
                      },
                      "reposts": {
                        "type": "number",
                        "nullable": true,
                        "description": "Reposts or shares."
                      },
                      "follows": {
                        "type": "number",
                        "nullable": true,
                        "description": "Follows attributed to the activity."
                      },
                      "engagementRate": {
                        "type": "number",
                        "nullable": true,
                        "description": "Engagements divided by impressions, as a fraction."
                      }
                    }
                  },
                  "ratio": {
                    "type": "object",
                    "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                    "additionalProperties": true,
                    "properties": {
                      "impressions": {
                        "type": "number",
                        "nullable": true,
                        "description": "Times the activity was shown."
                      },
                      "views": {
                        "type": "number",
                        "nullable": true,
                        "description": "Views, for media activities."
                      },
                      "offsiteViews": {
                        "type": "number",
                        "nullable": true,
                        "description": "Views outside the platform."
                      },
                      "clicks": {
                        "type": "number",
                        "nullable": true,
                        "description": "Clicks on the activity."
                      },
                      "clickThroughRate": {
                        "type": "number",
                        "nullable": true,
                        "description": "Clicks divided by impressions, as a fraction."
                      },
                      "likes": {
                        "type": "number",
                        "nullable": true,
                        "description": "Likes or reactions."
                      },
                      "comments": {
                        "type": "number",
                        "nullable": true,
                        "description": "Comments."
                      },
                      "reposts": {
                        "type": "number",
                        "nullable": true,
                        "description": "Reposts or shares."
                      },
                      "follows": {
                        "type": "number",
                        "nullable": true,
                        "description": "Follows attributed to the activity."
                      },
                      "engagementRate": {
                        "type": "number",
                        "nullable": true,
                        "description": "Engagements divided by impressions, as a fraction."
                      }
                    }
                  }
                }
              }
            }
          },
          "followerChange": {
            "type": "object",
            "description": "Derived. The subject's follower count at the reading before the activity\nand the first reading at least the stated number of days after it.\nCorrelation only; it does not claim the activity caused the change.\n",
            "additionalProperties": false,
            "required": [
              "collected",
              "derived"
            ],
            "properties": {
              "collected": {
                "type": "boolean",
                "description": "Whether follower readings exist on both sides of the activity."
              },
              "derived": {
                "type": "boolean",
                "description": "Always true; the change is computed from two measured readings."
              },
              "reason": {
                "type": "string",
                "description": "Why there is no change: platform (followers are not collected for\nthis subject's platform), notdelivered, noreadings (no reading on\none side of the activity yet).\n",
                "enum": [
                  "platform",
                  "notdelivered",
                  "noreadings"
                ]
              },
              "message": {
                "type": "string",
                "description": "One plain sentence for a person explaining the reason.",
                "maxLength": 1024
              },
              "subject": {
                "type": "string",
                "description": "Account or page whose followers were read.",
                "maxLength": 255
              },
              "formula": {
                "type": "string",
                "description": "How the change is computed.",
                "maxLength": 512
              },
              "windowDays": {
                "type": "integer",
                "description": "Days after the activity the later reading is taken from, at least.",
                "minimum": 0
              },
              "before": {
                "type": "object",
                "description": "One measured follower reading. Null when there is none.",
                "nullable": true,
                "additionalProperties": false,
                "required": [
                  "date",
                  "followers"
                ],
                "properties": {
                  "date": {
                    "type": "string",
                    "format": "date",
                    "description": "Date of the reading."
                  },
                  "followers": {
                    "type": "integer",
                    "description": "Followers at that reading.",
                    "minimum": 0
                  }
                }
              },
              "after": {
                "type": "object",
                "description": "One measured follower reading. Null when there is none.",
                "nullable": true,
                "additionalProperties": false,
                "required": [
                  "date",
                  "followers"
                ],
                "properties": {
                  "date": {
                    "type": "string",
                    "format": "date",
                    "description": "Date of the reading."
                  },
                  "followers": {
                    "type": "integer",
                    "description": "Followers at that reading.",
                    "minimum": 0
                  }
                }
              },
              "change": {
                "type": "integer",
                "description": "after.followers minus before.followers.",
                "nullable": true
              }
            }
          }
        }
      },
      "ActivityDelivery": {
        "type": "object",
        "description": "Whether the activity went out for this profile and platform, from the\nrecorded outcome and the run log. Measured, never derived.\n",
        "additionalProperties": false,
        "required": [
          "status",
          "evidence"
        ],
        "properties": {
          "status": {
            "type": "string",
            "description": "delivered (it went out), unconfirmed (the action was taken but its\noutcome could not be read), failed (the last attempt failed and it\nhas not gone out), scheduled (due later), pending (due and not yet\nrun), draft (not approved, so it will not run).\n",
            "enum": [
              "delivered",
              "unconfirmed",
              "failed",
              "scheduled",
              "pending",
              "draft"
            ]
          },
          "evidence": {
            "type": "string",
            "description": "What the status rests on: recorded (the outcome stored on the\nactivity), run (a run log entry), or none (nothing has happened yet).\n",
            "enum": [
              "recorded",
              "run",
              "none"
            ]
          },
          "deliveredAt": {
            "type": "string",
            "format": "date-time",
            "description": "When it went out, as recorded.",
            "nullable": true
          },
          "scheduledFor": {
            "type": "string",
            "format": "date-time",
            "description": "When it is due, for a scheduled or pending activity.",
            "nullable": true
          },
          "link": {
            "type": "string",
            "description": "Link to the live item on the platform.",
            "maxLength": 2048,
            "nullable": true
          },
          "computer": {
            "type": "string",
            "description": "Host name of the computer whose run delivered or attempted it, or the name of the hosted runner when a hosted runner ran it.",
            "maxLength": 255,
            "nullable": true
          },
          "browserProfile": {
            "type": "object",
            "description": "The browser profile a run used on its computer, when one was mapped. Null when unknown.",
            "nullable": true,
            "additionalProperties": false,
            "required": [
              "directory"
            ],
            "properties": {
              "directory": {
                "type": "string",
                "description": "Browser profile directory name.",
                "minLength": 1,
                "maxLength": 255
              },
              "displayName": {
                "type": "string",
                "description": "Name the browser showed for the profile.",
                "maxLength": 255
              }
            }
          },
          "runId": {
            "type": "string",
            "description": "Run log identifier of the run that delivered or attempted it.",
            "maxLength": 255,
            "nullable": true
          },
          "attemptedAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the matched run ended.",
            "nullable": true
          },
          "durationSeconds": {
            "type": "number",
            "description": "How long the matched run took.",
            "minimum": 0,
            "nullable": true
          },
          "error": {
            "type": "string",
            "description": "The error the last failed attempt reported.",
            "maxLength": 4096,
            "nullable": true
          },
          "fix": {
            "type": "object",
            "description": "What to do about a failed delivery. Null when nothing failed.",
            "nullable": true,
            "additionalProperties": false,
            "required": [
              "summary"
            ],
            "properties": {
              "summary": {
                "type": "string",
                "description": "One plain sentence saying what to do next.",
                "minLength": 1,
                "maxLength": 1024
              },
              "command": {
                "type": "string",
                "description": "A command line that performs the fix, when there is one.",
                "maxLength": 1024,
                "nullable": true
              }
            }
          },
          "logPath": {
            "type": "string",
            "description": "Log file of the matched run, on the computer that ran it.",
            "maxLength": 2048,
            "nullable": true
          }
        }
      },
      "ActivityBrowserProfile": {
        "type": "object",
        "description": "The browser profile a run used on its computer, when one was mapped. Null when unknown.",
        "nullable": true,
        "additionalProperties": false,
        "required": [
          "directory"
        ],
        "properties": {
          "directory": {
            "type": "string",
            "description": "Browser profile directory name.",
            "minLength": 1,
            "maxLength": 255
          },
          "displayName": {
            "type": "string",
            "description": "Name the browser showed for the profile.",
            "maxLength": 255
          }
        }
      },
      "ActivityFix": {
        "type": "object",
        "description": "What to do about a failed delivery. Null when nothing failed.",
        "nullable": true,
        "additionalProperties": false,
        "required": [
          "summary"
        ],
        "properties": {
          "summary": {
            "type": "string",
            "description": "One plain sentence saying what to do next.",
            "minLength": 1,
            "maxLength": 1024
          },
          "command": {
            "type": "string",
            "description": "A command line that performs the fix, when there is one.",
            "maxLength": 1024,
            "nullable": true
          }
        }
      },
      "ActivityMetrics": {
        "type": "object",
        "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
        "additionalProperties": true,
        "properties": {
          "impressions": {
            "type": "number",
            "nullable": true,
            "description": "Times the activity was shown."
          },
          "views": {
            "type": "number",
            "nullable": true,
            "description": "Views, for media activities."
          },
          "offsiteViews": {
            "type": "number",
            "nullable": true,
            "description": "Views outside the platform."
          },
          "clicks": {
            "type": "number",
            "nullable": true,
            "description": "Clicks on the activity."
          },
          "clickThroughRate": {
            "type": "number",
            "nullable": true,
            "description": "Clicks divided by impressions, as a fraction."
          },
          "likes": {
            "type": "number",
            "nullable": true,
            "description": "Likes or reactions."
          },
          "comments": {
            "type": "number",
            "nullable": true,
            "description": "Comments."
          },
          "reposts": {
            "type": "number",
            "nullable": true,
            "description": "Reposts or shares."
          },
          "follows": {
            "type": "number",
            "nullable": true,
            "description": "Follows attributed to the activity."
          },
          "engagementRate": {
            "type": "number",
            "nullable": true,
            "description": "Engagements divided by impressions, as a fraction."
          }
        }
      },
      "ActivityComparison": {
        "type": "object",
        "description": "Derived. How this activity's figures compare with the same subject's\nother activities: the median of each figure and this activity's ratio\nto it. Null when there are too few other activities to compare with.\n",
        "nullable": true,
        "additionalProperties": false,
        "required": [
          "basis",
          "sampleSize",
          "median",
          "ratio"
        ],
        "properties": {
          "basis": {
            "type": "string",
            "description": "How the typical activity is computed.",
            "enum": [
              "median"
            ]
          },
          "sampleSize": {
            "type": "integer",
            "description": "How many other activities the median is taken over.",
            "minimum": 0
          },
          "median": {
            "type": "object",
            "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
            "additionalProperties": true,
            "properties": {
              "impressions": {
                "type": "number",
                "nullable": true,
                "description": "Times the activity was shown."
              },
              "views": {
                "type": "number",
                "nullable": true,
                "description": "Views, for media activities."
              },
              "offsiteViews": {
                "type": "number",
                "nullable": true,
                "description": "Views outside the platform."
              },
              "clicks": {
                "type": "number",
                "nullable": true,
                "description": "Clicks on the activity."
              },
              "clickThroughRate": {
                "type": "number",
                "nullable": true,
                "description": "Clicks divided by impressions, as a fraction."
              },
              "likes": {
                "type": "number",
                "nullable": true,
                "description": "Likes or reactions."
              },
              "comments": {
                "type": "number",
                "nullable": true,
                "description": "Comments."
              },
              "reposts": {
                "type": "number",
                "nullable": true,
                "description": "Reposts or shares."
              },
              "follows": {
                "type": "number",
                "nullable": true,
                "description": "Follows attributed to the activity."
              },
              "engagementRate": {
                "type": "number",
                "nullable": true,
                "description": "Engagements divided by impressions, as a fraction."
              }
            }
          },
          "ratio": {
            "type": "object",
            "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
            "additionalProperties": true,
            "properties": {
              "impressions": {
                "type": "number",
                "nullable": true,
                "description": "Times the activity was shown."
              },
              "views": {
                "type": "number",
                "nullable": true,
                "description": "Views, for media activities."
              },
              "offsiteViews": {
                "type": "number",
                "nullable": true,
                "description": "Views outside the platform."
              },
              "clicks": {
                "type": "number",
                "nullable": true,
                "description": "Clicks on the activity."
              },
              "clickThroughRate": {
                "type": "number",
                "nullable": true,
                "description": "Clicks divided by impressions, as a fraction."
              },
              "likes": {
                "type": "number",
                "nullable": true,
                "description": "Likes or reactions."
              },
              "comments": {
                "type": "number",
                "nullable": true,
                "description": "Comments."
              },
              "reposts": {
                "type": "number",
                "nullable": true,
                "description": "Reposts or shares."
              },
              "follows": {
                "type": "number",
                "nullable": true,
                "description": "Follows attributed to the activity."
              },
              "engagementRate": {
                "type": "number",
                "nullable": true,
                "description": "Engagements divided by impressions, as a fraction."
              }
            }
          }
        }
      },
      "ActivityReception": {
        "type": "object",
        "description": "How the activity was received. Measured figures with the date they were\nread, or collected false with a reason. Never zeros for missing data.\n",
        "additionalProperties": false,
        "required": [
          "collected",
          "measured"
        ],
        "properties": {
          "collected": {
            "type": "boolean",
            "description": "Whether any reception figures exist for this entry."
          },
          "measured": {
            "type": "boolean",
            "description": "Always true; reception figures are read from the platform, not computed."
          },
          "reason": {
            "type": "string",
            "description": "Why reception is not collected: platform (nothing collects reception\nfor this platform yet), notdelivered (it has not gone out),\nnolink (no live link to match on), notmatched (no collected figures\nmatch its link yet), unavailable (the store does not hold reception\nfigures).\n",
            "enum": [
              "platform",
              "notdelivered",
              "nolink",
              "notmatched",
              "unavailable"
            ]
          },
          "message": {
            "type": "string",
            "description": "One plain sentence for a person explaining the reason.",
            "maxLength": 1024
          },
          "subject": {
            "type": "string",
            "description": "Account or page the figures belong to.",
            "maxLength": 255
          },
          "source": {
            "type": "string",
            "description": "Where the figures came from, for example a platform analytics export.",
            "maxLength": 255
          },
          "asOf": {
            "type": "string",
            "format": "date",
            "description": "Date the figures were read; they do not change after it.",
            "nullable": true
          },
          "metrics": {
            "type": "object",
            "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
            "additionalProperties": true,
            "properties": {
              "impressions": {
                "type": "number",
                "nullable": true,
                "description": "Times the activity was shown."
              },
              "views": {
                "type": "number",
                "nullable": true,
                "description": "Views, for media activities."
              },
              "offsiteViews": {
                "type": "number",
                "nullable": true,
                "description": "Views outside the platform."
              },
              "clicks": {
                "type": "number",
                "nullable": true,
                "description": "Clicks on the activity."
              },
              "clickThroughRate": {
                "type": "number",
                "nullable": true,
                "description": "Clicks divided by impressions, as a fraction."
              },
              "likes": {
                "type": "number",
                "nullable": true,
                "description": "Likes or reactions."
              },
              "comments": {
                "type": "number",
                "nullable": true,
                "description": "Comments."
              },
              "reposts": {
                "type": "number",
                "nullable": true,
                "description": "Reposts or shares."
              },
              "follows": {
                "type": "number",
                "nullable": true,
                "description": "Follows attributed to the activity."
              },
              "engagementRate": {
                "type": "number",
                "nullable": true,
                "description": "Engagements divided by impressions, as a fraction."
              }
            }
          },
          "comparison": {
            "type": "object",
            "description": "Derived. How this activity's figures compare with the same subject's\nother activities: the median of each figure and this activity's ratio\nto it. Null when there are too few other activities to compare with.\n",
            "nullable": true,
            "additionalProperties": false,
            "required": [
              "basis",
              "sampleSize",
              "median",
              "ratio"
            ],
            "properties": {
              "basis": {
                "type": "string",
                "description": "How the typical activity is computed.",
                "enum": [
                  "median"
                ]
              },
              "sampleSize": {
                "type": "integer",
                "description": "How many other activities the median is taken over.",
                "minimum": 0
              },
              "median": {
                "type": "object",
                "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                "additionalProperties": true,
                "properties": {
                  "impressions": {
                    "type": "number",
                    "nullable": true,
                    "description": "Times the activity was shown."
                  },
                  "views": {
                    "type": "number",
                    "nullable": true,
                    "description": "Views, for media activities."
                  },
                  "offsiteViews": {
                    "type": "number",
                    "nullable": true,
                    "description": "Views outside the platform."
                  },
                  "clicks": {
                    "type": "number",
                    "nullable": true,
                    "description": "Clicks on the activity."
                  },
                  "clickThroughRate": {
                    "type": "number",
                    "nullable": true,
                    "description": "Clicks divided by impressions, as a fraction."
                  },
                  "likes": {
                    "type": "number",
                    "nullable": true,
                    "description": "Likes or reactions."
                  },
                  "comments": {
                    "type": "number",
                    "nullable": true,
                    "description": "Comments."
                  },
                  "reposts": {
                    "type": "number",
                    "nullable": true,
                    "description": "Reposts or shares."
                  },
                  "follows": {
                    "type": "number",
                    "nullable": true,
                    "description": "Follows attributed to the activity."
                  },
                  "engagementRate": {
                    "type": "number",
                    "nullable": true,
                    "description": "Engagements divided by impressions, as a fraction."
                  }
                }
              },
              "ratio": {
                "type": "object",
                "description": "Per-activity engagement figures. The known keys are declared and are\nnull when the source did not report them, never zero. A\nplatform-specific figure not listed here is carried under its own key\nonly when it was reported, and its value is a number. The schema\nleaves the extra keys untyped (`additionalProperties: true`) because\na typed index signature cannot hold the declared optional, nullable\nkeys in generated TypeScript; readers check an extra figure is a\nnumber before using it.\n",
                "additionalProperties": true,
                "properties": {
                  "impressions": {
                    "type": "number",
                    "nullable": true,
                    "description": "Times the activity was shown."
                  },
                  "views": {
                    "type": "number",
                    "nullable": true,
                    "description": "Views, for media activities."
                  },
                  "offsiteViews": {
                    "type": "number",
                    "nullable": true,
                    "description": "Views outside the platform."
                  },
                  "clicks": {
                    "type": "number",
                    "nullable": true,
                    "description": "Clicks on the activity."
                  },
                  "clickThroughRate": {
                    "type": "number",
                    "nullable": true,
                    "description": "Clicks divided by impressions, as a fraction."
                  },
                  "likes": {
                    "type": "number",
                    "nullable": true,
                    "description": "Likes or reactions."
                  },
                  "comments": {
                    "type": "number",
                    "nullable": true,
                    "description": "Comments."
                  },
                  "reposts": {
                    "type": "number",
                    "nullable": true,
                    "description": "Reposts or shares."
                  },
                  "follows": {
                    "type": "number",
                    "nullable": true,
                    "description": "Follows attributed to the activity."
                  },
                  "engagementRate": {
                    "type": "number",
                    "nullable": true,
                    "description": "Engagements divided by impressions, as a fraction."
                  }
                }
              }
            }
          }
        }
      },
      "ActivityFollowerChange": {
        "type": "object",
        "description": "Derived. The subject's follower count at the reading before the activity\nand the first reading at least the stated number of days after it.\nCorrelation only; it does not claim the activity caused the change.\n",
        "additionalProperties": false,
        "required": [
          "collected",
          "derived"
        ],
        "properties": {
          "collected": {
            "type": "boolean",
            "description": "Whether follower readings exist on both sides of the activity."
          },
          "derived": {
            "type": "boolean",
            "description": "Always true; the change is computed from two measured readings."
          },
          "reason": {
            "type": "string",
            "description": "Why there is no change: platform (followers are not collected for\nthis subject's platform), notdelivered, noreadings (no reading on\none side of the activity yet).\n",
            "enum": [
              "platform",
              "notdelivered",
              "noreadings"
            ]
          },
          "message": {
            "type": "string",
            "description": "One plain sentence for a person explaining the reason.",
            "maxLength": 1024
          },
          "subject": {
            "type": "string",
            "description": "Account or page whose followers were read.",
            "maxLength": 255
          },
          "formula": {
            "type": "string",
            "description": "How the change is computed.",
            "maxLength": 512
          },
          "windowDays": {
            "type": "integer",
            "description": "Days after the activity the later reading is taken from, at least.",
            "minimum": 0
          },
          "before": {
            "type": "object",
            "description": "One measured follower reading. Null when there is none.",
            "nullable": true,
            "additionalProperties": false,
            "required": [
              "date",
              "followers"
            ],
            "properties": {
              "date": {
                "type": "string",
                "format": "date",
                "description": "Date of the reading."
              },
              "followers": {
                "type": "integer",
                "description": "Followers at that reading.",
                "minimum": 0
              }
            }
          },
          "after": {
            "type": "object",
            "description": "One measured follower reading. Null when there is none.",
            "nullable": true,
            "additionalProperties": false,
            "required": [
              "date",
              "followers"
            ],
            "properties": {
              "date": {
                "type": "string",
                "format": "date",
                "description": "Date of the reading."
              },
              "followers": {
                "type": "integer",
                "description": "Followers at that reading.",
                "minimum": 0
              }
            }
          },
          "change": {
            "type": "integer",
            "description": "after.followers minus before.followers.",
            "nullable": true
          }
        }
      },
      "ActivityFollowerReading": {
        "type": "object",
        "description": "One measured follower reading. Null when there is none.",
        "nullable": true,
        "additionalProperties": false,
        "required": [
          "date",
          "followers"
        ],
        "properties": {
          "date": {
            "type": "string",
            "format": "date",
            "description": "Date of the reading."
          },
          "followers": {
            "type": "integer",
            "description": "Followers at that reading.",
            "minimum": 0
          }
        }
      }
    }
  }
};

export default ActivityResultSchema;
