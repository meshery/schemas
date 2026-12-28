package pattern

import (
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/meshery/schemas/models/v1beta1/component"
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

func TestConvertFromPosition(t *testing.T) {
	var typedNil *struct{ PosX, PosY float64 }
	tests := []struct {
		name   string
		hasPos bool
		rawPos interface{}
		wantX  float64
		wantY  float64
		wantOK bool
	}{
		{name: "absent position"},
		{name: "explicit nil position", hasPos: true, rawPos: nil},
		{name: "typed nil position", hasPos: true, rawPos: typedNil},
		{name: "invalid position", hasPos: true, rawPos: "invalid"},
		{
			name:   "empty position object",
			hasPos: true,
			rawPos: map[string]interface{}{},
			wantX:  0,
			wantY:  0,
			wantOK: true,
		},
		{
			name:   "partial position with only posX",
			hasPos: true,
			rawPos: map[string]interface{}{"posX": 12.5},
			wantX:  12.5,
			wantY:  0,
			wantOK: true,
		},
		{
			name:   "valid position",
			hasPos: true,
			rawPos: map[string]interface{}{"posX": 12.5, "posY": -4.25},
			wantX:  12.5,
			wantY:  -4.25,
			wantOK: true,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			id := uuid.Must(uuid.NewV4())
			meshmap := map[string]interface{}{"id": id.String()}
			if tc.hasPos {
				meshmap["position"] = tc.rawPos
			}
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
						Traits:     map[string]interface{}{"meshmap": meshmap},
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
			if !tc.wantOK {
				if cmp.Styles != nil {
					t.Fatalf("expected Styles to remain nil, got %+v", cmp.Styles)
				}
				return
			}
			if cmp.Styles == nil || cmp.Styles.Position == nil {
				t.Fatalf("expected Styles.Position to be allocated, got Styles=%+v", cmp.Styles)
			}
			if cmp.Styles.Position.X != tc.wantX || cmp.Styles.Position.Y != tc.wantY {
				t.Fatalf("position = (%v, %v), want (%v, %v)", cmp.Styles.Position.X, cmp.Styles.Position.Y, tc.wantX, tc.wantY)
			}
		})
	}
}
