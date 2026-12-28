package relationship

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"

	"gopkg.in/yaml.v3"
)

func TestWriteRelationshipDefinitionFormats(t *testing.T) {
	r := RelationshipDefinition{Kind: "edge"}

	for _, format := range []string{"json", "yaml", "yml", "YAML", ""} {
		t.Run(format, func(t *testing.T) {
			dir := t.TempDir()

			err := r.WriteRelationshipDefinition(dir, format)

			files, globErr := filepath.Glob(filepath.Join(dir, "*"))
			if globErr != nil {
				t.Fatal(globErr)
			}

			if format != "json" && format != "yaml" {
				if err == nil {
					t.Fatalf("expected an error for format %q", format)
				}
				if len(files) != 0 {
					t.Fatalf("expected nothing to be written, got %v", files)
				}
				return
			}

			if err != nil {
				t.Fatal(err)
			}
			if len(files) != 1 || filepath.Ext(files[0]) != "."+format {
				t.Fatalf("expected one .%s file, got %v", format, files)
			}
			data, err := os.ReadFile(files[0])
			if err != nil {
				t.Fatal(err)
			}
			if json.Valid(data) != (format == "json") {
				t.Fatalf("file is not %s:\n%s", format, data)
			}
			var written map[string]any
			if err := yaml.Unmarshal(data, &written); err != nil {
				t.Fatal(err)
			}
			if written["kind"] != "edge" {
				t.Fatalf("kind = %v, want \"edge\"", written["kind"])
			}
		})
	}
}
