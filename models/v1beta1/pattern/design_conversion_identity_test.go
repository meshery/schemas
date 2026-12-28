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
