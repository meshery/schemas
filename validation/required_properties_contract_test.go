package validation

import (
	"io/fs"
	"path/filepath"
	"strings"
	"testing"
)

// A property listed under required but missing from properties cannot be sent by
// a client that follows the schema: the generated types have no field for it.
func TestRequiredPropertiesAreDefined(t *testing.T) {
	root := repoRootDir(t)
	checked := 0
	err := filepath.WalkDir(filepath.Join(root, "schemas", "constructs"), func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() || d.Name() != "api.yml" {
			return err
		}
		checked++
		rel, err := filepath.Rel(root, path)
		if err != nil {
			return err
		}
		for _, missing := range undefinedRequired(loadOpenAPIDocument(t, path), "") {
			t.Errorf("%s: %s is required but not defined", filepath.ToSlash(rel), missing)
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	if checked == 0 {
		t.Fatal("no api.yml found")
	}
}

func TestUndefinedRequired(t *testing.T) {
	object := func(required ...any) map[string]any {
		return map[string]any{"required": required, "properties": map[string]any{"url": map[string]any{}}}
	}
	for name, tc := range map[string]struct {
		node any
		want string
	}{
		"defined":                  {object("url"), ""},
		"not defined":              {object("url", "model"), "/model"},
		"nested in a list":         {map[string]any{"oneOf": []any{object("model")}}, "/oneOf/model"},
		"must be absent":           {map[string]any{"not": object("window")}, ""},
		"no properties of its own": {map[string]any{"required": []any{"model"}}, ""},
	} {
		t.Run(name, func(t *testing.T) {
			if got := strings.Join(undefinedRequired(tc.node, ""), " "); got != tc.want {
				t.Errorf("got %q, want %q", got, tc.want)
			}
		})
	}
}

// undefinedRequired returns the path of every required name that the same
// schema does not define. A schema without properties of its own is skipped,
// since it may take them from allOf, and so is not, which names properties that
// must be absent.
func undefinedRequired(node any, path string) []string {
	var missing []string
	if list, ok := node.([]any); ok {
		for _, item := range list {
			missing = append(missing, undefinedRequired(item, path)...)
		}
		return missing
	}

	required, _ := mappingValue(node, "required")
	properties, _ := mappingValue(node, "properties")
	if names, ok := required.([]any); ok && isMapping(properties) {
		for _, name := range names {
			key, ok := name.(string)
			if !ok {
				continue
			}
			if _, defined := mappingValue(properties, key); !defined {
				missing = append(missing, path+"/"+key)
			}
		}
	}
	for _, key := range mappingKeys(node) {
		if key != "not" {
			value, _ := mappingValue(node, key)
			missing = append(missing, undefinedRequired(value, path+"/"+key)...)
		}
	}
	return missing
}
