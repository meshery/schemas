package pattern

import (
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/schemas/models/v1alpha2"
)

func TestConvertFromKeepsServiceIDAndAnnotation(t *testing.T) {
	serviceID := uuid.Must(uuid.NewV4())
	traitsID := uuid.Must(uuid.NewV4())
	meshmap := func(values map[string]interface{}) map[string]interface{} {
		return map[string]interface{}{"meshmap": values}
	}

	cases := []struct {
		name           string
		service        v1alpha2.Service
		wantID         uuid.UUID
		wantAnnotation bool
	}{
		{
			name:           "no traits",
			service:        v1alpha2.Service{Id: &serviceID, IsAnnotation: true},
			wantID:         serviceID,
			wantAnnotation: true,
		},
		{
			name: "traits id wins over service id",
			service: v1alpha2.Service{
				Id:     &serviceID,
				Traits: meshmap(map[string]interface{}{"id": traitsID.String()}),
			},
			wantID: traitsID,
		},
		{
			name: "invalid traits id falls back to service id",
			service: v1alpha2.Service{
				Id:     &serviceID,
				Traits: meshmap(map[string]interface{}{"id": "not-a-uuid"}),
			},
			wantID: serviceID,
		},
		{
			name: "annotation set only in component metadata",
			service: v1alpha2.Service{
				Id: &serviceID,
				Traits: meshmap(map[string]interface{}{
					"meshmodel-metadata": map[string]interface{}{"isAnnotation": true},
				}),
			},
			wantID:         serviceID,
			wantAnnotation: true,
		},
		{
			name: "annotation set only on the service",
			service: v1alpha2.Service{
				Id:           &serviceID,
				IsAnnotation: true,
				Traits: meshmap(map[string]interface{}{
					"meshmodel-metadata": map[string]interface{}{"isAnnotation": false},
				}),
			},
			wantID:         serviceID,
			wantAnnotation: true,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			service := tc.service
			service.Name, service.Type = "note", "Comment"
			src := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{"note": &service}}

			var dst PatternFile
			if err := dst.ConvertFrom(src); err != nil {
				t.Fatalf("ConvertFrom: %v", err)
			}
			if len(dst.Components) != 1 {
				t.Fatalf("expected 1 component, got %d", len(dst.Components))
			}
			cmp := dst.Components[0]
			if got := cmp.ID.String(); got != tc.wantID.String() {
				t.Errorf("component id = %s, want %s", got, tc.wantID)
			}
			if got := cmp.Metadata.IsAnnotation; got != tc.wantAnnotation {
				t.Errorf("isAnnotation = %v, want %v", got, tc.wantAnnotation)
			}
		})
	}
}

func TestConvertFromKeepsComponentIDsDistinct(t *testing.T) {
	shared := uuid.Must(uuid.NewV4())
	own := uuid.Must(uuid.NewV4())
	traits := func(id string) map[string]interface{} {
		return map[string]interface{}{"meshmap": map[string]interface{}{"id": id}}
	}

	cases := []struct {
		name     string
		services map[string]v1alpha2.Service
		// want maps a service name to the component ID it must get; uuid.Nil
		// stands for any new, non-nil ID.
		want map[string]uuid.UUID
	}{
		{
			name:     "nil traits id falls back to service id",
			services: map[string]v1alpha2.Service{"a": {Id: &own, Traits: traits(uuid.Nil.String())}},
			want:     map[string]uuid.UUID{"a": own},
		},
		{
			name:     "nil traits id without service id",
			services: map[string]v1alpha2.Service{"a": {Traits: traits(uuid.Nil.String())}},
			want:     map[string]uuid.UUID{"a": uuid.Nil},
		},
		{
			name:     "service id shared by two services",
			services: map[string]v1alpha2.Service{"a": {Id: &shared}, "b": {Id: &shared}},
			want:     map[string]uuid.UUID{"a": uuid.Nil, "b": uuid.Nil},
		},
		{
			name: "service id shared with a service that has its own traits id",
			services: map[string]v1alpha2.Service{
				"a": {Id: &shared},
				"b": {Id: &shared, Traits: traits(own.String())},
			},
			want: map[string]uuid.UUID{"a": uuid.Nil, "b": own},
		},
		{
			name:     "traits id equal to the service's own id",
			services: map[string]v1alpha2.Service{"a": {Id: &own, Traits: traits(own.String())}},
			want:     map[string]uuid.UUID{"a": own},
		},
		{
			name: "service id claimed by another service's traits",
			services: map[string]v1alpha2.Service{
				"a": {Id: &shared},
				"b": {Id: &own, Traits: traits(shared.String())},
			},
			want: map[string]uuid.UUID{"a": uuid.Nil, "b": shared},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			src := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}
			for name, service := range tc.services {
				service.Name, service.Type = name, "Comment"
				src.Services[name] = &service
			}

			var dst PatternFile
			if err := dst.ConvertFrom(src); err != nil {
				t.Fatalf("ConvertFrom: %v", err)
			}
			if len(dst.Components) != len(tc.want) {
				t.Fatalf("expected %d components, got %d", len(tc.want), len(dst.Components))
			}
			seen := map[string]bool{}
			for _, cmp := range dst.Components {
				got := cmp.ID.String()
				want := tc.want[cmp.DisplayName]
				switch {
				case want != uuid.Nil:
					if got != want.String() {
						t.Errorf("%s: component id = %s, want %s", cmp.DisplayName, got, want)
					}
				case got == uuid.Nil.String() || got == shared.String() || got == own.String():
					t.Errorf("%s: component id = %s, want a new one", cmp.DisplayName, got)
				}
				if seen[got] {
					t.Errorf("component id %s is used twice", got)
				}
				seen[got] = true
			}
		})
	}
}
