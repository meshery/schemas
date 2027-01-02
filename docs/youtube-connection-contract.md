# YouTube connection contract

`v1beta3/connection` declares a YouTube connection that signs in through one
Google application Blowhorn owns and that the account service (Meshery Cloud)
holds. It replaces the five steps a person took in their own Google Cloud
project with one Google consent. It is an additional way to read a YouTube
channel's figures: a profile may still hold a person-registered Google client,
which keeps working and which nothing here reads, replaces or deletes.

## The connection

| Field | Value |
| --- | --- |
| `kind` | `youtube` (a `Platform` value) |
| `subType` | `oauth`, the only thing that tells it from a `youtube` connection of any other sub-type |
| `credentialId` | the credential of type `youtube-oauth` holding a `HeldSignInCredential` |
| `metadata` | `HeldSignInConnectionMetadata`: `accountId` (the channel id), `accountName`, `scopes`, `consentCheckedAt`, `disconnectedReason`, `googleAccountKey` (a copy of the hex SHA-256 of the Google account id the grant belongs to; the revoke rule reads the credential's `secret.googleAccountKey`); all server-written, so neither `updateConnection` nor `registerConnection` can set, change or drop them |
| `status` | `connected`, or `disconnected` after `revokeYouTubeSignIn` or a lapsed consent; only the callback, the revoke, a consent check and a token request that finds the consent gone change it, never a heartbeat, silence or a `426` |

An edit keeps the sign-in as stored when it writes: its `status`, its
`credentialId` and its server-written metadata are read under the row lock, so
an edit built from an older read cannot undo a revoke or a reconnect to another
Google account. An edit of a row that is no longer a sign-in when it is written
answers `409` and changes nothing. An edit of a connection deleted since it was
read answers `404` and does not bring the row back.

## Scopes are read-only

The server requests `youtube.readonly` and `yt-analytics.readonly`
(`YouTubeReadOnlyScope`), plus `openid`. `metadata.scopes` stores only the two
read-only scopes; `openid` is not stored there. The connection reads
channel and video figures and YouTube Analytics reports. It cannot upload,
edit or delete. `openid` reads no data: it makes Google return an `id_token`
naming the Google account the grant belongs to. The server keeps its `sub` only
as a SHA-256 hash: in `secret.googleAccountKey`, with a copy in
`metadata.googleAccountKey`. Google revokes a Google
account's whole grant to the application, so that key, not the channel,
decides whether another connection still holds a grant.

Uploads stay on the person's own Google client. Google's pages, read on
December 26, 2026, answer whether uploads from an unaudited project are
locked private: Google's revision history (`developers.google.com/youtube/v3/revision_history`,
entry of November 2, 2026) says videos uploaded through `videos.insert` from
unverified API projects are no longer restricted to private viewing mode,
reversing the July 28, 2020 policy, and the upload guide says an API compliance
audit is not needed to upload public or unlisted videos. So that lock is not a
reason to move uploads; the read-only scopes and the person's own client remain
the design.

## What never leaves the account service

