package pattern

import (
	"encoding/json"
	"reflect"
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
)

func convertDesign(t *testing.T, source *PatternFile) (*v1alpha2.Service, error) {
	t.Helper()
	target := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
	if err := source.ConvertTo(target); err != nil {
		return nil, err
	}
	for _, service := range target.Services {
		return service, nil
	}
	t.Fatal("no service converted")
	return nil, nil
}

func decodeDesign(t *testing.T, body string) *PatternFile {
	t.Helper()
	design := &PatternFile{}
	if err := json.Unmarshal([]byte(body), design); err != nil {
		t.Fatalf("unmarshal: %v", err)
	}
	return design
}

func TestConvertToEmptyValues(t *testing.T) {
	for name, body := range map[string]string{
		"empty namespace":  `{"components":[{"configuration":{"metadata":{"namespace":""}}}]}`,
		"empty label":      `{"components":[{"configuration":{"metadata":{"labels":{"a":""}}}}]}`,
		"empty annotation": `{"components":[{"configuration":{"metadata":{"annotations":{"a":""}}}}]}`,
		"empty dependency": `{"components":[{"metadata":{"dependsOn":[""]}}]}`,
		"empty maps":       `{"components":[{"configuration":{"metadata":{"labels":{},"annotations":{}}},"metadata":{"dependsOn":[]}}]}`,
	} {
		t.Run(name, func(t *testing.T) {
			if _, err := convertDesign(t, decodeDesign(t, body)); err != nil {
				t.Fatalf("ConvertTo: %v", err)
			}
		})
	}
}

// A service without dependencies comes back from ConvertFrom with a nil
// []string, which ConvertTo has to accept.
func TestConvertToAfterConvertFrom(t *testing.T) {
	design := &PatternFile{}
	err := design.ConvertFrom(&v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
		"a": {Name: "a", Traits: map[string]interface{}{"meshmap": map[string]interface{}{}}},
	}})
	if err != nil {
		t.Fatalf("ConvertFrom: %v", err)
	}
	if _, err := convertDesign(t, design); err != nil {
		t.Fatalf("ConvertTo: %v", err)
	}
}

func TestConvertToLeavesSourceUntouched(t *testing.T) {
	body := `{"components":[{"configuration":{"spec":"x","metadata":{"name":"n","namespace":"web","labels":{"app":"nginx"},"annotations":{"team":"a"}}}}]}`
	source := decodeDesign(t, body)

	first, err := convertDesign(t, source)
	if err != nil {
		t.Fatalf("first ConvertTo: %v", err)
	}
	if want := decodeDesign(t, body).Components[0].Configuration; !reflect.DeepEqual(source.Components[0].Configuration, want) {
		t.Errorf("source configuration = %v, want %v", source.Components[0].Configuration, want)
	}
	if want := map[string]interface{}{"name": "n"}; !reflect.DeepEqual(first.Settings["metadata"], want) {
		t.Errorf("settings metadata = %v, want %v", first.Settings["metadata"], want)
	}

	second, err := convertDesign(t, source)
	if err != nil {
		t.Fatalf("second ConvertTo: %v", err)
	}
	if second.Namespace != "web" || !reflect.DeepEqual(second.Labels, first.Labels) || !reflect.DeepEqual(second.Annotations, first.Annotations) {
		t.Errorf("second conversion lost metadata: %+v", second)
	}
}
