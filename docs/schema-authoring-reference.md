# Schema Authoring Reference

> Detailed authoring reference extracted from the top-level agent
> instructions (`AGENTS.md` / `CLAUDE.md`). The dual-schema pattern,
> naming conventions, and the generated-artifact warnings remain inline
> in the top-level file; everything below is the long-form detail.

## File structure for a construct

```shell
schemas/constructs/v1beta1/<construct>/
  api.yml                          # OpenAPI spec: endpoints + all schema definitions
  <construct>.yaml                 # Entity (response) schema
  templates/
    <construct>_template.json      # Example instance
    <construct>_template.yaml
  forms/                           # (optional) RJSF form schemas
    <action>.json                  # RJSF JSON Schema (source of truth)
    <action>.ui.json               # RJSF UI Schema (presentation hints)
```

## Dual-schema pattern examples

Worked examples for the three dual-schema rules stated in `AGENTS.md § The Dual-Schema Pattern (REQUIRED)`.

### Rule 1 example: `<construct>.yaml` = response schema only

```yaml
# CORRECT: keychain.yaml
type: object
additionalProperties: false
required:
  - id
  - name
  - owner
  - created_at
  - updated_at
properties:
  id:
    $ref: ../../v1alpha1/core/api.yml#/components/schemas/uuid
  name:
    type: string
  owner:
    $ref: ../../v1alpha1/core/api.yml#/components/schemas/uuid
  created_at:
    $ref: ../../v1alpha1/core/api.yml#/components/schemas/created_at
  updated_at:
    $ref: ../../v1alpha1/core/api.yml#/components/schemas/updated_at
  deleted_at:
    $ref: ../../v1alpha1/core/api.yml#/components/schemas/nullTime
```

### Record-value constructs have no server-generated fields

Some constructs name the shape of a value a generic store keeps as sent,
rather than a table row the server owns: a ledger entry's `value`
(`analytics_history`, `follower_metrics`, `follower_demographics`,
`content_metrics`, `activity_metrics`) or an event's `metadata`
(`run_record`). A producer records a row through the store's own routes
(`recordLedgerEntry` and `updateLedgerEntry`, or `createEvent`), and the
store owns the envelope: the ledger entry's `id`, `createdAt` and
`updatedAt`, or the event's `id`, `created_at` and actor. The value itself
has no server-generated fields. Such a construct may declare typed reads over
its store (the analytics reads in
[analytics-contract.md](analytics-contract.md)); it declares no writes. So,
for this class only:

- The entity `.yaml` declares no `id`, `created_at`, `updated_at` or
  `deleted_at`. Adding them would invent fields no server ever writes.
- The `{Construct}Payload` carries the same field set, the same `required`
  list and the same `x-go-name` per property as the entity, because nothing
  is server-owned. It is still a separate schema, so the two can diverge if
  the construct ever gains writes of its own.
- A field the producer writes on every row belongs in `required` on both:
  a `boolean` such as `matched`, a string whose empty value is itself
  meaningful (`sourceFile`), and the row's key. The key fields are the only
  record of whose reading it is, so they are load-bearing in the sense of
  [Common Mistake 29](schema-review-checklist.md) (like its
  `testSessionId`): keep them required. Make a field optional and nullable
  when the producer can legitimately lack it.
- `required` binds producers through their generated types. Neither store
  validates the value, so a hand-built producer can still omit a required
  field; a typed read leaves out a value it cannot read as the construct.
  State this in the construct's description when it matters.
- A store may keep the value in its own column spelling (the posting client
  writes snake_case); the construct's camelCase is the wire, and a typed
  read maps the stored names to it. State the mapping in the description.
- The row's natural key (for example organization, platform, subject and
  reading date) is what makes readings a time series, so state it in the
  description, with how the store resolves a second write of the same key
  (a ledger keeps one entry per key; the events service keeps the first
  event per idempotency key).
- The template uses `null` for every nullable property. A blank source cell
  is `null`, never `0` or `""`, and the template is the example instance
  producers copy.
- Bound a figure by whether it can go below zero. A count or a running
  total (impressions, clicks, a cumulative follower count) carries
  `minimum: 0`, even when it can fall. A per-period net figure that
  reversals can push below zero, and each total and rate built from it,
  carries no `minimum`, and its description says why it can be negative:
  LinkedIn's daily follower and engagement figures count an unfollow, a
  withdrawn reaction, a deleted comment or an undone repost against the
  organic figure, even when the original action came from sponsored
  content. A producer validates a row before sending it, so a `minimum`
  the source does not honour refuses real readings rather than catching
  bad ones. The advisory Rule 39 warning such a figure raises is expected.

`validation/record_value_constructs_test.go` pins the payload-entity
agreement (field names, required list, and each property's type and
bounds) and the template nulls for every construct in this class. Add a
new record-value construct to its list. It also validates which
follower and content figures accept a negative value.

A metadata shape that is a sub-shape of `Event.metadata` inside the event
construct itself, rather than a construct with its own directory, is declared
once with no `*Payload` twin: the design event metadata shapes are the worked
example (see [design-event-metadata-contract.md](design-event-metadata-contract.md)).

