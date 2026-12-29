package validation

import (
	"encoding/json"
	"go/ast"
	"go/parser"
	"go/token"
	"io/fs"
	"path/filepath"
	"reflect"
	"sort"
	"strings"
	"testing"

	core "github.com/meshery/schemas/models/core"
	relationshipv1alpha3 "github.com/meshery/schemas/models/v1alpha3/relationship"
	componentv1beta1 "github.com/meshery/schemas/models/v1beta1/component"
	eventv1beta1 "github.com/meshery/schemas/models/v1beta1/event"
	modelv1beta1 "github.com/meshery/schemas/models/v1beta1/model"
	patternv1beta1 "github.com/meshery/schemas/models/v1beta1/pattern"
	systemv1beta1 "github.com/meshery/schemas/models/v1beta1/system"
	componentv1beta2 "github.com/meshery/schemas/models/v1beta2/component"
	corev1beta2 "github.com/meshery/schemas/models/v1beta2/core"
	designv1beta2 "github.com/meshery/schemas/models/v1beta2/design"
	eventv1beta2 "github.com/meshery/schemas/models/v1beta2/event"
	modelv1beta2 "github.com/meshery/schemas/models/v1beta2/model"
	relationshipv1beta2 "github.com/meshery/schemas/models/v1beta2/relationship"
	teamv1beta2 "github.com/meshery/schemas/models/v1beta2/team"
	activityresultv1beta3 "github.com/meshery/schemas/models/v1beta3/activity_result"
	componentv1beta3 "github.com/meshery/schemas/models/v1beta3/component"
	connectionv1beta3 "github.com/meshery/schemas/models/v1beta3/connection"
	contentitemv1beta3 "github.com/meshery/schemas/models/v1beta3/content_item"
	designv1beta3 "github.com/meshery/schemas/models/v1beta3/design"
	eventv1beta3 "github.com/meshery/schemas/models/v1beta3/event"
	relationshipv1beta3 "github.com/meshery/schemas/models/v1beta3/relationship"
	yamlv2 "gopkg.in/yaml.v2"
	"gopkg.in/yaml.v3"
)

// additionalPropertiesTypes holds every generated type that keeps a schema's
// additionalProperties in an AdditionalProperties map, keyed by its directory
// under models/ and its name. TestEveryAdditionalPropertiesTypeIsListed fails
// when generation adds or removes one, so the YAML test below covers them all.
var additionalPropertiesTypes = map[string]func() any{
	"core.ComponentStyles":                             func() any { return new(core.ComponentStyles) },
	"core.EdgeStyles":                                  func() any { return new(core.EdgeStyles) },
	"core.RelationshipStyles1":                         func() any { return new(core.RelationshipStyles1) },
	"core.Styles":                                      func() any { return new(core.Styles) },
	"v1alpha3/relationship.RelationshipMetadata":       func() any { return new(relationshipv1alpha3.RelationshipMetadata) },
	"v1beta1/component.ComponentDefinition_Metadata":   func() any { return new(componentv1beta1.ComponentDefinition_Metadata) },
	"v1beta1/event.EventsAggregate":                    func() any { return new(eventv1beta1.EventsAggregate) },
	"v1beta1/model.ModelDefinition_Metadata":           func() any { return new(modelv1beta1.ModelDefinition_Metadata) },
	"v1beta1/pattern.CatalogContentClass":              func() any { return new(patternv1beta1.CatalogContentClass) },
	"v1beta1/pattern.PatternFile_Metadata":             func() any { return new(patternv1beta1.PatternFile_Metadata) },
	"v1beta1/system.SystemSessionSync":                 func() any { return new(systemv1beta1.SystemSessionSync) },
	"v1beta2/component.ComponentDefinition_Metadata":   func() any { return new(componentv1beta2.ComponentDefinition_Metadata) },
	"v1beta2/core.ComponentStyles":                     func() any { return new(corev1beta2.ComponentStyles) },
	"v1beta2/core.EdgeStyles":                          func() any { return new(corev1beta2.EdgeStyles) },
	"v1beta2/core.RelationshipStyles1":                 func() any { return new(corev1beta2.RelationshipStyles1) },
	"v1beta2/core.Styles":                              func() any { return new(corev1beta2.Styles) },
	"v1beta2/design.CatalogContentClass":               func() any { return new(designv1beta2.CatalogContentClass) },
	"v1beta2/design.PatternFile_Metadata":              func() any { return new(designv1beta2.PatternFile_Metadata) },
	"v1beta2/event.EventsAggregate":                    func() any { return new(eventv1beta2.EventsAggregate) },
	"v1beta2/model.ModelDefinition_Metadata":           func() any { return new(modelv1beta2.ModelDefinition_Metadata) },
	"v1beta2/relationship.RelationshipMetadata":        func() any { return new(relationshipv1beta2.RelationshipMetadata) },
	"v1beta2/team.TeamMember":                          func() any { return new(teamv1beta2.TeamMember) },
	"v1beta3/activity_result.ActivityMetrics":          func() any { return new(activityresultv1beta3.ActivityMetrics) },
	"v1beta3/component.ComponentDefinition_Metadata":   func() any { return new(componentv1beta3.ComponentDefinition_Metadata) },
	"v1beta3/connection.DestinationConnectionMetadata": func() any { return new(connectionv1beta3.DestinationConnectionMetadata) },
	"v1beta3/connection.LinkedInConnectionMetadata":    func() any { return new(connectionv1beta3.LinkedInConnectionMetadata) },
	"v1beta3/connection.HeldSignInConnectionMetadata":  func() any { return new(connectionv1beta3.HeldSignInConnectionMetadata) },
	"v1beta3/content_item.ContentItemData":             func() any { return new(contentitemv1beta3.ContentItemData) },
	"v1beta3/content_item.ContentItemDataExtra":        func() any { return new(contentitemv1beta3.ContentItemDataExtra) },
	"v1beta3/design.CatalogContentClass":               func() any { return new(designv1beta3.CatalogContentClass) },
	"v1beta3/design.DesignSourceLocation":              func() any { return new(designv1beta3.DesignSourceLocation) },
	"v1beta3/design.GithubImportPath":                  func() any { return new(designv1beta3.GithubImportPath) },
	"v1beta3/design.PatternFile_Metadata":              func() any { return new(designv1beta3.PatternFile_Metadata) },
	"v1beta3/event.EventPayload":                       func() any { return new(eventv1beta3.EventPayload) },
	"v1beta3/event.EventsAggregate":                    func() any { return new(eventv1beta3.EventsAggregate) },
	"v1beta3/event.EventsFilter":                       func() any { return new(eventv1beta3.EventsFilter) },
	"v1beta3/relationship.RelationshipMetadata":        func() any { return new(relationshipv1beta3.RelationshipMetadata) },
}

