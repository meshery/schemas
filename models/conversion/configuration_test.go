package conversion

import (
	"testing"

	"k8s.io/apimachinery/pkg/api/resource"
)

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

func TestCloneConfigurationCopiesDecimalQuantity(t *testing.T) {
	const original = "1500m"
	quantity := resource.MustParse(original)
	quantity.ToDec()
	source := map[string]interface{}{"cpu": &quantity}

	copied := CloneConfiguration(source)["cpu"].(*resource.Quantity)
	copied.Add(resource.MustParse("250m"))

	if quantity.Cmp(resource.MustParse(original)) != 0 {
		t.Fatalf("source quantity changed: got %s, want %s", quantity.AsDec(), original)
	}
	if copied.Cmp(resource.MustParse("1750m")) != 0 {
		t.Fatalf("copied quantity = %s, want 1750m", copied.String())
	}
}
