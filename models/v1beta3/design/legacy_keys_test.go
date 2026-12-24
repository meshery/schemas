package design_test

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/meshery/meshkit/encoding"
	design "github.com/meshery/schemas/models/v1beta3/design"
	yamlv2 "gopkg.in/yaml.v2"
	"gopkg.in/yaml.v3"
)

// The keys a design component's model, registrant and registrant environments
// carried before the component embedded the v1beta2 model with a v1beta3
// registrant, mapped to the keys that now hold the same values. Typed from the
// v1beta1 model and connection struct tags; sub_type and credential_id are
// older still and appear in published Meshery catalog designs.
var (
	legacyModelKeys = map[string]string{
		"connection_id":       "registrantId",
		"components_count":    "componentsCount",
		"relationships_count": "relationshipsCount",
		"created_at":          "createdAt",
		"updated_at":          "updatedAt",
	}
	legacyRegistrantKeys = map[string]string{
		"user_id":       "owner",
		"created_at":    "createdAt",
		"updated_at":    "updatedAt",
		"deleted_at":    "deletedAt",
		"sub_type":      "subType",
		"credential_id": "credentialId",
	}
	legacyEnvironmentKeys = map[string]string{
		"organization_id": "organizationId",
		"created_at":      "createdAt",
		"updated_at":      "updatedAt",
		"deleted_at":      "deletedAt",
	}
)

// getPatternFormat is the body of meshkit's patterns.GetPatternFormat, the
// decode Meshery Cloud and Meshery Server run on every design they read.
// Importing meshkit/models/patterns here would add about a hundred module
// requirements (Helm, client-go) to this module's go.mod, which every consumer
// of these schemas then inherits through minimal version selection.
func getPatternFormat(in string) (*design.PatternFile, error) {
	p := design.PatternFile{}
	if err := encoding.Unmarshal([]byte(in), &p); err != nil {
		return nil, err
	}
	return &p, nil
}

// saves are the ways Meshery Cloud and Meshery write a design they decoded with
// patterns.GetPatternFormat: encoding.Marshal on save and clone and json.Marshal
// on URL import in Meshery Cloud, and gopkg.in/yaml.v2 Marshal on Meshery
// Server's design clone and mesheryctl's design deploy.
var saves = []struct {
	name string
	save func(*design.PatternFile) ([]byte, error)
}{
	{"encoding.Marshal", func(p *design.PatternFile) ([]byte, error) { return encoding.Marshal(p) }},
	{"json.Marshal", func(p *design.PatternFile) ([]byte, error) { return json.Marshal(p) }},
	{"yaml.v2.Marshal", func(p *design.PatternFile) ([]byte, error) { return yamlv2.Marshal(p) }},
}

// A design written with the legacy model and registrant keys keeps their values,
// under the current keys, when it is decoded and saved.
func TestSavingADesignKeepsItsLegacyModelAndRegistrantKeys(t *testing.T) {
	fixtures := []string{
		"legacy_keys_catalog_flowchart.json",
		"legacy_keys_catalog_nginx.json",
		"legacy_keys_v1beta1_model.json",
		"legacy_keys_v1beta1_model.yaml",
	}
	for _, name := range fixtures {
		for format, in := range designForms(t, name) {
			for _, s := range saves {
				t.Run(fmt.Sprintf("%s/%s/%s", name, format, s.name), func(t *testing.T) {
					p, err := getPatternFormat(string(in))
					if err != nil {
						t.Fatalf("GetPatternFormat: %v", err)
					}
					out, err := s.save(p)
					if err != nil {
						t.Fatalf("save: %v", err)
					}
					assertValuesKept(t, decodeDocument(t, in), decodeDocument(t, out))
				})
			}
		}
	}
}

// A design written with current keys only keeps every model and registrant
// value when it is decoded and saved. Each fixture is rewritten with current
// keys only first.
func TestSavingACurrentDesignKeepsItsModelAndRegistrantValues(t *testing.T) {
	for _, name := range []string{"legacy_keys_catalog_nginx.json", "legacy_keys_v1beta1_model.yaml"} {
		for format, in := range designForms(t, name) {
			current := decodeDocument(t, in)
			renameToCurrentKeys(current)
			encoded, err := json.Marshal(current)
			if err != nil {
				t.Fatal(err)
			}
			if format == "yaml" {
				if encoded, err = yaml.Marshal(current); err != nil {
					t.Fatal(err)
				}
			}
			for _, s := range saves {
				t.Run(fmt.Sprintf("%s/%s/%s", name, format, s.name), func(t *testing.T) {
					p, err := getPatternFormat(string(encoded))
					if err != nil {
						t.Fatalf("GetPatternFormat: %v", err)
					}
					out, err := s.save(p)
					if err != nil {
						t.Fatalf("save: %v", err)
					}
					assertValuesKept(t, current, decodeDocument(t, out))
				})
			}
		}
	}
}

// designForms returns the fixture as stored and, for a JSON fixture, the same
// design rendered as YAML, so both of meshkit's decode paths (encoding/json,
// then gopkg.in/yaml.v3) see every fixture.
func designForms(t *testing.T, name string) map[string][]byte {
	t.Helper()
	in, err := os.ReadFile(filepath.Join("testdata", name))
	if err != nil {
		t.Fatal(err)
	}
	if strings.HasSuffix(name, ".yaml") {
		return map[string][]byte{"yaml": in}
	}
	var doc map[string]any
	if err := json.Unmarshal(in, &doc); err != nil {
		t.Fatal(err)
	}
	asYAML, err := yaml.Marshal(doc)
	if err != nil {
		t.Fatal(err)
	}
	return map[string][]byte{"json": in, "yaml": asYAML}
}

