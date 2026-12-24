package design

import (
	"encoding/json"
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/schemas/models/v1alpha2"
	patternv1beta1 "github.com/meshery/schemas/models/v1beta1/pattern"
	"github.com/meshery/schemas/models/v1beta3"
)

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

func TestV1Beta1PatternConvertFromPosition(t *testing.T) {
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

			var dst patternv1beta1.PatternFile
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
