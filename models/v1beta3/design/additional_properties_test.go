package design_test

import (
	"fmt"
	"testing"
)

// A design keeps every key of each component's model metadata when it is
// decoded with patterns.GetPatternFormat and saved, whether it arrives as JSON
// or as YAML. Keys the v1beta2 model metadata schema does not declare
// (styleOverrides, published, source_uri, subCategory in published Meshery
// catalog designs) live in its additionalProperties, which the YAML decode used
// to drop while the JSON decode kept them.
func TestSavingADesignKeepsItsModelMetadata(t *testing.T) {
	fixtures := []string{
		// Published Meshery catalog design "postgreSQL cluster", as stored.
		"catalog_postgresql_cluster.json",
		"legacy_keys_catalog_flowchart.json",
	}
	for _, name := range fixtures {
		for format, in := range designForms(t, name) {
			for _, s := range saves {
				t.Run(fmt.Sprintf("%s/%s/%s", name, format, s.name), func(t *testing.T) {
					p, err := getPatternFormat(string(in))
					if err != nil {
						t.Fatalf("GetPatternFormat: %v", err)
					}
					out, err := s.save(p)
					if err != nil {
						t.Fatalf("save: %v", err)
					}
					assertModelMetadataKept(t, decodeDocument(t, in), decodeDocument(t, out))
				})
			}
		}
	}
}

func assertModelMetadataKept(t *testing.T, in, out map[string]any) {
	t.Helper()
	inComponents, _ := in["components"].([]any)
	outComponents, _ := out["components"].([]any)
	if len(inComponents) == 0 || len(inComponents) != len(outComponents) {
		t.Fatalf("saved %d components from %d", len(outComponents), len(inComponents))
	}
	checked := 0
	for i := range inComponents {
		inMetadata := object(object(inComponents[i], "model"), "metadata")
		outMetadata := object(object(outComponents[i], "model"), "metadata")
		for key, want := range inMetadata {
			checked++
			got, ok := outMetadata[key]
			if !ok {
				t.Errorf("components[%d].model.metadata.%s=%v was not saved", i, key, want)
			} else if !sameValue(want, got) {
				t.Errorf("components[%d].model.metadata.%s=%v was saved as %v", i, key, want, got)
			}
		}
	}
	if checked == 0 {
		t.Fatal("the fixture carries no model metadata")
	}
}
