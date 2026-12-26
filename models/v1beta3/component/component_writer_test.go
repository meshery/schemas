package component

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"

	"gopkg.in/yaml.v3"
)

func TestWriteComponentDefinitionFormats(t *testing.T) {
	c := ComponentDefinition{}
	c.Component.Kind = "Pod"

	for _, format := range []string{"json", "yaml", "yml", "YAML", ""} {
		t.Run(format, func(t *testing.T) {
			dir := t.TempDir()

			exists, err := c.WriteComponentDefinition(dir, format)
			if exists {
				t.Error("exists = true for an empty directory")
			}

			if format != "json" && format != "yaml" {
				if err == nil {
					t.Fatalf("expected an error for format %q", format)
				}
				entries, err := os.ReadDir(dir)
				if err != nil {
					t.Fatal(err)
				}
				if len(entries) != 0 {
					t.Fatalf("expected nothing to be written, got %d files", len(entries))
				}
				return
			}

			if err != nil {
				t.Fatal(err)
			}
			data, err := os.ReadFile(filepath.Join(dir, "Pod."+format))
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
			component, _ := written["component"].(map[string]any)
			if component["kind"] != "Pod" {
				t.Fatalf("component.kind = %v, want \"Pod\"", component["kind"])
			}
		})
	}
}

func TestWriteComponentDefinitionUnsupportedFormatWithExistingFile(t *testing.T) {
	c := ComponentDefinition{}
	c.Component.Kind = "Pod"

	dir := t.TempDir()
	path := filepath.Join(dir, "Pod.yml")
	if err := os.WriteFile(path, []byte("keep me"), 0o600); err != nil {
		t.Fatal(err)
	}

	exists, err := c.WriteComponentDefinition(dir, "yml")
	if err == nil {
		t.Fatal("expected an error")
	}
	if exists {
		t.Error("exists = true for an unsupported format")
	}
	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if string(data) != "keep me" {
		t.Fatalf("existing file was changed: %s", data)
	}
}

// The format is validated before the empty Kind no-op, so a bad format is
// reported even when there is nothing to write.
func TestWriteComponentDefinitionEmptyKind(t *testing.T) {
	for _, format := range []string{"json", "yaml", "yml"} {
		t.Run(format, func(t *testing.T) {
			dir := t.TempDir()

			exists, err := ComponentDefinition{}.WriteComponentDefinition(dir, format)
			if wantErr := format == "yml"; (err != nil) != wantErr {
				t.Fatalf("error = %v, wantErr %v", err, wantErr)
			}
			if exists {
				t.Error("exists = true for an empty Kind")
			}
			entries, err := os.ReadDir(dir)
			if err != nil {
				t.Fatal(err)
			}
			if len(entries) != 0 {
				t.Fatalf("expected nothing to be written, got %d files", len(entries))
			}
		})
	}
}
