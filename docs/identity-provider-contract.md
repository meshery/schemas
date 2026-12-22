# Identity provider contract

`schemas/constructs/v1beta3/identity_provider` describes bring-your-own single
sign-on: an organization registers its own GitHub, Google or OpenID Connect
application so that its members sign in through it. The construct is cloud-only
(`x-internal: ["cloud"]`). The connections are kept on a per-organization
identity-providers environment, the same chain
[`organization_smtp`](../schemas/constructs/v1beta1/organization_smtp/api.yml)
describes.

## Routes

All paths start with `/api/orgs/{orgId}/environments/identity-providers`.

| Route | Operation | Answers |
| --- | --- | --- |
| `GET` | `getIdentityProvidersEnvironment` | `200` `IdentityProvidersEnvironment` |
| `POST` | `createIdentityProvidersEnvironment` | `201` when created, `200` when already present; both return `IdentityProvidersEnvironment` |
| `DELETE` | `deleteIdentityProvidersEnvironment` | `204` |
| `GET /connections` | `listIdentityProviderConnections` | `200` `IdentityProviderConnectionList` |
| `POST /connections` | `createIdentityProviderConnection` | `201` `IdentityProviderConnection`, `409` if the provider already has a connection |
| `GET /connections/{providerId}` | `getIdentityProviderConnection` | `200` `IdentityProviderConnection` |
| `PUT /connections/{providerId}` | `updateIdentityProviderConnection` | `200` `IdentityProviderConnection` |
| `DELETE /connections/{providerId}` | `deleteIdentityProviderConnection` | `204` |

All eight operations return `400` for invalid route parameters. A duplicate
connection must be rotated via PUT. The confirmed status codes are based on
the Cloud handler review in #1550.

## Client secret

Create and update take `IdentityProviderConnectionPayload`, which carries the
real `clientSecret`. Reads answer `IdentityProviderConnection`, where
`clientSecret` is always the redaction sentinel `***`.

## Issuer

`issuer` is needed only when `provider` is `oidc`. The schema leaves it
optional and does not enforce that rule: the
`password` property of
[`organization_smtp`](../schemas/constructs/v1beta1/organization_smtp/api.yml)
records that encoding such a rule as `oneOf` or `if`/`then` damages the
generated types.

## Differences from the usual entity shape

The connection is identified by `connectionId` and declares no `id` or
`deletedAt`, following the fields listed in the issue.

The environment response has `id`, `name`, `orgId` and the optional fields
`description`, `createdByUserId`, `createdAt` and `updatedAt`. The generic
`Environment` schema uses different wire fields and cannot describe this route.

## Checked against the web app

The calls Meshery Cloud's web app makes use these routes. It passes the
provider name (`github`, `google` or `oidc`) as `{providerId}`, and an edit
sends the whole payload again, with a new `clientSecret`.

## Open questions

The handlers are not public, so these still need to be checked against the
server:

- whether create and update responses mask the secret the way reads do
- the per-provider stored secret shapes named in the issue comments, which are
  not modelled here
- the duplicate-connection error body format
