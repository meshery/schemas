package model

import (
	"os"
	"path/filepath"
	"reflect"
	"testing"
)

func TestReplaceSVGDataResolvesSVGComplete(t *testing.T) {
	dir := t.TempDir()
	const svg = `<svg xmlns="http://www.w3.org/2000/svg"></svg>`
	if err := os.WriteFile(filepath.Join(dir, "complete.svg"), []byte(svg), 0o600); err != nil {
		t.Fatal(err)
	}

	path := "/complete.svg"
	model := ModelDefinition{Metadata: &ModelDefinition_Metadata{SvgComplete: &path}}
	if err := model.ReplaceSVGData(dir); err != nil {
		t.Fatal(err)
	}

	if got := *model.Metadata.SvgComplete; got != svg {
		t.Fatalf("svgComplete = %q, want the file contents", got)
	}
}

func TestReplaceSVGDataSVGCompleteBoundaries(t *testing.T) {
	ptr := func(s string) *string { return &s }
	tests := []struct {
		name    string
		path    *string
		wantErr bool
	}{
		{name: "nil is left alone", path: nil},
		{name: "empty is left alone", path: ptr("")},
		{name: "missing file is an error", path: ptr("/missing.svg"), wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var want *string
			if tt.path != nil {
				want = ptr(*tt.path)
			}
			model := ModelDefinition{Metadata: &ModelDefinition_Metadata{SvgComplete: tt.path}}

			err := model.ReplaceSVGData(t.TempDir())
			if (err != nil) != tt.wantErr {
				t.Fatalf("error = %v, wantErr %v", err, tt.wantErr)
			}
			if got := model.Metadata.SvgComplete; !reflect.DeepEqual(got, want) {
				t.Fatalf("svgComplete changed to %v", got)
			}
		})
	}
}
