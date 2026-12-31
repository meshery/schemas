package pattern

import (
	"encoding/json"
	"reflect"
	"strings"
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
)

type typedConfiguration struct {
	Env map[string]string
}

type typedConfigurationPointer *typedConfiguration

func nestedConfiguration() map[string]interface{} {
	return map[string]interface{}{
		"metadata": map[string]interface{}{
			"name": "nginx", "finalizers": []interface{}{"example.com/cleanup"},
			"namespace": "old", "labels": map[string]interface{}{"existing": "keep", "override": "settings"},
			"annotations": map[string]string{"existing": "keep"},
		},
		"spec": map[string]interface{}{
			"replicas": 2,
			"containers": []map[string]interface{}{{
				"ports": []int{80},
				"env":   map[string]string{"name": "nginx"},
			}},
			"typed":      [1]typedConfigurationPointer{{Env: map[string]string{"name": "nginx"}}},
			"nilMap":     map[string]string(nil),
			"nilSlice":   []string(nil),
			"emptyMap":   map[string]string{},
			"emptySlice": []string{},
		},
	}
}

func mutateNestedConfiguration(configuration map[string]interface{}) {
	metadata := configuration["metadata"].(map[string]interface{})
	metadata["finalizers"].([]interface{})[0] = "changed"
	spec := configuration["spec"].(map[string]interface{})
	spec["replicas"] = 3
	container := spec["containers"].([]map[string]interface{})[0]
	container["ports"].([]int)[0] = 443
	container["env"].(map[string]string)["name"] = "changed"
	spec["typed"].([1]typedConfigurationPointer)[0].Env["name"] = "changed"
}

func TestConvertFromPreservesExistingMetadata(t *testing.T) {
	service := &v1alpha2.Service{
		Name: "nginx", Type: "Deployment", ApiVersion: "apps/v1",
		Namespace:   "web",
		Labels:      map[string]string{"app": "nginx", "override": "service"},
		Annotations: map[string]string{"owner": "platform"},
		Settings:    nestedConfiguration(),
		DependsOn:   []string{"db"},
		Traits: map[string]interface{}{"meshmap": map[string]interface{}{
			"meshmodel-metadata": map[string]interface{}{"isNamespaced": true},
			"whiteboardData":     map[string]interface{}{"notes": []string{"original"}},
			"fieldRefData":       []interface{}{map[string]interface{}{"path": "spec.name"}},
		}},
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
			"labels":      map[string]interface{}{"app": "nginx", "existing": "keep", "override": "service"},
			"annotations": map[string]interface{}{"owner": "platform", "existing": "keep"},
		}
		if !reflect.DeepEqual(metadata, expected) {
			t.Fatalf("metadata = %#v, want %#v", metadata, expected)
		}
		if got, want := dest.Components[0].Configuration["spec"], nestedConfiguration()["spec"]; !reflect.DeepEqual(got, want) {
			t.Fatalf("spec = %#v, want %#v", got, want)
		}
		if !dest.Components[0].Metadata.IsNamespaced {
			t.Fatal("isNamespaced was lost")
		}
		legacy := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
		if err := dest.ConvertTo(legacy); err != nil {
			t.Fatal(err)
		}
		if len(legacy.Services) != 1 {
			t.Fatalf("exported %d services, want 1", len(legacy.Services))
		}
		wantTraits := map[string]interface{}{
			"dependsOn":      []string{"db"},
			"whiteboardData": map[string]interface{}{"notes": []string{"original"}},
			"fieldRefData":   []interface{}{map[string]interface{}{"path": "spec.name"}},
		}
		for _, converted := range legacy.Services {
			if converted.Name != "nginx" || converted.Namespace != "web" {
				t.Fatalf("exported name and namespace = %q, %q, want nginx, web", converted.Name, converted.Namespace)
			}
			if want := map[string]string{"app": "nginx", "existing": "keep", "override": "service"}; !reflect.DeepEqual(converted.Labels, want) {
				t.Errorf("exported labels = %#v, want %#v", converted.Labels, want)
			}
			if want := map[string]string{"owner": "platform", "existing": "keep"}; !reflect.DeepEqual(converted.Annotations, want) {
				t.Errorf("exported annotations = %#v, want %#v", converted.Annotations, want)
			}
			wantMetadata := map[string]interface{}{"name": "nginx", "finalizers": []interface{}{"example.com/cleanup"}}
			if !reflect.DeepEqual(converted.Settings["metadata"], wantMetadata) {
				t.Fatalf("round-trip metadata = %#v, want %#v", converted.Settings["metadata"], wantMetadata)
			}
			meshmap := converted.Traits["meshmap"].(map[string]interface{})
			exportedTraits := map[string]interface{}{
				"dependsOn":      converted.DependsOn,
				"whiteboardData": meshmap["whiteboardData"],
				"fieldRefData":   meshmap["fieldRefData"],
			}
			if !reflect.DeepEqual(exportedTraits, wantTraits) {
				t.Fatalf("exported traits = %#v, want %#v", exportedTraits, wantTraits)
			}
			converted.DependsOn[0] = "exported dependency"
			meshmap["whiteboardData"].(map[string]interface{})["notes"].([]string)[0] = "exported note"
			meshmap["fieldRefData"].([]interface{})[0].(map[string]interface{})["path"] = "exported path"
		}
		metadata["name"] = "changed"
		metadata["labels"].(map[string]interface{})["app"] = "changed"
		metadata["annotations"].(map[string]interface{})["owner"] = "changed"
		mutateNestedConfiguration(dest.Components[0].Configuration)
		dest.Components[0].Configuration["spec"] = nil
		traits := dest.Components[0].Metadata.AdditionalProperties
		for name, want := range wantTraits {
			if got := traits[name]; !reflect.DeepEqual(got, want) {
				t.Errorf("component %s after export mutation = %#v, want %#v", name, got, want)
			}
		}
		traits["dependsOn"].([]string)[0] = "changed"
		traits["whiteboardData"].(map[string]interface{})["notes"].([]string)[0] = "changed"
		traits["fieldRefData"].([]interface{})[0].(map[string]interface{})["path"] = "changed"
		after, err := json.Marshal(source)
		if err != nil {
			t.Fatal(err)
		}
		if string(before) != string(after) {
			t.Fatalf("source changed: before %s; after %s", before, after)
		}
	}
}