The refresh token and the client secret of the Blowhorn-owned application.
`HeldSignInCredential` is the shape of the stored secret and appears in no
response. These rules are planned and not yet served
(layer5io/meshery-cloud#6856): `saveUserCredential`, `updateUserCredential` and
`deleteUserCredential` refuse a `youtube-oauth` credential
(`ManagedCredentialType`), `getCredentialById` answers `404` for it,
`getUserCredentials` omits its `secret` and `transferCredentialOwnership`
refuses it. `handleYouTubeCallback` must not be served before they are, or the
generic credential operations reach the refresh token. A client holds only what
`issueYouTubeAccessToken` returns: an access token for at most an hour, in
memory, never logged.

## The operations

All five are Cloud-only. Start and callback follow the Google Drive flow (see
[`http-api-design.md`](http-api-design.md#account-held-sign-in-connections-youtube)):
single-use state bound to user, organization and host; sealed same-site
`returnTo`; a `302` carrying `HeldSignInCallbackLanding`
(`kind=youtube&connectionId=...&signInConnected=1`, or `signInError=<reason>`).

| Operation | Does |
| --- | --- |
| `startYouTubeAuthorization` | redirects to Google's consent for the two read-only scopes and `openid`, with offline access |
| `handleYouTubeCallback` | exchanges the code, reads the chosen channel, stores the sign-in, records `consentCheckedAt`; `account-identity` when the Google account has no channel or the code exchange returns no valid `id_token` for this application, `scopes-not-granted` when either scope is missing (nothing is stored) |
| `getYouTubeSignIn` | the state: channel, scopes granted, `grantedAt`, `consentCheckedAt`, and `disconnectedReason` (`revoked` or `consent-lapsed`) when disconnected; it does not call Google |
| `issueYouTubeAccessToken` | `profileId` in, a short-lived `HeldSignInAccessToken` for that profile's channel out; the owner, or a member of a team granted access to a shared workspace the connection was added to (a profile shared alone gives no access); `409` when the connection is already disconnected (left unchanged) or Google no longer honors the consent (then set to `consent-lapsed`) |
| `revokeYouTubeSignIn` | revokes the grant at Google only when no other live `youtube` `oauth` connection of any person holds the same Google account's grant (the same `secret.googleAccountKey`, or the same channel when either connection has no key), deletes the credential even when Google cannot be reached, sets `disconnected`; the connection and its profile links stay |

## Connecting without a browser session

A desktop app or the command line, signed in with an API token, registers the
connection with status `registered` and no credential. The `201` carries
`metadata.connectUrl`, single-use and valid for about 60 seconds, which the
client opens where the person is signed in to Google. See
[`http-api-design.md`](http-api-design.md#connecting-youtube-from-a-client-with-no-browser-session).
`registerConnection` refuses (`409`) any other registration naming `youtube`
with sub-type `oauth`. It also refuses (`409`) a registration of another sub-type over an own YouTube
sign-in's id, live or deleted: a sign-in leaves the pair only by being deleted.

The `registered` placeholder holds no sign-in yet, so `getYouTubeSignIn`,
`issueYouTubeAccessToken` and `revokeYouTubeSignIn` answer `404` for it until
`handleYouTubeCallback` stores one.

## Disconnecting

`revokeYouTubeSignIn` and a lapsed consent (found by a consent check or by a
token request) delete the credential and set `status` `disconnected` and
`metadata.disconnectedReason` (`revoked` or `consent-lapsed`). `scopes` and
`consentCheckedAt` are removed; `accountId`, `accountName` and `googleAccountKey` stay, so
connecting again finds the same connection for that channel and its profile
links. The callback removes `disconnectedReason`.

A reconnect through another Google account revokes the old account's grant at Google, unless another live connection still holds it.

Deleting a `connected` `youtube` `oauth` connection with `deleteConnection`
ends the sign-in first, as `revokeYouTubeSignIn` does, then removes the
connection and the credential together (`204`).

A `connectionId` that is not the caller's own `youtube` connection of sub-type
`oauth` answers `404` on `getYouTubeSignIn` and `revokeYouTubeSignIn`. On
`issueYouTubeAccessToken` it answers `404` to a caller who is neither the
owner nor a member of a team granted access to a shared workspace the
connection was added to.

## What consumers must enforce

- Serve the `youtube-oauth` rules under [What never leaves the account service](#what-never-leaves-the-account-service) before or with `handleYouTubeCallback` (layer5io/meshery-cloud#6856).
- Let only the connection's owner, or a member of a team granted access to a shared workspace the connection was added to, mint a token; answer any other caller `404`.
- Never log or store an access token beyond its `expiresAt`; never ask for a refresh token.
- Treat `disconnected`, or an `expiresAt` in the past, as no access: connect again.
- Never replace or delete a `youtube` connection whose sub-type is not `oauth`.
- Serve `deleteConnection` for a `connected` `youtube` `oauth` connection as `revokeYouTubeSignIn` does before the row goes: ask Google to revoke only when no other live `youtube` `oauth` connection of any person holds the same Google account's grant (the same `secret.googleAccountKey`, or the same channel when either connection has no key), delete the credential without waiting on Google, then delete the connection (`204`).
- Reuse the `HeldSignIn` shapes for the next platform sign-in held this way, with its own paths and its own scope enum. The shapes type scopes as plain strings, so a new platform's scopes need no change to them.

Pinned by `validation/youtube_connection_contract_test.go`, and for the `deleteConnection` rule by `validation/connection_delete_contract_test.go`.