// An undeclared key and its value, as a published Meshery catalog design
// ("Robot Shop Sample App") carries a component's styles.
const additionalPropertyKey = "styleOverrides"

var additionalPropertyValue = map[string]any{
	"background-opacity": 0,
	"body-text":          "MESH MAP TUTORIAL",
	"border-width":       1,
	"height":             125.61182,
	"position":           map[string]any{"x": 376.8899731217291, "y": 385.74284342372664},
}

// yamlEncoders are the YAML libraries that encode these types. They all call
// the same MarshalYAML method: meshkit uses yaml.v3, and Meshery Server's
// design clone and mesheryctl's design deploy use yaml.v2.
var yamlEncoders = []struct {
	name   string
	encode func(any) ([]byte, error)
}{
	{"gopkg.in/yaml.v3", yaml.Marshal},
	{"gopkg.in/yaml.v2", yamlv2.Marshal},
}

// encodeWithEachLibrary encodes v with every YAML library, checks they all
// write the same document, and returns it.
func encodeWithEachLibrary(t *testing.T, v any) map[string]any {
	t.Helper()
	var first map[string]any
	for i, e := range yamlEncoders {
		encoded, err := e.encode(v)
		if err != nil {
			t.Fatalf("%s encode: %v", e.name, err)
		}
		var written map[string]any
		if err := yaml.Unmarshal(encoded, &written); err != nil {
			t.Fatalf("decode the %s encoding %q: %v", e.name, encoded, err)
		}
		if i == 0 {
			first = written
		} else if got, want := jsonForm(t, written), jsonForm(t, first); got != want {
			t.Fatalf("%s wrote %s, %s wrote %s", e.name, got, yamlEncoders[0].name, want)
		}
	}
	return first
}

// Every generated type with additionalProperties keeps an undeclared key when
// it is decoded from YAML, the same as from JSON, and writes it back when it is
// encoded to YAML. meshkit's encoding.Unmarshal decodes every YAML document,
// such as a design, with gopkg.in/yaml.v3, which never calls the generated
// UnmarshalJSON that fills the map.
func TestAdditionalPropertiesSurviveYAML(t *testing.T) {
	document := map[string]any{additionalPropertyKey: additionalPropertyValue}
	asJSON, err := json.Marshal(document)
	if err != nil {
		t.Fatal(err)
	}
	asYAML, err := yaml.Marshal(document)
	if err != nil {
		t.Fatal(err)
	}
	want := jsonForm(t, additionalPropertyValue)

	for name, newValue := range additionalPropertiesTypes {
		t.Run(name, func(t *testing.T) {
			fromYAML := newValue()
			if err := yaml.Unmarshal(asYAML, fromYAML); err != nil {
				t.Fatalf("yaml decode: %v", err)
			}
			fromJSON := newValue()
			if err := json.Unmarshal(asJSON, fromJSON); err != nil {
				t.Fatalf("json decode: %v", err)
			}
			if got := jsonForm(t, additionalProperties(fromJSON)[additionalPropertyKey]); got != want {
				t.Fatalf("json decode kept %s=%s, want %s", additionalPropertyKey, got, want)
			}
			if got := jsonForm(t, additionalProperties(fromYAML)[additionalPropertyKey]); got != want {
				t.Fatalf("yaml decode kept %s=%s, want %s as the json decode does", additionalPropertyKey, got, want)
			}

			written := encodeWithEachLibrary(t, fromYAML)
			if got := jsonForm(t, written[additionalPropertyKey]); got != want {
				t.Fatalf("yaml encode wrote %s=%s, want %s", additionalPropertyKey, got, want)
			}
		})
	}
}

