package validation

import (
	"fmt"
	"path/filepath"
	"strings"

	"github.com/getkin/kin-openapi/openapi3"
)

// --- Rule 54: Soft-delete (deletedAt / deleted_at) must use core.NullTime ---
//
// Newly authored constructs with soft-delete support must map deletedAt /
// deleted_at to core.NullTime (or gorm.DeletedAt when strictly DB-only with
// json:"-"), rather than leaving it unannotated (*time.Time / *string) or
// introducing sql.NullTime (core.SqlNullTime).
//
// Existing legacy entities that predate this rule are deferred until their
// next API-version bump per docs/schema-review-checklist.md and
// docs/soft-delete-contract.md.

var deferredSoftDeletePrefixes = []string{
	"schemas/constructs/v1beta1/connection/",
	"schemas/constructs/v1beta2/connection/",
	"schemas/constructs/v1beta3/connection/",
	"schemas/constructs/v1beta3/event/",
	"schemas/constructs/v1beta1/organization/",
	"schemas/constructs/v1beta2/organization/",
	"schemas/constructs/v1beta1/subscription/",
	"schemas/constructs/v1beta2/subscription/",
	"schemas/constructs/v1beta3/subscription/",
}

var allowedSoftDeleteGoTypes = map[string]bool{
	"core.NullTime":     true,
	"NullTime":          true,
	"meshcore.NullTime": true,
	"core.DeletedAt":    true,
	"DeletedAt":         true,
	"gorm.DeletedAt":    true,
}

var canonicalCoreSoftDeleteRefs = []string{
	"/core/api.yml#/components/schemas/deleted_at",
	"/core/api.yml#/components/schemas/nullTime",
	"/core/api.yml#/components/schemas/NullTime",
	"/core/api.yml#/components/schemas/DeletedAt",
}

func isDeferredSoftDeleteFile(filePath string) bool {
	norm := filepath.ToSlash(filePath)
	for _, prefix := range deferredSoftDeletePrefixes {
		if strings.HasPrefix(norm, prefix) || strings.Contains(norm, "/"+prefix) {
			return true
		}
	}
	return false
}

func isSoftDeletePropName(propName string) bool {
	return propName == "deletedAt" || propName == "deleted_at"
}

func isCanonicalCoreSoftDeleteRef(filePath, ref string) bool {
	normRef := filepath.ToSlash(ref)
	for _, suffix := range canonicalCoreSoftDeleteRefs {
		if strings.HasSuffix(normRef, suffix) {
			return true
		}
	}
	normFile := filepath.ToSlash(filePath)
	if (strings.HasPrefix(normFile, "schemas/constructs/v1beta3/academy/") ||
		strings.Contains(normFile, "/schemas/constructs/v1beta3/academy/")) &&
		normRef == "./api.yml#/components/schemas/AcademyCurriculaDeletedAt" {
		return true
	}
	return false
}

func extractJSONTagFromRaw(raw map[string]any) string {
	if raw == nil {
		return ""
	}
	extra, ok := raw["x-oapi-codegen-extra-tags"].(map[string]any)
	if !ok || extra == nil {
		return ""
	}
	jsonTag, _ := extra["json"].(string)
	return strings.TrimSpace(jsonTag)
}

func extractJSONTagFromExtensions(ext map[string]any) string {
	if ext == nil {
		return ""
	}
	extra, ok := ext["x-oapi-codegen-extra-tags"].(map[string]any)
	if !ok || extra == nil {
		return ""
	}
	jsonTag, _ := extra["json"].(string)
	return strings.TrimSpace(jsonTag)
}

func validateSoftDeleteProperty(filePath, scope, propName, goType, ref, jsonTag string) []Violation {
	if isDeferredSoftDeleteFile(filePath) || !isSoftDeletePropName(propName) {
		return nil
	}

	if goType != "" {
		baseType := strings.TrimPrefix(strings.TrimSpace(goType), "*")
		if baseType == "gorm.DeletedAt" {
			if jsonTag != "-" {
				return []Violation{{
					File: filePath,
					Message: fmt.Sprintf(
						`%s — property %q uses gorm.DeletedAt without x-oapi-codegen-extra-tags.json: "-"; gorm.DeletedAt is only permitted for DB-only fields omitted from the wire. See docs/soft-delete-contract.md.`,
						scope, propName,
					),
					Severity:   SeverityBlocking,
					RuleNumber: 54,
				}}
			}
			return nil
		}
		if allowedSoftDeleteGoTypes[baseType] {
			return nil
		}
		return []Violation{{
			File: filePath,
			Message: fmt.Sprintf(
				`%s — property %q uses x-go-type %q; newly authored soft-delete fields must use core.NullTime (or gorm.DeletedAt with json:"-" when DB-only). See docs/soft-delete-contract.md.`,
				scope, propName, goType,
			),
			Severity:   SeverityBlocking,
			RuleNumber: 54,
		}}
	}

	if ref != "" {
		if isCanonicalCoreSoftDeleteRef(filePath, ref) {
			return nil
		}
		return []Violation{{
			File: filePath,
			Message: fmt.Sprintf(
				`%s — property %q references %q without a core.NullTime Go type; newly authored soft-delete fields must reference core's deleted_at/nullTime or set x-go-type: core.NullTime. See docs/soft-delete-contract.md.`,
				scope, propName, ref,
			),
			Severity:   SeverityBlocking,
			RuleNumber: 54,
		}}
	}

	return []Violation{{
		File: filePath,
		Message: fmt.Sprintf(
			`%s — property %q is missing x-go-type: core.NullTime (or a $ref to core's deleted_at/nullTime); unannotated date-time/string fields generate *time.Time or *string. See docs/soft-delete-contract.md.`,
			scope, propName,
		),
		Severity:   SeverityBlocking,
		RuleNumber: 54,
	}}
}

