# Soft Delete Contract (`DeletedAt`)

This document defines the canonical soft-delete contract for Meshery schemas, explains how `core.NullTime` works with Gobuffalo Pop and GORM, and provides a migration guide for downstream consumers moving off `sql.NullTime`.

## Canonical Schema Pattern

When a database-backed construct supports soft delete, its OpenAPI schema must:

1. Declare `deletedAt` (camelCase on the wire for newly authored API versions) with `type: string`, `format: date-time`, `nullable: true`.
2. Map the Go field to `core.NullTime` (or `core.DeletedAt`, which is a type alias for `core.NullTime`), never leaving it unannotated (which generates `*time.Time` or `*string`) and never introducing `sql.NullTime` (`core.SqlNullTime`) on new constructs.
3. Map the database column via `x-oapi-codegen-extra-tags.db: deleted_at` and set the JSON tag explicitly:
   - On **value-type `core.NullTime`** (when `x-go-type-skip-optional-pointer: true` is set), Go's `encoding/json` does **not** omit an invalid (`Valid: false`) struct even with `,omitempty`; `NullTime.MarshalJSON` runs and serializes `"deletedAt": null`.
   - If the wire contract requires **omitting the `"deletedAt"` key** when null/active, omit `x-go-type-skip-optional-pointer: true` so codegen emits `*core.NullTime` (a `nil` pointer is omitted by `json:"deletedAt,omitempty"`).

Preferred ways to declare `deletedAt` in OpenAPI YAML:

```yaml
# Option 1 (recommended when nullable: true is required in OpenAPI validation):
# Inline declaration with explicit core.NullTime Go type
deletedAt:
  type: string
  format: date-time
  nullable: true
  description: Timestamp when the resource was soft-deleted (null while active).
  x-go-type: core.NullTime
  x-go-type-import:
    path: github.com/meshery/schemas/models/core
    name: core
  x-go-type-skip-optional-pointer: true
  x-oapi-codegen-extra-tags:
    db: deleted_at
    json: "deletedAt"

# Option 2: Reference the shared core schema (emits value core.NullTime;
# note that v1alpha1/core/api.yml deleted_at does not currently set nullable: true
# and OpenAPI 3.0 ignores sibling keywords next to $ref, so OpenAPI validators
# will reject `null` on wire payloads using this ref unless nullable: true is
# added to the shared core schema)
deletedAt:
  $ref: "../../v1alpha1/core/api.yml#/components/schemas/deleted_at"
  x-oapi-codegen-extra-tags:
    db: deleted_at
    json: "deletedAt"
```

### Database-Only GORM Exception

Constructs whose soft-delete state is persisted in SQL via GORM hooks/queries and intentionally omitted from the HTTP/NATS wire contract (for example `v1beta3/kubernetes_resource`, see [`docs/kubernetes-resource-contract.md`](kubernetes-resource-contract.md)) must use `gorm.DeletedAt` **with** `json: "-"`:

```yaml
deletedAt:
  type: string
  format: date-time
  nullable: true
  x-go-type: gorm.DeletedAt
  x-go-type-import:
    path: gorm.io/gorm
  x-go-type-skip-optional-pointer: true
  x-oapi-codegen-extra-tags:
    gorm: "index"
    json: "-"
```

## Identifying Soft-Delete Support

A construct requires soft-delete support when all of the following hold:

1. **Database-backed:** Its persisted model carries `db:` (Pop) or `gorm:` tags mapped to a SQL table.
2. **Has `deleted_at` column:** The database schema defines a nullable `deleted_at` timestamp column.
3. **Soft-delete DAO semantics:** Reads filter active rows with `WHERE deleted_at IS NULL` (or deleted rows with `WHERE deleted_at IS NOT NULL`), and deletes execute `UPDATE <table> SET deleted_at = NOW() WHERE id = ?`.

## `core.NullTime` Compatibility with Gobuffalo Pop and GORM

`core.NullTime` (`models/core/datatype_null_time.go`) is a drop-in `database/sql` driver replacement for `sql.NullTime` with proper JSON and YAML support:

