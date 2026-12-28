package model

import (
	"os"
	"path/filepath"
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
