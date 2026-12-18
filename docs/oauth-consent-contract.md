# OAuth consent contract

`schemas/constructs/v1beta3/oauth_consent` lets a signed-in user see the OAuth
clients ("connected AI apps") they have allowed to act for them, and withdraw
that permission. No earlier construct covers OAuth clients or consents: the
`isOauth` flag on `token` marks a session, not a client's grant.

## Shape

An `OauthConsent` is read-only. The authorization server's consent step creates
it, so there is no write payload.

| Field | Notes |
| --- | --- |
| `id` | Server-generated consent ID (UUID, db `id`). Required. |
| `clientId` | OAuth client ID. Required. An identifier from the authorization server, not a UUID (`x-id-format: external`). Unique per user among live consents. |
| `clientName` | Display name the client registered. Required. |
| `clientUri`, `logoUri` | The client's home page and logo, when it registered them. Omitted otherwise. |
| `scopes` | Scopes granted, strings. Required, at least one (`minItems: 1`). When the client requested a keychain scope, at least one granted scope maps to a keychain in the server's scope map; see [Keychain scopes and other scopes](#keychain-scopes-and-other-scopes). A keychain scope names one keychain; see [token-scoping-contract.md](token-scoping-contract.md). |
| `organizationId` | The root organization the consent names. Required. The client acts only in it and its descendants. |
| `createdAt` | When the user first granted the consent. Required. A re-consent keeps it. |
| `updatedAt` | When the consent was last granted or changed. Server-set and read-only (db `updated_at`). Required. Equal to `createdAt` on creation; advanced by a re-consent. |
| `lastUsedAt` | When the client last used a token issued under the consent. Null when unused or not recorded. |
| `deletedAt` | When the consent was revoked (soft delete, db `deleted_at`, `core.NullTime`). Null while live. |

**Unique key:** (user, `clientId`) among live consents (`deletedAt` null). A
user has at most one live consent per client, so `clientId` identifies the
consent among the user's own and is what `deleteOauthConsent` takes. The
server enforces it with a unique index on (`user_id`, `client_id`) where
`deleted_at` is null, so a client the user revoked can be consented to again.

## Keychain scopes and other scopes

A *keychain scope* is a scope the server's scope map (generated from
`build/oauth-scopes.json`) maps to a keychain. Every other scope gives the
client no key: a standard scope such as `openid`, `offline` or
`offline_access`, and a scope the scope map does not know, such as one an
operator-managed client holds of its own. The server enforces these rules
against the scope map; the schema states none of them beyond `minItems: 1` on
`scopes`:

- **A consent that leaves out every requested keychain scope is not stored.**
  When the client requested at least one keychain scope and the user granted
  none of them, a first consent is refused with `400` and nothing stored, and a
  re-consent revokes instead (below).
- **A request with no keychain scope is consented to as asked.** A client that
  requests no keychain scope, such as one asking only for `openid` and
  `offline_access` to sign in and stay signed in, gets a consent holding the
  scopes the user granted.
- **A scope is never refused for being unmapped.** A requested scope the scope
  map does not know is never the reason for a `400`. It never counts as a
  keychain scope and adds no keychain to a token, so a grant that holds it
  but leaves out every requested keychain scope still meets the first rule.
- **Nothing is dropped silently.** The consent holds exactly the scopes the
  user granted, so it never ends up with fewer scopes than the user chose
  without the user or the client seeing why.
- A token issued under a consent that holds no keychain scope holds no keys:
  it is limited to no keychains, never unrestricted (see
  [token-scoping-contract.md](token-scoping-contract.md)).

## Re-consent

A re-consent by the same user to a client with a live consent updates that
consent in place. The server:

- replaces `scopes` with the newly granted scopes,
- advances `updatedAt`,
- keeps `id` and `createdAt`.

It does not insert a second row, so the unique key holds. A client the user revoked is not live: consenting to it
again creates a new consent with a new `id`.

### Organization on re-consent

A re-consent keeps the consent's `organizationId`. It moves the consent to
another organization only when the user explicitly chooses that organization on
the consent screen. The consent then names the chosen root organization, and
every access and refresh token issued to that client for that user is revoked,
in the same transaction as the consent update, whatever its keychains. This
overrides the token rules below.

Tokens are never re-bound to a new organization silently. The client gets a
token for the new organization only under the consent that names it, after the
user has consented again.

### Scope changes and existing tokens

This section is the authoritative statement of the re-consent rule for existing
tokens. The `OauthConsent` schema description carries the same rule.

