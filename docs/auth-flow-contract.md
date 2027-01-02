# Auth flow contract

The `auth_flow` construct (`schemas/constructs/v1beta3/auth_flow/`) describes the browser authentication flows of Meshery Cloud: login, registration, verification, recovery and settings.

## Operations

| Operation | Route | Answer |
| --- | --- | --- |
| `initAuthFlow` | `GET /api/auth/flow/init?type=` | 302 to the React page for the flow type, with `?flow=<id>` and the forwarded query parameters |
| `getAuthFlow` | `GET /api/auth/flow?type=&id=` | `AuthFlowResponse` envelope. Without `id`, the server starts a flow and returns the envelope inline |
| `submitAuthFlow` | `POST /api/auth/flow/submit?type=&id=` | The identity provider's answer, forwarded |

## No stored row

The server stores nothing for a flow. It reads and drives the flow through the identity provider (Kratos) on every call, so `AuthFlowResponse` has no `id` or timestamps. `flow.id` is the identity provider's flow ID.

A 503 means the identity provider could not be reached or did not answer:

- `initAuthFlow` and `getAuthFlow`: nothing was changed, and the call may be retried.
- `submitAuthFlow`: the outcome is unknown. The submission may already have been applied, so reload the flow instead of resubmitting blindly.

## Envelope

`AuthFlowResponse` requires `flow`, `org` and `config`.

- `flow` (`AuthFlowUI`): the Kratos form: `action`, `method`, `nodes`, `messages`, plus `id` and `state` when present.
- `org` (`OrgAuthData`): organization sign-in data resolved from the request host. `hostResolved`, `passkeysAvailable`, `useCloudBrokeredOidc` and `showCarousel` are always present on the wire. `authBranding` and `links` reuse the `organization` constructs.
- `config` (`FlowConfig`): `registrationEnabled` is always present; `recaptchaSiteKey`, `spamFilter` (a JSON-encoded string) and `programName` are optional.

## Logo projection

`org.theme.logo` is `AuthFlowLogo`, a flattened `{ desktop?, mobile?, darkDesktop? }` of URLs the server builds. It is deliberately not the `organization` `Logo` construct and must not `$ref` it.

## Submit body

The `submitAuthFlow` body is the Kratos form submission, forwarded as sent to `POST /self-service/<type>?flow=<id>`. It is not a body Meshery Cloud defines, so `AuthFlowSubmitPayload` allows additional fields. Bodies are capped at 1 MiB.

## Wire names kept as served

`return_to`, `login_challenge`, `anonymousUserID`, `csrf_token` and `transient_payload` are the names the server and Kratos read, so they are kept as published.