func TestConvertToCopiesNestedConfiguration(t *testing.T) {
	source := decodeDesign(t, `{"components":[{}]}`)
	source.Components[0].Configuration = nestedConfiguration()
	service, err := convertDesign(t, source)
	if err != nil {
		t.Fatal(err)
	}
	want := nestedConfiguration()
	metadata := want["metadata"].(map[string]interface{})
	delete(metadata, "labels")
	delete(metadata, "annotations")
	delete(metadata, "namespace")
	if !reflect.DeepEqual(service.Settings, want) {
		t.Fatalf("settings = %#v, want %#v", service.Settings, want)
	}
	mutateNestedConfiguration(service.Settings)
	service.Labels["existing"] = "changed"
	service.Annotations["existing"] = "changed"
	if got, want := source.Components[0].Configuration, nestedConfiguration(); !reflect.DeepEqual(got, want) {
		t.Fatalf("source configuration = %#v, want %#v", got, want)
	}
}

func TestConvertFromPreservesSettingsOnlyMetadata(t *testing.T) {
	source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
		"nginx": {
			Settings: nestedConfiguration(),
			Traits:   map[string]interface{}{"meshmap": map[string]interface{}{}},
		},
	}}
	var dest PatternFile
	if err := dest.ConvertFrom(source); err != nil {
		t.Fatal(err)
	}
	if got, want := dest.Components[0].Configuration, nestedConfiguration(); !reflect.DeepEqual(got, want) {
		t.Fatalf("configuration = %#v, want %#v", got, want)
	}
	service, err := convertDesign(t, &dest)
	if err != nil {
		t.Fatal(err)
	}
	if want := map[string]string{"existing": "keep", "override": "settings"}; !reflect.DeepEqual(service.Labels, want) {
		t.Errorf("labels = %v, want %v", service.Labels, want)
	}
	if want := map[string]string{"existing": "keep"}; !reflect.DeepEqual(service.Annotations, want) {
		t.Errorf("annotations = %v, want %v", service.Annotations, want)
	}
	if service.Namespace != "old" {
		t.Errorf("namespace = %q, want old", service.Namespace)
	}
}

