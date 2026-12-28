# LinkedIn connection contract

`v1beta3/connection` declares a LinkedIn connection that signs in with LinkedIn
OAuth. It is an additional way to act as a LinkedIn member. The existing
`linkedin` connection, which holds a browser session, is unchanged: nothing here
reads, replaces or deletes it.

## The connection

| Field | Value |
| --- | --- |
| `kind` | `linkedin` (a `Platform` value, as for any publishing destination) |
| `subType` | `oauth`, the only thing that tells it from a browser-session `linkedin` connection |
| `credentialId` | the credential holding a `LinkedInCredential` |
| `metadata` | `LinkedInConnectionMetadata`: `userId`, `memberName`, `expiresAt`, `scopes`, `credentialFingerprint` |
| `status` | `connected` while the token is stored, `disconnected` after `disconnectLinkedIn`; `updateConnection` carries it forward, so only the callback and disconnect change it, and `recordConnectionHeartbeat` leaves it unchanged: it is not set back to `connected`, silence does not make it read `disconnected`, and a `426` does not set `maintenance` |

A consumer that reads destinations by platform kind gets both connections for one
LinkedIn account and must pick by `subType`. The browser-session connection
records its own form of the account id, so never match the two by `userId`.

## The credential

`LinkedInCredential` is the secret of the credential: `accessToken`, `expiresAt`,
`scopes` (what LinkedIn granted), `memberId` (the OpenID `sub`, the part of the
member URN after `urn:li:person:`) and `memberName`. A signed-in client reads it
with `getCredentialById` under that route's own rules. The token appears nowhere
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

LinkedIn offers no refresh token and no PKCE to this application. The token lasts
about 60 days; after `expiresAt` the person connects again. A client that needs a
token past `expiresAt` must not fall back to another route on its own: it asks
the person to reconnect.

## The operations

All three are Cloud-only. Authorize and callback follow the Google Drive flow
(see [`http-api-design.md`](http-api-design.md#google-drive-account-connections)):
single-use state bound to user, organization and host; sealed same-site
`returnTo` (default `/spaces/integrations`); a `302` carrying
`LinkedInCallbackLanding`. Differences:

- Cloud requests `openid profile w_member_social` and holds the client secret.
- Failure reasons are those of `LinkedInCallbackError`. `posting-access-not-granted`
  replaces Drive's `drive-access-not-granted`: LinkedIn did not grant
  `w_member_social`, and nothing is stored.
- A client with no browser session at Cloud reaches the flow through a connect
  address: it registers an `oauth` connection with status `registered` and no
  credential, and the `201` carries `metadata.connectUrl` (single-use, about
  60 seconds, never stored or returned by a read). See
  [`http-api-design.md`](http-api-design.md#connecting-linkedin-from-a-client-with-no-browser-session).
- The callback stores the credential on the caller's existing `oauth` connection
  for that LinkedIn member in the organization, else creates one.
  `registerConnection` refuses (`409`) a registration naming `linkedin` with
  sub-type `oauth` unless it is the `registered` placeholder above, and `updateConnection` refuses (`409`) an edit that would
  give a connection that kind and sub-type or change the kind, sub-type or
  `credentialId` of one that has them, so only this flow gives one a credential
  or changes it, apart from that placeholder.
- `disconnectLinkedIn` revokes the token at LinkedIn, deletes the credential and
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

## Disconnecting one sign-in

A disconnect that names only the connection ends whatever sign-in the connection
holds when the call arrives. That is wrong for a late call: the reply to a
disconnect is lost, the person connects again, and the client's retry ends the
new sign-in. A caller prevents it by saying which sign-in it means.

| Field | Where | Meaning |
| --- | --- | --- |
| `LinkedInConnectionMetadata.credentialFingerprint` | every read of the connection | The stored credential's `fingerprint`. Server-written; `handleLinkedInCallback` changes it every time it stores a token, `disconnectLinkedIn` removes it, and `updateConnection` can neither set nor erase it. Compare for equality only. |
| `LinkedInDisconnectPayload.expectedFingerprint` | optional `disconnectLinkedIn` body | The `credentialFingerprint` the caller last read. |

What `disconnectLinkedIn` answers:

| Connection | `expectedFingerprint` | Answer |
| --- | --- | --- |
| `connected` | matches the stored credential | `200`; the sign-in is ended |
| `connected` | differs | `409` (MeshKit error); nothing changes: no revocation, the credential and the status stay |
| `disconnected` | any value | `200`; nothing changes, so a retry of a call that took effect is safe |
| either | omitted, or no body | `200`; ends whatever sign-in is held, as before the field existed |
| either | a body that is not a valid `LinkedInDisconnectPayload`: empty or over 255 characters, or an unknown key | `400`; nothing changes. It is never read as an omitted field, which would make the call unscoped |

On `409` the caller reads the connection again: it holds a sign-in the caller
has not seen, and ending it is a new decision for the person, not a retry.

A client reads the connection, keeps `metadata.credentialFingerprint`, and sends
it on the disconnect and on every retry of that disconnect. It never reads a
fresh value for a retry: that would name the new sign-in.

Meshery Cloud does not serve the scoped call yet (tracking: meshery/schemas#1607).

## What consumers must enforce

- Never log or store the access token outside the credential.
- Treat `metadata.expiresAt` in the past as disconnected for posting.
- Never replace or delete a `linkedin` connection whose sub-type is not `oauth`.
- On `deleteConnection` of a `connected` `oauth` connection, revoke and delete
  the credential before the connection, as `disconnectLinkedIn` does. A client
  that wants to keep the connection and its profile links calls
  `disconnectLinkedIn` instead.
- Meshery Cloud writes `credentialFingerprint` in the callback and compares
  `expectedFingerprint` with the stored credential in the same transaction that
  deletes the credential, so a sign-in that lands between the comparison and
  the delete cannot be ended.
- A client that retries a disconnect sends the `expectedFingerprint` of its
  first attempt.

Pinned by `validation/linkedin_connection_contract_test.go` and, for the `deleteConnection` rule, `validation/connection_delete_contract_test.go`.
