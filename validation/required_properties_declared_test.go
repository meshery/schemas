package validation

import (
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sort"
	"testing"

	"gopkg.in/yaml.v3"
)

// TestClosedObjectsOnlyRequireDeclaredProperties guards against a required
// entry that names a property the object does not declare. When the object
// also sets additionalProperties: false, such an entry can never be satisfied,
// so every instance fails validation. That is how a typo in
// v1alpha2/relationship.yaml (required: [alllow] next to properties
// allow/deny) made every v1alpha2 selector set invalid.
func TestClosedObjectsOnlyRequireDeclaredProperties(t *testing.T) {
	root := filepath.Join(repoRootDir(t), "schemas", "constructs")
	var problems []string

	err := filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		ext := filepath.Ext(path)
		if d.IsDir() || (ext != ".yaml" && ext != ".yml") {
			return nil
		}
		raw, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		var doc any
		if err := yaml.Unmarshal(raw, &doc); err != nil {
			return fmt.Errorf("%s: %w", path, err)
		}
		rel, _ := filepath.Rel(root, path)
		problems = append(problems, undeclaredRequired(doc, rel)...)
		return nil
	})
	if err != nil {
		t.Fatalf("walk %s: %v", root, err)
	}

	sort.Strings(problems)
	for _, p := range problems {
		t.Error(p)
	}
}

// undeclaredRequired returns one message per required entry, in a closed
// object schema, that is missing from that schema's properties.
func undeclaredRequired(node any, where string) []string {
	var out []string
	switch n := node.(type) {
	case map[string]any:
		required, hasRequired := n["required"].([]any)
		properties, hasProperties := n["properties"].(map[string]any)
		additional, isBool := n["additionalProperties"].(bool)
		if hasRequired && hasProperties && isBool && !additional {
			for _, entry := range required {
				name, ok := entry.(string)
				if !ok {
					continue
				}
				if _, declared := properties[name]; !declared {
					out = append(out, fmt.Sprintf("%s: required %q is not a declared property, and additionalProperties: false forbids adding it", where, name))
				}
			}
		}
		keys := make([]string, 0, len(n))
		for k := range n {
			keys = append(keys, k)
		}
		sort.Strings(keys)
		for _, k := range keys {
			out = append(out, undeclaredRequired(n[k], where+" > "+k)...)
		}
	case []any:
		for i, item := range n {
			out = append(out, undeclaredRequired(item, fmt.Sprintf("%s[%d]", where, i))...)
		}
	}
	return out
}

func TestUndeclaredRequiredOnlyFlagsAdditionalPropertiesFalse(t *testing.T) {
	object := func(additional any) map[string]any {
		n := map[string]any{
			"properties": map[string]any{"a": map[string]any{"type": "string"}},
			"required":   []any{"a", "b"},
		}
		if additional != nil {
			n["additionalProperties"] = additional
		}
		return n
	}
	cases := []struct {
		name       string
		additional any
		want       int
	}{
		{"false", false, 1},
		{"true", true, 0},
		{"absent", nil, 0},
		{"schema", map[string]any{"type": "string"}, 0},
		{"empty schema", map[string]any{}, 0},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := undeclaredRequired(object(c.additional), "x"); len(got) != c.want {
				t.Errorf("additionalProperties %v: got %d problems %v, want %d", c.additional, len(got), got, c.want)
			}
		})
	}
}
