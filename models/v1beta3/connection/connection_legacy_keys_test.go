package connection

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/gofrs/uuid"
	"gopkg.in/yaml.v3"
)

// A design registrant as a v1beta1 connection wrote it: the keys renamed when
// the v1beta3 connection replaced it, the older sub_type and credential_id
// spellings published catalog designs carry, and one environment in the
// v1beta1 environment shape.
const legacyRegistrantJSON = `{
  "id": "56fc1fd1-f0c1-21ab-983f-9efa8fec5b2f",
  "name": "meshery",
  "type": "registry",
  "sub_type": "management",
  "credential_id": "9a1f6e1c-3a59-4c8e-9a47-3cbd4e8d2f10",
  "kind": "meshery",
  "status": "registered",
  "user_id": "55555555-5555-4555-8555-555555555555",
  "created_at": "2024-11-12T15:48:23.47713562Z",
  "updated_at": "2024-11-13T09:01:02Z",
  "deleted_at": "2024-12-01T00:00:00Z",
  "environments": [
    {
      "id": "7c0c5b5e-0d3c-4d4b-a8a1-4a0d1f6b9e21",
      "name": "production",
      "description": "",
      "organization_id": "2f0e6c1a-8d7b-4e35-9b0c-6a1d2e3f4a5b",
      "owner": "55555555-5555-4555-8555-555555555555",
      "created_at": "2024-10-01T12:00:00Z",
      "updated_at": "2024-10-02T12:00:00Z",
      "deleted_at": "2024-10-03T12:00:00Z"
    }
  ]
}`

// A registrant written as a v1beta1 connection keeps its owner, timestamps,
// subtype and credential, and its environments keep their organization and
// timestamps, when decoded into the v1beta3 connection.
func TestConnectionReadsLegacyKeys(t *testing.T) {
	for format, decode := range decoders(t, legacyRegistrantJSON) {
		t.Run(format, func(t *testing.T) {
			c := decode()
			assertUUID(t, "owner", c.Owner, "55555555-5555-4555-8555-555555555555")
			assertUUID(t, "credentialId", c.CredentialID, "9a1f6e1c-3a59-4c8e-9a47-3cbd4e8d2f10")
			if c.SubType != "management" {
				t.Errorf("subType = %q, want management", c.SubType)
			}
			assertTime(t, "createdAt", c.CreatedAt, "2024-11-12T15:48:23.47713562Z")
			assertTime(t, "updatedAt", c.UpdatedAt, "2024-11-13T09:01:02Z")
			if !c.DeletedAt.Valid {
				t.Error("deletedAt was not read")
			}
			assertTime(t, "deletedAt", c.DeletedAt.Time, "2024-12-01T00:00:00Z")

			if len(c.Environments) != 1 || c.Environments[0] == nil {
				t.Fatalf("environments = %v, want one", c.Environments)
			}
			e := c.Environments[0]
			if got := e.OrganizationID.String(); got != "2f0e6c1a-8d7b-4e35-9b0c-6a1d2e3f4a5b" {
				t.Errorf("environment organizationId = %s", got)
			}
			assertTime(t, "environment createdAt", e.CreatedAt, "2024-10-01T12:00:00Z")
			assertTime(t, "environment updatedAt", e.UpdatedAt, "2024-10-02T12:00:00Z")
			assertTime(t, "environment deletedAt", e.DeletedAt.Time, "2024-10-03T12:00:00Z")
		})
	}
}

// A registrant carrying both spellings of a key keeps the current key's value.
func TestConnectionCurrentKeyWinsOverLegacyKey(t *testing.T) {
	const doc = `{
  "id": "56fc1fd1-f0c1-21ab-983f-9efa8fec5b2f",
  "owner": "11111111-1111-4111-8111-111111111111",
  "user_id": "55555555-5555-4555-8555-555555555555",
  "createdAt": "2025-01-01T00:00:00Z",
  "created_at": "2024-11-12T15:48:23Z",
  "deletedAt": null,
  "deleted_at": "2024-12-01T00:00:00Z",
  "environments": [
    {"organizationId": "33333333-3333-4333-8333-333333333333", "organization_id": "2f0e6c1a-8d7b-4e35-9b0c-6a1d2e3f4a5b"}
  ]
}`
	for format, decode := range decoders(t, doc) {
		t.Run(format, func(t *testing.T) {
			c := decode()
			assertUUID(t, "owner", c.Owner, "11111111-1111-4111-8111-111111111111")
			assertTime(t, "createdAt", c.CreatedAt, "2025-01-01T00:00:00Z")
			if c.DeletedAt.Valid {
				t.Errorf("deletedAt = %v, want the current key's null", c.DeletedAt.Time)
			}
			if len(c.Environments) != 1 || c.Environments[0] == nil {
				t.Fatalf("environments = %v, want one", c.Environments)
			}
			if got := c.Environments[0].OrganizationID.String(); got != "33333333-3333-4333-8333-333333333333" {
				t.Errorf("environment organizationId = %s, want the current key's value", got)
			}
		})
	}
}

// A registrant read from legacy keys is encoded with current keys only.
func TestConnectionWritesOnlyCurrentKeys(t *testing.T) {
	var c Connection
	if err := json.Unmarshal([]byte(legacyRegistrantJSON), &c); err != nil {
		t.Fatal(err)
	}
	out, err := json.Marshal(c)
	if err != nil {
		t.Fatal(err)
	}
	var written map[string]any
	if err := json.Unmarshal(out, &written); err != nil {
		t.Fatal(err)
	}
	for _, legacy := range []string{"user_id", "created_at", "updated_at", "deleted_at", "sub_type", "credential_id"} {
		if _, ok := written[legacy]; ok {
			t.Errorf("wrote legacy key %s", legacy)
		}
	}
	if written["owner"] != "55555555-5555-4555-8555-555555555555" {
		t.Errorf("owner = %v", written["owner"])
	}
}

// decoders returns the document decoded by encoding/json and, rendered as
// YAML, by gopkg.in/yaml.v3: the two decoders meshkit's encoding.Unmarshal
// tries in turn.
func decoders(t *testing.T, doc string) map[string]func() Connection {
	t.Helper()
	var generic any
	if err := json.Unmarshal([]byte(doc), &generic); err != nil {
		t.Fatal(err)
	}
	asYAML, err := yaml.Marshal(generic)
	if err != nil {
		t.Fatal(err)
	}
	return map[string]func() Connection{
		"json": func() Connection {
			var c Connection
			if err := json.Unmarshal([]byte(doc), &c); err != nil {
				t.Fatalf("json: %v", err)
			}
			return c
		},
		"yaml": func() Connection {
			var c Connection
			if err := yaml.Unmarshal(asYAML, &c); err != nil {
				t.Fatalf("yaml: %v\n%s", err, asYAML)
			}
			return c
		},
	}
}

func assertUUID(t *testing.T, name string, got *uuid.UUID, want string) {
	t.Helper()
	if got == nil {
		t.Errorf("%s was not read", name)
		return
	}
	if got.String() != want {
		t.Errorf("%s = %s, want %s", name, got, want)
	}
}

func assertTime(t *testing.T, name string, got time.Time, want string) {
	t.Helper()
	w, err := time.Parse(time.RFC3339Nano, want)
	if err != nil {
		t.Fatal(err)
	}
	if !got.Equal(w) {
		t.Errorf("%s = %s, want %s", name, got.Format(time.RFC3339Nano), want)
	}
}
