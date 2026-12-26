package model

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"

	"gopkg.in/yaml.v3"
)

func TestWriteModelDefinitionFormats(t *testing.T) {
	tests := []struct {
		format  string
		wantErr bool
	}{
		{format: "json"},
		{format: "yaml"},
		{format: "yml", wantErr: true},
		{format: "YAML", wantErr: true},
		{format: "", wantErr: true},
	}

	for _, tt := range tests {
		t.Run("format "+tt.format, func(t *testing.T) {
			dir := filepath.Join(t.TempDir(), "model")
			path := filepath.Join(dir, "model.out")
			err := ModelDefinition{Name: "m"}.WriteModelDefinition(path, tt.format)
			if (err != nil) != tt.wantErr {
				t.Fatalf("WriteModelDefinition() error = %v, wantErr %v", err, tt.wantErr)
			}
			if tt.wantErr {
				if _, err := os.Stat(dir); !os.IsNotExist(err) {
					t.Errorf("directory was created for an unsupported format")
				}
				return
			}
			data, err := os.ReadFile(path)
			if err != nil {
				t.Fatalf("file was not written: %v", err)
			}
			// JSON also parses as YAML, so check the encoding separately.
			if json.Valid(data) != (tt.format == "json") {
				t.Fatalf("file is not encoded as %s: %s", tt.format, data)
			}
			var written struct {
				Name string `json:"name" yaml:"name"`
			}
			if err := yaml.Unmarshal(data, &written); err != nil {
				t.Fatalf("parse written file: %v", err)
			}
			if written.Name != "m" {
				t.Errorf("written name = %q, want %q", written.Name, "m")
			}
		})
	}
}

func TestWriteModelDefinitionKeepsExistingFile(t *testing.T) {
	path := filepath.Join(t.TempDir(), "model.json")
	const original = "existing content"
	if err := os.WriteFile(path, []byte(original), 0o600); err != nil {
		t.Fatalf("WriteFile: %v", err)
	}

	if err := (ModelDefinition{Name: "m"}).WriteModelDefinition(path, "yml"); err == nil {
		t.Fatal("WriteModelDefinition() error = nil, want an unsupported format error")
	}

	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("ReadFile: %v", err)
	}
	if string(data) != original {
		t.Errorf("existing file changed: %q", data)
	}
}
