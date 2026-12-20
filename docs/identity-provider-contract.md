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
| `GET` | `getIdentityProvidersEnvironment` | `200` `Environment` |
| `POST` | `createIdentityProvidersEnvironment` | `201` `Environment` |
| `DELETE` | `deleteIdentityProvidersEnvironment` | `204` |
| `GET /connections` | `listIdentityProviderConnections` | `200` `IdentityProviderConnectionList` |
| `POST /connections` | `createIdentityProviderConnection` | `201` `IdentityProviderConnection` |
| `GET /connections/{providerId}` | `getIdentityProviderConnection` | `200` `IdentityProviderConnection` |
| `PUT /connections/{providerId}` | `updateIdentityProviderConnection` | `200` `IdentityProviderConnection` |
| `DELETE /connections/{providerId}` | `deleteIdentityProviderConnection` | `204` |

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

## Open questions

The routes, operation IDs and connection fields come from
[issue #1131](https://github.com/meshery/schemas/issues/1131). The handlers are
not public, so these still need to be checked against the server:

- whether `{providerId}` is the connection ID or the provider name (the schema
  types it as a plain string, not a UUID, until this is known)
- whether update needs `clientSecret` again, and whether leaving out `scopes`
  or `issuer` on update clears them
- whether the environment routes answer the full `Environment` shape
  (the issue's local type has `orgId` and `createdByUserId`)
- whether create and update responses mask the secret the way reads do
- the per-provider stored secret shapes named in the issue comments, which are
  not modelled here
- the success and error status codes
