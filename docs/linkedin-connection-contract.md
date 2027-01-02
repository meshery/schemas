# LinkedIn connection contract

`v1beta3/connection` declares a LinkedIn connection that signs in with LinkedIn
OAuth. It is an additional way to act as a LinkedIn member. The one connection
and its one token serve posting, a member's own figures and the figures of the
pages the member administers; there is no second LinkedIn connection kind for
figures or pages. The existing
`linkedin` connection, which holds a browser session, is unchanged: nothing here
reads, replaces or deletes it.

## The connection

| Field | Value |
| --- | --- |
| `kind` | `linkedin` (a `Platform` value, as for any publishing destination) |
| `subType` | `oauth`, the only thing that tells it from a browser-session `linkedin` connection |
| `credentialId` | the credential holding a `LinkedInCredential` |
| `metadata` | `LinkedInConnectionMetadata`: `userId`, `memberName`, `postingMemberName`, `expiresAt`, `scopes`, `credentialFingerprint`, `app`, `grants`, `lastGrants`, `needsReconnect`, `reconnectReason`; all server-written, so `updateConnection` carries them forward and `patchConnectionMetadata` (not yet served; meshery/meshery#27712) refuses them with `409` |
| `status` | `connected` while the token is stored, `disconnected` after `disconnectLinkedIn`; `updateConnection` carries it forward, `updateConnectionStatus` (not yet served; meshery/meshery#27712) refuses it with `409`, and `patchConnectionMetadata` (not yet served) leaves it unchanged, so only the callback and disconnect change it, and `recordConnectionHeartbeat` leaves it unchanged: it is not set back to `connected`, silence does not make it read `disconnected`, and a `426` does not set `maintenance` |

A consumer that reads destinations by platform kind gets both connections for one
LinkedIn account and must pick by `subType`. The browser-session connection
records its own form of the account id, so never match the two by `userId`.

## Grants

A profile turns on what it wants from LinkedIn, and each choice is a named
grant, the set of LinkedIn permissions it owns. No permission belongs to two
grants. `openid`, `profile` and `email` belong to none; the posting application requests them with `posting` alone and the Community Management application requests `r_basicprofile` for the member's id and name, because LinkedIn requires the Community Management application to be the only product on its developer application (LinkedIn API Partner Support Guide, "Why is the Community Management API request button grayed out?"). LinkedIn's permission table (Increasing Access, learn.microsoft.com/linkedin/marketing/increasing-access) lists `r_basicprofile` for the Community Management API and no `openid`, `profile` or `email`, and `GET /v2/me` accepts `r_liteprofile`, `r_basicprofile` or `r_compliance` (Profile API, "Retrieve Current Member's Profile"), so `r_basicprofile` is the scope that identifies the member there.

| Grant | LinkedIn permissions | What it allows |
| --- | --- | --- |
| `posting` | `w_member_social` | Post as the member |
| `ownFigures` | `r_member_postAnalytics`, `r_member_profileAnalytics` | Read the member's own post and profile figures |
| `pages` | `rw_organization_admin`, `r_organization_social`, `r_organization_followers` | Read the figures, posts and followers of the pages the member administers |

`startLinkedInAuthorization` takes `grants`, a comma separated list
(`grants=posting,ownFigures`), and asks LinkedIn for the union of their
permissions, plus `openid`, `profile` and `email` when `posting` alone is requested, else `r_basicprofile`, and nothing more. Without `grants` it asks for the grants the connection named by `connectionId`
holds. When it holds none (a disconnected connection or a registered placeholder)
it asks for `posting`, which the posting application issues, because only a posting sign-in fills a connection that holds no credential; a call naming no connection also gets `posting`, as before grants existed. The grants the connection held when it was disconnected stay in `metadata.lastGrants` (see below), and the client names them in `grants` once the posting sign-in is stored. An empty, repeated or unknown value redirects with
`linkedinError=grants-invalid` and asks LinkedIn for nothing. The server picks
the LinkedIn application that carries the permissions: the posting application
for `posting` alone, the Community Management application for `ownFigures` or
`pages`. `connectionId` names the caller's own `oauth` connection that the
sign-in is for, to reconnect it or widen its grants.

`metadata.lastGrants` is written by `disconnectLinkedIn` with the grants it
removes together with any it already lists, so a second disconnect before the client widens the connection again forgets none. A reconnect that names no `grants` asks for `posting`, not for these: they are the list a client names after the posting sign-in to widen the connection again, so figures come back with a second sign-in and posting is never lost. Only the
server writes it: a client never sets it, it is absent on a connection that held
no grants, and it is removed only when a sign-in stores a token whose `grants` hold every
one of them, or when the sign-in that stores it names `grants` itself (the
person chose that set). A posting-only reconnect that names none keeps them. The client names them in `grants` only after the posting sign-in is stored: naming `ownFigures` or `pages` on a connection that holds no credential is refused before any redirect.

`metadata.grants` lists the grants the stored token holds: the requested ones
whose every permission LinkedIn granted. Read it, never `scopes`, to decide
whether a figures or pages read is allowed. When no requested grant is held
nothing is stored and the reason is `posting-access-not-granted` when
`posting` was requested, else `figures-access-not-granted`. When only some are
held the connection is stored with those, `needsReconnect` is true and
`reconnectReason` is `grant-missing`; so it is when a grant the connection held
before is not among those the new token holds. The reason is a fault when LinkedIn declined
a grant and the person's own choice when the caller named a narrower list on purpose; a client
tells them apart by comparing its request with `grants`.

## The credential

`LinkedInCredential` is the secret of the credential: `accessToken`, `expiresAt`,
`scopes` (what LinkedIn granted), `memberId` (the OpenID `sub`, or the basic profile id for the Community Management application, the part of the
member URN after `urn:li:person:`), `memberName` and `app`, the Blowhorn LinkedIn
application that issued the token (`posting` or `community`; none on a
credential stored before the field existed, which means `posting`). A
signed-in client reads it with `getCredentialById` under that route's own
rules. The token appears nowhere
else: `LinkedInConnectionMetadata` carries the member URN as `userId` (`urn:li:person:`
followed by `memberId`, the form `DestinationConnectionMetadata.userId` takes for
LinkedIn), the name, expiry and scopes so a client can name the account and warn before the
token lapses without holding the token. It also carries `credentialFingerprint`,
the credential's `fingerprint` (see
[`credential-contract.md`](credential-contract.md#the-fields)): an opaque marker
of the sign-in the connection holds, which gives no access to the token.

The credential's `type` is `linkedin-oauth`, a `ManagedCredentialType`, so it is a
[managed credential](credential-contract.md#managed-credentials): the generic
credential operations refuse to save, update, delete or transfer it and list it
without its secret, and only the callback and `disconnectLinkedIn` write it.
Meshery Cloud does not apply those rules to `linkedin-oauth` yet
(layer5io/meshery-cloud#6856).


LinkedIn offers no PKCE. When it issues a refresh token the credential also
keeps `refreshToken` and `refreshTokenExpiresAt`; the server alone uses them, as it does `memberEmailDigest`
and no read returns them, `getCredentialById` included, and no other schema
declares them. A refresh rewrites the credential, so its `fingerprint` changes and the
server writes the new value to `metadata.credentialFingerprint` in the same step. The access token lasts about 60 days. After `expiresAt` the
server refreshes it when it holds a usable refresh token; otherwise, or when
LinkedIn refuses it, the person connects again. A client that needs a token
past `expiresAt` must not fall back to another route on its own: it asks the
person to reconnect.

LinkedIn names the same member differently for each application, so `memberId`
only matches a `memberId` from the same `app`.

### Needs reconnect

`metadata.needsReconnect` is true when the person must connect again before
the grants can be used, and `metadata.reconnectReason` says why:

| Reason | Meaning |
| --- | --- |
| `token-expired` | The access token passed `expiresAt` and no refresh token could replace it |
| `refresh-failed` | LinkedIn refused the refresh token, or it passed `refreshTokenExpiresAt` |
| `token-revoked` | LinkedIn reports the token revoked, for example the person removed the application |
| `grant-missing` | The credential holds fewer grants than the connection held or the sign-in requested: a fault when LinkedIn declined one, the person's own choice when the caller named a narrower list on purpose (compare the request with `grants`) |

`status` does not change with this state, so a connection that needs
reconnecting still reads `connected`. A successful callback that holds every
requested grant and every grant the connection held before clears both keys; `disconnectLinkedIn` removes them.

## The operations

All three are Cloud-only. Authorize and callback follow the Google Drive flow
(see [`http-api-design.md`](http-api-design.md#google-drive-account-connections)):
single-use state bound to user, organization and host; sealed same-site
`returnTo` (default `/spaces/integrations`); a `302` carrying
`LinkedInCallbackLanding`. Differences:

- Cloud requests the permissions of the requested grants, `openid profile email` with `posting` alone, and `r_basicprofile` (the member's id and name) with any other grant set,
  and holds the client secret of each of its two LinkedIn applications.
- Failure reasons are those of `LinkedInCallbackError`. `posting-access-not-granted`
  replaces Drive's `drive-access-not-granted`: LinkedIn did not grant
  `w_member_social`, and nothing is stored. `figures-access-not-granted` is the
  same for a request that did not name `posting` and got none of its grants.
- A client with no browser session at Cloud reaches the flow through a connect
  address: it registers an `oauth` connection with status `registered` and no
  credential, and the `201` carries `metadata.connectUrl` (single-use, about
  60 seconds, never stored or returned by a read). The placeholder may carry
  `metadata.requestedGrants`, which the connect address requests exactly (else the grants the named connection
  holds, else `posting`), and `metadata.connectionId`, the caller's own `oauth` connection
  that the sign-in is for: a client with no browser session widens grants on
  the connection it has instead of making a second. A `connectionId` that is not
  the caller's own such connection is refused with `409`, and an empty, repeated or unknown `requestedGrants` value with
  `400`. A placeholder whose grants include `ownFigures` or `pages` that names no connection, or one holding no credential that carries a `memberEmailDigest` (a disconnected connection holds none until a posting sign-in fills it), is refused with `409`, and `startLinkedInAuthorization` refuses the same request before any redirect with `linkedinError=account-identity`, so a person is never sent to approve a sign-in that cannot be stored; the callback keeps its own check. When the callback stores the credential on the named connection it removes the
  placeholder. `requestedGrants`
  never reads as `metadata.grants`, which is what the stored token holds. See
  [`http-api-design.md`](http-api-design.md#connecting-linkedin-from-a-client-with-no-browser-session).
- The callback stores the credential on the connection the state names as
  `connectionId`, else on the caller's existing `oauth` connection for that
  LinkedIn member in the organization, else creates one. A person who widens
  their grants signs in again with the connection's id, so LinkedIn naming
  them differently under the second application does not make a second
  connection; `metadata.userId` follows the newest credential's `memberId`.
  Within one application a connection never changes member: a sign-in whose
  `app` equals the stored credential's (`posting` when absent) and whose member
  differs stores nothing and reports `account-identity`, except that a sign-in
  whose grants are `pages` alone may replace a Community Management credential
  with another member's. LinkedIn names a member
  differently under each application, so a posting sign-in replaces the other
  application's credential only when both carry a verified email (`email_verified`
  true) and the two emails are equal when lower-cased; any other case stores
  nothing and reports `account-identity`, so a person signed in to LinkedIn as
  someone else cannot put that account's token on the connection through the
  posting application. The first Community Management sign-in on a connection
  carries no email and is not compared with the posting member (see below). The server
  keeps only a keyed one-way digest of the verified email (HMAC-SHA-256 with a
  server secret, over the lower-cased email, hex) in the credential's
  `memberEmailDigest`, never the email, and no read returns it. A posting sign-in
  records it; a Community Management sign-in keeps the one it replaces, so every Community Management credential carries one. The Community Management application carries no email, so it cannot prove by email who signed in; a sign-in through it is checked as [Which identity is checked](#which-identity-is-checked) says. It is stored only on the connection the state names, and only when that connection already holds a credential that carries a `memberEmailDigest` (a posting sign-in first, which records the verified email); a connection with no credential, as after `disconnectLinkedIn`, refuses it with `account-identity`. Once a Community Management credential is held, a later sign-in through it (other than one whose grants are `pages` alone) must carry the same `memberId` (same application, same rule as above) and, when its grants include `posting` or `ownFigures`, also pass the name check against `postingMemberName`, so a sign-in by the member of another member's pages-only credential is refused when the name differs, and it keeps the `memberEmailDigest` of the credential it replaces. A sign-in through it that names no connection is refused with `account-identity`. A connection that never held a sign-in is filled only by a posting sign-in. A connection with no credential (after `disconnectLinkedIn`) is filled again only by a posting sign-in, whatever application its last credential came from: it is stored when its name passes the name check against `postingMemberName` (a connection that recorded none takes any posting sign-in) and refused with `account-identity` otherwise. A person whose LinkedIn name changed since the posting sign-in is refused this way on every reconnect of a disconnected connection, because the same posting sign-in that records the name anew is the one refused: they remove the connection with `deleteConnection` and connect anew. The removed credential's member id is not compared, so another member's earlier pages-only sign-in does not lock the owner out. A Community Management sign-in on it is refused with `account-identity` until a posting sign-in is stored. The server asks the replaced
  credential's application to revoke its access token, without waiting on LinkedIn.
  `registerConnection` refuses (`409`) a registration naming `linkedin` with
  sub-type `oauth` unless it is the `registered` placeholder above, and `updateConnection` refuses (`409`) an edit that would
  give a connection that kind and sub-type or change the kind, sub-type or
  `credentialId` of one that has them, so only this flow gives one a credential
  or changes it, apart from that placeholder.
- `disconnectLinkedIn` revokes the token at LinkedIn, writes the grants it removes, together with any already in
  `metadata.lastGrants`, to `metadata.lastGrants`, deletes the credential and
  sets `disconnected`; the connection and its profile links stay so connecting
  again restores them. It deletes the credential even when LinkedIn cannot be
  reached, and answers `404` for any connection that is not the caller's own
  `oauth` `linkedin` connection (`400` for a `connectionId` that is not a UUID).
- `deleteConnection` never deletes a `connected` `oauth` connection from under
  its sign-in. It first does what `disconnectLinkedIn` does (asks LinkedIn to
  revoke the token, deletes the credential without waiting on LinkedIn), then
  deletes the connection and answers `204`. Without this the row would go while
  the token stayed stored and the grant stayed live at LinkedIn, with no
  connection left to disconnect. A `disconnected` connection and the
  `registered` placeholder hold no credential and are deleted as any other.
  Cloud owes this with the sign-in operations (layer5io/meshery-cloud#6862).

## Which identity is checked

What must be proven depends on what the figures are about.

- **A member's own activity** (a sign-in whose grants include `posting` or
  `ownFigures`): the figures belong to the person, so the person who signs in must be
  the person the connection already holds. The posting sign-in proves it with a verified
  email. A sign-in through the Community Management application carries no email, so
  it is compared by name: the name from `r_basicprofile` (`localizedFirstName`, one space,
  `localizedLastName`) must equal `metadata.postingMemberName`, the name the posting sign-in
  recorded (OpenID `given_name`, one space, `family_name`, else the OpenID `name`), after both
  are trimmed, whitespace-collapsed, Unicode-normalized (NFC) and case-folded. Only a posting
  sign-in sets `postingMemberName`; no Community Management sign-in replaces it, a pages-only one
  included, so a figures sign-in that follows a pages-only sign-in by another member is still
  compared with it. A mismatch stores nothing, keeps the previous sign-in and sends the browser
  to the return path with `linkedinError=account-identity`; the person signs in to the right
  LinkedIn account or connects again through the posting application, which records the name
  anew. The check stops the ordinary mistake of being signed in to another
  LinkedIn account; it cannot tell apart two members who share a name.
- **A page** (a sign-in whose grants are `pages` alone): a page's figures do not depend on
  who collects them, so no member is compared, and the same-member rule does not apply. What
  must be right is the page. A page subject's `externalRef` is `urn:li:organization:<id>`;
  a collector writes figures to it only when they were read for that URN, the member must
  administer the page, and the page's own name from the same read becomes the subject's
  `displayName`. A pages-only sign-in by another member replaces the credential, so
  `userId` and `memberName` follow it (`postingMemberName` does not) and any grant the connection held that the sign-in did
  not request is lost (`needsReconnect`, `grant-missing`); posting and figures return when the
  person connects again through the posting application and the figures application.

## Disconnecting one sign-in

A disconnect that names only the connection ends whatever sign-in the connection
holds when the call arrives. That is wrong for a late call: the reply to a
disconnect is lost, the person connects again, and the client's retry ends the
new sign-in. A caller prevents it by saying which sign-in it means.

| Field | Where | Meaning |
| --- | --- | --- |
| `LinkedInConnectionMetadata.credentialFingerprint` | every read of the connection | The stored credential's `fingerprint`. Server-written; `handleLinkedInCallback` changes it every time it stores a token and a server refresh changes it with the rewritten credential, `disconnectLinkedIn` removes it, `updateConnection` can neither set nor erase it, and `patchConnectionMetadata` (not yet served; meshery/meshery#27712) refuses it with `409`. Compare for equality only. |
| `LinkedInDisconnectPayload.expectedFingerprint` | optional `disconnectLinkedIn` body | The `credentialFingerprint` the caller last read. |

What `disconnectLinkedIn` answers:

| Connection | `expectedFingerprint` | Answer |
| --- | --- | --- |
| `connected` | matches the stored credential | `200`; the sign-in is ended |
| `connected` | differs | `409` (MeshKit error); nothing changes: no revocation, the credential and the status stay |
| `disconnected` | any value | `200`; nothing changes, so a retry of a call that took effect is safe |
| either | omitted, or no body | `200`; ends whatever sign-in is held, as before the field existed |
| either | a body that is not a valid `LinkedInDisconnectPayload`: empty or over 255 characters, or an unknown key | `400`; nothing changes. It is never read as an omitted field, which would make the call unscoped |

On `409` the caller reads the connection again: the credential changed after the
caller read it, either a sign-in the caller has not seen or a server refresh. Ending
it is a new decision, not a retry.

A client reads the connection, keeps `metadata.credentialFingerprint`, and sends
it on the disconnect and on every retry of that disconnect. It never reads a
fresh value for a retry: that would name the new sign-in.

Meshery Cloud does not serve the scoped call yet (tracking: meshery/schemas#1607).

## What consumers must enforce

- Never log or store the access token outside the credential.
- Treat `metadata.expiresAt` in the past as disconnected for posting, unless
  the server holds a refresh token it can use.
- Never return, log or copy `refreshToken`, `refreshTokenExpiresAt` or `memberEmailDigest`.
- Request only the permissions of the grants a profile turned on.
- Pick a stored connection by `subType`, then match a member only within one
  `app`.
- Never replace or delete a `linkedin` connection whose sub-type is not `oauth`.
- On `deleteConnection` of a `connected` `oauth` connection, revoke and delete
  the credential before the connection, as `disconnectLinkedIn` does. A client
  that wants to keep the connection and its profile links calls
  `disconnectLinkedIn` instead.
- Meshery Cloud writes `credentialFingerprint` in the callback and compares
  `expectedFingerprint` with the stored credential in the same transaction that
  deletes the credential, so a sign-in that lands between the comparison and
  the delete cannot be ended.
- A server that refreshes the token writes the new `credentialFingerprint` with the
  rewritten credential; a scoped disconnect read before the refresh answers `409`.
- A client that retries a disconnect sends the `expectedFingerprint` of its
  first attempt.

Pinned by `validation/linkedin_connection_contract_test.go` and, for the `deleteConnection` rule, `validation/connection_delete_contract_test.go`.
