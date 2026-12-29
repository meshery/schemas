package conversion

import (
	"reflect"
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
)

func TestConfigurationToServiceKeepsEmptyMetadataMapsIndependent(t *testing.T) {
	for _, tc := range []struct {
		name        string
		newEmptyMap func() interface{}
	}{
		{name: "typed", newEmptyMap: func() interface{} { return map[string]string{} }},
		{name: "decoded", newEmptyMap: func() interface{} { return map[string]interface{}{} }},
	} {
		t.Run(tc.name, func(t *testing.T) {
			configuration := map[string]interface{}{"metadata": map[string]interface{}{
				"labels":      tc.newEmptyMap(),
				"annotations": tc.newEmptyMap(),
			}}
			var service v1alpha2.Service
			if err := ConfigurationToService(configuration, &service); err != nil {
				t.Fatal(err)
			}
			if service.Labels == nil || service.Annotations == nil {
				t.Fatal("expected writable labels and annotations")
			}
			service.Labels["app"] = "nginx"
			service.Annotations["description"] = "web server"

			metadata, ok := service.Settings["metadata"].(map[string]interface{})
			if !ok {
				t.Fatalf("expected metadata map, got %#v", service.Settings["metadata"])
			}
			for _, key := range []string{"labels", "annotations"} {
				if got := metadata[key]; !reflect.DeepEqual(got, tc.newEmptyMap()) {
					t.Errorf("settings.metadata.%s = %#v, want %#v", key, got, tc.newEmptyMap())
				}
			}

			service.Labels = nil
			service.Annotations = nil
			restored, err := ConfigurationFromService(&service)
			if err != nil {
				t.Fatal(err)
			}
			want := map[string]interface{}{"labels": tc.newEmptyMap(), "annotations": tc.newEmptyMap()}
			if got := restored["metadata"]; !reflect.DeepEqual(got, want) {
				t.Errorf("restored metadata = %#v, want %#v", got, want)
			}
		})
	}
}

func TestConfigurationToServicePromotesTypedNilDecodedMaps(t *testing.T) {
	var typedNil map[string]interface{}
	configuration := map[string]interface{}{"metadata": map[string]interface{}{
		"labels":      typedNil,
		"annotations": typedNil,
	}}
	var service v1alpha2.Service
	if err := ConfigurationToService(configuration, &service); err != nil {
		t.Fatal(err)
	}
	if service.Labels == nil || service.Annotations == nil {
		t.Fatal("expected writable promoted maps for typed-nil decoded metadata")
	}
	service.Labels["app"] = "nginx"
	service.Annotations["description"] = "web server"

	metadata := service.Settings["metadata"].(map[string]interface{})
	for _, key := range []string{"labels", "annotations"} {
		if _, present := metadata[key]; present {
			t.Errorf("expected settings.metadata.%s to be omitted", key)
		}
	}
}
