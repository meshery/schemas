package pattern

import (
	"slices"
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/meshery/schemas/models/v1beta1/component"
)

func TestConvertFromKeepsComponentOrder(t *testing.T) {
	source := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
	want := []string{"a", "b", "c", "d", "e", "f"}
	for _, name := range want {
		source.Services[name] = &v1alpha2.Service{Name: name, Type: "Pod"}
	}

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
	design := PatternFile{Components: []*component.ComponentDefinition{
		{DisplayName: "one"},
		{DisplayName: "two"},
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
	if !slices.Equal(names, []string{"one", "two"}) {
		t.Fatalf("services = %v, want both components", names)
	}
	for _, c := range design.Components {
		if !c.ID.IsNil() {
			t.Errorf("source component %s was given an ID", c.DisplayName)
		}
	}
}
