# Kubernetes Resource Contract (`v1beta3/kubernetes_resource`)

The `kubernetes_resource` construct (`schemas/constructs/v1beta3/kubernetes_resource/`) defines the canonical OpenAPI schema for MeshSync's persisted Kubernetes resource model and its sibling types (`KubernetesKeyValue`, `KubernetesResourceObjectMeta`, `KubernetesResourceSpec`, and `KubernetesResourceStatus`). It is PR 1 of 3 for [meshery/meshsync#584](https://github.com/meshery/meshsync/issues/584).

## Migration Order

1. **PR 1 (`meshery/schemas`, this construct):** Canonical OpenAPI schema with `camelCase` wire JSON tags and explicit `snake_case` GORM column tags.
2. **PR 2 (`meshery/meshery`):** Tolerant reader on NATS/JSON ingest accepting both `snake_case` (`cluster_id`, `unique_id`, `pattern_resource`, `component_metadata`) and `camelCase` (`clusterId`, `uniqueId`, `patternResource`, `componentMetadata`).
3. **PR 3 (`meshery/meshsync`):** Alias the 4 plain data-only types in `pkg/model/model.go` to the generated `schemas` types, wrap `KubernetesResource` locally for GORM hooks (`BeforeCreate`, `BeforeSave`, `BeforeDelete`), and emit `camelCase` only.

## Recased Wire Fields vs. Preserved DB Columns

| Struct | Go Field | Legacy JSON | Canonical Wire JSON | Explicit GORM Tag |
|---|---|---|---|---|
| `KubernetesResource` | `ClusterID` | `cluster_id` | `clusterId` | `gorm:"column:cluster_id"` |
| `KubernetesResource` | `PatternResource` | `pattern_resource` | `patternResource` | `gorm:"column:pattern_resource"` |
| `KubernetesResource` | `ComponentMetadata` | `component_metadata` | `componentMetadata` | `gorm:"column:component_metadata;type:bytes;serializer:json"` |
| `KubernetesKeyValue` | `UniqueID` | `unique_id` | `uniqueId` | `gorm:"column:unique_id;index"` |
| `KubernetesResourceObjectMeta` | `ClusterID` | `cluster_id` | `clusterId` | `gorm:"column:cluster_id"` |

`DeletedAt` uses `gorm.DeletedAt` with `json:"-"` and `gorm:"index"` so soft-delete state stays database-only and omitted on the wire.

## Stored Owner References

`KubernetesResourceObjectMeta.ownerReferences` is stored in the `owner_references` column, so ownership survives a Meshery Server restart ([meshery/meshery#17098](https://github.com/meshery/meshery/issues/17098)). It is nullable, and its three states mean different things:

| Database and wire | Go | Meaning |
|---|---|---|
| `NULL` / `null` or absent | `nil` | Ownership is not known yet, for example a row saved before this column existed. |
| Empty string | pointer to `""` | The resource has no owner. |
| JSON array as a string | pointer to that string | The owners. |

A producer that knows a resource has no owner must send the empty string. Leaving the field out means "not known". A reader must not treat `nil` as "no owner".

`finalizers` and `managedFields` stay `gorm:"-"` and are not stored.

## GORM Embedding Compatibility Note for `meshery/meshsync`

Go does not allow defining methods (`BeforeCreate`, `BeforeSave`, `BeforeDelete`) on type aliases to structs in another package. In `meshery/meshsync/pkg/model/model.go`:

- Plain data-only types (`KubernetesKeyValue`, `KubernetesResourceObjectMeta`, `KubernetesResourceSpec`, `KubernetesResourceStatus`) can be type aliases to the generated `models/v1beta3/kubernetes_resource` structs.
- `KubernetesResource` remains a local wrapper struct embedding the generated struct:

```go
type KubernetesResource struct {
    krmodel.KubernetesResource `gorm:"embedded"`
}
```

With `gorm:"embedded"` (no `embeddedPrefix`), GORM promotes all scalar fields and explicit `column:` tags directly into the `kubernetes_resources` table. Relation tags (`foreignkey:ID;references:id;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;`) on `metadata`, `spec`, and `status` reference the promoted `ID` (`id`) primary key. PR 3 in `meshery/meshsync` should verify `AutoMigrate`, `Create`, and `Preload` against SQLite before removing the hand-written definitions.
