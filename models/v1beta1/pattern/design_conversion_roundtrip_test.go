package pattern

import (
	"encoding/json"
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/schemas/models/v1alpha2"
)

func TestConvertToConvertFromRoundTrip(t *testing.T) {
	transports := []struct {
		name     string
		transfer func(*testing.T, *v1alpha2.PatternFile) *v1alpha2.PatternFile
	}{
		{name: "in memory", transfer: func(_ *testing.T, p *v1alpha2.PatternFile) *v1alpha2.PatternFile { return p }},
		{name: "via JSON", transfer: func(t *testing.T, p *v1alpha2.PatternFile) *v1alpha2.PatternFile {
			raw, err := json.Marshal(p)
			if err != nil {
				t.Fatalf("Marshal: %v", err)
			}
			decoded := &v1alpha2.PatternFile{}
			if err := json.Unmarshal(raw, decoded); err != nil {
				t.Fatalf("Unmarshal: %v", err)
			}
			return decoded
		}},
	}

	positions := []struct {
		name string
		raw  map[string]interface{}
	}{
		{name: "positioned", raw: map[string]interface{}{"posX": 10.5, "posY": -20.0}},
		{name: "at origin", raw: map[string]interface{}{"posX": 0.0, "posY": 0.0}},
		{name: "unpositioned"},
	}

	for _, transport := range transports {
		for _, pos := range positions {
			t.Run(transport.name+"/"+pos.name, func(t *testing.T) {
				id := uuid.Must(uuid.NewV4())
				meshmap := map[string]interface{}{
					"id":                 id.String(),
					"meshmodel-metadata": map[string]interface{}{"isNamespaced": true, "genealogy": "parent", "isAnnotation": true},
				}
				if pos.raw != nil {
					meshmap["position"] = pos.raw
				}
				var original PatternFile
				if err := original.ConvertFrom(&v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
					"svc": {Name: "svc", Type: "Deployment", ApiVersion: "apps/v1", Traits: map[string]interface{}{"meshmap": meshmap}},
				}}); err != nil {
					t.Fatalf("ConvertFrom: %v", err)
				}

				original.Components[0].Metadata.AdditionalProperties["customKey"] = "value"
				legacy := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
				if err := original.ConvertTo(legacy); err != nil {
					t.Fatalf("ConvertTo: %v", err)
				}
				var got PatternFile
				if err := got.ConvertFrom(transport.transfer(t, legacy)); err != nil {
					t.Fatalf("ConvertFrom after ConvertTo: %v", err)
				}

				if len(got.Components) != 1 {
					t.Fatalf("components = %d, want 1", len(got.Components))
				}
				cmp := got.Components[0]
				if cmp.ID != id {
					t.Errorf("ID = %s, want %s", cmp.ID, id)
				}
				if !cmp.Metadata.IsNamespaced || !cmp.Metadata.IsAnnotation || cmp.Metadata.Genealogy != "parent" {
					t.Errorf("metadata lost: %+v", cmp.Metadata)
				}
				if got := cmp.Metadata.AdditionalProperties["customKey"]; got != "value" {
					t.Errorf("custom metadata = %v, want value", got)
				}
				if pos.raw == nil {
					if cmp.Styles != nil {
						t.Errorf("Styles = %+v, want nil", cmp.Styles)
					}
					return
				}
				if cmp.Styles == nil || cmp.Styles.Position == nil {
					t.Fatalf("position lost: Styles = %+v", cmp.Styles)
				}
				if cmp.Styles.Position.X != pos.raw["posX"] || cmp.Styles.Position.Y != pos.raw["posY"] {
					t.Errorf("position = (%v, %v), want %v", cmp.Styles.Position.X, cmp.Styles.Position.Y, pos.raw)
				}
			})
		}
	}
}

