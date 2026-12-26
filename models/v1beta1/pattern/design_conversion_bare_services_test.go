package pattern

import (
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
)

func TestConvertFromBareServices(t *testing.T) {
	tests := []struct {
		name           string
		services       map[string]*v1alpha2.Service
		wantComponents int
		wantErr        bool
	}{
		{name: "no traits", services: map[string]*v1alpha2.Service{"a": {Name: "a"}}, wantComponents: 1},
		{name: "empty traits", services: map[string]*v1alpha2.Service{"a": {Name: "a", Traits: map[string]interface{}{}}}, wantComponents: 1},
		{name: "null meshmap", services: map[string]*v1alpha2.Service{"a": {Name: "a", Traits: map[string]interface{}{"meshmap": nil}}}, wantComponents: 1},
		{name: "null service", services: map[string]*v1alpha2.Service{"a": nil}},
		{name: "null service beside a valid one", services: map[string]*v1alpha2.Service{"a": nil, "b": {Name: "b"}}, wantComponents: 1},
		{name: "wrong meshmap type", services: map[string]*v1alpha2.Service{"a": {Name: "a", Traits: map[string]interface{}{"meshmap": "x"}}}, wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			design := &PatternFile{}
			err := design.ConvertFrom(&v1alpha2.PatternFile{Services: tt.services})
			if (err != nil) != tt.wantErr {
				t.Fatalf("ConvertFrom() error = %v, wantErr %v", err, tt.wantErr)
			}
			if tt.wantErr {
				return
			}
			if len(design.Components) != tt.wantComponents {
				t.Fatalf("components = %d, want %d", len(design.Components), tt.wantComponents)
			}
			for _, component := range design.Components {
				if component.ID.IsNil() {
					t.Error("component has no ID")
				}
			}
		})
	}
}
