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
		{name: "vertical tab only (U+000B)", description: strings.Repeat("\v", 25), valid: false},
		{name: "next line only (U+0085)", description: strings.Repeat("\u0085", 25), valid: false},
		{name: "nbsp only (U+00A0)", description: strings.Repeat("\u00a0", 25), valid: false},
		{name: "ogham space only (U+1680)", description: strings.Repeat("\u1680", 25), valid: false},
		{name: "en quad only (U+2000)", description: strings.Repeat("\u2000", 25), valid: false},
		{name: "em quad only (U+2001)", description: strings.Repeat("\u2001", 25), valid: false},
		{name: "en space only (U+2002)", description: strings.Repeat("\u2002", 25), valid: false},
		{name: "em space only (U+2003)", description: strings.Repeat("\u2003", 25), valid: false},
		{name: "three-per-em space only (U+2004)", description: strings.Repeat("\u2004", 25), valid: false},
		{name: "four-per-em space only (U+2005)", description: strings.Repeat("\u2005", 25), valid: false},
		{name: "six-per-em space only (U+2006)", description: strings.Repeat("\u2006", 25), valid: false},
		{name: "figure space only (U+2007)", description: strings.Repeat("\u2007", 25), valid: false},
		{name: "punctuation space only (U+2008)", description: strings.Repeat("\u2008", 25), valid: false},
		{name: "thin space only (U+2009)", description: strings.Repeat("\u2009", 25), valid: false},
		{name: "hair space only (U+200A)", description: strings.Repeat("\u200a", 25), valid: false},
		{name: "line separator only (U+2028)", description: strings.Repeat("\u2028", 25), valid: false},
		{name: "paragraph separator only (U+2029)", description: strings.Repeat("\u2029", 25), valid: false},
		{name: "narrow nbsp only (U+202F)", description: strings.Repeat("\u202f", 25), valid: false},
		{name: "medium mathematical space only (U+205F)", description: strings.Repeat("\u205f", 25), valid: false},
		{name: "ideographic space only (U+3000)", description: strings.Repeat("\u3000", 25), valid: false},
		{name: "bom only (U+FEFF)", description: strings.Repeat("\ufeff", 25), valid: false},
		{name: "mixed unicode whitespace", description: " \t\n\v\f\r\u0085\u00a0\u1680\u2000\u2005\u200a\u2028\u2029\u202f\u205f\u3000\ufeff   ", valid: false},
		{name: "too short", description: "asd", valid: false},
		{name: "below minimum", description: "A useful descriptio", valid: false},
		{name: "minimum length", description: "A useful description", valid: true},
		{name: "meaningful", description: "This design deploys a resilient service mesh.", valid: true},
		{name: "meaningful with nbsp padding", description: strings.Repeat("\u00a0", 5) + "Valid catalog description", valid: true},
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
