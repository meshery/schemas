package design

import (
	"encoding/json"
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/meshery/schemas/models/v1beta2/component"
	"github.com/meshery/schemas/models/v1beta3"
)

func TestConvertToInitializesNilServicesMap(t *testing.T) {
	id := uuid.Must(uuid.NewV4())
	src := &PatternFile{
		ID:      uuid.Must(uuid.NewV4()),
		Name:    "test-design",
		Version: "v1.0.0",
		Components: []*component.ComponentDefinition{
			{
				ID:          id,
				DisplayName: "svc",
				Version:     "v1.0.0",
				Component: component.Component{
					Kind:    "Deployment",
					Version: "apps/v1",
				},
				Configuration: map[string]interface{}{
					"metadata": map[string]interface{}{
						"labels":      map[string]string{},
						"annotations": map[string]string{},
						"namespace":   "default",
					},
				},
				Metadata: component.ComponentDefinition_Metadata{
					AdditionalProperties: map[string]interface{}{
						"dependsOn": []string{},
					},
				},
			},
		},
	}

	dst := &v1alpha2.PatternFile{}
	if err := src.ConvertTo(dst); err != nil {
		t.Fatalf("ConvertTo: %v", err)
	}
	if len(dst.Services) != 1 {
		t.Fatalf("expected 1 service, got %d", len(dst.Services))
	}
	svc, ok := dst.Services[id.String()]
	if !ok || svc == nil {
		t.Fatalf("expected service %q in Services map, got %+v", id.String(), dst.Services)
	}
	if svc.Name != "svc" || svc.Type != "Deployment" || svc.ApiVersion != "apps/v1" {
		t.Fatalf("unexpected service fields: %+v", svc)
	}
}

// A v1beta3 design embeds v1beta2 components, so components produced by
// ConvertFrom must carry the v1beta2 component label — the label has to
// match the serialized body (v1beta2 uses created_at/updated_at keys).
func TestConvertFromLabelsComponentsWithEmbeddedComponentVersion(t *testing.T) {
	id := uuid.Must(uuid.NewV4())
	src := &v1alpha2.PatternFile{
		Name:    "test",
		Version: "v0.0.1",
		Services: map[string]*v1alpha2.Service{
			"svc": {
				Id:         &id,
				Name:       "svc",
				Type:       "Deployment",
				ApiVersion: "apps/v1",
				Model:      "kubernetes",
				Traits: map[string]interface{}{
					"meshmap": map[string]interface{}{"id": id.String()},
				},
			},
		},
	}

	var dst PatternFile
	if err := dst.ConvertFrom(src); err != nil {
		t.Fatalf("ConvertFrom: %v", err)
	}
	if len(dst.Components) != 1 {
		t.Fatalf("expected 1 component, got %d", len(dst.Components))
	}

	cmp := dst.Components[0]
	if got := string(cmp.SchemaVersion); got != "components.meshery.io/v1beta2" {
		t.Fatalf("component schemaVersion = %q, want %q", got, "components.meshery.io/v1beta2")
	}
	if v1beta3.ComponentSchemaVersion != "components.meshery.io/v1beta3" {
		t.Fatalf("ComponentSchemaVersion = %q, want %q", v1beta3.ComponentSchemaVersion, "components.meshery.io/v1beta3")
	}

	// Guard the invariant the label encodes: the embedded body is v1beta2-shaped.
	raw, err := json.Marshal(cmp)
	if err != nil {
		t.Fatalf("marshal component: %v", err)
	}
	var body map[string]json.RawMessage
	if err := json.Unmarshal(raw, &body); err != nil {
		t.Fatalf("unmarshal component: %v", err)
	}
	if _, ok := body["createdAt"]; ok {
		t.Fatalf("embedded component now serializes createdAt; it is v1beta3-shaped, so DesignComponentSchemaVersion should be revisited")
	}
}
