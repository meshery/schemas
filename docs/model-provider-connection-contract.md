# Model-provider connection contract

`schemas/constructs/v1beta3/model_provider` describes bring-your-own-model
(BYOM): an organization registers its own account with an AI model provider,
and its members generate text through it without seeing the credential. The
construct is cloud-only (`x-internal: ["cloud"]`). It implements
[#1373](https://github.com/meshery/schemas/issues/1373) and
[#1374](https://github.com/meshery/schemas/issues/1374).

This is the contract Layer5 Cloud and its clients are to be built against.
Cloud does not serve these routes yet: every statement below about what the
server does is a requirement on that work, not a report of it.

## Where a connection is kept

Connections are kept on one environment per organization whose `purpose` is
`model-provider`. That purpose is privileged and server-owned, and it is not
`administrative`: see the
[environment purpose contract](environment-purpose-contract.md). Deleting it
removes the organization's model connections and leaves its identity providers
and mail relay alone.

The organization owns the connection, not the user who created it.

## Routes

All paths start with `/api/orgs/{orgId}/environments/model-provider`.

| Route | Operation | Answers |
| --- | --- | --- |
| `GET` | `getModelProviderEnvironment` | `200` `Environment`, `404` when there is none |
| `POST` | `createModelProviderEnvironment` | `201` when created, `200` when already present; both return `Environment` |
| `DELETE` | `deleteModelProviderEnvironment` | `204`, also when there is none; `409` when `environmentId` names another one |
| `GET /connections` | `listModelProviderConnections` | `200` `ModelProviderConnectionList` |
| `POST /connections` | `createModelProviderConnection` | `201` `ModelProviderConnection`, `409` for a name in use |
| `GET /connections/{connectionId}` | `getModelProviderConnection` | `200` `ModelProviderConnection` |
| `PUT /connections/{connectionId}` | `updateModelProviderConnection` | `200` `ModelProviderConnection`, `409` for a name in use |
| `DELETE /connections/{connectionId}` | `deleteModelProviderConnection` | `204` |
| `POST /connections/{connectionId}/verify` | `verifyModelProviderConnection` | `200` `ModelProviderVerification` |
| `GET /connections/{connectionId}/models` | `listModelProviderConnectionModels` | `200` `ModelProviderModelList` |
| `POST /generate` | `generateModelProviderCompletion` | `200` `ModelProviderGenerateResult` |

A connection is addressed by its `id` only, never by its provider or name. An
ID that is not a live connection of the organization in the path answers one
uniform `404`, whether or not it exists elsewhere.

Creating a connection creates the environment when the organization has none.

Deleting the environment deletes every connection and stored credential on it,
so a client sends the optional `environmentId` query parameter with the ID it
showed the person. If an earlier delete succeeded, its answer was lost and
someone has since set up a new environment, the repeated request answers `409`
and the new connections stay. When there is no environment, the answer is `204`
with or without the parameter, so repeating a delete that succeeded is safe.
Without the parameter the delete is not bound to one environment.

Layer5 Cloud does not check `environmentId` yet and ignores it. A client must
not rely on the binding until a Cloud release says that it does.

## Kinds and authentication methods

| Kind | Name to show | Supported methods |
| --- | --- | --- |
| `openai` | OpenAI | `api_key` |
| `anthropic` | Anthropic | `api_key` |
| `gemini` | Google Gemini | `api_key`, `oauth` |
| `xai` | xAI (Grok, Cursor) | `api_key`, `oauth` |
| `meta` | Meta | `api_key` |
| `openai-compatible` | OpenAI-compatible endpoint | `api_key` |

The schema carries the names in `x-enumTitles` and the methods in
`x-auth-methods` on `ModelProviderKind`. In TypeScript the names are
`ModelProviderKindTitles`, exported beside `ModelProviderKinds`.

**Cloud serves `api_key` first.** `oauth` is reserved: it is a value of
`authMethod`, but no operation creates an OAuth connection. Adding the sign-in
is a later, additive change. An API key may draw on a flat-rate subscription or
be paid by use; the contract does not tell the two apart.

**xAI, Grok and Cursor are one kind.** They are one account with one shared
pool of Grok usage, so there is no `grok` or `cursor` kind, and a client shows
one tile that a search for any of the three names finds. A separate Cursor key,
and third-party models billed through Cursor, are out of scope.

## Fields

A client sets `name`, `kind`, `defaultModel`, `baseUrl` and `secret`, and
nothing else.

- **`name`** is unique among the organization's live connections. Names are
  compared without case and without surrounding whitespace, and a duplicate
  answers `409`. The name of a deleted connection can be used again. The rule
  belongs in a database index, because a check before the insert loses a race.
- **`kind`** is fixed at creation. Several connections may have the same kind.
- **`defaultModel`** is free-form. It is never checked against the model list.
- **`baseUrl`** is required for `openai-compatible` and refused for every other
  kind. It is a public `https` address without a user name, query or fragment.
  The server refuses private, loopback and link-local addresses on every call
  and every redirect, not only when the connection is saved. A model on
  `localhost` or a private network is therefore not reachable.
- **`secret`** is write-only.

The rule that ties `baseUrl` to `kind`, and the rule below, are enforced by the
server and not by the schema: `oneOf` and `if`/`then` damage the generated
types.

### Secret

No response has a property for the secret, not even a masked one. `authMethod`
says which kind of credential is stored. The placeholder `***` is refused as a
secret on create and update.

An update that omits `secret` keeps the stored one, with one exception:
**changing `baseUrl` requires `secret` in the same request**. Without it the
server answers `400` and changes nothing. Otherwise anyone who may edit a
connection could point the stored key at a host of their own and read it there.

Changing the base URL or the secret returns the connection to `registered` and
clears the result of its last verification.

## Generate

`generateModelProviderCompletion` takes `connectionId`, `messages`, an optional
`model` that overrides the connection's default, and an optional `maxTokens`.
A message has text parts and, for the `user` role, image parts. An image is
sent inline as base64 and never by URL, so that nobody fetches an address the
caller chose. The answer is one JSON body; nothing is streamed.

**There is no fallback.** The server may retry a transient failure on the same
connection a bounded number of times, for a bounded time. It never switches to
another connection, provider or model. When the retries are used up, the caller
gets the failure.

The call is not idempotent. Sending it again spends capacity again.

The server applies its own rate, concurrency, request size and `maxTokens`
limits per organization. Prompts and generated text are not written to events
or logs.

## Failures

`verifyModelProviderConnection` answers `200` with `status` `disconnected` and
a `failure`, because a refused credential is the result it was asked for.
`generateModelProviderCompletion` and `listModelProviderConnectionModels`
answer `502` with a `ModelProviderCallError`, which is a MeshKit error body
plus `failure`. The provider's own text is never included.

| `failure` | Meaning | Retry unchanged |
| --- | --- | --- |
| `auth_invalid` | The credential is not accepted, and the provider does not say that it expired or was revoked | No |
| `credential_expired` | The credential is past its lifetime, by the provider's answer or by `credentialExpiresAt` | No |
| `credential_revoked` | The key, team or account is blocked, disabled or deleted | No |
| `permission_denied` | The credential is valid but may not do this | No |
| `rate_limited` | Too many requests or tokens in a short window | Yes, after `Retry-After` when present |
| `quota_exceeded` | No capacity left: spend cap, billing stop or no credits | No |
| `model_not_found` | The provider has no such model for this credential | No |
| `invalid_request` | The provider refused the request as malformed or unsupported | No |
| `content_filtered` | The provider's content policy stopped the request or the answer | No |
| `context_length_exceeded` | The messages are longer than the model accepts | No |
| `provider_unavailable` | The provider had a server error or is overloaded | Yes |
| `timeout` | The provider did not answer in time | Yes |
| `network_error` | The provider could not be reached | Yes |
| `unknown` | Fits no other value | No |

### Rate limited or quota exceeded

Providers use `429` for both, so the status alone does not decide.

- **`rate_limited`** is short-window throttling that ends by itself. The `502`
  carries `Retry-After` when the provider gave a time.
- **`quota_exceeded`** is no remaining capacity: waiting a few seconds does not
  help. It never carries `Retry-After`, whatever the provider sent.

A `429` from these operations is always the server's own limit, always carries
`Retry-After`, and means that the provider was not called.

## Credential and quota health

A verification returns these and stores them on the connection, where they are
as old as `verifiedAt`.

`credentialState` is one of:

| Value | Meaning |
| --- | --- |
| `valid` | The provider accepted the credential, and no expiry is near |
| `expiring` | Accepted, but it expires soon |
| `expired` | Past its lifetime |
| `revoked` | Blocked, disabled or deleted |
| `unknown` | Not verified yet, or the provider gives no way to tell |

`credentialExpiresAt` is present only when the provider reports it.

`quota.state` is one of:

| Value | Meaning |
| --- | --- |
| `ok` | At least 10% of each reported limit remains |
| `low` | Less than 10% of the request limit or of the token limit remains, and no reported limit is used up |
| `exhausted` | Any reported limit has nothing left, even when another has capacity |
| `unknown` | Not verified yet, or the provider does not report it |

`quota.source` says where it was read: `provider_headers`, `provider_error` or
`not_exposed`. A figure the provider does not report is omitted, never `0`. An
omitted `quota` means the same as a `state` of `unknown`.

**`unknown` is not healthy.** A client must show it as unknown, and must not
treat it as `valid` or `ok`.

### Warnings

`warnings` is on the verification, on the generate result and on the stored
connection. A warning never makes a call fail: a generate call that succeeds
while capacity is low, or that uses up the last of it, answers `200` with the
warning.

| `code` | Raised when |
| --- | --- |
| `quota_nearing_limit` | `quota.state` is `low` or `exhausted` |
| `credential_expiring` | `credentialState` is `expiring` |

Later versions may add codes, so a client ignores one it does not know.

## What each provider exposes

From the table in [#1373](https://github.com/meshery/schemas/issues/1373). It
was not checked against the live APIs here; whoever implements a kind confirms
its row first.

| Kind | Session check | Quota source | No-capacity signal, mapped to `quota_exceeded` |
| --- | --- | --- | --- |
| `openai` | List models; `401` | `x-ratelimit-{limit,remaining,reset}-{requests,tokens}` response headers | `429` with `insufficient_quota` |
| `openai-compatible` | As `openai`, where the endpoint copies it | As `openai` where copied, otherwise `not_exposed` | As `openai` where copied |
| `anthropic` | List models; `401` for a malformed, revoked or expired key | `anthropic-ratelimit-{requests,tokens,input-tokens,output-tokens}-{limit,remaining,reset}` response headers | `429` with `error.details.error_code` `enforced_spend_limit_reached` and no `retry-after`; `400` at a spend limit the user set; `402` `billing_error` |
| `xai` | `GET /v1/api-key` (`api_key_blocked`, `api_key_disabled`, `team_blocked`) or `GET /v1/me`; `400` or `401` for a bad key, `403` for a blocked key or team | Limits per model; response headers are not documented | `429`; how to tell it from throttling is not documented |
| `gemini` | List models | No headers; a `429` `RESOURCE_EXHAUSTED` carries `QuotaFailure` and `RetryInfo` | `RESOURCE_EXHAUSTED` with a violation that is not per minute |
| `meta` | Not covered by the issue | Not covered by the issue; `not_exposed` until confirmed | Not covered by the issue |

Where a provider does not separate throttling from exhausted capacity, report
`rate_limited` only when it is known to be short-window, and otherwise
`unknown`. Where it does not separate an expired or revoked key from a mistyped
one, report `auth_invalid`.

When a provider reports several limits of one kind, such as input and output
tokens, `quota` gives the one closest to running out.

## Permission keys

Both come from the canonical permissions sheet and hold one keychain each.

| Key | Constant | Guards |
| --- | --- | --- |
| Configure Model Connections | `SecurityManagementConfigureModelConnections` | Create and delete the environment; create, update, delete and verify a connection |
| Use Model Connections | `SecurityManagementUseModelConnections` | Generate |

The sheet grants both to Organization Admins and Workspace Admins, and grants
Use Model Connections to Team Admins and ordinary members too.

They are separate because generating spends the organization's money and
configuring handles its credential: someone may hold either without the other.
The reads (get the environment, list and get connections, list models) are open
to a holder of either key, because a person who may generate has to pick a
connection and a model.

## Open questions

- How long before `credentialExpiresAt` a credential counts as `expiring`. The
  issue sets a quota threshold but no expiry window.
- Whether a generate call that learns something, such as a revoked key, also
  updates the stored health, or only a verification does. The contract promises
  only the verification.
- The issue lets a user supply `credentialExpiresAt`. The approved field list
  does not include it, so only the provider can supply it for now.
- How to report a subscription's plan and included usage for `xai` once OAuth
  is served. `quota` has request and token figures only.
- Whether xAI supports an OAuth flow that lets Cloud call models on a
  subscriber's behalf.
- The values of the server's rate, concurrency, size and `maxTokens` limits.
