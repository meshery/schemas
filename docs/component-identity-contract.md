# Component definition identity

`ComponentDefinition.Create` in `models/v1beta3/component` is what meshkit calls
to register a component (server seeding on start, `mesheryctl model import`).
This page explains how a component's ID is chosen and what happens when the
same component is registered more than once.

## How the ID is built

`ComponentDefinition.GenerateID` hashes these fields and uses the md5 sum as the
UUID, the same way `ModelDefinition.GenerateID` does for models:

| Field | Where it comes from |
| --- | --- |
| `schemaVersion` | `ComponentDefinition.SchemaVersion` |
| `version` | `ComponentDefinition.Version` (the definition version) |
| `modelId` | `ComponentDefinition.ModelID`, the ID of the model the component belongs to |
| `kind` | `Component.Kind` |
| `apiVersion` | `Component.Version` |

The model ID already covers the model name, model version and registrant, so
the same kind in two models, or in two versions of one model, gets two IDs.

Other fields (`displayName`, `description`, `styles`, `metadata`,
`capabilities`, `status`, `format`, `configuration`) are not part of the ID. Changing them does not make
it a new component.

`GenerateID` returns an error when `ModelID` is missing or is the nil UUID, or
when the kind is empty. Without a model ID the same kind would get the same ID
in every model, and without a kind two different components of one model could
get the same ID, so `Create` would keep the first and drop the second. `Create`
sets `ModelID` from the model's ID before it generates the component ID, so
callers do not need to do anything.

## Registering the same component again

`Create` looks for a row with the generated ID. If there is one, it returns
that ID and inserts nothing. Otherwise it inserts the row.

Within one process, a lock makes the check and the insert happen together.
Two processes sharing one database can still both miss the row, so the
component insert uses `ON CONFLICT DO NOTHING`. Because the ID comes from the
component itself, the row that is already there is the same component. This
only covers the component row: the model and category rows are written by
their own `Create` functions.

meshkit's `RegisterEntity` also adds a row to the `registries` table each time
it registers an entity. That table is meshkit's and is not changed here.

## When a component's content changes

A component that keeps the same model, kind, apiVersion and versions keeps the
same ID, so `Create` keeps the row that is already stored even if other fields
in the file changed. Models already work this way: `ModelDefinition.Create`
also returns the stored row. A new model version gives a new model ID, so its
components are registered as new rows.

## Existing databases

Rows written before this change have random IDs, so they do not match the new
ones. The first start after upgrading inserts one more copy of each component
with its new ID, and after that the count stays the same across restarts.
Removing the older copies is a separate cleanup.
