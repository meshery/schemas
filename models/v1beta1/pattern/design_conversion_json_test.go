package pattern

import (
	"encoding/json"
	"reflect"
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
)

func TestConvertToDecodedJSON(t *testing.T) {
	convert := func(t *testing.T, body string) (*v1alpha2.PatternFile, error) {
		t.Helper()
		source := &PatternFile{}
		if err := json.Unmarshal([]byte(body), source); err != nil {
			t.Fatalf("unmarshal: %v", err)
		}
		target := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
		return target, source.ConvertTo(target)
	}

	t.Run("string values are converted", func(t *testing.T) {
		target, err := convert(t, `{"components":[{
			"configuration":{"metadata":{"labels":{"app":"nginx"},"annotations":{"team":"a"},"namespace":"web"}},
			"metadata":{"dependsOn":["db","cache"]}
		}]}`)
		if err != nil {
			t.Fatalf("ConvertTo: %v", err)
		}
		if len(target.Services) != 1 {
			t.Fatalf("expected 1 service, got %d", len(target.Services))
		}
		for _, service := range target.Services {
			if want := map[string]string{"app": "nginx"}; !reflect.DeepEqual(service.Labels, want) {
				t.Errorf("labels = %v, want %v", service.Labels, want)
			}
			if want := map[string]string{"team": "a"}; !reflect.DeepEqual(service.Annotations, want) {
				t.Errorf("annotations = %v, want %v", service.Annotations, want)
			}
			if want := []string{"db", "cache"}; !reflect.DeepEqual(service.DependsOn, want) {
				t.Errorf("dependsOn = %v, want %v", service.DependsOn, want)
			}
			if service.Namespace != "web" {
				t.Errorf("namespace = %q, want %q", service.Namespace, "web")
			}
		}
	})

	for name, body := range map[string]string{
		"non-map metadata":      `{"components":[{"configuration":{"metadata":"invalid"}}]}`,
		"non-string label":      `{"components":[{"configuration":{"metadata":{"labels":{"app":1}}}}]}`,
		"null annotation":       `{"components":[{"configuration":{"metadata":{"annotations":{"team":null}}}}]}`,
		"non-string dependency": `{"components":[{"metadata":{"dependsOn":["db",2]}}]}`,
		"dependsOn not a list":  `{"components":[{"metadata":{"dependsOn":"db"}}]}`,
	} {
		t.Run(name, func(t *testing.T) {
			if _, err := convert(t, body); err == nil {
				t.Fatal("expected an error")
			}
		})
	}
}
