package validation

import (
	"path/filepath"
	"testing"
)

// The conditional credential write (docs/credential-contract.md): a client
// that spends a one-use refresh token writes the replacement with the
// fingerprint it read, so a stale write never replaces the winner's. The
// fingerprint is read-only server output, the precondition is optional on the
// payload, and a stale one is a 409.
func TestUpdateUserCredentialIsConditionalOnFingerprint(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/credential/api.yml"))

	put := mustLookup(t, doc, "paths", "/api/integrations/credentials", "put")
	if got := mustValue(put, "operationId"); got != "updateUserCredential" {
		t.Fatalf("operationId = %v, want updateUserCredential", got)
	}
	if ref := mustLookup(t, put, "responses", "409", "$ref"); ref != "#/components/responses/CredentialUpdateConflict" {
		t.Errorf("updateUserCredential 409 $ref = %v, want CredentialUpdateConflict", ref)
	}
	// The fingerprint refusal keeps its plain text body.
	if got := mustLookup(t, doc, "components", "responses", "CredentialUpdateConflict", "content", "text/plain", "schema", "type"); got != "string" {
		t.Errorf("CredentialUpdateConflict text/plain schema type = %v, want string", got)
	}

	// Read side: the server's marker, never client-settable.
	credential := mustLookup(t, doc, "components", "schemas", "Credential")
	mustLookup(t, credential, "properties", "fingerprint", "type")
	if _, ok := mappingValue(mustLookup(t, doc, "components", "schemas", "CredentialPayload", "properties"), "fingerprint"); ok {
		t.Error("CredentialPayload must not accept fingerprint; the server computes it")
	}

	// Write side: optional, so an unconditional write stays valid.
	payload := mustLookup(t, doc, "components", "schemas", "CredentialPayload")
	mustLookup(t, payload, "properties", "expectedFingerprint", "type")
	required, _ := mustValue(payload, "required").([]any)
	for _, r := range required {
		if r == "expectedFingerprint" {
			t.Error("expectedFingerprint must stay optional so an unconditional write remains valid")
		}
	}
}