func decodeDocument(t *testing.T, data []byte) map[string]any {
	t.Helper()
	var doc map[string]any
	if err := json.Unmarshal(data, &doc); err == nil {
		return doc
	}
	if err := yaml.Unmarshal(data, &doc); err != nil {
		t.Fatalf("decode %q: %v", data, err)
	}
	return doc
}

// assertValuesKept checks every renamed key of each component's model,
// registrant and registrant environments with assertBlockKept.
func assertValuesKept(t *testing.T, in, out map[string]any) {
	t.Helper()
	inComponents, _ := in["components"].([]any)
	outComponents, _ := out["components"].([]any)
	if len(inComponents) == 0 || len(inComponents) != len(outComponents) {
		t.Fatalf("saved %d components from %d", len(outComponents), len(inComponents))
	}
	checked := 0
	for i := range inComponents {
		inModel := object(inComponents[i], "model")
		outModel := object(outComponents[i], "model")
		path := fmt.Sprintf("components[%d].model", i)
		checked += assertBlockKept(t, path, inModel, outModel, legacyModelKeys)

		inRegistrant, outRegistrant := object(inModel, "registrant"), object(outModel, "registrant")
		checked += assertBlockKept(t, path+".registrant", inRegistrant, outRegistrant, legacyRegistrantKeys)

		inEnvironments, _ := inRegistrant["environments"].([]any)
		outEnvironments, _ := outRegistrant["environments"].([]any)
		for j := range inEnvironments {
			if j >= len(outEnvironments) {
				t.Errorf("%s.registrant.environments[%d] was dropped", path, j)
				continue
			}
			checked += assertBlockKept(t, fmt.Sprintf("%s.registrant.environments[%d]", path, j),
				inEnvironments[j].(map[string]any), outEnvironments[j].(map[string]any), legacyEnvironmentKeys)
		}
	}
	if checked == 0 {
		t.Fatal("the fixture carries none of the renamed keys")
	}
}

// assertBlockKept checks, for each renamed key the input block carries in
// either spelling, that the output holds its value under the current key,
// taking the current key's value when the input carries both, and that no
// legacy key is written. It returns how many renamed keys it checked.
func assertBlockKept(t *testing.T, path string, in, out map[string]any, renames map[string]string) int {
	t.Helper()
	checked := 0
	for legacy, current := range renames {
		key := current
		value, ok := in[current]
		if !ok {
			if value, ok = in[legacy]; !ok {
				continue
			}
			key = legacy
		}
		checked++
		got, ok := out[current]
		if !ok {
			t.Errorf("%s: %s=%v was saved without %s", path, key, value, current)
		} else if !sameValue(value, got) {
			t.Errorf("%s: %s=%v was saved as %s=%v", path, key, value, current, got)
		}
		if _, ok := out[legacy]; ok {
			t.Errorf("%s: the legacy key %s was written", path, legacy)
		}
	}
	return checked
}

// renameToCurrentKeys rewrites each component's model, registrant and
// registrant environments to the current spelling of every renamed key.
func renameToCurrentKeys(doc map[string]any) {
	components, _ := doc["components"].([]any)
	for _, c := range components {
		model := object(c, "model")
		renameKeys(model, legacyModelKeys)
		registrant := object(model, "registrant")
		renameKeys(registrant, legacyRegistrantKeys)
		environments, _ := registrant["environments"].([]any)
		for _, e := range environments {
			environment, _ := e.(map[string]any)
			renameKeys(environment, legacyEnvironmentKeys)
		}
	}
}

func renameKeys(block map[string]any, renames map[string]string) {
	for legacy, current := range renames {
		if value, ok := block[legacy]; ok {
			delete(block, legacy)
			if _, taken := block[current]; !taken {
				block[current] = value
			}
		}
	}
}

func object(v any, key string) map[string]any {
	parent, _ := v.(map[string]any)
	child, _ := parent[key].(map[string]any)
	return child
}

// sameValue compares a value read from the input document with the value the
// save wrote: timestamps by instant, numbers by value whichever decoder read
// them, everything else by its JSON form.
func sameValue(want, got any) bool {
	if w, ok := asTime(want); ok {
		g, ok := asTime(got)
		return ok && w.Equal(g)
	}
	if w, ok := asNumber(want); ok {
		g, ok := asNumber(got)
		return ok && w == g
	}
	wantJSON, _ := json.Marshal(want)
	gotJSON, _ := json.Marshal(got)
	return bytes.Equal(wantJSON, gotJSON)
}

func asTime(v any) (time.Time, bool) {
	switch x := v.(type) {
	case time.Time:
		return x, true
	case string:
		parsed, err := time.Parse(time.RFC3339Nano, x)
		return parsed, err == nil
	}
	return time.Time{}, false
}

func asNumber(v any) (float64, bool) {
	switch x := v.(type) {
	case int:
		return float64(x), true
	case float64:
		return x, true
	}
	return 0, false
}
