package validation

import (
	"path/filepath"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

func TestCatalogDescriptionsRequireMeaningfulText(t *testing.T) {
	tests := []struct {
		name        string
		description string
		valid       bool
	}{
		{name: "empty", description: "", valid: false},
		{name: "whitespace only", description: strings.Repeat(" ", 25), valid: false},
		{name: "too short", description: "asd", valid: false},
		{name: "below minimum", description: "A useful descriptio", valid: false},
		{name: "minimum length", description: "A useful description", valid: true},
		{name: "meaningful", description: "This design deploys a resilient service mesh.", valid: true},
	}
	schemas := []struct {
		path     string
		property string
	}{
		{"schemas/constructs/v1alpha1/catalog_data.yaml", "pattern_info"},
		{"schemas/constructs/v1alpha2/catalog/catalog.yaml", "patternInfo"},
		{"schemas/constructs/v1beta1/catalog/catalog.yaml", "patternInfo"},
		{"schemas/constructs/v1beta2/catalog/catalog.yaml", "patternInfo"},
	}

	for _, schemaCase := range schemas {
		t.Run(schemaCase.path, func(t *testing.T) {
			schema := catalogDescriptionSchema(t, schemaCase.path, schemaCase.property)
			for _, testCase := range tests {
				t.Run(testCase.name, func(t *testing.T) {
					err := schema.VisitJSON(testCase.description)
					if testCase.valid && err != nil {
						t.Errorf("description %q rejected: %v", testCase.description, err)
					}
					if !testCase.valid && err == nil {
						t.Errorf("description %q was accepted", testCase.description)
					}
				})
			}
		})
	}
}

func catalogDescriptionSchema(t *testing.T, path, propertyName string) *openapi3.Schema {
	t.Helper()
	entity, err := loadEntitySchema(filepath.Join(repoRootDir(t), path))
	if err != nil {
		t.Fatalf("load %s: %v", path, err)
	}
	property := entity.Properties[propertyName]
	if property == nil {
		t.Fatalf("%s does not define %s", path, propertyName)
	}
	if property.Type != "string" {
		t.Fatalf("%s %s type = %q, want string", path, propertyName, property.Type)
	}
	if property.MinLength == nil {
		t.Fatalf("%s %s must define minLength", path, propertyName)
	}

	return &openapi3.Schema{
		Type:      &openapi3.Types{"string"},
		MinLength: uint64(*property.MinLength),
		Pattern:   property.Pattern,
	}
}