// An additional property whose key a declared field also has replaces that
// field's value in the YAML encoding, as it does in the JSON encoding, instead
// of making the YAML library panic. Consumers put declared keys in the map: meshkit's
// model CSV import keeps an svgColor it could not resize there.
func TestAnAdditionalPropertyReplacesItsDeclaredFieldInYAML(t *testing.T) {
	want := jsonForm(t, additionalPropertyValue)
	for name, newValue := range additionalPropertiesTypes {
		t.Run(name, func(t *testing.T) {
			v := newValue()
			key := firstDeclaredKey(t, v)
			reflect.ValueOf(v).Elem().FieldByName("AdditionalProperties").Set(
				reflect.ValueOf(map[string]interface{}{key: additionalPropertyValue}))

			asJSON, err := json.Marshal(v)
			if err != nil {
				t.Fatalf("json encode: %v", err)
			}
			var jsonWritten map[string]any
			if err := json.Unmarshal(asJSON, &jsonWritten); err != nil {
				t.Fatal(err)
			}
			if got := jsonForm(t, jsonWritten[key]); got != want {
				t.Fatalf("json encode wrote %s=%s, want %s", key, got, want)
			}

			yamlWritten := encodeWithEachLibrary(t, v)
			if got := jsonForm(t, yamlWritten[key]); got != want {
				t.Fatalf("yaml encode wrote %s=%s, want %s as the json encode does", key, got, want)
			}
		})
	}
}

// firstDeclaredKey returns the YAML key of the first struct field v declares.
func firstDeclaredKey(t *testing.T, v any) string {
	t.Helper()
	st := reflect.TypeOf(v).Elem()
	for i := 0; i < st.NumField(); i++ {
		key, _, _ := strings.Cut(st.Field(i).Tag.Get("yaml"), ",")
		if key != "" && key != "-" {
			return key
		}
	}
	t.Fatalf("%s declares no field with a yaml key", st)
	return ""
}

// The table above lists exactly the generated structs under models/ that have
// an AdditionalProperties field.
func TestEveryAdditionalPropertiesTypeIsListed(t *testing.T) {
	root := filepath.Join("..", "models")
	found := map[string]bool{}
	err := filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() || !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return err
		}
		file, err := parser.ParseFile(token.NewFileSet(), path, nil, parser.SkipObjectResolution)
		if err != nil {
			return err
		}
		dir, err := filepath.Rel(root, filepath.Dir(path))
		if err != nil {
			return err
		}
		ast.Inspect(file, func(n ast.Node) bool {
			spec, ok := n.(*ast.TypeSpec)
			if !ok {
				return true
			}
			if st, ok := spec.Type.(*ast.StructType); ok {
				for _, field := range st.Fields.List {
					for _, ident := range field.Names {
						if ident.Name == "AdditionalProperties" {
							found[filepath.ToSlash(dir)+"."+spec.Name.Name] = true
						}
					}
				}
			}
			return false
		})
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(found) == 0 {
		t.Fatal("found no AdditionalProperties field under models/")
	}
	var missing, stale []string
	for name := range found {
		if _, ok := additionalPropertiesTypes[name]; !ok {
			missing = append(missing, name)
		}
	}
	for name := range additionalPropertiesTypes {
		if !found[name] {
			stale = append(stale, name)
		}
	}
	sort.Strings(missing)
	sort.Strings(stale)
	if len(missing) > 0 {
		t.Errorf("add these to additionalPropertiesTypes: %s", strings.Join(missing, ", "))
	}
	if len(stale) > 0 {
		t.Errorf("remove these from additionalPropertiesTypes, which no longer have AdditionalProperties: %s", strings.Join(stale, ", "))
	}
}

func additionalProperties(v any) map[string]interface{} {
	return reflect.ValueOf(v).Elem().FieldByName("AdditionalProperties").Interface().(map[string]interface{})
}

func jsonForm(t *testing.T, v any) string {
	t.Helper()
	b, err := json.Marshal(v)
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}
