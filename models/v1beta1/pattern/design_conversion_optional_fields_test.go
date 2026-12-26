package pattern

import (
	"testing"

	"github.com/meshery/schemas/models/v1alpha2"
	"github.com/meshery/schemas/models/v1beta1/component"
)

func TestConvertToOptionalFields(t *testing.T) {
	metadata := func(omit string) map[string]interface{} {
		m := map[string]interface{}{
			"namespace":   "default",
			"labels":      map[string]string{"app": "nginx"},
			"annotations": map[string]string{"team": "a"},
		}
		delete(m, omit)
		return m
	}
	dependsOn := map[string]interface{}{"dependsOn": []string{"db"}}

	tests := []struct {
		name          string
		configuration map[string]interface{}
		additional    map[string]interface{}
		wantErr       bool
	}{
		{name: "all fields", configuration: map[string]interface{}{"metadata": metadata("")}, additional: dependsOn},
		{name: "nil configuration", additional: dependsOn},
		{name: "no metadata", configuration: map[string]interface{}{"spec": "x"}, additional: dependsOn},
		{name: "no labels", configuration: map[string]interface{}{"metadata": metadata("labels")}, additional: dependsOn},
		{name: "no annotations", configuration: map[string]interface{}{"metadata": metadata("annotations")}, additional: dependsOn},
		{name: "no namespace", configuration: map[string]interface{}{"metadata": metadata("namespace")}, additional: dependsOn},
		{name: "no dependsOn", configuration: map[string]interface{}{"metadata": metadata("")}},
		{name: "empty component"},
		{name: "wrong metadata type", configuration: map[string]interface{}{"metadata": "x"}, wantErr: true},
		{name: "wrong labels type", configuration: map[string]interface{}{"metadata": map[string]interface{}{"labels": 1}}, wantErr: true},
		{name: "wrong annotations type", configuration: map[string]interface{}{"metadata": map[string]interface{}{"annotations": 1}}, wantErr: true},
		{name: "wrong namespace type", configuration: map[string]interface{}{"metadata": map[string]interface{}{"namespace": 1}}, wantErr: true},
		{name: "wrong dependsOn type", additional: map[string]interface{}{"dependsOn": 1}, wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			source := &PatternFile{Components: []*component.ComponentDefinition{{
				DisplayName:   "nginx",
				Configuration: tt.configuration,
				Metadata:      component.ComponentDefinition_Metadata{AdditionalProperties: tt.additional},
			}}}
			target := &v1alpha2.PatternFile{Services: map[string]*v1alpha2.Service{}}

			err := source.ConvertTo(target)
			if (err != nil) != tt.wantErr {
				t.Fatalf("ConvertTo() error = %v, wantErr %v", err, tt.wantErr)
			}
			if !tt.wantErr && len(target.Services) != 1 {
				t.Fatalf("expected 1 service, got %d", len(target.Services))
			}
		})
	}
}
