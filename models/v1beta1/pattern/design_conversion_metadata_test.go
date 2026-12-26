package pattern

import (
	"encoding/json"
	"reflect"
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
)

func TestConvertFromPreservesExistingMetadata(t *testing.T) {
	service := &v1alpha2.Service{
		Name: "nginx", Type: "Deployment", ApiVersion: "apps/v1",
		Namespace:   "web",
		Labels:      map[string]string{"app": "nginx", "override": "service"},
		Annotations: map[string]string{"owner": "platform"},
		Settings: map[string]interface{}{
			"metadata": map[string]interface{}{
				"name": "nginx", "finalizers": []interface{}{"example.com/cleanup"},
				"namespace": "old", "labels": map[string]interface{}{"existing": "keep", "override": "settings"},
				"annotations": map[string]string{"existing": "keep"},
			},
			"spec": map[string]interface{}{"replicas": 2},
		},
		Traits: map[string]interface{}{"meshmap": map[string]interface{}{"meshmodel-metadata": map[string]interface{}{"isNamespaced": true}}},
	}
	source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{"nginx": service}}
	before, err := json.Marshal(source)
	if err != nil {
		t.Fatal(err)
	}
	for i := 0; i < 2; i++ {
		var dest PatternFile
		if err := dest.ConvertFrom(source); err != nil {
			t.Fatal(err)
		}
		metadata := dest.Components[0].Configuration["metadata"].(map[string]interface{})
		expected := map[string]interface{}{
			"name": "nginx", "finalizers": []interface{}{"example.com/cleanup"}, "namespace": "web",
			"labels":      map[string]string{"app": "nginx", "existing": "keep", "override": "service"},
			"annotations": map[string]string{"owner": "platform", "existing": "keep"},
		}
		if !reflect.DeepEqual(metadata, expected) {
			t.Fatalf("metadata = %#v, want %#v", metadata, expected)
		}
		if !dest.Components[0].Metadata.IsNamespaced {
			t.Fatal("isNamespaced was lost")
		}
		legacy := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
		if err := dest.ConvertTo(legacy); err != nil {
			t.Fatal(err)
		}
		for _, converted := range legacy.Services {
			wantMetadata := map[string]interface{}{"name": "nginx", "finalizers": []interface{}{"example.com/cleanup"}}
			if !reflect.DeepEqual(converted.Settings["metadata"], wantMetadata) {
				t.Fatalf("round-trip metadata = %#v, want %#v", converted.Settings["metadata"], wantMetadata)
			}
		}
		metadata["name"] = "changed"
		metadata["labels"].(map[string]string)["app"] = "changed"
		dest.Components[0].Configuration["spec"] = nil
		after, err := json.Marshal(source)
		if err != nil {
			t.Fatal(err)
		}
		if string(before) != string(after) {
			t.Fatalf("source changed: before %s; after %s", before, after)
		}
	}
}
