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

var allowedSoftDeleteRefSuffixes = []string{
	"#/components/schemas/deleted_at",
	"#/components/schemas/nullTime",
	"#/components/schemas/NullTime",
	"#/components/schemas/DeletedAt",
	// v1beta3/academy aliases core.DeletedAt (= core.NullTime) as AcademyCurriculaDeletedAt.
	"#/components/schemas/AcademyCurriculaDeletedAt",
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

func validateSoftDeleteProperty(filePath, scope, propName, goType, ref string) []Violation {
	if isDeferredSoftDeleteFile(filePath) || !isSoftDeletePropName(propName) {
		return nil
	}

	if goType != "" {
		baseType := strings.TrimPrefix(strings.TrimSpace(goType), "*")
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
		for _, suffix := range allowedSoftDeleteRefSuffixes {
			if strings.HasSuffix(ref, suffix) {
				return nil
			}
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
	if entity == nil || entity.Properties == nil || isDeferredSoftDeleteFile(filePath) {
		return nil
	}
	var out []Violation
	for propName := range entity.Properties {
		if !isSoftDeletePropName(propName) {
			continue
		}
		raw := entityRawProp(entity, propName)
		if raw == nil {
			continue
		}
		goType, _ := raw["x-go-type"].(string)
		ref, _ := raw["$ref"].(string)
		out = append(out, validateSoftDeleteProperty(filePath, "Entity schema", propName, goType, ref)...)
	}
	return out
}

func checkRule54ForAPI(filePath string, doc *openapi3.T, _ AuditOptions) []Violation {
	if doc == nil || doc.Components == nil || doc.Components.Schemas == nil || isDeferredSoftDeleteFile(filePath) {
		return nil
	}
	var out []Violation
	for schemaName, schemaRef := range doc.Components.Schemas {
		if schemaRef == nil || schemaRef.Value == nil || schemaRef.Value.Properties == nil {
			continue
		}
		for propName, propRef := range schemaRef.Value.Properties {
			if !isSoftDeletePropName(propName) || propRef == nil {
				continue
			}
			var goType string
			if propRef.Value != nil && propRef.Value.Extensions != nil {
				goType, _ = propRef.Value.Extensions["x-go-type"].(string)
			}
			scope := fmt.Sprintf("Schema %q", schemaName)
			out = append(out, validateSoftDeleteProperty(filePath, scope, propName, goType, propRef.Ref)...)
		}
	}
	return out
}
