package validation

import (
	"maps"
	"slices"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

func TestCatalogDesignAuthorExcludesAccountFields(t *testing.T) {
	doc := loadSpec(t, "schemas/constructs/v1beta3/design/api.yml")
	catalog := doc.Paths.Find("/api/catalog/content/{type}").Get
	schema := catalog.Responses.Status(200).Value.Content.Get("application/json").Schema.Value
	author := map[string]any{
		"id":        sampleUUID,
		"firstName": "Ada",
		"lastName":  "Lovelace",
		"avatarUrl": "https://example.com/avatar.png",
	}
	page := map[string]any{
		"patterns": []any{map[string]any{"organizationId": sampleUUID, "user": author}},
	}
	if err := schema.VisitJSON(page, openapi3.VisitAsResponse()); err != nil {
		t.Fatalf("public catalog response failed validation: %v", err)
	}

	authorSchema := schema.Properties["patterns"].Value.Items.Value.Properties["user"].Value
	if names := slices.Sorted(maps.Keys(authorSchema.Properties)); !slices.Equal(names, []string{"avatarUrl", "firstName", "id", "lastName"}) {
		t.Errorf("public catalog author fields = %v", names)
	}

	for field, value := range map[string]any{
		"email":       "ada@example.com",
		"userId":      "legacy-id",
		"provider":    "local",
		"preferences": map[string]any{},
		"internal":    true,
	} {
		t.Run(field, func(t *testing.T) {
			author[field] = value
			defer delete(author, field)
			if err := schema.VisitJSON(page, openapi3.VisitAsResponse()); err == nil {
				t.Errorf("public catalog response accepted extra author field %q", field)
			}
		})
	}
}

func TestAuthenticatedDesignAuthorKeepsUserContract(t *testing.T) {
	doc := loadSpec(t, "schemas/constructs/v1beta3/design/api.yml")
	design := doc.Paths.Find("/api/content/patterns/{designId}").Get
	schema := design.Responses.Status(200).Value.Content.Get("application/json").Schema.Value
	const timestamp = "2026-01-02T03:04:05Z"
	author := map[string]any{
		"id":            sampleUUID,
		"userId":        "legacy-id",
		"provider":      "local",
		"email":         "ada@example.com",
		"firstName":     "Ada",
		"status":        "active",
		"createdAt":     timestamp,
		"updatedAt":     timestamp,
		"lastLoginTime": timestamp,
		"deletedAt":     timestamp,
	}
	pattern := map[string]any{"organizationId": sampleUUID, "user": author}
	if err := schema.VisitJSON(pattern, openapi3.VisitAsResponse()); err != nil {
		t.Fatalf("authenticated design with a full author failed validation: %v", err)
	}

	delete(author, "email")
	if err := schema.VisitJSON(pattern, openapi3.VisitAsResponse()); err == nil {
		t.Error("authenticated author should require email")
	}
}
