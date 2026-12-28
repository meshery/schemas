package validation

import (
	"path/filepath"
	"testing"
)

// POST /api/pattern takes the optional expectedUpdatedAt precondition and
// answers 412 on a mismatch, as updateLedgerEntry does. It must stay optional:
// mesheryctl and older clients save without it. Like the import, the server
// answers with an array holding the saved design.
func TestDesignSaveContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/design/api.yml"))

	save := mustLookup(t, doc, "paths", "/api/pattern", "post")
	if id, _ := mappingValue(save, "operationId"); id != "saveDesign" {
		t.Errorf("operationId = %v, want saveDesign", id)
	}
	if got := sequenceStrings(mustLookup(t, save, "x-internal")); len(got) != 1 || got[0] != "meshery" {
		t.Errorf("x-internal = %v, want [meshery]", got)
	}
	body, _ := mustLookup(t, save, "requestBody", "content", "application/json", "schema", "$ref").(string)
	if body != "#/components/schemas/DesignSavePayload" {
		t.Errorf("request body = %q", body)
	}
	responses := mustLookup(t, save, "responses")
	for _, code := range []string{"200", "400", "401", "412", "500"} {
		if _, ok := mappingValue(responses, code); !ok {
			t.Errorf("saveDesign must document %s", code)
		}
	}
	saved := mustLookup(t, responses, "200", "content", "application/json", "schema")
	if got, _ := mappingValue(saved, "type"); got != "array" {
		t.Errorf("200 response type = %v, want array", got)
	}

	payload := mustLookup(t, doc, "components", "schemas", "DesignSavePayload")
	if required, ok := mappingValue(payload, "required"); ok {
		t.Errorf("DesignSavePayload requires %v, want every field optional", required)
	}
	expected := mustLookup(t, payload, "properties", "expectedUpdatedAt")
	if got, _ := mappingValue(expected, "format"); got != "date-time" {
		t.Errorf("expectedUpdatedAt format = %v, want date-time", got)
	}
}
