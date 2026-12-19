# Credential conditional write

`updateUserCredential` (`PUT /api/integrations/credentials`, v1beta2) can be
made conditional on the stored credential's fingerprint. It exists for
one-use secrets: a GitHub refresh token can be exchanged once, and the
computer that loses the race must not overwrite the winner's replacement.
The guarantee is that a stale or late write never replaces the credential
the winner stored. It does not stop a second computer from trying to
exchange the old token.

## The fields

| Field | Where | Meaning |
| --- | --- | --- |
| `Credential.fingerprint` | every read | Opaque version marker of the credential's `type` and `secret`, computed by the server. Every write that changes either changes it. Compare for equality only. |
| `CredentialPayload.expectedFingerprint` | `PUT` body | The `fingerprint` the caller last read. When sent, the update applies only while the stored fingerprint still matches. Omitted: the update is unconditional, as before. Ignored on create. |

`fingerprint` is never accepted in a payload. A stale `expectedFingerprint`
answers `409` (`FingerprintConflict`) and changes nothing. A retry of an update
that succeeded also answers `409`, because the fingerprint changed, so a
write never applies twice.

## The refresh-token flow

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
