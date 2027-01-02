# Connection definition identity contract

A connection definition (`connectionv1beta3.ConnectionDefinition`, stored in
`connection_definition_dbs`) has two IDs, following the same pattern as
[model identity](model-identity-contract.md). Introduced for
[meshery/meshery#25134](https://github.com/meshery/meshery/issues/25134).

## The identity

`ConnectionDefinition.GenerateID()` returns the MD5 of
`"connection-definition" NUL kind NUL modelName NUL modelVersion`, read as a UUID:

| Input | Field | Example |
|---|---|---|
| Kind | `kind` | `github` |
| Model name | `modelReference.name` | `github` |
| Model version | `modelReference.model.version` | `v1.0.0` |

Nothing else goes into it: not `name`, `type`, `subType`, the schemas or the
timestamps. A definition with no `modelReference` hashes empty strings for the
model fields.

## The row ID

`Create(db, hostID)` stores the definition under the MD5 of
`"connection-definition-row" NUL identity NUL hostID`, so there is one row per
(identity, registrant host).

`Create` inserts with `ON CONFLICT DO NOTHING`. Registering the same definition
again returns the same ID and leaves the row count unchanged. Before this, every
call minted a random ID, so each registration pass (for example a Meshery Server
boot that followed an unclean shutdown) added a duplicate row.

An empty `kind` is rejected: `Create` returns an error and stores nothing, so
unrelated definitions cannot collide on one identity.

## Changed content

The row is keyed by identity, not content. If a definition is registered again
with the same kind, model name, model version and host but different content
(for example a corrected `name` or schema), `Create` returns the existing ID and
the stored row keeps the first registration's content. To change a definition's
content, bump the model version. The model pattern behaves the same way.

## Rows stored before this change

Two things hold a connection definition's ID: the `registries` table (its
`entity` column, one row per registration) and API clients that address a
definition through `/api/registry/connections/{connectionDefinitionId}`. Nothing
else stores it. Rows written under random IDs are not rewritten or removed, so
every existing reference still resolves. The first
registration after upgrading adds one row under the new ID; later passes add
none. Consumers that read the table and reduce it to one definition per kind
(Meshery Server's `registeredConnectionDefinitions`) keep working.

Unlike models, `Create` does not look up and reuse a legacy row. A model's ID is
referenced from component and relationship rows, which is why the model pattern
needed reuse; a connection definition's ID is not, and keeping the legacy row
leaves every reference above valid. Meshery Server also drops the registry
tables on a clean shutdown, so legacy rows do not outlive it.

Changing the hash inputs or format changes every stored key: do not.