func TestConvertFromValidatesMergedMetadata(t *testing.T) {
	source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
		"nginx": {
			Namespace:   "web",
			Labels:      map[string]string{"app": "nginx"},
			Annotations: map[string]string{"owner": "platform"},
			Settings: map[string]interface{}{"metadata": map[string]interface{}{
				"labels":      map[string]interface{}{"app": 1, "tier": "frontend"},
				"annotations": map[string]interface{}{"owner": nil, "team": "infra"},
				"namespace":   1,
			}},
			Traits: map[string]interface{}{"meshmap": map[string]interface{}{}},
		},
	}}
	var dest PatternFile
	if err := dest.ConvertFrom(source); err != nil {
		t.Fatal(err)
	}
	want := map[string]interface{}{
		"labels":      map[string]interface{}{"app": "nginx", "tier": "frontend"},
		"annotations": map[string]interface{}{"owner": "platform", "team": "infra"},
		"namespace":   "web",
	}
	if got := dest.Components[0].Configuration["metadata"]; !reflect.DeepEqual(got, want) {
		t.Fatalf("merged metadata = %#v, want %#v", got, want)
	}
}

func TestConvertFromRejectsInvalidMetadata(t *testing.T) {
	for _, tc := range []struct {
		name     string
		metadata interface{}
		wantErr  string
	}{
		{"non-map metadata", "invalid", "unable to extract service settings metadata"},
		{"null metadata", nil, "unable to extract service settings metadata"},
		{"null labels", map[string]interface{}{"labels": nil}, "unable to extract service settings metadata.labels"},
		{"null annotations", map[string]interface{}{"annotations": nil}, "unable to extract service settings metadata.annotations"},
		{"null namespace", map[string]interface{}{"namespace": nil}, "unable to extract service settings metadata.namespace"},
		{"retained non-string label", map[string]interface{}{"labels": map[string]interface{}{"app": 1, "tier": 2}}, "unable to extract service settings metadata.labels"},
		{"retained non-string annotation", map[string]interface{}{"annotations": map[string]interface{}{"owner": nil, "team": nil}}, "unable to extract service settings metadata.annotations"},
		{"non-map labels", map[string]interface{}{"labels": "invalid"}, "unable to extract service settings metadata.labels"},
		{"non-map annotations", map[string]interface{}{"annotations": []string{"invalid"}}, "unable to extract service settings metadata.annotations"},
		{"non-string namespace", map[string]interface{}{"namespace": 1}, "unable to extract service settings metadata.namespace"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			for name, service := range map[string]v1alpha2.Service{
				"settings only": {},
				"legacy map overrides": {
					Labels:      map[string]string{"app": "nginx"},
					Annotations: map[string]string{"owner": "platform"},
				},
			} {
				t.Run(name, func(t *testing.T) {
					service.Settings = map[string]interface{}{"metadata": tc.metadata}
					service.Traits = map[string]interface{}{"meshmap": map[string]interface{}{}}
					source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{"nginx": &service}}
					var dest PatternFile
					if err := dest.ConvertFrom(source); err == nil || !strings.Contains(err.Error(), tc.wantErr) {
						t.Fatalf("ConvertFrom error = %v, want %q", err, tc.wantErr)
					}
				})
			}
		})
	}
}

