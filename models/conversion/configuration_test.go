package conversion

import "testing"

func TestCloneConfigurationPreservesTypedContainers(t *testing.T) {
	var nilMap map[string]string
	var nilSlice []string
	source := map[string]interface{}{
		"maps":     []map[string]string{{"app": "nginx"}},
		"nilMap":   nilMap,
		"nilSlice": nilSlice,
		"nilValue": nil,
	}
	clone := CloneConfiguration(source)
	clone["maps"].([]map[string]string)[0]["app"] = "changed"
	if got := source["maps"].([]map[string]string)[0]["app"]; got != "nginx" {
		t.Fatalf("source map was mutated: app = %q", got)
	}
	if got := clone["nilMap"].(map[string]string); got != nil {
		t.Fatalf("typed nil map became %#v", got)
	}
	if got := clone["nilSlice"].([]string); got != nil {
		t.Fatalf("typed nil slice became %#v", got)
	}
	if got, exists := clone["nilValue"]; !exists || got != nil {
		t.Fatalf("nil entry was changed: value = %#v, exists = %t", got, exists)
	}
	if got := CloneConfiguration(nil); got != nil {
		t.Fatalf("nil configuration became %#v", got)
	}
}