- **`sql.Scanner` (`Scan(any) error`):** Accepts `time.Time`, `string`, `[]byte`, and `nil`. String and byte values are parsed across standard RFC3339/RFC3339Nano and SQLite `DATETIME(...)` layouts; `nil` or unparseable values reset `Time = time.Time{}, Valid = false`.
- **`driver.Valuer` (`Value() (driver.Value, error)`):** Returns `nil, nil` when `!nt.Valid` (storing SQL `NULL`), and `nt.Time, nil` when `nt.Valid`.
- **JSON & YAML:** `MarshalJSON` emits an RFC3339 timestamp string when `Valid` is `true` and JSON `null` when `Valid` is `false`. `UnmarshalJSON` accepts RFC3339 strings, `null`, and legacy `sql.NullTime` object payloads (`{"Time":"...","Valid":true}`).

**ORM-specific behavior:**

- **Gobuffalo Pop:** Because `core.NullTime` implements `sql.Scanner` and `driver.Valuer` with the same `Time` (`time.Time`) and `Valid` (`bool`) fields as `sql.NullTime`, Pop query builders, `Where("deleted_at IS NULL")`, `Create`, `Update`, and `Find` work as a drop-in replacement without query-layer changes.
- **GORM:** `core.NullTime` works for column reads and writes via `Scan` / `Value`, but it does **not** register GORM's automatic soft-delete `Query` / `Delete` clauses (`gorm.DeletedAt` does). GORM consumers using `core.NullTime` must explicitly add `Where("deleted_at IS NULL")` on queries and perform `UPDATE ... SET deleted_at = ?` writes instead of calling `db.Delete(&row)` (which would hard-delete the row). For DB-only models where GORM's automatic soft-delete clauses are required and `deletedAt` is not on the wire, use `gorm.DeletedAt` with `json:"-"`.

## Migration Guide: `sql.NullTime` to `core.NullTime`

When migrating a downstream entity (for example in `meshery-cloud` or `meshery`) from `sql.NullTime` to a `meshery/schemas` struct:

| Concern | `sql.NullTime` | `core.NullTime` |
|---|---|---|
| Struct fields | `Time time.Time`, `Valid bool` | `Time time.Time`, `Valid bool` |
| Construct valid value | `sql.NullTime{Time: now, Valid: true}` | `core.NewTime(now)` or `core.NullTime{Time: now, Valid: true}` |
| Check if deleted | `row.DeletedAt.Valid` | `row.DeletedAt.Valid` |
| DB `Scan` / `Value` | Standard library | Identical SQL behavior + SQLite text timestamp parsing |
| JSON wire output | `{"Time":"2026-01-01T00:00:00Z","Valid":true}` | `"2026-01-01T00:00:00Z"` or `null` |

Follow a **reader-first** rollout order so mixed-version deployments never fail JSON decoding:

1. **Deploy `core.NullTime` readers everywhere first:** `core.NullTime.UnmarshalJSON` accepts both legacy `{"Time":..., "Valid":...}` objects and RFC3339 timestamp strings, whereas an older `sql.NullTime` reader **rejects** RFC3339 strings. Keep writers emitting the legacy object format (or gate the RFC3339 format behind an API-version bump) until all readers are upgraded.
2. **Switch writers to `core.NullTime`:** Replace the local struct's `DeletedAt sql.NullTime` field with the generated `meshery/schemas` struct (or `core.NullTime`).
3. **Update API/UI consumers:** Update any JSON assertions or UI/API consumers that previously expected `{"Time": "...", "Valid": bool}` to read the RFC3339 timestamp string or `null`.

## Enforcement and Deferred Legacy Entities

`validate-schemas` (Rule 54) enforces `core.NullTime` (or `gorm.DeletedAt` with `json:"-"` when DB-only) on `deletedAt` / `deleted_at` properties for **newly authored constructs**, including nested object properties, array items, and `allOf`/`oneOf`/`anyOf` compositions.

Per [`docs/schema-review-checklist.md`](schema-review-checklist.md#intentional-design-decisions-do-not-flag), existing entities that predate this rule are intentionally left untouched until their next API-version bump to avoid breaking downstream Pop/GORM and wire contracts mid-version:

- **`core.SqlNullTime` (`sql.NullTime`):** `v1beta1/organization`, `v1beta2/organization` (`NullableTime`), `v1beta1/subscription`, `v1beta2/subscription`, `v1beta3/subscription`
- **`*time.Time` (unannotated `date-time`):** `v1beta2/connection`, `v1beta3/connection`, `v1beta3/event`
- **`*string` (unannotated `string`):** `v1beta1/connection`