func TestConvertPreservesExplicitEmptyMetadata(t *testing.T) {
	source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
		"nginx": {
			Settings: map[string]interface{}{"metadata": map[string]interface{}{
				"labels":      map[string]string{},
				"annotations": map[string]interface{}{},
				"namespace":   "",
			}},
			Traits: map[string]interface{}{"meshmap": map[string]interface{}{}},
		},
	}}
	var design PatternFile
	if err := design.ConvertFrom(source); err != nil {
		t.Fatal(err)
	}
	legacy := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
	if err := design.ConvertTo(legacy); err != nil {
		t.Fatal(err)
	}
	raw, err := json.Marshal(legacy)
	if err != nil {
		t.Fatal(err)
	}
	var decoded v1alpha2.PatternFile
	if err := json.Unmarshal(raw, &decoded); err != nil {
		t.Fatal(err)
	}

	for _, tc := range []struct {
		name   string
		legacy *v1alpha2.PatternFile
	}{
		{"in memory", legacy},
		{"via JSON", &decoded},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var restored PatternFile
			if err := restored.ConvertFrom(tc.legacy); err != nil {
				t.Fatal(err)
			}
			if len(restored.Components) != 1 {
				t.Fatalf("restored %d components, want 1", len(restored.Components))
			}
			want := map[string]interface{}{
				"labels":      map[string]interface{}{},
				"annotations": map[string]interface{}{},
				"namespace":   "",
			}
			if got := restored.Components[0].Configuration["metadata"]; !reflect.DeepEqual(got, want) {
				t.Errorf("restored metadata = %#v, want %#v", got, want)
			}
		})
	}
}

func TestConvertFromIsNamespacedMetadata(t *testing.T) {
	for _, tc := range []struct {
		name  string
		value string
		want  bool
	}{
		{name: "null", value: "null"},
		{name: "boolean", value: "true", want: true},
		{name: "string", value: `"TRUE"`, want: true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var legacy v1alpha2.PatternFile
			data := `{"services":{"nginx":{"traits":{"meshmap":{"meshmodel-metadata":{"isNamespaced":` + tc.value + `}}}}}}`
			if err := json.Unmarshal([]byte(data), &legacy); err != nil {
				t.Fatal(err)
			}

			var converted PatternFile
			err := converted.ConvertFrom(&legacy)
			if tc.value == "null" {
				if err == nil || !strings.Contains(err.Error(), "isNamespaced must not be null") {
					t.Fatalf("ConvertFrom error = %v, want isNamespaced null error", err)
				}
				return
			}
			if err != nil {
				t.Fatal(err)
			}
			if got := converted.Components[0].Metadata.IsNamespaced; got != tc.want {
				t.Errorf("IsNamespaced = %t, want %t", got, tc.want)
			}
		})
	}
}

func TestConvertRoundTripsTypedNilMetadata(t *testing.T) {
	legacy := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{"nginx": {}}}
	var source PatternFile
	if err := source.ConvertFrom(legacy); err != nil {
		t.Fatal(err)
	}
	source.Components[0].Configuration["metadata"] = map[string]interface{}(nil)

	exported := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
	if err := source.ConvertTo(exported); err != nil {
		t.Fatal(err)
	}
	raw, err := json.Marshal(exported)
	if err != nil {
		t.Fatal(err)
	}
	var decoded v1alpha2.PatternFile
	if err := json.Unmarshal(raw, &decoded); err != nil {
		t.Fatal(err)
	}
	service := decoded.Services[source.Components[0].ID.String()]
	if service == nil {
		t.Fatal("exported JSON is missing the service")
	}
	value := service.Settings["metadata"]
	if metadata, ok := value.(map[string]interface{}); !ok || metadata == nil || len(metadata) != 0 {
		t.Fatalf("exported settings.metadata = %#v, want empty object", value)
	}
	var restored PatternFile
	if err := restored.ConvertFrom(&decoded); err != nil {
		t.Fatalf("ConvertFrom after JSON export: %v", err)
	}
	if got, ok := restored.Components[0].Configuration["metadata"].(map[string]interface{}); !ok || got == nil || len(got) != 0 {
		t.Errorf("restored metadata = %#v, want empty object", restored.Components[0].Configuration["metadata"])
	}
	if got := source.Components[0].Configuration["metadata"].(map[string]interface{}); got != nil {
		t.Errorf("source metadata = %#v, want typed nil map", got)
	}

	// A literal null from a legacy file must still fail validation.
	service.Settings["metadata"] = nil
	var rejected PatternFile
	if err := rejected.ConvertFrom(&decoded); err == nil || !strings.Contains(err.Error(), "metadata must not be null") {
		t.Fatalf("ConvertFrom error = %v, want explicit metadata null error", err)
	}
}
