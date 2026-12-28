# Token scoping contract

`schemas/constructs/v1beta3/token` gains two optional limits on a token:
`keychainIds`, which restricts what the token may do, and `expiresAt`, which
ends its life. Both are returned on the `UserToken` entity and are settable at
creation through `TokenCreatePayload`, the optional body of `generateToken`
(`POST /api/identity/tokens`). `name` and `purpose` stay query parameters.
The entity also carries `keychainScoped`, the server's stored record that the
token is keychain-limited: set at creation, and changed only from false to true
when a re-consent narrows an unrestricted token. The construct also defines
`TokenStanding`, the read shape the server uses to accept or refuse a presented
token. These serve MCP/OAuth client token scoping as well as user API tokens.

Request shapes that an agent files for approval are not defined here; they live
in the generic `request` construct.

## Fields

| Field | Type | Meaning |
| --- | --- | --- |
| `keychainIds` | array of UUID (max 100, unique) | The keychains the token is limited to. |
| `expiresAt` | date-time, nullable | Time after which the token is no longer accepted. Absent or null means it never expires. |
| `keychainScoped` | boolean, read-only | Whether the token is limited to its keychains' keys. Server-set. |
| `organizationId` | UUID, optional | The one organization a keychain-scoped token is bound to. Settable only at creation; read-only afterwards. |

### `keychainIds`

