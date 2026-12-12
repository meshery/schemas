# Model identity contract

A model definition has two IDs. Its **identity** says which model it is: the
same model has the same identity in every schema version it is represented in
(`v1beta1`, `v1beta2`, and later versions), and every registrant host shares
it. Its **row ID** is the primary key it is stored under: one row per
(identity, registrant host). Introduced by [meshery/schemas#1449](https://github.com/meshery/schemas/issues/1449).

## The identity

`ModelDefinition.GenerateID()` in every model package returns
`core.ModelIdentityID(name, model.version, registrant.kind)`
([`models/core/helpers.go`](../models/core/helpers.go)):

| Input | Field | Example |
|---|---|---|
| Name | `name` | `kubernetes` |
| Model version | `model.version` | `v1.31.0` |
| Registrant kind | `registrant.kind` | `github` |

The ID is the MD5 of `"model" NUL name NUL modelVersion NUL registrantKind`,
read as a UUID. Nothing else goes into it: not `schemaVersion`, not the
definition `version`, not `displayName` or `status`, not the registrant's ID,
name or timestamps.

The NUL separator keeps the fields apart, so `("ab", "c")` and `("a", "bc")`
give different IDs. The `"model"` prefix keeps model IDs apart from other
constructs' hashes.

### Why not hash the struct

Before #1449, `GenerateID()` hashed the JSON of the model struct, including
the whole registrant. The JSON differs between versions: v1beta1 embeds a
`connectionv1beta1.Connection` with snake_case keys and v1beta2 embeds a
`connectionv1beta3.Connection` with camelCase keys and more fields. The model's
own keys differ too (`connection_id`/`registrantId`,
`components_count`/`componentsCount`), and so does `schemaVersion`. The same
model got a different ID in each version, and registering it through the newer
version inserted a duplicate row in `model_dbs`.

## The row ID

`Create(db, hostID)` stores a new model under
`core.ModelRowID(identity, hostID)`: the MD5 of
`"model-row" NUL identity NUL hostID` (both as UUID strings), read as a UUID.

The identity alone cannot be the primary key. It keeps only the registrant's
kind, but `hostID` is the registrant connection's own ID, which differs between
two hosts of the same kind (another name, metadata, status or `schemaVersion`,
for example after a Meshery upgrade). Rows are scoped by `connection_id`, so a
second host registering the same model finds no row of its own and inserts
again. Under the identity alone that insert reuses the first host's primary key
and fails; under the row ID it gets its own row.

## Do not change the inputs

Model rows in every Meshery database are stored under the row ID, and
components and relationships refer to their model by it. Adding, removing or
reformatting an input of either hash re-keys every model.
`TestModelIdentityID` and `TestModelRowID` in
[`models/core/helpers_test.go`](../models/core/helpers_test.go) each pin one
expected value. A change that breaks it needs its own issue, a migration for the stored
rows, and the downstream repositories' agreement. Do not update the expected
value to make the test pass.

A new model schema version must call `core.ModelIdentityID` from its
`GenerateID()`, not hash its own representation, and store new rows under
`core.ModelRowID`.

## `Create` and rows stored before #1449

Rows registered before #1449 are stored under the old, representation-dependent
IDs. `ModelDefinition.Create(db, hostID)` resolves a model in this order, under
the package's `modelCreationLock`:

1. A row with the row ID `core.ModelRowID(GenerateID(), hostID)` and
   `connection_id = hostID`: return its ID.
2. Otherwise, a row with the same `name`, registrant kind, and
   `connection_id = hostID` whose `model.version` matches: return **that row's**
   ID, whatever format it is in. This preserves same-kind legacy rows without
   allowing a row with a different registrant kind to be reused.
   `model.version` is compared in Go, because `model` is a serialized JSON
   column and SQLite and Postgres query JSON differently.
3. Otherwise, create the category and insert the model under the row ID.

Step 2 returns the existing ID rather than re-keying the row, so components
and relationships that already point at it stay valid. Callers must use the ID
returned by `Create` when legacy rows may be reused. `ModelRowID(identity,
hostID)` identifies only rows known to have been stored in the new format; it
cannot predict the ID of a reused legacy row. `ComponentDefinition.Create`
stores whatever ID `Model.Create` returns.

Old rows are found by their columns, not by recomputing the old hash. The old
hash covered the full registrant, so it is only reproducible if the registrant
is byte-for-byte what it was when the row was written.

## `GenerateID()` is not the stored key

`GenerateID()` returns the identity, shared by every registrant host. The key a
row is stored under is `core.ModelRowID(identity, hostID)`, and `Create`
returns it for a new-format row. Code that looks up or references a stored model
row must use the ID `Create` returned whenever legacy rows may be reused. Use
`ModelRowID` only when the row is known to use the new format; never use
`GenerateID()` as a row key.

Audit of callers (#1449 review): `meshery/meshkit` v1.0.22 declares
`GenerateID()` on the `entity.Entity` interface
(`models/meshmodel/entity/types.go`) and calls it only on its own policy
definition (`models/meshmodel/core/v1beta1/policy.go`). Nothing in meshkit calls
it on a model definition: models are registered through
`RegistryManager.RegisterEntity`, which uses the ID `Create` returns. Callers in
`meshery/meshery` and `layer5io/meshery-cloud` were not audited here; a caller
that uses `GenerateID()` as a `model_dbs` primary key must switch to the ID from
`Create`.

## Input validation

`Create` rejects an empty `name` and an empty `model.version` (the schema
requires a semantic version), so a model is never keyed under a degenerate
identity. An empty `registrant.kind` is allowed: models imported from files can
carry no registrant kind, and the host (`connection_id`) already keeps rows of
different registrants apart.

## Concurrency and duplicate legacy rows

The v1beta1 and v1beta2 packages each hold their own `modelCreationLock`, so a
`Create` through one version does not exclude one through the other. Both
compute the same row ID. If the other version stores the row between this
call's lookups and its insert, the insert hits the primary key; `Create` then
reads the row by that ID and host and returns it, and returns the insert error
only when no such row exists.

If the pre-fix bug left several rows for the same name, `model.version` and
host, the fallback lookup picks the earliest registered (`created_at`, then
`id`), the row existing components most likely reference.

## What stays the same

- No wire, OpenAPI or TypeScript change: `id` is still a UUID.
- The `model_dbs` table, its columns, and the `Create` signature are unchanged.
- Rows registered by different registrants (`connection_id`) are never merged:
  each host gets its own row ID.
- Each distinct `model.version` of a model is still its own row.

## Tests

- [`models/core/helpers_test.go`](../models/core/helpers_test.go): the identity
  is deterministic, pinned to one value, changed by each input, and its field
  boundaries are not ambiguous; the row ID is deterministic, pinned to one
  value, and differs per host and per identity.
- [`models/v1beta2/model/model_identity_test.go`](../models/v1beta2/model/model_identity_test.go):
  the same model gives the same ID in v1beta1 and v1beta2; fields outside the
  identity don't change it; `Create` reuses a legacy row and a row created
  through v1beta1, is idempotent and stores a new row under the row ID, inserts
  a new row for another model version or another registrant, and gives the same
  model registered by two hosts two rows (no primary-key collision). Uses an in-memory SQLite database.
- [`models/v1beta1/model/model_identity_test.go`](../models/v1beta1/model/model_identity_test.go):
  the same `Create` rules for v1beta1.
