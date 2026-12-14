# OAuth consent request contract

`schemas/constructs/v1beta3/oauth_consent_request` is the consent page's API.
When an OAuth client asks a signed-in user for access, the identity provider
sends the browser to Meshery Cloud's consent page with an opaque consent
challenge. The page reads the pending request, shows the user which client asks
and where it will send them, and the user allows or denies it. The construct is
cloud-only (`x-internal: ["cloud"]`) and keeps the session security of the
other `/api/identity/` routes (`jwt`).

Client registration itself (RFC 7591 dynamic client registration) is the
identity provider's protocol endpoint and is not modelled here. The remembered
consents a user can list and revoke afterwards are a separate construct.

## Routes

| Route | Operation | Answers |
| --- | --- | --- |
| `GET /api/identity/oauth/consent-requests?consentChallenge=...` | `getOauthConsentRequest` | `200` `OauthConsentRequest` |
| `POST /api/identity/oauth/consent-requests/accept` | `acceptOauthConsentRequest` | `200` `OauthConsentRedirect` |
| `POST /api/identity/oauth/consent-requests/reject` | `rejectOauthConsentRequest` | `200` `OauthConsentRedirect` |

Both decisions take `OauthConsentDecisionPayload` (`consentChallenge`
required, `remember` optional, default `false`, `grantScopes` optional; reject
reads only `consentChallenge`). The challenge is a required query parameter on the read,
not a path segment, because identity provider challenges are long opaque
strings. It is printable ASCII with no spaces, 1 to 8192 characters.

The read is tagged `oauthConsentRequests` and the two decisions
`oauthConsentDecisions`, so the generated RTK client gives them different cache
tags (`OauthConsentRequest_oauthConsentRequests` and
`OauthConsentRequest_oauthConsentDecisions`). A decision therefore does not
invalidate the read. If it did, RTK would refetch the request the page still
holds, and since the decision just consumed the single-use challenge, that
refetch would answer `404` and flip the page into an error while the browser
navigates to `redirectTo`. Keep the decisions off the read's tag.

Every operation declares the same refusals. `400`, `403`, `404`, `500` and
`503` carry the MeshKit JSON error body; `401` is the shared plain-text
response of the authentication middleware.

| Code | Meaning |
| --- | --- |
| `400` | Malformed body, or a missing or blank challenge. On accept, also a `grantScopes` that names a scope not requested, or a first consent whose `grantScopes` leaves out every keychain scope the client requested. The request is not decided. A re-consent that does so is not a `400`: it ends the client's access; see [Choosing the granted scopes](#choosing-the-granted-scopes). A scope is never refused for being unknown to the server's scope map. |
| `401` | Not signed in. |
| `403` | The challenge was issued for a different user than the caller. |
| `404` | The challenge is unknown, has expired, or was already accepted or rejected. |
| `503` | The identity provider could not be reached or did not answer. On the read, nothing was read; retry. On a decision, the outcome is unknown: the caller may retry, and a retry that answers `404` means the challenge was already decided, so the user should restart sign-in from the client. |
| `500` | Any other failure. |

## Rules

- **Ownership.** The caller must be the signed-in user the challenge was issued
  for. The server compares the request's subject with the caller before it
  shows or decides anything; any other user gets `403`.
- **Single use.** A challenge is decided once. After an accept or a reject,
  and after it expires, every operation on it answers `404`.
