package model

import (
	"os"
	"path/filepath"
	"testing"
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
			if _, err := os.Stat(path); err != nil {
				t.Errorf("file was not written: %v", err)
			}
		})
	}
}
