package model

import (
	"encoding/json"
	"testing"

	"gopkg.in/yaml.v3"
)

// A model carrying both spellings of a key keeps the current key's value.
func TestModelDefinitionCurrentKeyWinsOverLegacyKey(t *testing.T) {
	const doc = `{
  "name": "kubernetes",
  "registrantId": "11111111-1111-4111-8111-111111111111",
  "connection_id": "44444444-4444-4444-8444-444444444444",
  "componentsCount": 2,
  "components_count": 7,
  "createdAt": "2025-06-01T00:00:00Z",
  "created_at": "2025-01-02T03:04:05Z",
  "registrant": {"id": "44444444-4444-4444-8444-444444444444"}
}`
	for format, decode := range decoders(t, doc) {
		t.Run(format, func(t *testing.T) {
			m := decode()
			if got := m.RegistrantId.String(); got != "11111111-1111-4111-8111-111111111111" {
				t.Errorf("registrantId = %s, want the current key's value", got)
			}
			if m.ComponentsCount != 2 {
				t.Errorf("componentsCount = %d, want 2", m.ComponentsCount)
			}
			if got := m.CreatedAt.UTC().Format("2006-01-02"); got != "2025-06-01" {
				t.Errorf("createdAt = %s, want 2025-06-01", got)
			}
		})
	}
}

// A model that names no registrantId takes its registrant's id. Saves that
// dropped connection_id wrote the nil UUID in its place, which names no
// registrant either.
func TestModelDefinitionTakesRegistrantIdFromRegistrant(t *testing.T) {
	cases := map[string]string{
		"absent": `{"name": "kubernetes", "registrant": {"id": "44444444-4444-4444-8444-444444444444"}}`,
		"nil":    `{"name": "kubernetes", "registrantId": "00000000-0000-0000-0000-000000000000", "registrant": {"id": "44444444-4444-4444-8444-444444444444"}}`,
	}
	for name, doc := range cases {
		for format, decode := range decoders(t, doc) {
			t.Run(name+"/"+format, func(t *testing.T) {
				if got := decode().RegistrantId.String(); got != "44444444-4444-4444-8444-444444444444" {
					t.Errorf("registrantId = %s, want the registrant's id", got)
				}
			})
		}
	}
}

// A registrantId the document names is kept even when the registrant's own id
// differs.
func TestModelDefinitionKeepsANamedRegistrantId(t *testing.T) {
	const doc = `{"name": "kubernetes", "registrantId": "11111111-1111-4111-8111-111111111111", "registrant": {"id": "44444444-4444-4444-8444-444444444444"}}`
	for format, decode := range decoders(t, doc) {
		t.Run(format, func(t *testing.T) {
			if got := decode().RegistrantId.String(); got != "11111111-1111-4111-8111-111111111111" {
				t.Errorf("registrantId = %s, want the named one", got)
			}
		})
	}
}

// decoders returns the document decoded by encoding/json and, rendered as
// YAML, by gopkg.in/yaml.v3: the two decoders meshkit's encoding.Unmarshal
// tries in turn.
func decoders(t *testing.T, doc string) map[string]func() ModelDefinition {
	t.Helper()
	var generic any
	if err := json.Unmarshal([]byte(doc), &generic); err != nil {
		t.Fatal(err)
	}
	asYAML, err := yaml.Marshal(generic)
	if err != nil {
		t.Fatal(err)
	}
	return map[string]func() ModelDefinition{
		"json": func() ModelDefinition {
			var m ModelDefinition
			if err := json.Unmarshal([]byte(doc), &m); err != nil {
				t.Fatalf("json: %v", err)
			}
			return m
		},
		"yaml": func() ModelDefinition {
			var m ModelDefinition
			if err := yaml.Unmarshal(asYAML, &m); err != nil {
				t.Fatalf("yaml: %v\n%s", err, asYAML)
			}
			return m
		},
	}
}
