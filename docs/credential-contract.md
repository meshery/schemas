# Credential contract

This document covers conditional writes, request limits, and how the generic
credential operations handle a [managed credential](#managed-credentials).

## Request errors and size

The `saveUserCredential` and `updateUserCredential` operations declare `400`
responses with both `text/plain` and `application/json` bodies. The JSON body
uses `MeshkitError`; the existing text body remains supported.

Saving or updating a credential with a request body larger than 4 MiB returns
`413 Payload Too Large` in v1beta1 and v1beta2. Do not retry the same body.

## The conditional write

`updateUserCredential` (`PUT /api/integrations/credentials`, v1beta2) can be
made conditional on the stored credential's fingerprint. It exists for
one-use secrets: a GitHub refresh token can be exchanged once, and the
computer that loses the race must not overwrite the winner's replacement.
The guarantee is that a stale or late write never replaces the credential
the winner stored. It does not stop a second computer from trying to
exchange the old token.

### The fields

| Field | Where | Meaning |
| --- | --- | --- |
| `Credential.fingerprint` | every read | Opaque version marker of the credential's `type` and `secret`, computed by the server. Every write that changes either changes it. Compare for equality only. |
| `CredentialPayload.expectedFingerprint` | `PUT` body | The `fingerprint` the caller last read. When sent, the update applies only while the stored fingerprint still matches. Omitted: the update is unconditional, as before. Ignored on create. |

`fingerprint` is never accepted in a payload. A stored secret that cannot be
read and an update that sends no secret also answer `409` with a `text/plain`
body, whatever the fingerprint: there is nothing to keep, so the caller sends a
new secret or deletes the credential. The body's text tells the two apart. A stale `expectedFingerprint`
answers `409` (`CredentialUpdateConflict`, with a `text/plain` body) and changes nothing. A retry of an update
that succeeded also answers `409`, because the fingerprint changed, so a
write never applies twice.

### The refresh-token flow

1. Read the credential with `getCredentialById`, keeping `fingerprint`.
2. Spend the refresh token with the provider.
3. `updateUserCredential` with the replacement tokens and
   `expectedFingerprint` set to the fingerprint from step 1.
4. On `409`, another computer renewed first: read the credential again and use
   its tokens. Do not write.

The provider still honors one exchange per token, so a computer that loses
the race at step 2 sees the provider refuse the old token. The conditional
write guarantees the other half: a late or stale write cannot replace the
credential the winner stored. Re-reading the credential immediately before
step 2 only narrows the window for a wasted exchange; it does not remove it.

## Managed credentials

A managed credential is one Meshery Cloud writes itself when a person signs in
to a provider through a connection kind's own flow. Its `type` is a value of
`ManagedCredentialType`:

| Type | Credential | Connection | Cloud refuses it on save, update and delete |
| --- | --- | --- | --- |
| `gdrive-oauth` | The Google Drive tokens | `gdrive` | Yes |
| `youtube-oauth` | `HeldSignInCredential` ([YouTube connection contract](youtube-connection-contract.md)) | `youtube`, sub-type `oauth` | Not yet (layer5io/meshery-cloud#6856) |
| `linkedin-oauth` | `LinkedInCredential` ([LinkedIn connection contract](linkedin-connection-contract.md)) | `linkedin`, sub-type `oauth` | Not yet (layer5io/meshery-cloud#6856) |

A connection kind whose sign-in flow stores a credential adds its type to that
enum in the change that declares the flow.

A `linkedin-oauth` credential is read without its `refreshToken`,
`refreshTokenExpiresAt` and `memberEmailDigest` by every read, `getCredentialById` included; only the
server uses them.

The connection's operations keep the connection, its account details and its
`credentialId` in step with the provider. The generic credential operations
could change the credential behind them, so they leave a managed credential
alone:

| Operation | What it does with a managed credential | Served by Cloud |
| --- | --- | --- |
| `saveUserCredential` | `409` (`ManagedCredentialConflict`) when the submitted `type` is managed; nothing is stored. | For `gdrive-oauth` |
| `updateUserCredential` | `409` (`CredentialUpdateConflict`, MeshKit error body) when the stored or the submitted `type` is managed, with or without `expectedFingerprint`; nothing changes, so the secret cannot be replaced in place and no credential can be turned into a managed one. | For `gdrive-oauth` |
| `deleteUserCredential` | `409` (`ManagedCredentialConflict`); the credential stays. Disconnecting the connection removes it, ends the grant at the provider and settles the connection's status. | For `gdrive-oauth` |
| `getUserCredentials` | Lists the credential without its `secret`. | Not yet (layer5io/meshery-cloud#6856) |
| `transferCredentialOwnership` | `409` (`ManagedCredentialConflict`); the owner stays the owner of the connection. | Not yet: Cloud does not serve this operation (layer5io/meshery-cloud#6856) |

The generic connection delete keeps the same promise from the other side.
`deleteConnection` (`v1beta3/connection`) never deletes a connection from under
the sign-in that stored its credential: it ends the sign-in first, then removes
the connection and the credential together.

| Connection | What `deleteConnection` does | Served by Cloud |
| --- | --- | --- |
| `gdrive` holding a `gdrive-oauth` credential | Asks Google to revoke the grant when no other live connection holds that Google account, then deletes the connection and the credential. This is how a Drive connection is disconnected. When Google cannot be reached or refuses, `502` (MeshKit error body) and both stay. | Yes |
| `linkedin` of sub-type `oauth`, `connected` | Does what `disconnectLinkedIn` does (asks LinkedIn to revoke, deletes the credential without waiting on LinkedIn), then deletes the connection: `204`. | Not yet: Cloud does not serve the LinkedIn sign-in operations (layer5io/meshery-cloud#6862) |
| `youtube` of sub-type `oauth`, `connected` | Does what `revokeYouTubeSignIn` does (asks Google to revoke when no other live `youtube` `oauth` connection of any person holds the channel, deletes the `youtube-oauth` credential without waiting on Google), then deletes the connection: `204`. | Not yet: Cloud does not serve the YouTube sign-in operations |
| Any other connection | Deleted as before. A credential that is not managed stays, as it may serve other connections. | Yes |

A connection kind whose sign-in flow stores a credential states its own row in
`deleteConnection` in the change that declares the flow.

One more rule is planned with the transfer: its `200` carries no `secret` for
any credential, managed or not, so the right to transfer a credential never
reads it.

`getCredentialById` returns the secret to a caller who may read the credential,
managed or not, with one planned exception: a credential of type
`youtube-oauth` (the [YouTube connection](youtube-connection-contract.md))
holds a refresh token no YouTube operation returns, so the call is to answer
`404` for it. Cloud does not serve that `404` yet, nor the `youtube-oauth`
refusals on save, update and delete, the list omission or the transfer refusal
(layer5io/meshery-cloud#6856). `handleYouTubeCallback` must not be served
before all of them are.

A credential that is not managed is unchanged by all of this: it is saved,
updated, listed with its secret and deleted as before, whether or not a
connection references it.

The rows marked "Not yet" are the contract Cloud must implement; until it does,
the list returns the stored secret of every credential.

## Consumers

None of the consumers lives in this repository.

- **Cloud server** implements the compare-and-swap: the comparison and the
  write in one statement or transaction, with a `fingerprint` column.
- **Blowhorn client** sends `expectedFingerprint` on a refresh-token write.
- **Meshery server** serves `updateUserCredential` too (`x-internal` is
  `cloud` and `meshery`). It must decode the `PUT` body as
  `CredentialPayload` so `expectedFingerprint` is not dropped, forward it to
  Cloud, relay Cloud's `409` instead of mapping it to a `500`, make its local
  provider honor or refuse the field, and add the `fingerprint` column to each
  store when it takes the schemas version that carries this change. Until it
  does, a write through Meshery server is silently unconditional.
  It holds no managed credential of its own and must relay Cloud's `409` for
  one. It does not yet: its save, update and delete handlers answer `500` for
  any refusal from the provider other than a `404`, so a managed refusal
  through Meshery server reads as a `500` until it does.
- **Cloud server** refuses a `gdrive-oauth` credential on save, update and
  delete with a MeshKit `409`, and owes the same refusals for `linkedin-oauth`
  and `youtube-oauth`, the `getCredentialById` `404` for `youtube-oauth`, the
  list omission and the transfer rules above (layer5io/meshery-cloud#6856). It
  must not serve `handleYouTubeCallback` before the `youtube-oauth` rules. Its
  LinkedIn sign-in, not yet built, must store the credential under type
  `linkedin-oauth`.
- **Cloud server** ends the sign-in on `deleteConnection` as the table above
  says: it does so for Drive today and owes it for LinkedIn when it serves the
  LinkedIn sign-in operations (layer5io/meshery-cloud#6862).
- **Meshery server** also serves `deleteConnection` and must relay Cloud's
  `502` for a Drive delete Google did not confirm. It does not yet: its delete
  handler answers `500` for any provider refusal other than a `404`
  (meshery/meshery#27043).
- **Clients** read `ManagedCredentialType` to hide edit, delete and transfer
  for a managed credential and send the person to the connection instead.
