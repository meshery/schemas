/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const AccountSignupSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "AccountSignup",
    "description": "OpenAPI schema for programmatic account sign-up: creating a Layer5 Cloud\naccount over REST, with no browser, and receiving an API token for it once\nthe email address is verified.\n\nThe flow has four unauthenticated operations:\n1. createAccountSignupChallenge issues a stateless proof-of-work challenge.\n2. createAccountSignup solves it and submits the account details. The\n   server registers the account, sends a six-digit verification code to the\n   email address, and answers 202 with the sign-up and its verification\n   state.\n3. verifyAccountSignup submits the code and the PKCE code verifier. On\n   success it answers 201 with the new user's ID and an API token. While\n   the account is still being provisioned it answers 202 with Retry-After.\n4. resendAccountSignupCode sends a new code.\n\nThe caller proves it is the same party that started the sign-up with PKCE:\ncreateAccountSignup carries `codeChallenge` (BASE64URL(SHA256(codeVerifier)))\nand the two later operations carry `codeVerifier`. A verifier that does not\nmatch answers the same 404 as an unknown `signupId`, so a response is never\nan oracle for whether a sign-up exists.\n\nEvery operation is unauthenticated (`security: []`), rate limited per client\nnetwork and globally, and deliberately not exposed as an MCP tool: the\ncaller is anonymous and the act, creating an account, is consequential for a\nhuman. There is no GET: every read of a sign-up needs the verifier, and the\n202 bodies already report state.\n\nRefusals other than 429 and 500 answer an AccountSignupError whose `code`\nis a stable contract value. See docs/account-signup-contract.md.\n",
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
      "name": "accountSignups",
      "description": "Programmatic, unauthenticated account sign-up with email verification."
    }
  ],
  "paths": {
    "/api/identity/signup-challenges": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "accountSignups"
        ],
        "summary": "Create an account sign-up proof-of-work challenge",
        "operationId": "createAccountSignupChallenge",
        "description": "Issues a proof-of-work challenge the caller must solve before it can\ncall createAccountSignup. The challenge is stateless: it is signed by\nthe server, carries its own expiry, and is stored nowhere until it is\nspent. The request has no body.\n\nThis operation is unauthenticated, rate limited per client network and\nglobally, and not exposed as an MCP tool. A 429 carries `Retry-After`.\nA 503 with code `signup_unavailable` means the feature is disabled or\nmisconfigured on this server.\n",
        "security": [],
        "responses": {
          "201": {
            "description": "The proof-of-work challenge.",
            "headers": {
              "Cache-Control": {
                "description": "Always `no-store`. The body can carry a credential or per-caller state and must not be cached.",
                "schema": {
                  "type": "string",
                  "enum": [
                    "no-store"
                  ]
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A proof-of-work challenge. Find a `solution` such that the SHA-256 digest of the UTF-8 bytes of `challenge + \"|\" + lowercase(trim(email)) + \"|\" + solution` starts with at least `difficulty` zero bits, read most significant bit first. `email` is the address sent in the sign-up body. `solution` is any string of 1 to 64 characters from `[A-Za-z0-9_-]`; a decimal counter is the expected choice.",
                  "additionalProperties": false,
                  "required": [
                    "challenge",
                    "algorithm",
                    "difficulty",
                    "expiresAt"
                  ],
                  "properties": {
                    "challenge": {
                      "type": "string",
                      "description": "Opaque signed challenge. Echo it back unchanged in `proofOfWork.challenge`.",
                      "pattern": "^asc1\\.[A-Za-z0-9_-]{22}\\.[0-9]{1,2}\\.[0-9]{10}\\.[A-Za-z0-9_-]{43}$",
                      "maxLength": 96,
                      "x-order": 1
                    },
                    "algorithm": {
                      "type": "string",
                      "description": "The proof-of-work algorithm.",
                      "enum": [
                        "sha256-leading-zero-bits"
                      ],
                      "x-order": 2
                    },
                    "difficulty": {
                      "type": "integer",
                      "description": "Number of leading zero bits the digest must have.",
                      "minimum": 8,
                      "maximum": 32,
                      "x-order": 3
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the challenge stops being accepted.",
                      "x-order": 4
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
          "503": {
            "description": "Service unavailable - the feature is disabled or misconfigured on this server. The body's `code` is `signup_unavailable`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/identity/signups": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "accountSignups"
        ],
        "summary": "Create an account sign-up",
        "operationId": "createAccountSignup",
        "description": "Registers a new account and sends a six-digit verification code to its\nemail address. The body carries the account details, the PKCE\n`codeChallenge`, and the solved `proofOfWork`. The answer is 202 with\nthe sign-up; call verifyAccountSignup with the emailed code to finish.\n\nA repeat with the same email and the same `codeChallenge` as a live\nsign-up returns that sign-up again, sends no new mail, and consumes no\nnew challenge. A new challenge for an email that already has an\nidentity answers 409 `email_in_use`, including an unverified identity\nfrom an abandoned sign-up.\n\nThis operation is unauthenticated, rate limited per client network and\nglobally, and not exposed as an MCP tool. A 429 carries `Retry-After`.\nThe response is never cached.\n",
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Request body of createAccountSignup. Every field is required.",
                "additionalProperties": false,
                "required": [
                  "email",
                  "firstName",
                  "lastName",
                  "password",
                  "clientName",
                  "codeChallenge",
                  "codeChallengeMethod",
                  "proofOfWork"
                ],
                "properties": {
                  "email": {
                    "type": "string",
                    "format": "email",
                    "description": "Email address of the new account. The verification code is sent here.",
                    "maxLength": 254,
                    "x-order": 1
                  },
                  "firstName": {
                    "type": "string",
                    "description": "Given name of the new user.",
                    "minLength": 1,
                    "maxLength": 64,
                    "x-order": 2
                  },
                  "lastName": {
                    "type": "string",
                    "description": "Family name of the new user.",
                    "minLength": 1,
                    "maxLength": 64,
                    "x-order": 3
                  },
                  "password": {
                    "type": "string",
                    "format": "password",
                    "description": "Password of the new account. The identity provider's policy is authoritative; a violation answers 422 `password_rejected`.",
                    "minLength": 8,
                    "maxLength": 256,
                    "x-order": 4
                  },
                  "clientName": {
                    "type": "string",
                    "description": "Name of the calling client, as for native sign-in. It names the minted API token and is recorded on the sign-up.",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9 ._-]{0,62}$",
                    "maxLength": 63,
                    "x-order": 5
                  },
                  "codeChallenge": {
                    "type": "string",
                    "description": "BASE64URL(SHA256(codeVerifier)), without padding.",
                    "pattern": "^[A-Za-z0-9_-]{43}$",
                    "maxLength": 43,
                    "x-order": 6
                  },
                  "codeChallengeMethod": {
                    "type": "string",
                    "description": "The PKCE challenge method. Only `S256` is accepted.",
                    "enum": [
                      "S256"
                    ],
                    "x-order": 7
                  },
                  "proofOfWork": {
                    "description": "The solved proof-of-work challenge.",
                    "x-order": 8,
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "challenge",
                      "solution"
                    ],
                    "properties": {
                      "challenge": {
                        "type": "string",
                        "description": "The challenge exactly as AccountSignupChallenge issued it.",
                        "pattern": "^asc1\\.[A-Za-z0-9_-]{22}\\.[0-9]{1,2}\\.[0-9]{10}\\.[A-Za-z0-9_-]{43}$",
                        "maxLength": 96,
                        "x-order": 1
                      },
                      "solution": {
                        "type": "string",
                        "description": "The string that makes the digest meet the difficulty.",
                        "pattern": "^[A-Za-z0-9_-]{1,64}$",
                        "maxLength": 64,
                        "x-order": 2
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
            "description": "The sign-up was accepted and a verification code was sent.",
            "headers": {
              "Cache-Control": {
                "description": "Always `no-store`. The body can carry a credential or per-caller state and must not be cached.",
                "schema": {
                  "type": "string",
                  "enum": [
                    "no-store"
                  ]
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Account Signup Schema",
                  "description": "Server-returned account sign-up: one attempt to create an account over REST\nand verify its email address with a six-digit code. The caller proves it is\nthe same party that started the sign-up with a PKCE code verifier, so the\nobject never carries a secret.\n\n`status` moves `pending_verification` to `provisioning` to `completed`. A\nsign-up that takes too many wrong codes reads `locked` until a new code is\nrequested, and one past `expiresAt` reads `expired`. Expiry is evaluated when\nthe sign-up is read.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "status",
                    "email",
                    "clientName",
                    "verification",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid",
                      "description": "Server-generated sign-up ID. This is the `signupId` path parameter of the later operations.",
                      "x-go-name": "ID",
                      "x-order": 1
                    },
                    "status": {
                      "type": "string",
                      "description": "Where the sign-up stands.",
                      "enum": [
                        "pending_verification",
                        "provisioning",
                        "completed",
                        "locked",
                        "expired"
                      ],
                      "x-order": 2
                    },
                    "email": {
                      "type": "string",
                      "format": "email",
                      "description": "The email address as submitted. The caller already knows it.",
                      "maxLength": 254,
                      "x-order": 3
                    },
                    "clientName": {
                      "type": "string",
                      "description": "Name of the calling client, as submitted. It names the minted API token.",
                      "pattern": "^[A-Za-z0-9][A-Za-z0-9 ._-]{0,62}$",
                      "maxLength": 63,
                      "x-order": 4
                    },
                    "verification": {
                      "description": "The state of the email verification.",
                      "x-order": 5,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "method",
                        "channel",
                        "attemptsRemaining",
                        "resendsRemaining",
                        "resendAvailableAt"
                      ],
                      "properties": {
                        "method": {
                          "type": "string",
                          "description": "How the address is verified.",
                          "enum": [
                            "code"
                          ],
                          "x-order": 1
                        },
                        "channel": {
                          "type": "string",
                          "description": "Where the code is sent.",
                          "enum": [
                            "email"
                          ],
                          "x-order": 2
                        },
                        "attemptsRemaining": {
                          "type": "integer",
                          "description": "Wrong codes still allowed before the sign-up locks.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "resendsRemaining": {
                          "type": "integer",
                          "description": "Resends still allowed for this sign-up.",
                          "minimum": 0,
                          "x-order": 4
                        },
                        "resendAvailableAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Earliest time resendAccountSignupCode is accepted.",
                          "x-order": 5
                        }
                      }
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "The sign-up must be verified before this time.",
                      "x-order": 6
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the sign-up was created.",
                      "x-order": 7
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the sign-up last changed.",
                      "x-order": 8
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad request - the body is not JSON, has unknown fields, or fails a pattern. The body's `code` is `invalid_request`; `reasons` lists the failures.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - the sign-up was blocked by spam or validation checks. The body's `code` is `signup_rejected`. Do not retry.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "409": {
            "description": "Conflict. The body's `code` is one of `email_in_use`, `proof_of_work_reused`, `signup_in_progress`, `verification_locked`, `resend_limit_reached`, `signup_verified_elsewhere` or `signup_completed`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "422": {
            "description": "Unprocessable - a proof-of-work, password or verification-code refusal. The body's `code` is one of `proof_of_work_invalid`, `proof_of_work_expired`, `password_rejected`, `verification_code_invalid` or `verification_code_expired`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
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
          "502": {
            "description": "Bad gateway - the identity provider was unreachable or answered unexpectedly. The body's `code` is `upstream_unavailable`. Retry with backoff.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "503": {
            "description": "Service unavailable - the feature is disabled or misconfigured on this server. The body's `code` is `signup_unavailable`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/identity/signups/{signupId}/verify": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "accountSignups"
        ],
        "summary": "Verify an account sign-up",
        "operationId": "verifyAccountSignup",
        "description": "Submits the six-digit code from the verification email together with\nthe PKCE `codeVerifier`. On success the answer is 201 with the user ID\nand a newly minted API token; `token.accessToken` is shown once. While\nthe account is still being provisioned the answer is 202 with the\nsign-up (`status: provisioning`) and `Retry-After`; repeat the same\nrequest after that many seconds.\n\nA completed sign-up can be replayed with the same verifier for 15\nminutes: the previously minted token is revoked and a new one is\nminted, so a lost 201 is recoverable and at most one live token per\nsign-up exists. After the window the answer is 409 `signup_completed`.\n\nThis operation is unauthenticated, rate limited per client network and\nglobally, and not exposed as an MCP tool. A 429 carries `Retry-After`.\nThe response is never cached because the 201 carries a credential.\n",
        "security": [],
        "parameters": [
          {
            "name": "signupId",
            "in": "path",
            "description": "Account sign-up ID, as returned by createAccountSignup.",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-name": "SignupID"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Request body of verifyAccountSignup. Every field is required.",
                "additionalProperties": false,
                "required": [
                  "code",
                  "codeVerifier"
                ],
                "properties": {
                  "code": {
                    "type": "string",
                    "description": "The six-digit code from the verification email.",
                    "pattern": "^[0-9]{6}$",
                    "maxLength": 6,
                    "x-order": 1
                  },
                  "codeVerifier": {
                    "type": "string",
                    "description": "The PKCE code verifier whose S256 challenge createAccountSignup received.",
                    "pattern": "^[A-Za-z0-9._~-]{43,128}$",
                    "maxLength": 128,
                    "x-order": 2
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "The email address was verified and an API token was minted.",
            "headers": {
              "Cache-Control": {
                "description": "Always `no-store`. The body can carry a credential or per-caller state and must not be cached.",
                "schema": {
                  "type": "string",
                  "enum": [
                    "no-store"
                  ]
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "The result of a verified sign-up, carrying the new user's API token.",
                  "additionalProperties": false,
                  "required": [
                    "signupId",
                    "status",
                    "userId",
                    "token"
                  ],
                  "properties": {
                    "signupId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of the completed sign-up.",
                      "x-go-name": "SignupID",
                      "x-order": 1
                    },
                    "status": {
                      "type": "string",
                      "description": "Always `completed`.",
                      "enum": [
                        "completed"
                      ],
                      "x-order": 2
                    },
                    "userId": {
                      "type": "string",
                      "format": "uuid",
                      "description": "ID of the new user.",
                      "x-go-name": "UserID",
                      "x-order": 3
                    },
                    "token": {
                      "description": "The minted API token. `token.accessToken` is shown once.",
                      "x-go-type": "tokenv1beta3.UserToken",
                      "x-go-type-import": {
                        "path": "github.com/meshery/schemas/models/v1beta3/token",
                        "name": "tokenv1beta3"
                      },
                      "x-order": 4,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "id",
                        "owner",
                        "provider",
                        "accessToken",
                        "name",
                        "purpose",
                        "isOauth",
                        "createdAt",
                        "updatedAt"
                      ],
                      "properties": {
                        "id": {
                          "description": "Unique identifier for the token.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "id",
                            "json": "id"
                          },
                          "x-order": 1,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "owner": {
                          "description": "UUID of the user who owns the token.",
                          "x-go-name": "Owner",
                          "x-oapi-codegen-extra-tags": {
                            "db": "owner",
                            "json": "owner"
                          },
                          "x-order": 2,
                          "type": "string",
                          "format": "uuid",
                          "x-go-type": "uuid.UUID",
                          "x-go-type-import": {
                            "path": "github.com/gofrs/uuid"
                          }
                        },
                        "provider": {
                          "type": "string",
                          "description": "Authentication provider associated with the token.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "provider",
                            "json": "provider"
                          },
                          "maxLength": 500,
                          "x-order": 3
                        },
                        "accessToken": {
                          "type": "string",
                          "description": "Access token value.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "access_token",
                            "json": "accessToken"
                          },
                          "maxLength": 4096,
                          "x-order": 4
                        },
                        "refreshToken": {
                          "type": "string",
                          "description": "Refresh token value when applicable.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "refresh_token",
                            "json": "refreshToken"
                          },
                          "maxLength": 4096,
                          "x-order": 5
                        },
                        "name": {
                          "type": "string",
                          "description": "Human-readable token name.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "name",
                            "json": "name"
                          },
                          "minLength": 1,
                          "maxLength": 255,
                          "x-order": 6
                        },
                        "purpose": {
                          "type": "string",
                          "description": "Purpose for which the token was created.",
                          "x-oapi-codegen-extra-tags": {
                            "db": "purpose",
                            "json": "purpose"
                          },
                          "maxLength": 500,
                          "x-order": 7
                        },
                        "isOauth": {
                          "type": "boolean",
                          "description": "Whether this entry represents an OAuth session.",
                          "x-go-name": "IsOAuth",
                          "x-oapi-codegen-extra-tags": {
                            "db": "is_oauth",
                            "json": "isOauth"
                          },
                          "x-order": 8
                        },
                        "createdAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Timestamp when the token was created.",
                          "x-go-type": "time.Time",
                          "x-go-type-skip-optional-pointer": true,
                          "x-oapi-codegen-extra-tags": {
                            "db": "created_at",
                            "json": "createdAt"
                          },
                          "x-order": 9
                        },
                        "updatedAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Timestamp when the token was last updated.",
                          "x-go-type": "time.Time",
                          "x-go-type-skip-optional-pointer": true,
                          "x-oapi-codegen-extra-tags": {
                            "db": "updated_at",
                            "json": "updatedAt"
                          },
                          "x-order": 10
                        },
                        "keychainIds": {
                          "type": "array",
                          "description": "IDs of the keychains this token is limited to. A token is unrestricted only when keychainScoped is false or absent and keychainIds is empty or absent, so every token issued before this field existed keeps working unchanged. A non-empty list always makes the token scoped, whatever keychainScoped says. A scoped token may use only keys that belong to these keychains, intersected with the owner's keys in the organization of the request: the effective keys are never more than the user's own. A scoped token with an empty list holds no keys; it is not unrestricted. A server that stores keychainIds always stores keychainScoped true. Unknown keychain IDs are refused when the token is created.",
                          "items": {
                            "type": "string",
                            "format": "uuid",
                            "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                            "x-go-type": "uuid.UUID",
                            "x-go-type-import": {
                              "path": "github.com/gofrs/uuid"
                            }
                          },
                          "maxItems": 100,
                          "uniqueItems": true,
                          "x-go-type-skip-optional-pointer": true,
                          "x-oapi-codegen-extra-tags": {
                            "db": "-",
                            "json": "keychainIds,omitempty"
                          },
                          "x-order": 11
                        },
                        "expiresAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Time after which the token is no longer accepted. Absent or null means the token never expires, which is the case for every token issued before this field existed. Set when the token is created and not changed afterwards.",
                          "nullable": true,
                          "x-go-type": "core.NullTime",
                          "x-go-type-import": {
                            "path": "github.com/meshery/schemas/models/core",
                            "name": "core"
                          },
                          "x-oapi-codegen-extra-tags": {
                            "db": "expires_at",
                            "json": "expiresAt,omitempty"
                          },
                          "x-order": 12
                        },
                        "keychainScoped": {
                          "type": "boolean",
                          "description": "Whether the token is limited to the keys of its keychains. Set by the server at creation: true when the create has a non-empty `keychainIds`. A re-consent that narrows an unrestricted token (false) changes it to true; no other operation changes it, and it is never reset to false. It is read-only to clients. It is stored on the token and never reset, so a scoped token whose keychains have all been deleted stays scoped and holds no keys; a non-empty set of keychain mappings also always means scoped. A token is unrestricted only when keychainScoped is false or absent and keychainIds is empty or absent. A true flag is never unrestricted, even with an empty list.",
                          "readOnly": true,
                          "x-go-type-skip-optional-pointer": true,
                          "x-oapi-codegen-extra-tags": {
                            "db": "keychain_scoped",
                            "json": "keychainScoped,omitempty"
                          },
                          "x-order": 13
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
                            "db": "organization_id",
                            "json": "organizationId,omitempty"
                          },
                          "x-order": 14
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "202": {
            "description": "The account is still being provisioned. Repeat the request after `Retry-After` seconds.",
            "headers": {
              "Cache-Control": {
                "description": "Always `no-store`. The body can carry a credential or per-caller state and must not be cached.",
                "schema": {
                  "type": "string",
                  "enum": [
                    "no-store"
                  ]
                }
              },
              "Retry-After": {
                "description": "Number of seconds to wait before repeating the request.",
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
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Account Signup Schema",
                  "description": "Server-returned account sign-up: one attempt to create an account over REST\nand verify its email address with a six-digit code. The caller proves it is\nthe same party that started the sign-up with a PKCE code verifier, so the\nobject never carries a secret.\n\n`status` moves `pending_verification` to `provisioning` to `completed`. A\nsign-up that takes too many wrong codes reads `locked` until a new code is\nrequested, and one past `expiresAt` reads `expired`. Expiry is evaluated when\nthe sign-up is read.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "status",
                    "email",
                    "clientName",
                    "verification",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid",
                      "description": "Server-generated sign-up ID. This is the `signupId` path parameter of the later operations.",
                      "x-go-name": "ID",
                      "x-order": 1
                    },
                    "status": {
                      "type": "string",
                      "description": "Where the sign-up stands.",
                      "enum": [
                        "pending_verification",
                        "provisioning",
                        "completed",
                        "locked",
                        "expired"
                      ],
                      "x-order": 2
                    },
                    "email": {
                      "type": "string",
                      "format": "email",
                      "description": "The email address as submitted. The caller already knows it.",
                      "maxLength": 254,
                      "x-order": 3
                    },
                    "clientName": {
                      "type": "string",
                      "description": "Name of the calling client, as submitted. It names the minted API token.",
                      "pattern": "^[A-Za-z0-9][A-Za-z0-9 ._-]{0,62}$",
                      "maxLength": 63,
                      "x-order": 4
                    },
                    "verification": {
                      "description": "The state of the email verification.",
                      "x-order": 5,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "method",
                        "channel",
                        "attemptsRemaining",
                        "resendsRemaining",
                        "resendAvailableAt"
                      ],
                      "properties": {
                        "method": {
                          "type": "string",
                          "description": "How the address is verified.",
                          "enum": [
                            "code"
                          ],
                          "x-order": 1
                        },
                        "channel": {
                          "type": "string",
                          "description": "Where the code is sent.",
                          "enum": [
                            "email"
                          ],
                          "x-order": 2
                        },
                        "attemptsRemaining": {
                          "type": "integer",
                          "description": "Wrong codes still allowed before the sign-up locks.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "resendsRemaining": {
                          "type": "integer",
                          "description": "Resends still allowed for this sign-up.",
                          "minimum": 0,
                          "x-order": 4
                        },
                        "resendAvailableAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Earliest time resendAccountSignupCode is accepted.",
                          "x-order": 5
                        }
                      }
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "The sign-up must be verified before this time.",
                      "x-order": 6
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the sign-up was created.",
                      "x-order": 7
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the sign-up last changed.",
                      "x-order": 8
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad request - the body is not JSON, has unknown fields, or fails a pattern. The body's `code` is `invalid_request`; `reasons` lists the failures.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Not found - unknown `signupId`, or the verifier does not match. The body's `code` is `signup_not_found`, uniform so the response is not an existence oracle.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "409": {
            "description": "Conflict. The body's `code` is one of `email_in_use`, `proof_of_work_reused`, `signup_in_progress`, `verification_locked`, `resend_limit_reached`, `signup_verified_elsewhere` or `signup_completed`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "410": {
            "description": "Gone - the sign-up is past `expiresAt`. The body's `code` is `signup_expired`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "422": {
            "description": "Unprocessable - a proof-of-work, password or verification-code refusal. The body's `code` is one of `proof_of_work_invalid`, `proof_of_work_expired`, `password_rejected`, `verification_code_invalid` or `verification_code_expired`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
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
          "502": {
            "description": "Bad gateway - the identity provider was unreachable or answered unexpectedly. The body's `code` is `upstream_unavailable`. Retry with backoff.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "503": {
            "description": "Service unavailable - the feature is disabled or misconfigured on this server. The body's `code` is `signup_unavailable`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/identity/signups/{signupId}/resend-code": {
      "post": {
        "x-internal": [
          "cloud"
        ],
        "tags": [
          "accountSignups"
        ],
        "summary": "Resend an account sign-up verification code",
        "operationId": "resendAccountSignupCode",
        "description": "Sends a new verification code. It is allowed while the sign-up is\n`pending_verification` or `locked`, invalidates the previous code, and\nresets the wrong-code attempts. The resend budget and the earliest next\nresend are reported in the sign-up's `verification` state. The body\ncarries the PKCE `codeVerifier`.\n\nThis operation is unauthenticated, rate limited per client network and\nglobally, and not exposed as an MCP tool. A 429 carries `Retry-After`.\nThe response is never cached.\n",
        "security": [],
        "parameters": [
          {
            "name": "signupId",
            "in": "path",
            "description": "Account sign-up ID, as returned by createAccountSignup.",
            "required": true,
            "schema": {
              "type": "string",
              "format": "uuid",
              "x-go-name": "SignupID"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "description": "Request body of resendAccountSignupCode.",
                "additionalProperties": false,
                "required": [
                  "codeVerifier"
                ],
                "properties": {
                  "codeVerifier": {
                    "type": "string",
                    "description": "The PKCE code verifier whose S256 challenge createAccountSignup received.",
                    "pattern": "^[A-Za-z0-9._~-]{43,128}$",
                    "maxLength": 128,
                    "x-order": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "202": {
            "description": "A new verification code was sent.",
            "headers": {
              "Cache-Control": {
                "description": "Always `no-store`. The body can carry a credential or per-caller state and must not be cached.",
                "schema": {
                  "type": "string",
                  "enum": [
                    "no-store"
                  ]
                }
              }
            },
            "content": {
              "application/json": {
                "schema": {
                  "$schema": "http://json-schema.org/draft-07/schema#",
                  "title": "Account Signup Schema",
                  "description": "Server-returned account sign-up: one attempt to create an account over REST\nand verify its email address with a six-digit code. The caller proves it is\nthe same party that started the sign-up with a PKCE code verifier, so the\nobject never carries a secret.\n\n`status` moves `pending_verification` to `provisioning` to `completed`. A\nsign-up that takes too many wrong codes reads `locked` until a new code is\nrequested, and one past `expiresAt` reads `expired`. Expiry is evaluated when\nthe sign-up is read.\n",
                  "type": "object",
                  "additionalProperties": false,
                  "required": [
                    "id",
                    "status",
                    "email",
                    "clientName",
                    "verification",
                    "expiresAt",
                    "createdAt",
                    "updatedAt"
                  ],
                  "properties": {
                    "id": {
                      "type": "string",
                      "format": "uuid",
                      "description": "Server-generated sign-up ID. This is the `signupId` path parameter of the later operations.",
                      "x-go-name": "ID",
                      "x-order": 1
                    },
                    "status": {
                      "type": "string",
                      "description": "Where the sign-up stands.",
                      "enum": [
                        "pending_verification",
                        "provisioning",
                        "completed",
                        "locked",
                        "expired"
                      ],
                      "x-order": 2
                    },
                    "email": {
                      "type": "string",
                      "format": "email",
                      "description": "The email address as submitted. The caller already knows it.",
                      "maxLength": 254,
                      "x-order": 3
                    },
                    "clientName": {
                      "type": "string",
                      "description": "Name of the calling client, as submitted. It names the minted API token.",
                      "pattern": "^[A-Za-z0-9][A-Za-z0-9 ._-]{0,62}$",
                      "maxLength": 63,
                      "x-order": 4
                    },
                    "verification": {
                      "description": "The state of the email verification.",
                      "x-order": 5,
                      "type": "object",
                      "additionalProperties": false,
                      "required": [
                        "method",
                        "channel",
                        "attemptsRemaining",
                        "resendsRemaining",
                        "resendAvailableAt"
                      ],
                      "properties": {
                        "method": {
                          "type": "string",
                          "description": "How the address is verified.",
                          "enum": [
                            "code"
                          ],
                          "x-order": 1
                        },
                        "channel": {
                          "type": "string",
                          "description": "Where the code is sent.",
                          "enum": [
                            "email"
                          ],
                          "x-order": 2
                        },
                        "attemptsRemaining": {
                          "type": "integer",
                          "description": "Wrong codes still allowed before the sign-up locks.",
                          "minimum": 0,
                          "x-order": 3
                        },
                        "resendsRemaining": {
                          "type": "integer",
                          "description": "Resends still allowed for this sign-up.",
                          "minimum": 0,
                          "x-order": 4
                        },
                        "resendAvailableAt": {
                          "type": "string",
                          "format": "date-time",
                          "description": "Earliest time resendAccountSignupCode is accepted.",
                          "x-order": 5
                        }
                      }
                    },
                    "expiresAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "The sign-up must be verified before this time.",
                      "x-order": 6
                    },
                    "createdAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the sign-up was created.",
                      "x-order": 7
                    },
                    "updatedAt": {
                      "type": "string",
                      "format": "date-time",
                      "description": "When the sign-up last changed.",
                      "x-order": 8
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad request - the body is not JSON, has unknown fields, or fails a pattern. The body's `code` is `invalid_request`; `reasons` lists the failures.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Not found - unknown `signupId`, or the verifier does not match. The body's `code` is `signup_not_found`, uniform so the response is not an existence oracle.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "409": {
            "description": "Conflict. The body's `code` is one of `email_in_use`, `proof_of_work_reused`, `signup_in_progress`, `verification_locked`, `resend_limit_reached`, `signup_verified_elsewhere` or `signup_completed`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "410": {
            "description": "Gone - the sign-up is past `expiresAt`. The body's `code` is `signup_expired`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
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
          "502": {
            "description": "Bad gateway - the identity provider was unreachable or answered unexpectedly. The body's `code` is `upstream_unavailable`. Retry with backoff.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
                    }
                  }
                }
              }
            }
          },
          "503": {
            "description": "Service unavailable - the feature is disabled or misconfigured on this server. The body's `code` is `signup_unavailable`.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
                  "additionalProperties": false,
                  "required": [
                    "code",
                    "message"
                  ],
                  "properties": {
                    "code": {
                      "type": "string",
                      "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                      "enum": [
                        "invalid_request",
                        "signup_rejected",
                        "signup_not_found",
                        "email_in_use",
                        "proof_of_work_reused",
                        "signup_in_progress",
                        "verification_locked",
                        "resend_limit_reached",
                        "signup_verified_elsewhere",
                        "signup_completed",
                        "signup_expired",
                        "proof_of_work_invalid",
                        "proof_of_work_expired",
                        "password_rejected",
                        "verification_code_invalid",
                        "verification_code_expired",
                        "upstream_unavailable",
                        "signup_unavailable"
                      ],
                      "x-enum-varnames": [
                        "AccountSignupErrorCodeInvalidRequest",
                        "AccountSignupErrorCodeSignupRejected",
                        "AccountSignupErrorCodeSignupNotFound",
                        "AccountSignupErrorCodeEmailInUse",
                        "AccountSignupErrorCodeProofOfWorkReused",
                        "AccountSignupErrorCodeSignupInProgress",
                        "AccountSignupErrorCodeVerificationLocked",
                        "AccountSignupErrorCodeResendLimitReached",
                        "AccountSignupErrorCodeSignupVerifiedElsewhere",
                        "AccountSignupErrorCodeSignupCompleted",
                        "AccountSignupErrorCodeSignupExpired",
                        "AccountSignupErrorCodeProofOfWorkInvalid",
                        "AccountSignupErrorCodeProofOfWorkExpired",
                        "AccountSignupErrorCodePasswordRejected",
                        "AccountSignupErrorCodeVerificationCodeInvalid",
                        "AccountSignupErrorCodeVerificationCodeExpired",
                        "AccountSignupErrorCodeUpstreamUnavailable",
                        "AccountSignupErrorCodeSignupUnavailable"
                      ],
                      "x-order": 1
                    },
                    "message": {
                      "type": "string",
                      "description": "The sentence shown to the caller.",
                      "minLength": 1,
                      "maxLength": 1024,
                      "x-order": 2
                    },
                    "attemptsRemaining": {
                      "type": "integer",
                      "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                      "minimum": 0,
                      "x-order": 3
                    },
                    "reasons": {
                      "type": "array",
                      "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                      "maxItems": 10,
                      "items": {
                        "type": "string",
                        "description": "One failure message.",
                        "maxLength": 512
                      },
                      "x-order": 4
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
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "headers": {
      "CacheControlNoStore": {
        "description": "Always `no-store`. The body can carry a credential or per-caller state and must not be cached.",
        "schema": {
          "type": "string",
          "enum": [
            "no-store"
          ]
        }
      }
    },
    "responses": {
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
      "AccountSignupError400": {
        "description": "Bad request - the body is not JSON, has unknown fields, or fails a pattern. The body's `code` is `invalid_request`; `reasons` lists the failures.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "AccountSignupError403": {
        "description": "Forbidden - the sign-up was blocked by spam or validation checks. The body's `code` is `signup_rejected`. Do not retry.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "AccountSignupError404": {
        "description": "Not found - unknown `signupId`, or the verifier does not match. The body's `code` is `signup_not_found`, uniform so the response is not an existence oracle.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "AccountSignupError409": {
        "description": "Conflict. The body's `code` is one of `email_in_use`, `proof_of_work_reused`, `signup_in_progress`, `verification_locked`, `resend_limit_reached`, `signup_verified_elsewhere` or `signup_completed`.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "AccountSignupError410": {
        "description": "Gone - the sign-up is past `expiresAt`. The body's `code` is `signup_expired`.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "AccountSignupError422": {
        "description": "Unprocessable - a proof-of-work, password or verification-code refusal. The body's `code` is one of `proof_of_work_invalid`, `proof_of_work_expired`, `password_rejected`, `verification_code_invalid` or `verification_code_expired`.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "AccountSignupError502": {
        "description": "Bad gateway - the identity provider was unreachable or answered unexpectedly. The body's `code` is `upstream_unavailable`. Retry with backoff.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      },
      "AccountSignupError503": {
        "description": "Service unavailable - the feature is disabled or misconfigured on this server. The body's `code` is `signup_unavailable`.",
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
              "additionalProperties": false,
              "required": [
                "code",
                "message"
              ],
              "properties": {
                "code": {
                  "type": "string",
                  "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
                  "enum": [
                    "invalid_request",
                    "signup_rejected",
                    "signup_not_found",
                    "email_in_use",
                    "proof_of_work_reused",
                    "signup_in_progress",
                    "verification_locked",
                    "resend_limit_reached",
                    "signup_verified_elsewhere",
                    "signup_completed",
                    "signup_expired",
                    "proof_of_work_invalid",
                    "proof_of_work_expired",
                    "password_rejected",
                    "verification_code_invalid",
                    "verification_code_expired",
                    "upstream_unavailable",
                    "signup_unavailable"
                  ],
                  "x-enum-varnames": [
                    "AccountSignupErrorCodeInvalidRequest",
                    "AccountSignupErrorCodeSignupRejected",
                    "AccountSignupErrorCodeSignupNotFound",
                    "AccountSignupErrorCodeEmailInUse",
                    "AccountSignupErrorCodeProofOfWorkReused",
                    "AccountSignupErrorCodeSignupInProgress",
                    "AccountSignupErrorCodeVerificationLocked",
                    "AccountSignupErrorCodeResendLimitReached",
                    "AccountSignupErrorCodeSignupVerifiedElsewhere",
                    "AccountSignupErrorCodeSignupCompleted",
                    "AccountSignupErrorCodeSignupExpired",
                    "AccountSignupErrorCodeProofOfWorkInvalid",
                    "AccountSignupErrorCodeProofOfWorkExpired",
                    "AccountSignupErrorCodePasswordRejected",
                    "AccountSignupErrorCodeVerificationCodeInvalid",
                    "AccountSignupErrorCodeVerificationCodeExpired",
                    "AccountSignupErrorCodeUpstreamUnavailable",
                    "AccountSignupErrorCodeSignupUnavailable"
                  ],
                  "x-order": 1
                },
                "message": {
                  "type": "string",
                  "description": "The sentence shown to the caller.",
                  "minLength": 1,
                  "maxLength": 1024,
                  "x-order": 2
                },
                "attemptsRemaining": {
                  "type": "integer",
                  "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
                  "minimum": 0,
                  "x-order": 3
                },
                "reasons": {
                  "type": "array",
                  "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
                  "maxItems": 10,
                  "items": {
                    "type": "string",
                    "description": "One failure message.",
                    "maxLength": 512
                  },
                  "x-order": 4
                }
              }
            }
          }
        }
      }
    },
    "parameters": {
      "signupId": {
        "name": "signupId",
        "in": "path",
        "description": "Account sign-up ID, as returned by createAccountSignup.",
        "required": true,
        "schema": {
          "type": "string",
          "format": "uuid",
          "x-go-name": "SignupID"
        }
      }
    },
    "schemas": {
      "AccountSignup": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Account Signup Schema",
        "description": "Server-returned account sign-up: one attempt to create an account over REST\nand verify its email address with a six-digit code. The caller proves it is\nthe same party that started the sign-up with a PKCE code verifier, so the\nobject never carries a secret.\n\n`status` moves `pending_verification` to `provisioning` to `completed`. A\nsign-up that takes too many wrong codes reads `locked` until a new code is\nrequested, and one past `expiresAt` reads `expired`. Expiry is evaluated when\nthe sign-up is read.\n",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "id",
          "status",
          "email",
          "clientName",
          "verification",
          "expiresAt",
          "createdAt",
          "updatedAt"
        ],
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "Server-generated sign-up ID. This is the `signupId` path parameter of the later operations.",
            "x-go-name": "ID",
            "x-order": 1
          },
          "status": {
            "type": "string",
            "description": "Where the sign-up stands.",
            "enum": [
              "pending_verification",
              "provisioning",
              "completed",
              "locked",
              "expired"
            ],
            "x-order": 2
          },
          "email": {
            "type": "string",
            "format": "email",
            "description": "The email address as submitted. The caller already knows it.",
            "maxLength": 254,
            "x-order": 3
          },
          "clientName": {
            "type": "string",
            "description": "Name of the calling client, as submitted. It names the minted API token.",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9 ._-]{0,62}$",
            "maxLength": 63,
            "x-order": 4
          },
          "verification": {
            "description": "The state of the email verification.",
            "x-order": 5,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "method",
              "channel",
              "attemptsRemaining",
              "resendsRemaining",
              "resendAvailableAt"
            ],
            "properties": {
              "method": {
                "type": "string",
                "description": "How the address is verified.",
                "enum": [
                  "code"
                ],
                "x-order": 1
              },
              "channel": {
                "type": "string",
                "description": "Where the code is sent.",
                "enum": [
                  "email"
                ],
                "x-order": 2
              },
              "attemptsRemaining": {
                "type": "integer",
                "description": "Wrong codes still allowed before the sign-up locks.",
                "minimum": 0,
                "x-order": 3
              },
              "resendsRemaining": {
                "type": "integer",
                "description": "Resends still allowed for this sign-up.",
                "minimum": 0,
                "x-order": 4
              },
              "resendAvailableAt": {
                "type": "string",
                "format": "date-time",
                "description": "Earliest time resendAccountSignupCode is accepted.",
                "x-order": 5
              }
            }
          },
          "expiresAt": {
            "type": "string",
            "format": "date-time",
            "description": "The sign-up must be verified before this time.",
            "x-order": 6
          },
          "createdAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the sign-up was created.",
            "x-order": 7
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the sign-up last changed.",
            "x-order": 8
          }
        }
      },
      "AccountSignupChallenge": {
        "type": "object",
        "description": "A proof-of-work challenge. Find a `solution` such that the SHA-256 digest of the UTF-8 bytes of `challenge + \"|\" + lowercase(trim(email)) + \"|\" + solution` starts with at least `difficulty` zero bits, read most significant bit first. `email` is the address sent in the sign-up body. `solution` is any string of 1 to 64 characters from `[A-Za-z0-9_-]`; a decimal counter is the expected choice.",
        "additionalProperties": false,
        "required": [
          "challenge",
          "algorithm",
          "difficulty",
          "expiresAt"
        ],
        "properties": {
          "challenge": {
            "type": "string",
            "description": "Opaque signed challenge. Echo it back unchanged in `proofOfWork.challenge`.",
            "pattern": "^asc1\\.[A-Za-z0-9_-]{22}\\.[0-9]{1,2}\\.[0-9]{10}\\.[A-Za-z0-9_-]{43}$",
            "maxLength": 96,
            "x-order": 1
          },
          "algorithm": {
            "type": "string",
            "description": "The proof-of-work algorithm.",
            "enum": [
              "sha256-leading-zero-bits"
            ],
            "x-order": 2
          },
          "difficulty": {
            "type": "integer",
            "description": "Number of leading zero bits the digest must have.",
            "minimum": 8,
            "maximum": 32,
            "x-order": 3
          },
          "expiresAt": {
            "type": "string",
            "format": "date-time",
            "description": "When the challenge stops being accepted.",
            "x-order": 4
          }
        }
      },
      "AccountSignupProofOfWork": {
        "type": "object",
        "description": "A solved proof-of-work challenge.",
        "additionalProperties": false,
        "required": [
          "challenge",
          "solution"
        ],
        "properties": {
          "challenge": {
            "type": "string",
            "description": "The challenge exactly as AccountSignupChallenge issued it.",
            "pattern": "^asc1\\.[A-Za-z0-9_-]{22}\\.[0-9]{1,2}\\.[0-9]{10}\\.[A-Za-z0-9_-]{43}$",
            "maxLength": 96,
            "x-order": 1
          },
          "solution": {
            "type": "string",
            "description": "The string that makes the digest meet the difficulty.",
            "pattern": "^[A-Za-z0-9_-]{1,64}$",
            "maxLength": 64,
            "x-order": 2
          }
        }
      },
      "AccountSignupPayload": {
        "type": "object",
        "description": "Request body of createAccountSignup. Every field is required.",
        "additionalProperties": false,
        "required": [
          "email",
          "firstName",
          "lastName",
          "password",
          "clientName",
          "codeChallenge",
          "codeChallengeMethod",
          "proofOfWork"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email",
            "description": "Email address of the new account. The verification code is sent here.",
            "maxLength": 254,
            "x-order": 1
          },
          "firstName": {
            "type": "string",
            "description": "Given name of the new user.",
            "minLength": 1,
            "maxLength": 64,
            "x-order": 2
          },
          "lastName": {
            "type": "string",
            "description": "Family name of the new user.",
            "minLength": 1,
            "maxLength": 64,
            "x-order": 3
          },
          "password": {
            "type": "string",
            "format": "password",
            "description": "Password of the new account. The identity provider's policy is authoritative; a violation answers 422 `password_rejected`.",
            "minLength": 8,
            "maxLength": 256,
            "x-order": 4
          },
          "clientName": {
            "type": "string",
            "description": "Name of the calling client, as for native sign-in. It names the minted API token and is recorded on the sign-up.",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9 ._-]{0,62}$",
            "maxLength": 63,
            "x-order": 5
          },
          "codeChallenge": {
            "type": "string",
            "description": "BASE64URL(SHA256(codeVerifier)), without padding.",
            "pattern": "^[A-Za-z0-9_-]{43}$",
            "maxLength": 43,
            "x-order": 6
          },
          "codeChallengeMethod": {
            "type": "string",
            "description": "The PKCE challenge method. Only `S256` is accepted.",
            "enum": [
              "S256"
            ],
            "x-order": 7
          },
          "proofOfWork": {
            "description": "The solved proof-of-work challenge.",
            "x-order": 8,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "challenge",
              "solution"
            ],
            "properties": {
              "challenge": {
                "type": "string",
                "description": "The challenge exactly as AccountSignupChallenge issued it.",
                "pattern": "^asc1\\.[A-Za-z0-9_-]{22}\\.[0-9]{1,2}\\.[0-9]{10}\\.[A-Za-z0-9_-]{43}$",
                "maxLength": 96,
                "x-order": 1
              },
              "solution": {
                "type": "string",
                "description": "The string that makes the digest meet the difficulty.",
                "pattern": "^[A-Za-z0-9_-]{1,64}$",
                "maxLength": 64,
                "x-order": 2
              }
            }
          }
        }
      },
      "AccountSignupVerificationPayload": {
        "type": "object",
        "description": "Request body of verifyAccountSignup. Every field is required.",
        "additionalProperties": false,
        "required": [
          "code",
          "codeVerifier"
        ],
        "properties": {
          "code": {
            "type": "string",
            "description": "The six-digit code from the verification email.",
            "pattern": "^[0-9]{6}$",
            "maxLength": 6,
            "x-order": 1
          },
          "codeVerifier": {
            "type": "string",
            "description": "The PKCE code verifier whose S256 challenge createAccountSignup received.",
            "pattern": "^[A-Za-z0-9._~-]{43,128}$",
            "maxLength": 128,
            "x-order": 2
          }
        }
      },
      "AccountSignupResendPayload": {
        "type": "object",
        "description": "Request body of resendAccountSignupCode.",
        "additionalProperties": false,
        "required": [
          "codeVerifier"
        ],
        "properties": {
          "codeVerifier": {
            "type": "string",
            "description": "The PKCE code verifier whose S256 challenge createAccountSignup received.",
            "pattern": "^[A-Za-z0-9._~-]{43,128}$",
            "maxLength": 128,
            "x-order": 1
          }
        }
      },
      "AccountSignupVerificationState": {
        "type": "object",
        "description": "Where the email verification stands, so a client can pace its retries and resends.",
        "additionalProperties": false,
        "required": [
          "method",
          "channel",
          "attemptsRemaining",
          "resendsRemaining",
          "resendAvailableAt"
        ],
        "properties": {
          "method": {
            "type": "string",
            "description": "How the address is verified.",
            "enum": [
              "code"
            ],
            "x-order": 1
          },
          "channel": {
            "type": "string",
            "description": "Where the code is sent.",
            "enum": [
              "email"
            ],
            "x-order": 2
          },
          "attemptsRemaining": {
            "type": "integer",
            "description": "Wrong codes still allowed before the sign-up locks.",
            "minimum": 0,
            "x-order": 3
          },
          "resendsRemaining": {
            "type": "integer",
            "description": "Resends still allowed for this sign-up.",
            "minimum": 0,
            "x-order": 4
          },
          "resendAvailableAt": {
            "type": "string",
            "format": "date-time",
            "description": "Earliest time resendAccountSignupCode is accepted.",
            "x-order": 5
          }
        }
      },
      "AccountSignupCompletion": {
        "type": "object",
        "description": "The result of a verified sign-up, carrying the new user's API token.",
        "additionalProperties": false,
        "required": [
          "signupId",
          "status",
          "userId",
          "token"
        ],
        "properties": {
          "signupId": {
            "type": "string",
            "format": "uuid",
            "description": "ID of the completed sign-up.",
            "x-go-name": "SignupID",
            "x-order": 1
          },
          "status": {
            "type": "string",
            "description": "Always `completed`.",
            "enum": [
              "completed"
            ],
            "x-order": 2
          },
          "userId": {
            "type": "string",
            "format": "uuid",
            "description": "ID of the new user.",
            "x-go-name": "UserID",
            "x-order": 3
          },
          "token": {
            "description": "The minted API token. `token.accessToken` is shown once.",
            "x-go-type": "tokenv1beta3.UserToken",
            "x-go-type-import": {
              "path": "github.com/meshery/schemas/models/v1beta3/token",
              "name": "tokenv1beta3"
            },
            "x-order": 4,
            "type": "object",
            "additionalProperties": false,
            "required": [
              "id",
              "owner",
              "provider",
              "accessToken",
              "name",
              "purpose",
              "isOauth",
              "createdAt",
              "updatedAt"
            ],
            "properties": {
              "id": {
                "description": "Unique identifier for the token.",
                "x-oapi-codegen-extra-tags": {
                  "db": "id",
                  "json": "id"
                },
                "x-order": 1,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "owner": {
                "description": "UUID of the user who owns the token.",
                "x-go-name": "Owner",
                "x-oapi-codegen-extra-tags": {
                  "db": "owner",
                  "json": "owner"
                },
                "x-order": 2,
                "type": "string",
                "format": "uuid",
                "x-go-type": "uuid.UUID",
                "x-go-type-import": {
                  "path": "github.com/gofrs/uuid"
                }
              },
              "provider": {
                "type": "string",
                "description": "Authentication provider associated with the token.",
                "x-oapi-codegen-extra-tags": {
                  "db": "provider",
                  "json": "provider"
                },
                "maxLength": 500,
                "x-order": 3
              },
              "accessToken": {
                "type": "string",
                "description": "Access token value.",
                "x-oapi-codegen-extra-tags": {
                  "db": "access_token",
                  "json": "accessToken"
                },
                "maxLength": 4096,
                "x-order": 4
              },
              "refreshToken": {
                "type": "string",
                "description": "Refresh token value when applicable.",
                "x-oapi-codegen-extra-tags": {
                  "db": "refresh_token",
                  "json": "refreshToken"
                },
                "maxLength": 4096,
                "x-order": 5
              },
              "name": {
                "type": "string",
                "description": "Human-readable token name.",
                "x-oapi-codegen-extra-tags": {
                  "db": "name",
                  "json": "name"
                },
                "minLength": 1,
                "maxLength": 255,
                "x-order": 6
              },
              "purpose": {
                "type": "string",
                "description": "Purpose for which the token was created.",
                "x-oapi-codegen-extra-tags": {
                  "db": "purpose",
                  "json": "purpose"
                },
                "maxLength": 500,
                "x-order": 7
              },
              "isOauth": {
                "type": "boolean",
                "description": "Whether this entry represents an OAuth session.",
                "x-go-name": "IsOAuth",
                "x-oapi-codegen-extra-tags": {
                  "db": "is_oauth",
                  "json": "isOauth"
                },
                "x-order": 8
              },
              "createdAt": {
                "type": "string",
                "format": "date-time",
                "description": "Timestamp when the token was created.",
                "x-go-type": "time.Time",
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "created_at",
                  "json": "createdAt"
                },
                "x-order": 9
              },
              "updatedAt": {
                "type": "string",
                "format": "date-time",
                "description": "Timestamp when the token was last updated.",
                "x-go-type": "time.Time",
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "updated_at",
                  "json": "updatedAt"
                },
                "x-order": 10
              },
              "keychainIds": {
                "type": "array",
                "description": "IDs of the keychains this token is limited to. A token is unrestricted only when keychainScoped is false or absent and keychainIds is empty or absent, so every token issued before this field existed keeps working unchanged. A non-empty list always makes the token scoped, whatever keychainScoped says. A scoped token may use only keys that belong to these keychains, intersected with the owner's keys in the organization of the request: the effective keys are never more than the user's own. A scoped token with an empty list holds no keys; it is not unrestricted. A server that stores keychainIds always stores keychainScoped true. Unknown keychain IDs are refused when the token is created.",
                "items": {
                  "type": "string",
                  "format": "uuid",
                  "description": "A Universally Unique Identifier used to uniquely identify entities in Meshery. The UUID core definition is used across different schemas.",
                  "x-go-type": "uuid.UUID",
                  "x-go-type-import": {
                    "path": "github.com/gofrs/uuid"
                  }
                },
                "maxItems": 100,
                "uniqueItems": true,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "-",
                  "json": "keychainIds,omitempty"
                },
                "x-order": 11
              },
              "expiresAt": {
                "type": "string",
                "format": "date-time",
                "description": "Time after which the token is no longer accepted. Absent or null means the token never expires, which is the case for every token issued before this field existed. Set when the token is created and not changed afterwards.",
                "nullable": true,
                "x-go-type": "core.NullTime",
                "x-go-type-import": {
                  "path": "github.com/meshery/schemas/models/core",
                  "name": "core"
                },
                "x-oapi-codegen-extra-tags": {
                  "db": "expires_at",
                  "json": "expiresAt,omitempty"
                },
                "x-order": 12
              },
              "keychainScoped": {
                "type": "boolean",
                "description": "Whether the token is limited to the keys of its keychains. Set by the server at creation: true when the create has a non-empty `keychainIds`. A re-consent that narrows an unrestricted token (false) changes it to true; no other operation changes it, and it is never reset to false. It is read-only to clients. It is stored on the token and never reset, so a scoped token whose keychains have all been deleted stays scoped and holds no keys; a non-empty set of keychain mappings also always means scoped. A token is unrestricted only when keychainScoped is false or absent and keychainIds is empty or absent. A true flag is never unrestricted, even with an empty list.",
                "readOnly": true,
                "x-go-type-skip-optional-pointer": true,
                "x-oapi-codegen-extra-tags": {
                  "db": "keychain_scoped",
                  "json": "keychainScoped,omitempty"
                },
                "x-order": 13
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
                  "db": "organization_id",
                  "json": "organizationId,omitempty"
                },
                "x-order": 14
              }
            }
          }
        }
      },
      "AccountSignupError": {
        "type": "object",
        "description": "A refusal of an account sign-up operation. Its `code` is a stable contract value, not a MeshKit code, so a client can branch on it. The server logs the matching MeshKit error for every refusal.",
        "additionalProperties": false,
        "required": [
          "code",
          "message"
        ],
        "properties": {
          "code": {
            "type": "string",
            "description": "Machine-readable reason. See docs/account-signup-contract.md for each code's HTTP status and client action.",
            "enum": [
              "invalid_request",
              "signup_rejected",
              "signup_not_found",
              "email_in_use",
              "proof_of_work_reused",
              "signup_in_progress",
              "verification_locked",
              "resend_limit_reached",
              "signup_verified_elsewhere",
              "signup_completed",
              "signup_expired",
              "proof_of_work_invalid",
              "proof_of_work_expired",
              "password_rejected",
              "verification_code_invalid",
              "verification_code_expired",
              "upstream_unavailable",
              "signup_unavailable"
            ],
            "x-enum-varnames": [
              "AccountSignupErrorCodeInvalidRequest",
              "AccountSignupErrorCodeSignupRejected",
              "AccountSignupErrorCodeSignupNotFound",
              "AccountSignupErrorCodeEmailInUse",
              "AccountSignupErrorCodeProofOfWorkReused",
              "AccountSignupErrorCodeSignupInProgress",
              "AccountSignupErrorCodeVerificationLocked",
              "AccountSignupErrorCodeResendLimitReached",
              "AccountSignupErrorCodeSignupVerifiedElsewhere",
              "AccountSignupErrorCodeSignupCompleted",
              "AccountSignupErrorCodeSignupExpired",
              "AccountSignupErrorCodeProofOfWorkInvalid",
              "AccountSignupErrorCodeProofOfWorkExpired",
              "AccountSignupErrorCodePasswordRejected",
              "AccountSignupErrorCodeVerificationCodeInvalid",
              "AccountSignupErrorCodeVerificationCodeExpired",
              "AccountSignupErrorCodeUpstreamUnavailable",
              "AccountSignupErrorCodeSignupUnavailable"
            ],
            "x-order": 1
          },
          "message": {
            "type": "string",
            "description": "The sentence shown to the caller.",
            "minLength": 1,
            "maxLength": 1024,
            "x-order": 2
          },
          "attemptsRemaining": {
            "type": "integer",
            "description": "Wrong codes still allowed. Present only on `verification_code_invalid`.",
            "minimum": 0,
            "x-order": 3
          },
          "reasons": {
            "type": "array",
            "description": "The identity provider's field messages. Present only on `password_rejected` and `invalid_request`.",
            "maxItems": 10,
            "items": {
              "type": "string",
              "description": "One failure message.",
              "maxLength": 512
            },
            "x-order": 4
          }
        }
      }
    }
  }
};

export default AccountSignupSchema;