A re-consent that changes `scopes` changes the tokens the client already holds
for that user. The server applies the change in the same transaction as the
consent update, so the consent and the tokens change together or not at all.
Each existing token is recomputed by whether it is scoped: its stored
`keychainScoped` flag is true, or it has a non-empty `keychainIds`. Every token
matches exactly one branch below:

- **Scoped token** (`keychainScoped` true, or a non-empty `keychainIds`). Its `keychainIds` becomes the
  intersection of its keychains and the keychains of the new scopes. A
  re-consent never adds keychains to a scoped token: a narrower re-consent
  narrows it, and a broader one leaves it unchanged. A token whose intersection
  is empty is **revoked**, not left with an empty list, because a scoped token
  with no keychains holds no keys. This also holds when the token's keychains
  were all deleted: its intersection is empty, so it is revoked, and it never
  gains keys.
- **Unrestricted token** (`keychainScoped` false or absent and `keychainIds`
  empty or absent; see `docs/token-scoping-contract.md`). Its `keychainIds` becomes
  exactly the keychains of the new scopes, and `keychainScoped` becomes `true`.
  The flag is never reset, so the token stays limited from then on.
- **Every requested keychain scope left out.** A re-consent in which the
  client requested at least one keychain scope and the user granted none of
  them is never stored: the consent is revoked (soft-deleted, `deletedAt` set)
  and every token issued to that client for that user is revoked, in the same
  transaction, as in [Rules for the server](#rules-for-the-server). A
  re-consent to a request that named no keychain scope is stored like any
  other; see [Keychain scopes and other scopes](#keychain-scopes-and-other-scopes).
- **Added scopes.** A scope added by a re-consent takes effect only for tokens
  issued after that consent, which is the user's fresh consent. No existing
  token gains a key it did not have.

The token side is summarized in
[token-scoping-contract.md](token-scoping-contract.md#re-consent-and-existing-tokens).

## Routes

| Route | Operation | Notes |
| --- | --- | --- |
| `GET /api/identity/oauth/consents` | `getOauthConsents` | Core `page` and a consent-specific `pageSize` query parameter (1 to 1000). An out-of-range `pageSize` is `400`. `200` with an `OauthConsentPage` (`page`, `pageSize`, `totalCount`, `oauthConsents`) of live consents, ordered by `updatedAt` descending (a re-consent moves a consent to the top). An empty page when there are none. Session only: a token-authenticated call is `403` and lists nothing, because a page of every client's consents is not disclosed to a client. |
| `DELETE /api/identity/oauth/consents?clientId=...` | `deleteOauthConsent` | `clientId` is required. Soft-deletes the live consent (sets `deletedAt`) and revokes the client's tokens for the user. `204` with no body. `403` when the caller may not revoke that client (see [Who may revoke](#who-may-revoke)). `404` when the caller may revoke it but the user has no live consent for that client. |

Both are `x-internal: ["cloud"]`.

## Who may revoke

`deleteOauthConsent` depends on how the request is authenticated:

| Caller | May revoke | Otherwise |
| --- | --- | --- |
| Signed-in session of the person | Any of that user's consents. | `404` if the user has no live consent for `clientId`. |
| Token issued to an OAuth client | Only the consent of the client the token was issued to. | Any other `clientId` is `403`, whether or not that client has a live consent, and nothing changes. Its own client with no live consent is `404`. |
| Personal API token (not issued to a client) | Nothing. | `403` for every `clientId`, and nothing changes. |

The token rule is a `403` that does not depend on whether another client has a
live consent, so a token holder learns nothing about another client's consents
from it. A session is a person acting for themselves, so it may revoke any of
their own consents, and the `404` for a client with no live consent is the same
whether the client exists or not.

## Rules for the server

- Both operations act only on the authenticated user's consents. No user is
  taken from the path, query or body, and another user's consent is never
  listed, revealed or revoked.
- The rule in [Who may revoke](#who-may-revoke) decides which `clientId` a
  token may name. A token that names another client gets `403` before any
  lookup, so the result does not depend on whether that client has a live consent.
- Revoking withdraws the consent and revokes every access and refresh token the
  client holds for that user, at once. The client's next call is refused and it
  must ask for consent again. Other users' consents for the same client, and the
  client itself, are untouched.
- `DELETE` uses a query parameter and no body, as `docs/http-api-design.md`
  requires, and answers `204` as a single-resource delete.
- Revoke is not idempotent in status: a second call answers `404`.
- Revoked (soft-deleted) consents are never listed and never returned.
