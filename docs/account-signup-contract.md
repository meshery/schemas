# Account sign-up contract

`schemas/constructs/v1beta3/account_signup` lets a program create a Layer5
Cloud account over REST, with no browser, and receive an API token once the
email address is verified. It lives in v1beta3 beside the other identity
constructs. Every component name is prefixed `AccountSignup` so none collides
with the `Signup*` names of `v1beta3/invitation`.

The server drives an identity-provider native registration flow, so the same
spam, validation and user-creation hooks run as for a web sign-up.

## The four operations

All four are unauthenticated: each sets `security: []` over the file-level
`jwt` requirement, carries `x-internal: [cloud]`, and has **no `x-mcp`**,
because the caller is anonymous and creating an account is consequential for a
human. Each can answer `429` (the shared `MeshkitError429` alias) with a
required `Retry-After`, because they are rate limited per client network and
globally. There is no GET: every read of a sign-up needs the verifier, and the
202 bodies already report state.

| Operation | Path | Success | Refusals |
|---|---|---|---|
| `createAccountSignupChallenge` | `POST /api/identity/signup-challenges` | 201 `AccountSignupChallenge` | 429, 500, 503 |
| `createAccountSignup` | `POST /api/identity/signups` | 202 `AccountSignup` | 400, 403, 409, 422, 429, 500, 502, 503 |
| `verifyAccountSignup` | `POST /api/identity/signups/{signupId}/verify` | 201 `AccountSignupCompletion`; 202 `AccountSignup` with `Retry-After` while `provisioning` | 400, 404, 409, 410, 422, 429, 500, 502, 503 |
| `resendAccountSignupCode` | `POST /api/identity/signups/{signupId}/resend-code` | 202 `AccountSignup` | 400, 404, 409, 410, 429, 500, 502, 503 |

Responses to operations 1 to 4 that carry a body set `Cache-Control: no-store`;
the 201 of `verifyAccountSignup` carries a credential. Request bodies are
`application/json` only; operation 1 has none.

## Client flow

1. Generate a random `codeVerifier` (43 to 128 characters of `[A-Za-z0-9._~-]`)
   and compute `codeChallenge = BASE64URL(SHA256(codeVerifier))` without
   padding.
2. `createAccountSignupChallenge`, then solve the proof of work.
3. `createAccountSignup` with the details, `codeChallenge`,
   `codeChallengeMethod: S256` and `proofOfWork`. Keep the returned `id`.
4. The user reads the six-digit code from the email. `verifyAccountSignup` with
   `code` and `codeVerifier`. On 201 store `token.accessToken` at once: it is
   shown once. On 202 wait `Retry-After` seconds and repeat the same request.
5. If the code is lost or locked, `resendAccountSignupCode`.

## Proof of work

`AccountSignupChallenge` is stateless: a signed, self-expiring value the
server stores nowhere until it is spent. Normative rule:

- The digest is `SHA-256( challenge + "|" + lowercase(trim(email)) + "|" + solution )`
  over UTF-8 bytes. `email` is the address sent in the sign-up body.
- It must start with at least `difficulty` zero bits, most significant bit
  first. `difficulty` is 8 to 32.
- `solution` is 1 to 64 characters of `[A-Za-z0-9_-]`; a decimal counter is the
  expected choice.

A challenge is spent by a successful create (`proof_of_work_reused` after
that) and stops being accepted at `expiresAt` (`proof_of_work_expired`).

## Status

`AccountSignup.status` is one of `pending_verification`, `provisioning`,
`completed`, `locked`, `expired`. `locked` follows too many wrong codes and is
cleared by `resendAccountSignupCode`. `expired` is evaluated when the sign-up is
read. `verification` reports `attemptsRemaining`, `resendsRemaining` and
`resendAvailableAt`.

## Error codes

`AccountSignupError.code` is a contract value, not a MeshKit code (the same
pattern as `IdempotencyKeyInFlightError`); the server logs the matching MeshKit
error for every refusal. Codes are lowercase snake_case, pinned by
`validation/account_signup_contract_test.go`.

| `code` | HTTP | Operations | Client action |
|---|---|---|---|
| `invalid_request` | 400 | 2, 3, 4 | Fix the body; `reasons` lists the failures |
| `signup_rejected` | 403 | 2 | Blocked by spam or validation checks. Do not retry |
| `signup_not_found` | 404 | 3, 4 | Unknown `signupId` or wrong verifier, deliberately indistinguishable |
| `email_in_use` | 409 | 2 | An account exists for this email. Sign in or recover the account |
| `proof_of_work_reused` | 409 | 2 | Fetch a new challenge |
| `signup_in_progress` | 409 | 3, 4 | Registration is still being written. Retry after 2 s |
| `verification_locked` | 409 | 3 | Call resend-code for a new code, which resets the attempts |
| `resend_limit_reached` | 409 | 4 | Resend budget spent. Finish through web verification or account recovery |
| `signup_verified_elsewhere` | 409 | 3 | Verified elsewhere by the emailed six-digit code. No token is issued; sign in |
| `signup_completed` | 409 | 3, 4 | Completed and the 15 minute replay window has passed. Sign in |
| `signup_expired` | 410 | 3, 4 | Past `expiresAt`. Finish through web verification or recovery |
| `proof_of_work_invalid` | 422 | 2 | Bad signature, malformed challenge, or a digest short of `difficulty` |
| `proof_of_work_expired` | 422 | 2 | Fetch a new challenge |
| `password_rejected` | 422 | 2 | Identity-provider password policy; `reasons` carries its text |
| `verification_code_invalid` | 422 | 3 | Wrong or used code; `attemptsRemaining` is present |
| `verification_code_expired` | 422 | 3 | Call resend-code |
| `upstream_unavailable` | 502 | 2, 3, 4 | Retry with backoff; a create is safe to replay |
| `signup_unavailable` | 503 | 1 to 4 | The feature is disabled or misconfigured on this server |

`429` answers the MeshKit error body with `Retry-After`. Durable quota refusals
also answer 429, with `Retry-After` set to the seconds until the oldest counted
row leaves its window.

## Idempotency and replay

- **Create replay.** The same email and the same `codeChallenge` as a live
  sign-up returns that sign-up's 202 again, sends no mail and spends no
  challenge. Only the original caller knows the challenge, so this discloses
  nothing.
- **Create with a new challenge** for an email that already has an identity
  answers `email_in_use`, including an unverified identity from an abandoned
  sign-up, matching the web.
- **Verify replay.** A `verified` sign-up completes without calling the
  identity provider. A `completed` one within 15 minutes of completion, with a
  matching verifier, revokes the previously minted token and mints a new one, so
  a lost 201 is recoverable and at most one live token per sign-up exists. After
  the window the answer is `signup_completed`.
- **Resend** is allowed in `pending_verification` and `locked` and invalidates
  the previous code.

## Consumers

The server side lives in `layer5io/meshery-cloud`, which must conform to this
contract. It moves its `go.mod` and `ui/package.json` schema pins together when
it adopts the release that carries this construct.