func checkRule54ForEntity(filePath string, entity *entitySchema, _ AuditOptions) []Violation {
	if entity == nil || entity.raw == nil || isDeferredSoftDeleteFile(filePath) {
		return nil
	}
	var out []Violation
	walkEntitySoftDelete(filePath, "Entity schema", entity.raw, &out)
	return out
}

func walkEntitySoftDelete(filePath, scope string, rawNode map[string]any, out *[]Violation) {
	if rawNode == nil {
		return
	}

	if rawProps, ok := rawNode["properties"].(map[string]any); ok {
		for propName, v := range rawProps {
			propMap, ok := v.(map[string]any)
			if !ok || propMap == nil {
				continue
			}
			propScope := fmt.Sprintf("%s.%s", scope, propName)
			if isSoftDeletePropName(propName) {
				goType, _ := propMap["x-go-type"].(string)
				ref, _ := propMap["$ref"].(string)
				jsonTag := extractJSONTagFromRaw(propMap)
				*out = append(*out, validateSoftDeleteProperty(filePath, scope, propName, goType, ref, jsonTag)...)
			}
			walkEntitySoftDelete(filePath, propScope, propMap, out)
		}
	}

	for _, combiner := range []string{"allOf", "oneOf", "anyOf"} {
		if items, ok := rawNode[combiner].([]any); ok {
			for i, item := range items {
				if subMap, ok := item.(map[string]any); ok && subMap != nil {
					walkEntitySoftDelete(filePath, fmt.Sprintf("%s.%s[%d]", scope, combiner, i), subMap, out)
				}
			}
		}
	}

	if itemsMap, ok := rawNode["items"].(map[string]any); ok && itemsMap != nil {
		walkEntitySoftDelete(filePath, scope+".items", itemsMap, out)
	}
	if addPropsMap, ok := rawNode["additionalProperties"].(map[string]any); ok && addPropsMap != nil {
		walkEntitySoftDelete(filePath, scope+".additionalProperties", addPropsMap, out)
	}
}

func checkRule54ForAPI(filePath string, doc *openapi3.T, _ AuditOptions) []Violation {
	if doc == nil || doc.Components == nil || doc.Components.Schemas == nil || isDeferredSoftDeleteFile(filePath) {
		return nil
	}
	var out []Violation
	visited := make(map[*openapi3.Schema]bool)
	for schemaName, schemaRef := range doc.Components.Schemas {
		if schemaRef == nil || schemaRef.Value == nil {
			continue
		}
		walkAPISoftDelete(filePath, fmt.Sprintf("Schema %q", schemaName), schemaRef.Value, visited, &out)
	}
	return out
}

func walkAPISoftDelete(filePath, scope string, schema *openapi3.Schema, visited map[*openapi3.Schema]bool, out *[]Violation) {
	if schema == nil || visited[schema] {
		return
	}
	visited[schema] = true

	for propName, propRef := range schema.Properties {
		if propRef == nil {
			continue
		}
		if isSoftDeletePropName(propName) {
			var goType, jsonTag string
			if propRef.Value != nil {
				if propRef.Value.Extensions != nil {
					goType, _ = propRef.Value.Extensions["x-go-type"].(string)
					jsonTag = extractJSONTagFromExtensions(propRef.Value.Extensions)
				}
			}
			// For local $refs (#/components/schemas/...), kin-openapi resolves
			// propRef.Value to the target schema. Only pass propRef.Ref when
			// goType is empty so canonical external core refs still work while
			// local unannotated refs (e.g. #/components/schemas/NullTime without
			// x-go-type) are rejected instead of passing by schema name.
			*out = append(*out, validateSoftDeleteProperty(filePath, scope, propName, goType, propRef.Ref, jsonTag)...)
		}
		if propRef.Value != nil {
			walkAPISoftDelete(filePath, fmt.Sprintf("%s.%s", scope, propName), propRef.Value, visited, out)
		}
	}

	for i, sub := range schema.AllOf {
		if sub != nil && sub.Value != nil {
			walkAPISoftDelete(filePath, fmt.Sprintf("%s.allOf[%d]", scope, i), sub.Value, visited, out)
		}
	}
	for i, sub := range schema.OneOf {
		if sub != nil && sub.Value != nil {
			walkAPISoftDelete(filePath, fmt.Sprintf("%s.oneOf[%d]", scope, i), sub.Value, visited, out)
		}
	}
	for i, sub := range schema.AnyOf {
		if sub != nil && sub.Value != nil {
			walkAPISoftDelete(filePath, fmt.Sprintf("%s.anyOf[%d]", scope, i), sub.Value, visited, out)
		}
	}
	if schema.Items != nil && schema.Items.Value != nil {
		walkAPISoftDelete(filePath, scope+".items", schema.Items.Value, visited, out)
	}
	if schema.AdditionalProperties.Schema != nil && schema.AdditionalProperties.Schema.Value != nil {
		walkAPISoftDelete(filePath, scope+".additionalProperties", schema.AdditionalProperties.Schema.Value, visited, out)
	}
}