- **Narrow, never widen.** An accept grants only what the client requested,
  never more. The user may narrow the scopes on the page; see
  [Choosing the granted scopes](#choosing-the-granted-scopes). Any audience the
  client asked the identity provider for is granted as requested: the page does
  not show the audience, and the construct does not carry it. `remember: true`
  asks the identity provider to remember the grant, so a later request from the
  same client that asks only for scopes the remembered grant holds is not shown
  the page again while the grant is remembered, and is granted only those
  scopes.
- **Navigate to `redirectTo`.** Both decisions answer `OauthConsentRedirect`.
  The browser must navigate to `redirectTo` (an absolute URL issued by the
  identity provider) to finish: after an accept it continues the authorization,
  after a reject it returns the user to the client with an `access_denied`
  error.
- **Two kinds of client get the page.** A *dynamically registered* client
  registered itself (RFC 7591), so its name is self-asserted. An
  *operator-managed* client is created by an operator through the identity
  provider's admin API, never through dynamic registration. It is not
  first-party and is not auto-accepted, so it still gets the consent page; its
  name (`clientName`) and logo (`logoUri`) are operator-set client metadata.
  The schema does not carry which kind a client is.
- **The verified mark marks trust, never blocks.** `client.verified` is never
  derived from a self-asserted name or from the client ID. For a dynamically
  registered client it is true only when every redirect URI of the client
  exactly matches an https redirect URI of one entry of the canonical
  verified-client list, [`build/oauth-verified-clients.json`](../build/oauth-verified-clients.json).
  The match is byte-for-byte string equality: no normalisation, no wildcard and
  no prefix match. A client that registers any loopback address (`localhost`,
  `127.0.0.0/8`, `[::1]`) or custom-scheme (`cursor://`, `vscode://`) redirect
  URI is not verified, even beside listed URIs, and a client with no redirect
  URI is not verified. A client that registers a listed client's name, or only
  some of its redirect targets alongside its own, is not verified. App schemes
  and host-only matching never verify. A listed URI must be the vendor's final
  server-side callback, never a relay or redirect page that forwards to a
  destination taken from request parameters (a relay such as a code-forwarding
  redirect page would let any client borrow the mark). The mark attests only
  that the authorization code returns to that vendor's platform, not which
  connector or server on that platform uses the token. The list only decides the mark and the
  name shown: it never blocks a client and adds no redirect, scheme or host
  restriction. For an
  operator-managed client it is true when the operator set the verified mark in
  the client's identity-provider metadata. Only the admin API can write that
  metadata, so a client can never set or clear the mark. An unverified client
  is shown as unverified; the user may still allow it. It is the only trust
  mark. Because a dynamically registered client's name and logo are
  self-asserted, `logoUri` is never sent for one: no logo URL the browser would
  fetch from a host the client chose, and no client-chosen home page, is
  carried.

## Choosing the granted scopes

`grantScopes` on `OauthConsentDecisionPayload` carries the scopes the user
chose to grant. It is read on accept and ignored on reject.

- **Omitted grants every requested scope.** An accept without `grantScopes`
  grants the whole `requestedScopes` list, as before the field existed, so a
  page that was loaded before it shipped, or that offers no choice, keeps
  working.
- **Present grants exactly those scopes.** Every entry must be one of the
  request's `requestedScopes`, as the identity provider recorded it. The server
  answers `400` when any entry is not, so the body can narrow the grant and
  never widen it. The schema cannot express this rule, because it does not know
  the request; the server checks it against the request it reads from the
  identity provider.
- **Non-empty, unique, well formed.** The schema refuses an empty list
  (`minItems: 1`), a repeated scope (`uniqueItems`) and an entry that is not an
  RFC 6749 scope token (the same pattern and length as `requestedScopes`), and
  allows at most 100 entries. To grant nothing, the page calls
  `rejectOauthConsentRequest`.
- **A refused accept decides nothing.** After any of these `400` answers the
  challenge is still pending, so the page can let the user choose again.
- **The consent rules still apply to the effective grant.** The effective
  grant is `grantScopes` when sent and `requestedScopes` otherwise. The server
  records it under the rules of
  [oauth-consent-contract.md](oauth-consent-contract.md), whichever way it was
  chosen. A *keychain scope* is one the server's scope map maps to a keychain;
  every other scope, such as `openid`, `offline_access` or a scope the scope
  map does not know, reaches no data
  ([Keychain scopes and other scopes](oauth-consent-contract.md#keychain-scopes-and-other-scopes)):
  - **Every requested keychain scope left out.** When the client requested at
    least one keychain scope and the effective grant holds none of them, the
    grant would reach no data. A first consent (the user holds no consent to
    the client) answers `400` and decides nothing. A re-consent is never
    stored: it revokes the user's consent to the client and every token issued
    to the client for that user
    ([Scope changes and existing tokens](oauth-consent-contract.md#scope-changes-and-existing-tokens)),
    then finishes the authorization with `access_denied`, so the accept
    answers `200` with a `redirectTo` that returns the user to the client with
    that error. Unticking every keychain scope on a re-consent therefore
    disconnects the client, as `deleteOauthConsent` would. Only a
    `grantScopes` that leaves scopes out can meet this rule: an accept without
    it, or naming every requested scope, grants each requested keychain scope.
  - **A request with no keychain scope is granted.** When the client requested
    no keychain scope, such as a client asking only for `openid` and
    `offline_access` to sign in and stay signed in, the accept grants the
    effective grant, whole or narrowed, and the rule above does not apply. Its
    tokens hold no keys.
  - **No scope is refused for being unmapped.** A requested scope the scope map
    does not know, such as an operator-managed client's own scope, is never the
    reason for a `400`. It never counts as a keychain scope, so an effective
    grant that holds it but leaves out every requested keychain scope still
    meets the first rule.
- **No required scope.** The construct does not mark any scope as one the user
  cannot untick; the server decides only whether the chosen set is allowed.

The granted set, not the requested one, is what the user's consent records as
its `scopes` ([oauth-consent-contract.md](oauth-consent-contract.md)) and what
a token issued under it is limited to
([token-scoping-contract.md](token-scoping-contract.md)).

## The client the page names

`OauthConsentClient` carries what the user needs to recognise the client and
where it will send them: `clientId` (an identity provider identifier, not a
UUID), `clientName` (may be empty; self-asserted for a dynamically registered
client, set by the operator for an operator-managed one, and never a trust
mark), `redirectHosts`, `appSchemes`, `verified` and the optional `logoUri`
and `verifiedName`.

`verifiedName` is the name of the verified-client list entry that every
redirect URI of a dynamically registered client matches. It is sent only when
`verified` is true for that reason, is never the client's self-asserted name,
and is omitted for every other client (an operator-managed client's
`clientName` is already operator-set). The consent page shows it in place of
`clientName`.

## The verified-client list

[`build/oauth-verified-clients.json`](../build/oauth-verified-clients.json) is
the single source of the list: each entry has a `name`, its https
`redirectUris` and the vendor `sources` that verified them. `make
generate-permissions` emits it as `OAuthVerifiedClients` (Go, package
`models/permissions`) and `OAuthVerifiedClients` (TypeScript, the
`@meshery/schemas/permissions` export). `validation/oauth_verified_clients_test.go`
and `tests/oauth-verified-clients.test.js` enforce the entry rules (https only,
no port, query, fragment, wildcard, userinfo, loopback or IP literal; no
redirect URI or name listed twice) and that the generated output equals the
file. The rules are enforced once, at generation: `loadOAuthVerifiedClients`
in `build/lib/permissions.js` throws on an invalid file (only `name`,
`redirectUris` and `sources` per entry; a lowercase ASCII host that is not an IP
address in any form, `localhost` or `*.localhost`; no userinfo, port, query,
fragment or wildcard; a path with no `%`, `..` or backslash; at least one https
source per entry). Adding a client means: edit
`build/oauth-verified-clients.json` with its source cited, run `make
generate-permissions` (that is `node build/generate-permission-golang.js` and
`node build/generate-permissions-ts.js`, then `make test-oauth-scopes` and
`make test-oauth-verified-clients`), commit the regenerated
`models/permissions/permissions.go` and `typescript/permissions.ts`, release
the schemas, then bump the consumers.

`logoUri` is an `https` URL (at most 2048 characters) of the client's logo
image. It is sent only for an operator-managed client whose operator set one,
and omitted otherwise; a dynamically registered client never has one. It is
optional, so a response without it stays valid.

Where the client can send the user is split by scheme, so the page never shows
an app as a host. The server puts each registered redirect URI in exactly one
list: an `http` or `https` redirect in `redirectHosts`, any other scheme in
`appSchemes`. For a dynamically registered client the registration policy
limits what can appear: `https` and loopback `http` redirects, and allowlisted
private-use schemes. For an operator-managed client there is no extra
constraint (no app-scheme screening, no https-only or loopback-only rule, no
special handling of `localhost`): the identity provider's exact-match
`redirect_uri` check is the only gate, and the split is display only.

- **`redirectHosts`** lists the host of each `http` or `https` redirect URI,
  with its port when the redirect has one, as the server sends it. An entry is
  a hostname or single label (`app.example.com`, `my_host`, and for an
  operator-managed client `localhost`), an IPv4 literal (`127.0.0.1`) or a
  bracketed IPv6 literal (`[::1]`, `[::ffff:127.0.0.1]`), optionally followed
  by `:port` (`app.example.com:8443`, `[::1]:8080`). It carries no scheme,
  path, userinfo or whitespace, and a bare `:port` is not a host. An item is
  at most 259 characters, so a 253-character hostname can still carry `:65535`.
  The pattern checks only that shape: it does not promise a case or character
  set, so an internationalized hostname may arrive as the server sends it. For a
  dynamically registered client, registration policy (enforced server-side)
  allows only `https` hosts and loopback IP literals, and rejects the
  `localhost` hostname (RFC 8252 section 8.3).
- **`appSchemes`** lists the scheme of each redirect URI whose scheme is not
  `http` or `https`, in lowercase RFC 3986 scheme form with no `:` or `//`
  (`vscode`, `com.example.app`). For a dynamically registered client, Cloud
  accepts a private-use scheme (RFC 8252 section 7.1) at registration only
  when it is on the server-side app-scheme allowlist, read from configuration
  (defaults `vscode` and `cursor`), so `appSchemes` only ever holds
  allowlisted schemes. For an operator-managed client any other scheme is
  listed, as registered. `http` and `https` are rejected here; their redirects
  belong in `redirectHosts`.

Both lists are deduplicated, and either may be empty, but never both: every
client has at least one redirect URI, and the server guarantees it. The two
patterns cannot keep every value out of the wrong list on their own: a
reverse-domain scheme such as `github.com` (from a redirect URI like
`github.com:/cb`) is both a valid scheme and a valid hostname. The split is
what keeps it honest: the server puts it in `appSchemes` because of its
redirect URI's scheme, and the page shows it as an app, never as a host.

## No stored row

The server keeps no row for a pending request: it reads the request from the
identity provider on every call. So `OauthConsentRequest` has no `id` or
timestamps (like the provider capabilities document), and a `503` means the
identity provider was unreachable or did not answer rather than a store
failure. A decision that answers `503` may still have reached the identity
provider, which is why its outcome is unknown and a retry can answer `404`.

This is the read-through exception to Rule 1 in
[the authoring reference](schema-authoring-reference.md#read-through-constructs-have-no-stored-row).

`validation/oauth_consent_request_contract_test.go` pins the operations and
their tags, the required query parameter, the payload fields (including that
`grantScopes` items match `requestedScopes` items) and the declared responses,
and runs the schemas against request and response bodies.