func TestConvertToPrefersStylesPosition(t *testing.T) {
	var design PatternFile
	if err := design.ConvertFrom(&v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
		"svc": {Name: "svc", Traits: map[string]interface{}{"meshmap": map[string]interface{}{
			"position": map[string]interface{}{"posX": 1.0, "posY": 2.0},
		}}},
	}}); err != nil {
		t.Fatalf("ConvertFrom: %v", err)
	}
	cmp := design.Components[0]
	cmp.Metadata.AdditionalProperties["position"] = map[string]interface{}{"posX": 99.0, "posY": 99.0}

	check := func(wantX, wantY float64) {
		t.Helper()
		legacy := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
		if err := design.ConvertTo(legacy); err != nil {
			t.Fatalf("ConvertTo: %v", err)
		}
		meshmap := legacy.Services[cmp.ID.String()].Traits["meshmap"].(map[string]interface{})
		got, ok := meshmap["position"].(map[string]interface{})
		if !ok || got["posX"] != wantX || got["posY"] != wantY {
			t.Errorf("position = %v, want (%v, %v)", meshmap["position"], wantX, wantY)
		}
	}

	check(1, 2)
	// Without a styles position, the metadata position is still passed through.
	cmp.Styles = nil
	check(99, 99)
}

func exportService(t *testing.T, design *PatternFile) *v1alpha2.PatternFile {
	t.Helper()
	legacy := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
	if err := design.ConvertTo(legacy); err != nil {
		t.Fatalf("ConvertTo: %v", err)
	}
	return legacy
}

func designWithNamespacedComponent(t *testing.T) *PatternFile {
	t.Helper()
	design := &PatternFile{}
	if err := design.ConvertFrom(&v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
		"svc": {Name: "svc", Model: "kubernetes", Traits: map[string]interface{}{"meshmap": map[string]interface{}{
			"meshmodel-metadata": map[string]interface{}{"isNamespaced": true},
		}}},
	}}); err != nil {
		t.Fatalf("ConvertFrom: %v", err)
	}
	return design
}

func TestConvertToWritesDecodedShapes(t *testing.T) {
	const large = int64(9007199254740993) // 2^53 + 1, not representable as float64
	design := designWithNamespacedComponent(t)
	cmp := design.Components[0]
	cmp.Metadata.AdditionalProperties["large"] = large
	cmp.Metadata.AdditionalProperties["nested"] = []interface{}{map[string]interface{}{"large": large, "ratio": 1.5}}

	meshmap := exportService(t, design).Services[cmp.ID.String()].Traits["meshmap"].(map[string]interface{})

	modelData, ok := meshmap["meshmodel-data"].(map[string]interface{})
	if !ok {
		t.Fatalf("meshmodel-data is %T, want map[string]interface{}", meshmap["meshmodel-data"])
	}
	if modelData["name"] != "kubernetes" {
		t.Errorf("model name = %v, want kubernetes", modelData["name"])
	}

	metadata := meshmap["meshmodel-metadata"].(map[string]interface{})
	if metadata["large"] != large {
		t.Errorf("large = %v (%T), want %d", metadata["large"], metadata["large"], large)
	}
	nested := metadata["nested"].([]interface{})[0].(map[string]interface{})
	if nested["large"] != large || nested["ratio"] != 1.5 {
		t.Errorf("nested numbers = %#v", nested)
	}
}

func TestConvertToWithoutModel(t *testing.T) {
	design := designWithNamespacedComponent(t)
	cmp := design.Components[0]
	cmp.Model = nil

	meshmap := exportService(t, design).Services[cmp.ID.String()].Traits["meshmap"].(map[string]interface{})
	if meshmap["meshmodel-data"] != nil {
		t.Errorf("meshmodel-data = %#v, want nil", meshmap["meshmodel-data"])
	}
}

func TestConvertFromLeavesSourceUnchanged(t *testing.T) {
	legacy := exportService(t, designWithNamespacedComponent(t))

	for attempt := 1; attempt <= 2; attempt++ {
		var got PatternFile
		if err := got.ConvertFrom(legacy); err != nil {
			t.Fatalf("ConvertFrom %d: %v", attempt, err)
		}
		if !got.Components[0].Metadata.IsNamespaced {
			t.Errorf("import %d lost isNamespaced", attempt)
		}
	}
}

func TestConvertFromLeavesSettingsUnchanged(t *testing.T) {
	settings := map[string]interface{}{"metadata": map[string]interface{}{"name": "svc"}}
	source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{"svc": {Name: "svc", Settings: settings}}}

	var got PatternFile
	if err := got.ConvertFrom(source); err != nil {
		t.Fatalf("ConvertFrom: %v", err)
	}
	metadata, ok := settings["metadata"].(map[string]interface{})
	if !ok || metadata["name"] != "svc" {
		t.Errorf("source settings changed: %#v", settings)
	}
}