A construct whose rows the server owns and writes through its own endpoints
is not in this class, even if its rows are also mirrored into events. It
follows Rule 1 as written.

### Read-through constructs have no stored row

Some constructs have endpoints but no row the server owns: every call reads
the object from another system, or computes it, and answers it. The
`oauth_consent_request` construct is the worked example: the server reads
each pending consent request from the identity provider on every call
([contract](oauth-consent-request-contract.md#no-stored-row)). The provider
capabilities document (`provider_capability`) is computed per request the
same way. For this class only:

- The entity `.yaml` declares no `id`, `created_at`, `updated_at` or
  `deleted_at`, because no server ever writes them. It still sets
  `additionalProperties: false`. The object's own key (for example
  `consentChallenge`) is a required field, not an `id`.
- Writes, if any, still take a `{Construct}Payload` per Rule 2 and Rule 3.
- State in the construct's description that nothing is stored, and what a
  `503` from the upstream system means for each operation.

A construct the server persists, even partly, is not in this class. It
follows Rule 1 as written.

### Definition constructs have neither endpoints nor a stored row

Some constructs describe a document that components publish as files, not
anything a server stores or serves. The `error` construct is the worked
example: an error code's definition is declared in the owning component's
source, exported by MeshKit's `errorutil`, and published by the docs build
([contract](error-definition-contract.md)). For this class only:

- `api.yml` has `paths: {}`.
- The entity `.yaml` declares no `id`, `createdAt`, `updatedAt` or
  `deletedAt`. Its natural key (for example `code`) is a required field. It
  still sets `additionalProperties: false`.
- There is no `{Construct}Payload`, because nothing writes it over HTTP.
- Cross-field rules JSON Schema cannot state belong in a hand-written helper
  in the generated Go package (`<construct>_helper.go`) and, when the
  TypeScript package ships one, a mirror under `typescript/`, each with tests
  against the construct's templates.

When the construct's directory name is a Go predeclared identifier or would
shadow one in importers (`error`), set its Go package name in
`packageNameOverrides` (`build/lib/config.js`): the error construct's Go
models are `models/v1beta3/errorcode`. The override names the generated
TypeScript output too (`typescript/generated/v1beta3/errorcode/Errorcode.ts`).

### Time series rows are keyed by what they measure

A row of a measured series, one per subject or post per day or period
(`metric_daily`, `activity_reading`, `metric_rollup`, and the catalog
`metric_definition`), has no `id`: its natural key is its identity, and a second
write of that key updates the row. Such an entity declares no `id` and no
`deleted_at`. Its description states the key. A row the server writes still
declares `createdAt` and `updatedAt`; `metric_definition`, which is seeded and
never written by the server's API, declares neither
([contract](analytics-history-contract.md)).

### Rule 2 example: `{Construct}Payload` schema in `api.yml`

```yaml
# CORRECT: in api.yml
components:
  schemas:
    KeychainPayload:
      type: object
      description: Payload for creating or updating a keychain.
      required:
        - name
      properties:
        id:
          $ref: ../../v1alpha1/core/api.yml#/components/schemas/uuid
          description: Existing keychain ID for updates; omit on create.
          x-oapi-codegen-extra-tags:
            json: "id,omitempty"
        name:
          type: string
        owner:
          $ref: ../../v1alpha1/core/api.yml#/components/schemas/uuid
          x-oapi-codegen-extra-tags:
            json: "owner,omitempty"
```

### Rule 3 example: POST/PUT requestBody references `*Payload`, never the entity schema

```yaml
# WRONG - forces clients to supply server-generated fields
post:
  requestBody:
    content:
      application/json:
        schema:
          $ref: "#/components/schemas/Keychain"

# CORRECT - separate payload type for writes
post:
  requestBody:
    content:
      application/json:
        schema:
          $ref: "#/components/schemas/KeychainPayload"
```

## Server-owned properties

A *server-generated* field (`id`, `createdAt`) is one the server fills in. A
*server-owned* field is stronger: one the client must not be able to influence at
all, because the value carries authority. `Environment.purpose` is the worked
example - its privileged values, `administrative` and `model-provider`, mark an
environment the platform provisioned to hold organization-level configuration,
and resolvers trust that designation. Its
non-privileged value, `user`, is client-settable.

Express it two ways, because each covers a different surface:

1. **Limit the `*Payload` schema to non-privileged values.** This is the
   load-bearing one. The payload is what every `POST`/`PUT` `requestBody`
   references, so the generated Go, TypeScript and RTK clients can only spell
   the non-privileged values, and a privileged value is refused. The
   environment payload does this with a separate `EnvironmentPayloadPurpose`
   enum; see `schemas/constructs/v1beta3/environment/api.yml`.
2. **Leave privileged values out of the construct's RJSF form schema**, so no UI
   control offers them.

Then say so in the property `description`, which is the only part that travels
into every generated artifact and into the published OpenAPI docs - and write a
test that fails if either restriction is undone (see
`validation/environment_purpose_test.go`). Without one, widening the payload
enum to a privileged value out of symmetry with the entity is a one-line edit
that reviews cleanly.

**Do not reach for `readOnly: true`.** It is the natural annotation and it
corrupts the generated RTK client: `oazapfts` propagates `readOnly` up through
inlined subschemas and then drops every request-body property whose subtree
contains one, deleting unrelated - possibly required - fields from published
endpoints with no build or validation failure.
`tests/readonly-request-body.test.js` holds that line repo-wide; the full
mechanism is in
[`environment-purpose-contract.md`](environment-purpose-contract.md#readonly-true).
The payload exclusion is stronger anyway: it removes the field from generated
clients rather than asking a client not to send it.

**None of that is access control.** `readOnly` stops nothing at runtime, and a
server that decodes a request body straight into the entity struct bypasses the
payload exclusion entirely. The schema's job is to make the guarantee legible and
its loss noisy; each consumer still has to refuse the write on its own side.
State that obligation in the property description, and name the specific place
each consumer enforces it - a reader who only sees `readOnly` will assume the
schema is doing the work.

Full worked contract, including the uniqueness invariant and the migration path:
[`environment-purpose-contract.md`](environment-purpose-contract.md).

### Payload properties the server resolves from the request context

Some payloads keep a property whose value the server always takes from the
request context, such as the caller's selected organization. Do not list it in
the payload's `required`: that makes every client send a value the server never
uses, and the generated Go field is a plain value, so the server cannot tell an
omitted property from a zero one. Make it optional with an `omitempty` JSON tag,
and say in its `description` where the value comes from and what a differing one
answers.

`InvitationPayload.orgId` (`schemas/constructs/v1beta3/invitation/api.yml`) is
the worked example: `createInvitation` and `updateInvitation` use the selected
organization and refuse a differing `orgId` with a `400`. The generated
`OrgID *uuid.UUID` is `nil` when the client omits it. The `Invitation` entity
still requires `orgId`, because every response carries it.

## Defaults and optional fields in the generated TypeScript

A property with a `default` that its object does not list in `required` reads two
ways, and the generated TypeScript types follow the side of the wire it is on:

- **In a write it is optional.** A client may leave it out. What omission means
  is the operation's to say: a create applies the default, while an update such
  as `updateSchedule` keeps the stored value. Every component schema a
  `requestBody` reaches - the `*Payload` and each schema beneath it - emits the
  property with `?`, so a strict TypeScript client can send `SchedulePayload`
  with only `name` and `action`. A name listed in `required` above an inline
  `allOf` member counts as required inside it, as openapi-typescript renders it.
- **In a response it is present.** openapi-typescript's `defaultNonNullable`
  reads the default as a promise that the server sends the field, and emits it
  non-optional. Response-only schemas, and the response copies a bundled spec
  inlines, keep that reading.

A schema that a request and a response share is one component type, and it takes
the request reading, because a write has to fit it. Its inlined copies in
response types keep the response reading.

`build/lib/request-defaults.js` marks the request side and
`build/generate-typescript.js` passes the mark to openapi-typescript through its
`transformProperty` hook; `tests/generate-typescript.test.js` pins both readings.
The RTK clients and the Go structs need nothing: oazapfts already types request
bodies this way, and oapi-codegen emits a property outside `required` as a
pointer with `omitempty` unless an `x-go-type` or
`x-go-type-skip-optional-pointer: true` says otherwise.

Two consequences for authoring:

1. **A field the server always returns belongs in the entity's `required`**
   (Rule 1), not only behind a `default`. The default is what a write may omit;
   `required` is what a reader may rely on.
2. **A default on a response property is a promise.** If old rows can come back
   without the field, state the default in the `description` instead; see the
   [`default: user` note](environment-purpose-contract.md#default-user).

## A response field backed by a nullable column is nullable

The generated Go structs tag many entity fields without `omitempty` (through
`x-oapi-codegen-extra-tags.json`). When such a field is a pointer, or a
`core.Map` whose `Scan` leaves a nil map for SQL `NULL`, a `NULL` column reaches
the wire as `null`. Declare the property `nullable: true` and say in its
`description` what `null` means, so the published schema and the generated
TypeScript (`T | null`) describe what the server sends.

Decide from the column and the rows, not from the Go type alone: a `NOT NULL`
column is never served `null` even when its Go field is a pointer. The
`v1beta3` `User` is the worked case. `bio`, `socials`, `country` and `region`
are nullable columns that production rows leave `NULL`, so they are
`nullable: true`. `avatar_url` is `NOT NULL`, so `avatarUrl` is not nullable,
but a user without an avatar is served the empty string, so it carries no
`format: uri`. `validation/user_get_contract_test.go` encodes such a user with
the generated struct and validates it against the `getUser` response.

A `default` on such a property is a false promise (see
[Defaults and optional fields](#defaults-and-optional-fields-in-the-generated-typescript)):
the server does not apply it to rows it reads back.

## Security Scheme Validation

Rule 24 requires an OpenAPI spec with path operations to declare at least one
entry under `components.securitySchemes`. Component-only specs with no
operations are exempt. `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`,
`OPTIONS`, and `TRACE` operations all count toward this requirement.

Declared schemes must use a supported type and complete its required fields:

| Scheme | Required contract |
|---|---|
| JWT/Bearer | Scheme name containing `jwt` or `bearer` (case-insensitive) uses `type: http` with an HTTP scheme |
| `apiKey` | Non-empty `name`; `in` is `header`, `query`, or `cookie` |
| `http` | Non-empty `scheme`; `bearer` and `basic` are supported |
| `oauth2` | One or more flows, required flow URLs, and a scopes map (`{}` is valid) |
| `openIdConnect` | Non-empty `openIdConnectUrl` |

Other types are rejected. OAuth2 flow entries are checked consistently:
`authorizationCode` and `implicit` require `authorizationUrl`;
`authorizationCode`, `clientCredentials`, and `password` require `tokenUrl`.

## Per-Property Validation Constraints

The schema validator (`validation/` Go package, invoked via `go run ./cmd/validate-schemas`) enforces per-property constraints as design advisory rules (Rules 37–42). Resolve them in new schemas. See [Advisory baseline](schema-tooling.md#advisory-baseline) for how advisory reports and the CI gate handle them.

| Rule | What it checks |
|---|---|
| 37 | Every property has a `description` |
| 38 | String properties have `minLength`, `maxLength`, `pattern`, `format`, or `const` |
| 39 | Numeric properties have `minimum`, `maximum`, or `const` |
| 40 | ID-like properties (`id`, `*_id`, `*Id`) have `format: uuid` or `$ref` to a UUID type |
| 41 | Page-size properties (`page_size`, `pagesize`, `pageSize`) have `minimum: 1` |
| 42 | `format` values must be from the known OpenAPI 3.0 / JSON Schema set (e.g., `date-time`, `email`, `uri`, `uuid`) |

### `x-id-format: external` - exempting non-UUID IDs

Some ID properties hold external system identifiers (e.g., Stripe subscription IDs, coupon codes) that are not UUIDs. To exempt these from Rule 40, annotate the property with `x-id-format: external`:

```yaml
billing_id:
  type: string
  description: Billing ID from the external payment processor.
  x-id-format: external
  maxLength: 500
  pattern: '^[A-Za-z0-9_\-]+$'
```

The annotation is self-documenting: the exemption lives with the schema property where the domain knowledge is, not in a hardcoded allowlist. Use it only for properties that genuinely hold non-UUID external identifiers.

## Operation and Parameter Documentation

Alongside the per-property rules, the validator enforces two advisory documentation rules on operations and parameters. Like Rules 37-42 they are advisory by default and blocking under `--strict-consistency`.

| Rule | What it checks |
|---|---|
| 50 | Every operation has a `summary` or a `description` |
| 51 | Every `path`, `query`, and `header` parameter has a `description` |

Rule 51 checks each parameter definition once per file. Inline parameters are checked where they are declared and shared ones at their definition under `components.parameters`, so a local `$ref` to one of those entries is not re-checked at the use site. Any other `$ref` is checked through the resolved parameter: an external one (`../core/api.yml#/components/parameters/page`), because only the latest version of each construct is audited and the referenced definition may not be checked anywhere else, and a local one whose target is not among this file's `components.parameters`. Repeated uses of one definition are reported once. `cookie` parameters are out of scope.

```yaml
paths:
  /api/identity/tokens:
    get:
      summary: Get tokens
      description: Retrieves tokens associated with the authenticated user.
      parameters:
      - $ref: '#/components/parameters/page'
components:
  parameters:
    page:
      name: page
      in: query
      description: Page number to retrieve.
      schema:
        type: integer
```

## Documentation links for constructs

A link to a construct's guide describes the **type**. Keep it on the schema so
that publishing the same Key, Model, or Component for a different audience does
not require changing stored records or API payloads. A URL supplied by a user
for a particular instance is a separate data field.

Use OpenAPI's `externalDocs.url` for the default guide. Put it on the schema
that defines the type, outside `properties`. For example, the `Key` schema in
[`api.yml`](../schemas/constructs/v1beta2/key/api.yml) references
[`key.yaml`](../schemas/constructs/v1beta2/key/key.yaml). Add the metadata
to the root of `key.yaml` so every reference inherits it.

```yaml
type: object
externalDocs:
  description: Authorization keys
  url: https://docs.meshery.io/reference/extensibility/authorization/#authorization-keys
```

### Proposed bundle resolution

**Do not add `x-doc-link` to schemas until the bundler validates and resolves
overrides.** Today the map would pass through unchecked to the merged spec
and every output that includes the schema. You can use `externalDocs.url`
now, as shown above.

The following example illustrates a future override for Cloud. The default
URL is the fallback for any target without an override. A `meshery` entry
is allowed and takes precedence over the default for Meshery Server, just
as `cloud` does for Cloud. Omit entries that repeat the default.

```yaml
externalDocs:
  description: Authorization keys
  url: https://docs.meshery.io/reference/extensibility/authorization/#authorization-keys
  x-doc-link:
    cloud: https://cloud.example.org/guides/authorization-keys
```

1. Use the target tags passed to `filterByTag` in
   [`build/bundle-openapi.js`](../build/bundle-openapi.js) as the source of
   truth. When implementing the resolver, define those tags once and use
   the same list to generate the bundles and validate override keys. Reject
   unknown targets and require absolute HTTPS URLs for the default and
   each override. Keep the source and merged specifications unchanged.
2. Preserve recursive edges as local component `$ref` strings before
   serialization. For recursive constructs, use the reference-preserving
   approach in `bundleConstructSpec` for `controllers_config`. Expanding a
   self-reference into an object cycle would break `JSON.stringify` and
   the filter's `collectRefs`. Keep the references intact through merging
   and filtering so `pruneComponents` can track which targets it has visited.
3. After [filtering operations](../build/filterOpenapiByTag.js) by
   [`x-internal`](#x-internal-annotation), make an independent, cycle-safe
   copy of each output. Walk every `externalDocs` recursively, including
   retained components and inline schemas nested at any depth under
   `allOf`, `oneOf`, `anyOf`, `items`, and `properties`. Track visited
   objects by identity within each output so shared nodes are resolved
   once and cycles terminate.
4. For each override map, copy the matching URL into `externalDocs.url`
   if present. Preserve the description and remove the map from that
   output. Leave entries without overrides unchanged.

Test the resolver directly with a dereferenced Key shared by
`KeyPage.properties.keys.items` and another response, and with an in-memory
cycle. Traversal must terminate and both references must see the same URL.
Test the full pipeline separately with a recursive component `$ref`. Verify
that the reference still points to the retained component after filtering.
Generate both targets in either order and check that the merged input keeps
its original map. In this example, `meshery_openapi.yml` keeps the Meshery
guide and `cloud_openapi.yml` gets the Cloud guide.

## Reference Integrity

Rule 49 rejects broken local component references and filesystem-based external `$ref` targets as a blocking load failure. Scheme-based references (such as `https:` URLs) are not inspected by this rule. Malformed YAML and typed OpenAPI decoding errors remain Rule 12.

Rule 52 reports multi-node circular `$ref` chains among local component schemas; it does not follow external schema references. Circular references are valid for recursive data structures, so the rule is advisory by default and blocks strict validation. Direct schema self-references are intentionally accepted.

## Canonical RJSF form schemas

[`@rjsf/core`](https://github.com/rjsf-team/react-jsonschema-form) form
schemas are co-located with their construct under
`schemas/constructs/<version>/<construct>/forms/`. They sit alongside
`api.yml`, `<construct>.yaml`, and `templates/` so every artifact
about a construct lives in one directory. The migration tracking
issue is [meshery/schemas#866](https://github.com/meshery/schemas/issues/866).

### Layout

```shell
schemas/constructs/<version>/<construct>/
  api.yml                       # OpenAPI spec
  <construct>.yaml              # entity (response) schema
  templates/
    <construct>_template.json   # example instance
  forms/                        # RJSF form schemas (this section)
    <action>.json               # RJSF JSON Schema (source of truth)
    <action>.ui.json            # RJSF UI Schema (presentation hints)

typescript/forms/
  index.ts                      # imports every forms/*.json and
                                # re-exports under canonical names
  types.ts                      # local RJSFSchema / UiSchema types
```

`typescript/forms/index.ts` imports each JSON file directly via
relative path (`../../schemas/constructs/<version>/<construct>/forms/<action>.json`)
and re-exports under `<Construct><Action>RjsfSchemaV<Version>` (and
`…UiSchema…`), e.g. `CatalogPublishRjsfSchemaV1Beta2`. Top-level
`typescript/index.ts` re-exports those names so consumers reach them via:

```ts
import {
  CatalogPublishRjsfSchemaV1Beta2,
  CatalogPublishRjsfUiSchemaV1Beta2,
} from "@meshery/schemas";
```

#### Credential forms: lookup by type

Credential forms are keyed by credential type rather than action. Each type
has a `<Type>CredentialRjsfSchemaV1Beta1` / `<Type>CredentialRjsfUiSchemaV1Beta1`
pair, and `CredentialRjsfSchemasV1Beta1` / `CredentialRjsfUiSchemasV1Beta1`
map the lowercase type string (including `"observability and analysis"`) to
them. Consumers render the form chosen by that lookup with RJSF; they do not
hand-build credential forms. Each form is a strict subset of the `Credential`
construct (top-level `name` and `secret` only), secret values are `writeOnly`,
use the password widget and are not required (an empty value leaves the stored
secret unchanged), and sealed types are name-only. The empty type and injected
markup have no form.

### What goes in a form schema

A form schema is a **strict subset** of the corresponding canonical
OpenAPI construct, capturing only the fields the user fills in.
Server-generated fields (`publishedVersion`, `class`, `snapshotURL`,
audit timestamps, ids, …) are intentionally absent. Presentation
hints - `x-rjsf-grid-area`, `format: textarea`, `x-encode-in-uri`,
default values - layer on top.

A form schema **must not**:
- introduce a property not present in the canonical construct;
- declare a `type` that disagrees with the canonical;
- list an enum value (top-level or in `items.enum`) that the
  canonical does not allow;
- require a field the canonical does not define.

### Enforcement

The form-schema contract is enforced by five Go tests in
`validation/forms_test.go`. All run as part of `go test ./validation/...`
(or `make validate-schemas`). Drift in any one of them is a CI
blocker.

| Test | What it gates |
|---|---|
| `TestFormSchemasAreSubsetOfCanonical` | Each form is a strict subset of its canonical OpenAPI construct: every form property exists in canonical with matching `type`; every top-level / `items.enum` value is a subset of the canonical's enum; every `required` name exists in canonical. Recursive into nested objects + array items, gated on canonical having structure to compare against. Walks the package-level `formCases` slice. |
| `TestEveryFormJsonHasCaseTableEntry` | Every `schemas/constructs/<v>/<c>/forms/*.json` (excluding `.ui.json`) appears in `formCases`. Catches the silent-failure case where a form ships AND gets exported but the subset rule is never asserted for it. |
| `TestEveryFormHasUiSchemaPair` | Every `<action>.json` is paired with an `<action>.ui.json` and vice versa. Catches half-authored forms. |
| `TestFormExportsFollowVersionConvention` | Every export in `typescript/forms/index.ts` bound to a form-JSON import ends in `RjsfSchemaV<Version>` (or `RjsfUiSchemaV<Version>`), with `<Version>` matching the version directory of the imported file (e.g. `V1Beta2` from `.../v1beta2/...`). Catches version-suffix drift between the path and the export name. |
| `TestFormSchemasIndexExportsExist` | Every `schemas/constructs/<v>/<c>/forms/*.json` is imported by `typescript/forms/index.ts`. Catches the "added a JSON but forgot to wire it up" mistake. |

### Authoring checklist

When adding a new form schema:

1. Identify the canonical OpenAPI construct (e.g.
   `schemas/constructs/v1beta3/workspace/workspace.yaml`).
2. Create `schemas/constructs/<version>/<construct>/forms/<action>.json`
   with only the user-input subset of fields, plus presentation
   hints. Use the same field names, types, and enum values as the
   canonical.
3. Create `schemas/constructs/<version>/<construct>/forms/<action>.ui.json`
   for `ui:order`, `ui:widget`, etc.
4. Add an `import` and a typed `<Construct><Action>RjsfSchemaV<Version>` /
   `<Construct><Action>RjsfUiSchemaV<Version>` re-export in
   `typescript/forms/index.ts`. The version segment in the export
   name (e.g. `V1Beta2`) must match the version directory of the
   imported JSON (`.../v1beta2/...`); the
   `TestFormExportsFollowVersionConvention` guard enforces this.
5. Append a row to `formCases` in `validation/forms_test.go`. This
   is mandatory - `TestEveryFormJsonHasCaseTableEntry` will fail
   the build if you ship a form file without a corresponding
   subset assertion.
6. Run `go test ./validation/...` and `npm run build` locally.
   The full guard set is steps 1–5 above; tests will tell you
   which one you missed.

## Go helper files

Auto-generated Go structs (`models/<version>/<construct>/<construct>.go`) are committed by the artifact-generation workflow on `master`. Do not edit them by hand; the manually written helpers below are the files contributors should maintain directly:

```shell
models/v1beta1/<construct>/
  <construct>.go          # Auto-generated - DO NOT edit
  <construct>_helper.go   # Manual - add SQL driver, Entity interface, TableName(), etc.
```

Always add `// This is not autogenerated.` at the top of helper files.

A helper's `GenerateID()` must not hash the JSON of its struct: the JSON changes
with every schema version, so the same entity would get a different ID in each.
Hash a fixed list of identity fields instead. Model definitions do this through
`core.ModelIdentityID` and store rows under `core.ModelRowID(identity, hostID)`;
see [`model-identity-contract.md`](model-identity-contract.md).

Use `x-generate-db-helpers: true` on a schema component to auto-generate `Scan`/`Value` SQL driver methods for types stored as JSON blobs in a single DB column. Do NOT use this for types mapped to full DB tables.

## Reading keys an earlier version spelled differently

A version bump that recases a property changes the key it writes, but
documents written under the older version stay stored with the older key. When
those documents are decoded into the newer type, the generated decoder ignores
the older key and the value is lost on the next save. Where a newer type is
embedded in a stored document, give it hand-written decoders that also read the
older keys. Encoding is not changed: the generated struct tags decide every key
that is written, so a document read with an older key is saved with the current
one.

The design component is the case today. Designs embed each component's model,
and the component moved from the v1beta1 model and v1beta1 connection to the
v1beta2 model with a v1beta3 connection as its registrant. Stored designs, and
designs sent by releases still on the older types, use the older keys. These
decoders read them:

| Type | Helper file | Older key | Current key |
|---|---|---|---|
| v1beta2 `ModelDefinition` | `models/v1beta2/model/model_legacy_keys_helper.go` | `connection_id` | `registrantId` |
| | | `components_count`, `relationships_count` | `componentsCount`, `relationshipsCount` |
| | | `created_at`, `updated_at` | `createdAt`, `updatedAt` |
| v1beta3 `Connection` | `models/v1beta3/connection/connection_legacy_keys_helper.go` | `user_id` | `owner` |
| | | `created_at`, `updated_at`, `deleted_at` | `createdAt`, `updatedAt`, `deletedAt` |
| | | `sub_type`, `credential_id` | `subType`, `credentialId` |
| v1beta3 `Environment`, as a `Connection`'s `environments` | `models/v1beta3/environment/environment_legacy_keys_helper.go` | `organization_id` | `organizationId` |
| | | `created_at`, `updated_at`, `deleted_at` | `createdAt`, `updatedAt`, `deletedAt` |

`sub_type` and `credential_id` predate the v1beta1 connection; published
Meshery catalog designs still carry them.

The rules every such decoder follows:

- It implements both `UnmarshalJSON` and `UnmarshalYAML`. meshkit's
  `encoding.Unmarshal`, which `patterns.GetPatternFormat` uses, tries
  `encoding/json` and then `gopkg.in/yaml.v3`, and yaml.v3 does not go through
  `UnmarshalJSON`.
- It first runs the generated decode through a method-less copy of the type
  (`type connectionFields Connection`), then reads the older keys with
  `models/internal/legacykeys`.
- A current key wins over an older duplicate. JSON keys are matched as
  `encoding/json` matches fields (exactly, else case-insensitively); YAML keys
  exactly, as yaml.v3 does.
- A v1beta2 model whose `registrantId` is absent or the nil UUID takes the id of
  its embedded `registrant`. Saves that dropped `connection_id` wrote the nil
  UUID in its place, and the registrant still held the id.
- It lives in a `*_helper.go` file, which the generators never rewrite, so
  regeneration keeps it. Removing the construct removes it with the construct.

Two consequences for consumers. A struct that embeds one of these types
anonymously inherits its `UnmarshalJSON` and `UnmarshalYAML`, so decoding that
struct decodes only the embedded type; embed it as a named field instead when
the struct is decoded. A caller's `json.Decoder` settings, such as
`DisallowUnknownFields` or `UseNumber`, do not reach the nested decode, as with
any type that has its own decoder.

`models/v1beta3/design/legacy_keys_test.go` decodes published catalog designs
with meshkit's decode and saves them with `encoding.Marshal` and `json.Marshal`,
the calls Meshery Cloud and Meshery Server make, in JSON and YAML.

## `additionalProperties` in JSON and YAML

A schema object with `additionalProperties` generates a Go struct with an
`AdditionalProperties map[string]T` field beside its declared fields, and
oapi-codegen gives it `UnmarshalJSON` and `MarshalJSON` methods that read every
undeclared key into the map and write the map back. gopkg.in/yaml.v3 calls
neither method. meshkit's `encoding.Unmarshal`, which
`patterns.GetPatternFormat` uses, decodes every YAML document with yaml.v3, so
the YAML path has to keep those keys on its own. `build/generate-golang.js`
(`addAdditionalPropertiesYaml`) does that for every generated struct:

- It tags the map `json:"-" yaml:",inline"`. yaml.v3 decodes each key no
  declared field claims into an inline map and writes the map back after the
  declared fields. Keys match exactly in both directions, as the generated JSON
  methods match them.
- It adds a `MarshalYAML` that encodes through
  `models/internal/additionalprops`. When the map holds a key a declared field
  also has, the map's value replaces the field's, as `MarshalJSON` does.
  Without the method, yaml.v3 and yaml.v2 panic on that key. Code outside this
  module does put declared keys in the map; meshkit's model CSV import keeps an
  `svgColor` it could not resize there.
- Every YAML library calls that same method: meshkit encodes with yaml.v3,
  while Meshery Server's design clone and mesheryctl's design deploy use
  yaml.v2. So the method returns only plain values that each library encodes
  the same way: the struct itself when no key collides, and a
  `map[string]any` when one does. It never returns a library's own node type,
  which another library would write out field by field.

Before this, the generator mirrored the `json:"-"` tag as `yaml:"-"`. A YAML
design lost every undeclared key of its model metadata (`styleOverrides`,
`source_uri`, `subCategory`, `published` in published Meshery catalog designs)
on decode, and every YAML encode of these types dropped the map, while JSON
kept both.

A YAML value in the map keeps the type yaml.v3 gives it. An integer is an
`int` where the JSON decode gives a `float64`; both encode to the same JSON. An
unquoted YAML timestamp is a `time.Time`, which encodes to JSON in RFC 3339
form, so `2024-01-01` is saved as `2024-01-01T00:00:00Z`. A quoted value stays
a string, and YAML converted from JSON quotes every string that would read as
another type.

`validation/additional_properties_yaml_test.go` checks every generated type with
the map, encoding with yaml.v3 and yaml.v2. It fails when generation adds or
removes one until its table is updated.
`models/v1beta3/design/additional_properties_test.go` saves published catalog
designs through meshkit's decode in JSON and YAML, with `encoding.Marshal`,
`json.Marshal` and yaml.v2 `Marshal`, and checks every model metadata key.

## x-internal annotation

**Required on every operation.** The bundler and validate-schemas Rule 14 reject operations that omit it. Use the annotation to declare which bundled outputs include the path:

- `x-internal: ["cloud"]` - cloud-only (`_openapi_build/cloud_openapi.yml`)
- `x-internal: ["meshery"]` - Meshery-only (`_openapi_build/meshery_openapi.yml`)
- `x-internal: ["cloud", "meshery"]` - both bundled outputs

## x-not-found-status annotation

An operation on a path with a parameter declares a `404`, and Rule 23 reports one that does not. When the server answers an unknown resource with another status on purpose, such as a uniform `403` that does not reveal whether the resource exists, set `x-not-found-status` on the operation to that 4xx status as a string (`x-not-found-status: "403"`) and declare that response. Rule 23 then asks for the named response instead of a `404`, and asks for it even when a `404` is also declared. Any other value, a success code included, is ignored and the `404` is still required. See [HTTP response codes](http-api-design.md#http-response-codes).

## x-ts-const annotation (runtime constants for string enums)

oapi-codegen already emits real Go constants for every string `enum`. `openapi-typescript`
does not: it emits a **type-only** union (`"meshery" | "kubernetes" | ...`), which is erased at
runtime. A TypeScript consumer that needs to *compare a value against* an enum member is
therefore forced to hand-write the literal — exactly the drift this repo exists to prevent.

Add `x-ts-const: <ExportedName>` to a string enum to also emit a runtime object:

```yaml
    CoreKind:
      type: string
      description: A core connection kind that receives bespoke, kind-specific handling.
      x-go-name: CoreKind
      x-ts-const: CoreConnectionKinds
      x-ts-type: CoreConnectionKind
      enum: [meshery, kubernetes, prometheus, grafana, github]
      # oapi-codegen only prefixes enum constants on collision; without explicit
      # varnames this leaks bare `Kubernetes`, `Grafana`, ... into the Go package.
      x-enum-varnames:
        - CoreKindMeshery
        - CoreKindKubernetes
        # ...
```

`make generate-enums-ts` (part of `make build`) then writes
`typescript/constants/<version>/<construct>.ts`:

```ts
export const CoreConnectionKinds = {
  meshery: "meshery",
  kubernetes: "kubernetes",
  // ...
} as const;

export type CoreConnectionKind =
  (typeof CoreConnectionKinds)[keyof typeof CoreConnectionKinds];
```

Notes:

- Object keys are camelCased from the value (`"not found"` → `notFound`); values are verbatim.
- `x-ts-type` is optional; without it the TypeScript type takes the schema name. Use it when
  the schema name is too generic once un-scoped: Go names are qualified by their construct
  package (`connection.CoreKind`) but the TypeScript names are exported from the
  `@meshery/schemas` root, where `CoreKind` alone would not say what it is a kind *of*.
- `x-enumTitles`, a name in human terms for each value, is emitted as a second constant,
  `<TypeName>Titles`, when the enum also has `x-ts-const`. Generation fails when a value has no
  title or a title has no value. `ModelProviderKind` (v1beta3 `model_provider`) uses it.
- Output lands in `typescript/constants/`, **not** `typescript/generated/`.
  `build/generate-schema-dts.js` copies everything under `typescript/generated/` verbatim into
  `dist/` as `.d.ts`, which is only valid for type-only files. These files declare runtime
  values, so they are bundled by tsup's main (`dts: true`) entry via `typescript/index.ts`,
  which re-exports them with `export * from "./constants"` — a newly annotated enum flows
  through without editing `index.ts`.
- An enum a schema field `$ref`s **closes** that field's value set. To name well-known values
  of a field that must stay open-ended (e.g. connection `kind`), define the enum but do not
  reference it; `skip-prune: true` in `build/openapi.config.yml` keeps unreferenced component
  schemas in the generated output.
- Regression tests: `tests/generate-enums-ts.test.js` (run by `make generate-enums-ts`) —
  includes a drift check asserting the committed TS and Go constants match the `api.yml` enum.

## SQL Driver (`Scan`/`Value`) Implementation Rules

When manually implementing `sql.Scanner` and `driver.Valuer` for map-like types:

### Preferred rule: serialize instead of returning SQL NULL from `Value()`

`core.Map` marshals nil maps to the JSON string `"null"` instead of SQL NULL. Prefer the same behavior for new or updated helpers unless the column is explicitly nullable and the nil-vs-empty distinction is required and documented.

```go
// CORRECT - matches core.Map pattern
func (m MapObject) Value() (driver.Value, error) {
    b, err := json.Marshal(m)
    if err != nil {
        return nil, err
    }
    return string(b), nil
}

// WRONG - writes SQL NULL, inconsistent with core.Map
func (m MapObject) Value() (driver.Value, error) {
    if m == nil {
        return nil, nil   // <- do not do this
    }
    ...
}
```

### Preferred rule: zero the receiver on nil src in `Scan()`

When `src` is nil (SQL NULL), new or updated `Scan` implementations should explicitly zero the receiver. Some legacy helpers return early, but clearing the receiver avoids stale data if the same struct is reused across rows.

```go
// CORRECT
case nil:
    *m = nil
    return nil

// WRONG - leaves stale data
case nil:
    return nil
```

### Preferred rule: decode a non-nil `src` into a fresh value in `Scan()`

The same reuse applies when `src` is not nil. `json.Unmarshal` and `core.MapToStruct` fill the target they are given: keys absent from the new row leave the old values in place, and map fields gain the new keys on top of the old ones. Decode into a fresh value and assign it to the receiver only on success. The generated helpers (`x-generate-db-helpers: true`) follow this rule.

```go
// CORRECT
var decoded Preference
if err := core.MapToStruct(mapVal, &decoded); err != nil {
    return err
}
*p = decoded
return nil

// WRONG - fields missing from this row keep the previous row's values
return core.MapToStruct(mapVal, p)
```