- **A token is unrestricted only when `keychainScoped` is false or absent and
  `keychainIds` is empty or absent.** A non-empty list always makes the token
  scoped, whatever `keychainScoped` says. Every token issued before the field
  existed is unrestricted under this rule, so no existing token changes behaviour
  and none needs migrating. Unrestricted is the default for a creation that
  omits the body. A token with `keychainScoped` true and an empty `keychainIds`
  holds no keys; see [`keychainScoped` versus
  `keychainIds`](#keychainscoped-versus-keychainids).
- An explicit empty `keychainIds` on creation is refused with `400`
  (`minItems: 1`), so a selection that ends up empty never mints a
  full-access token. Omit the field for an unrestricted token.
- A non-empty list limits the token to the keys that belong to those keychains.
  The token never gains a key its owner lacks: scoping only narrows.
- The ids reference keychains (`schemas/constructs/v1beta1/keychain`). An id
  that names no keychain, or a keychain the caller cannot see, is refused with
  `400` at creation.
- An OAuth keychain scope names one keychain, so a keychain scope granted at
  consent becomes one entry of `keychainIds` on the token issued for it. Any
  other granted scope, such as `openid` or `offline_access`, adds no entry. The
  consents that record those scopes are in
  [oauth-consent-contract.md](oauth-consent-contract.md#keychain-scopes-and-other-scopes).

### Re-consent and existing tokens

A re-consent that changes an OAuth client's scopes narrows or revokes that
client's existing tokens for that user in the same transaction, and never widens
them; the rule is in [oauth-consent-contract.md](oauth-consent-contract.md#scope-changes-and-existing-tokens).

### `expiresAt`

- Absent or `null` means the token never expires. Every token issued before the
  field existed stays without one.
- Set at creation and not changed afterwards. A time in the past is refused with
  `400`.
- A token past `expiresAt` is refused as an unauthenticated call (`401`), the same
  answer as an unknown token. Expiry is evaluated at read time, so no job needs
  to run for a token to stop working.

### `keychainScoped` versus `keychainIds`

`keychainIds` is what a client asks for; `keychainScoped` is what the server
records. They answer different questions and must not be derived from each
other at request time.

- **Set at creation.** A create with a non-empty `keychainIds` stores
  `keychainScoped = true` (column `user_tokens.keychain_scoped`). A create without
  `keychainIds` stores `false`: the token is unscoped (an explicit empty list
  is refused with `400`). A
  server that stores `keychainIds` always stores `keychainScoped` true.
- **Changed only from false to true, by re-consent.** A re-consent that narrows
  an unrestricted token (`keychainScoped` false) sets it to true; see
  [`oauth-consent-contract.md`](oauth-consent-contract.md). No other operation
  changes it.
- **Never reset to false.** Once true, `keychainScoped` is never set back to
  false. No operation widens a scoped token into an unrestricted one.
- It is read-only to clients, whatever the server stores.
- **A non-empty mapping set always means scoped.** The token's keychain mappings
  can shrink after creation when a keychain is deleted. The stored flag keeps a
  token scoped after its mappings are gone: if scoping were decided by the
  mappings alone, a scoped token whose keychains were all deleted would have none
  left and would look unrestricted, gaining every key its owner holds. So **a
  scoped token whose keychains are all deleted holds no keys**, and is refused on
  every route that checks a key.
- `keychainScoped` is read-only. It is not part of `TokenCreatePayload`; a client
  limits a token only through `keychainIds`.
- On the entity, `keychainIds` reports the keychains the token is limited to at
  read time. A scoped token can therefore report `keychainScoped: true` with an
  empty `keychainIds`; that token holds no keys, it is not unrestricted.
  Consumers apply the rule in [`keychainIds`](#keychainids): a non-empty
  `keychainIds` is a restriction even when `keychainScoped` is false, and a
  token is unrestricted only when both fields say so.

### `organizationId`: binding a token to one organization

A token's reach is its owner's keys in the request's organization, and an owner
can hold a key in several organizations at once: a Provider Organization member
holds every key in every organization, and a user who is an administrator of
organization A and of B holds a key in both. A keychain-scoped token minted by
such a user can therefore act in any organization the request path names. A
credential meant for one organization (the sending worker of
[`tenant-email-contract.md`](tenant-email-contract.md)) needs to be tied to it.

`TokenCreatePayload.organizationId` does that.

- **Only with `keychainIds`.** `organizationId` is accepted only together with a
  non-empty `keychainIds`; sent alone it is refused with `400`. A bound token is
  therefore always keychain-scoped, and the database holds that as a constraint.
- **Validated at mint.** The organization must be live, and the caller must hold
  every key of the named keychains in it. Otherwise the create is refused with
  one uniform `400` and nothing is minted, so a token is never minted dead.
- **Permanent.** The binding is written in the same statement that records
  `keychainScoped`, and cannot be changed or cleared afterwards. A re-scope that
  names a different organization is refused.
- **Enforced at every key decision.** For a bound token, the effective keys in
  any organization other than the bound one are empty: a key check in another
  organization answers that the key is not held, a key listing is empty, and a
  check that has no single organization (a shared-organization test) fails
  closed. The decision lives in the one place the scope is applied, so no route
  lists it. A bound token whose organization is no longer live holds no keys.
- **The organization comes from the path, not from a header.** A route that
  takes the organization from a path parameter resolves it from the path, so an
  `X-Current-Orgid` naming the bound organization does not move a call to
  another one.
- **Read.** `Token.organizationId` and `TokenStanding.organizationId` carry the
  binding, absent for an unbound token, so the lookup that already runs on every
  request needs no second round trip.
- **Strict decode.** `generateToken` decodes `TokenCreatePayload` strictly (the
  schema already says `additionalProperties: false`): an unknown field is refused
  with `400`. A server that ignored unknown fields would silently drop an
  `organizationId` it does not know and mint an unbound token.
- **OAuth sessions.** An OAuth session (isOauth true) never carries either limit or an organizationId: it acts in the organization each request names, so a signed-in browser can switch organizations.

## `TokenStanding`

`TokenStanding` (in `components/schemas` of the token construct's `api.yml`) is
the server-side read result of one lookup of a presented token by its ID (the
token's `jti`) in `user_tokens`. It is not a request or response body and no
operation returns it; it is defined here so the server's lookup has a
schema-owned type. The generated Go type is `TokenStanding` in
`github.com/meshery/schemas/models/v1beta3/token`.

| Field | Go field | DB column | Meaning |
| --- | --- | --- | --- |
| `id` | `TokenID core.Uuid` | `id` | The `user_tokens.id` the `jti` matched; the zero UUID when none matched. |
| `revoked` | `Revoked bool` | `revoked` | The row has been retired (`deleted_at` is set). |
| `expired` | `Expired bool` | `expired` | `expires_at <= now()`, evaluated by the database; a `NULL` `expires_at` never expires. |
| `organizationId` | `OrganizationID *core.Uuid` | `organization_id` | The organization the token is bound to, or absent. See [`organizationId`](#organizationid-binding-a-token-to-one-organization). |
| `keychainScoped` | `KeychainScoped bool` | `keychain_scoped` | True when the stored `user_tokens.keychain_scoped` flag is true or the token has any keychain mapping. The column is a computed alias for this value, not the raw stored flag, so a consumer that maps the query fails closed. |

`revoked` and `expired` are computed in the lookup query, so the DB column names
are result-column aliases rather than `user_tokens` columns. The server refuses
the token (`401`) when no row matched, when `revoked` is true, or when `expired`
is true. When `keychainScoped` is true, the effective keys are computed from the
token's remaining keychains, which may be none.

## Enforcement expectations for the server

The schema states the shape; the server enforces it. For every token kind - user
API tokens, native client sign-in tokens, and OAuth access tokens - not only OAuth:

1. **Effective keys** for a request are the user's keys in the request's
   organization (the organization `X-Current-Orgid` resolves to) **intersected
   with** the keys of the token's keychains. An unrestricted token has the
   user's keys unchanged.
2. The intersection is computed per request, in the request's organization. A
   key the user later loses leaves the token at once; a key added to a keychain
   reaches the token only if the user also holds it.
3. A route that checks no key cannot be narrowed by a token. A scoped token is
   refused on such a route (default deny) until the route gains a key; an
   unrestricted token behaves as before.
4. The check runs before the handler, in the same permission middleware that
   checks a user's keys today, so a handler never sees a scoped token's wider
   keys.
5. Expired tokens are refused before any key is read.
6. A token is scoped when its stored `keychainScoped` flag is true or it has any
   keychain mapping; it is unrestricted only when both say so. A scoped token
   with no keychains left has no keys.

## Token creation

A keychain-scoped token cannot create tokens. A request authenticated with a
token that is scoped (`keychainScoped` true, or a non-empty `keychainIds`) is
answered `403` and mints nothing, whatever the body or query. This applies to
all three routes that mint a token or a token's authorization code:

- `POST /api/identity/tokens` (`generateToken`)
- `GET /api/identity/tokens/infinite` (`issueIndefiniteLifetimeToken`)
- `GET /api/identity/native/authorize` (`getNativeClientAuthorization`), which
  issues no authorization code to a scoped token

A session or an unrestricted token is unchanged on all three. The rule is
declared on each route in `schemas/constructs/v1beta3/token/api.yml`, with the
shared `403` response.

## Compatibility

All entity fields are additive and optional, `organizationId` included (a token
issued before it existed is not bound), and `TokenStanding` is a
new schema with no operation. `generateToken`'s body is optional, so a
client that sends only `name` and `purpose` is unchanged, including in the
generated RTK client, where `GenerateTokenApiArg.body` is optional. Entity consumers see
three new optional properties; Go consumers of `UserToken` get `KeychainIds
[]core.Uuid` (omitted when empty), `ExpiresAt *core.NullTime` and
`KeychainScoped bool` (omitted when false). Existing rows need `keychain_scoped` added with default
`false`, which keeps every existing token unrestricted.
