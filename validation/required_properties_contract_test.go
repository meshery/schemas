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
	err := filepath.WalkDir(filepath.Join(root, "schemas"), func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			if d.Name() == "templates" { // sample data, not schemas
				return filepath.SkipDir
			}
			return nil
		}
		if ext := filepath.Ext(path); ext != ".yml" && ext != ".yaml" {
			return nil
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
		t.Fatal("no schema files found")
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
		"property called not":      {map[string]any{"properties": map[string]any{"not": object("model")}}, "/properties/not/model"},
		"default response":         {map[string]any{"responses": map[string]any{"default": object("model")}}, "/responses/default/model"},
		"callback called default":  {map[string]any{"callbacks": map[string]any{"default": object("model")}}, "/callbacks/default/model"},
		"example data":             {map[string]any{"example": object("model")}, ""},
		"default data":             {map[string]any{"default": object("model")}, ""},
		"extension data":           {map[string]any{"x-sample": object("model")}, ""},
		"no properties at all":     {map[string]any{"required": []any{"model"}}, "/model"},
		"properties from allOf":    {map[string]any{"required": []any{"model"}, "allOf": []any{map[string]any{}}}, ""},
		"branch of a oneOf":        {map[string]any{"oneOf": []any{map[string]any{"required": []any{"model"}}}}, ""},
	} {
		t.Run(name, func(t *testing.T) {
			if got := strings.Join(undefinedRequired(tc.node, ""), " "); got != tc.want {
				t.Errorf("got %q, want %q", got, tc.want)
			}
		})
	}
}

// undefinedRequired returns the path of every required name that the same
// schema does not define. A schema without properties that is composed, or is
// itself a branch of a composition, takes them from there and is skipped.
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
	if names, ok := required.([]any); ok && (isMapping(properties) || !composed(node, path)) {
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
		value, _ := mappingValue(node, key)
		switch {
		case namedEntries[key] && isMapping(value):
			// The keys below are names chosen by the author, so one called not or
			// example is an entry like any other.
			for _, name := range mappingKeys(value) {
				entry, _ := mappingValue(value, name)
				missing = append(missing, undefinedRequired(entry, path+"/"+key+"/"+name)...)
			}
		case notSchemas[key] || strings.HasPrefix(key, "x-"):
		default:
			missing = append(missing, undefinedRequired(value, path+"/"+key)...)
		}
	}
	return missing
}

// composed reports whether node can take its properties from another schema:
// it combines schemas, refers to one, or is a branch of a schema that does.
func composed(node any, path string) bool {
	for _, key := range []string{"allOf", "anyOf", "oneOf", "$ref"} {
		if _, ok := mappingValue(node, key); ok {
			return true
		}
	}
	parts := strings.Split(path, "/")
	switch parts[len(parts)-1] {
	case "allOf", "anyOf", "oneOf", "if", "then", "else":
		return true
	}
	return false
}

// namedEntries are the keywords whose value maps free names to schemas or to
// objects that hold schemas.
var namedEntries = map[string]bool{
	"properties": true, "patternProperties": true, "definitions": true, "$defs": true,
	"schemas": true, "responses": true, "parameters": true, "requestBodies": true, "headers": true, "callbacks": true,
}

// notSchemas are the keywords that hold data, and not, which is about properties
// that must be absent.
var notSchemas = map[string]bool{"not": true, "example": true, "examples": true, "default": true, "enum": true, "const": true}
