package pattern

import (
	"slices"
	"strings"
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/meshery/schemas/models/v1beta1/component"
)

func TestConvertFromOrdersComponentsByServiceKey(t *testing.T) {
	// Names sort the other way round from keys, and the nil service is skipped.
	source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{
		"a": {Name: "last", Type: "Pod"},
		"b": nil,
		"m": {Name: "middle", Type: "Pod"},
		"z": {Name: "first", Type: "Pod"},
	}}
	want := []string{"last", "middle", "first"}

	// Map order changes between runs, so try it several times.
	for range 50 {
		var converted PatternFile
		if err := converted.ConvertFrom(source); err != nil {
			t.Fatal(err)
		}
		var got []string
		for _, c := range converted.Components {
			got = append(got, c.DisplayName)
		}
		if !slices.Equal(got, want) {
			t.Fatalf("component order = %v, want %v", got, want)
		}
	}
}

func TestConvertToKeepsComponentsWithoutID(t *testing.T) {
	existing := uuid.Must(uuid.NewV4())
	design := PatternFile{Components: []*component.ComponentDefinition{
		{DisplayName: "one"},
		{ID: existing, DisplayName: "two"},
		{DisplayName: "three"},
	}}
	target := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
	if err := design.ConvertTo(target); err != nil {
		t.Fatal(err)
	}

	var names []string
	for key, service := range target.Services {
		names = append(names, service.Name)
		meshmap, _ := service.Traits["meshmap"].(map[string]interface{})
		if meshmap["id"] != key {
			t.Errorf("%s: trait id = %v, want %s", service.Name, meshmap["id"], key)
		}
	}
	slices.Sort(names)
	if !slices.Equal(names, []string{"one", "three", "two"}) {
		t.Fatalf("services = %v, want all three components", names)
	}
	if kept := target.Services[existing.String()]; kept == nil || kept.Name != "two" {
		t.Errorf("component two did not keep its ID %s", existing)
	}
	if !design.Components[0].ID.IsNil() || !design.Components[2].ID.IsNil() {
		t.Error("source components were given IDs")
	}
}

func TestConvertToRejectsDuplicateID(t *testing.T) {
	id := uuid.Must(uuid.NewV4())
	design := PatternFile{Components: []*component.ComponentDefinition{
		{ID: id, DisplayName: "one"},
		{ID: id, DisplayName: "two"},
	}}
	target := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
	err := design.ConvertTo(target)
	if err == nil || !strings.Contains(err.Error(), id.String()) {
		t.Fatalf("error = %v, want one naming the duplicate ID %s", err, id)
	}
}
