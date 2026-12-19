# Credential conditional write

`updateUserCredential` (`PUT /api/integrations/credentials`, v1beta2) can be
made conditional on the stored credential's fingerprint. It exists so two
computers never spend the same one-use secret: a GitHub refresh token can be
exchanged once, and the computer that loses the race must not overwrite the
winner's replacement.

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
credential the winner stored. A client that wants to avoid the wasted
exchange re-reads the credential immediately before step 2.

## Consumers

The Cloud server implements the compare-and-swap (the comparison and the
write in one statement or transaction) and the Blowhorn client sends
`expectedFingerprint`. Neither lives in this repository.
