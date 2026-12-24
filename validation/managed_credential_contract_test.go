package validation

import (
	"fmt"
	"path/filepath"
	"strings"
	"testing"
)

const credentialSpec = "schemas/constructs/v1beta2/credential/api.yml"

// gdrive-oauth is the type Meshery Cloud stores a Google Drive connection's
// tokens under (models.GDriveCredentialType there).
const gdriveCredentialType = "gdrive-oauth"

func credentialOperation(t *testing.T, path, method, operationID string) any {
	t.Helper()
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), credentialSpec))
	op := mustLookup(t, doc, "paths", path, method)
	if got := mustValue(op, "operationId"); got != operationID {
		t.Fatalf("%s %s operationId = %v, want %s", method, path, got, operationID)
	}
	return op
}

// flatDescription folds a YAML block description to single spaces, so a
// sentence is found wherever the source wraps it.
func flatDescription(node any) string {
	return strings.Join(strings.Fields(fmt.Sprint(mustValue(node, "description"))), " ")
}

// Intent: the shared credential contract names the credentials Cloud writes
// itself (docs/credential-contract.md, Managed credentials), so every rule
// below has one definition to point at.
func TestManagedCredentialTypeNamesTheDriveCredential(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), credentialSpec))
	managed := mustLookup(t, doc, "components", "schemas", "ManagedCredentialType")
	if got := mustValue(managed, "type"); got != "string" {
		t.Errorf("ManagedCredentialType type = %v, want string", got)
	}
	values, _ := mustValue(managed, "enum").([]any)
	found := false
	for _, v := range values {
		if v == gdriveCredentialType {
			found = true
		}
	}
	if !found {
		t.Errorf("ManagedCredentialType enum = %v, want it to list %q", values, gdriveCredentialType)
	}

	conflict := mustLookup(t, doc, "components", "responses", "ManagedCredentialConflict")
	ref := mustLookup(t, conflict, "content", "application/json", "schema", "$ref")
	if !strings.HasSuffix(fmt.Sprint(ref), "core/api.yml#/components/schemas/MeshkitError") {
		t.Errorf("ManagedCredentialConflict body $ref = %v, want the MeshKit error", ref)
	}
}

// Intent: the secret of a managed credential cannot be replaced in place, and
// no credential can be created as, or turned into, a managed one through the
// generic write operations.
func TestManagedCredentialIsRefusedOnSaveAndUpdate(t *testing.T) {
	save := credentialOperation(t, "/api/integrations/credentials", "post", "saveUserCredential")
	if ref := mustLookup(t, save, "responses", "409", "$ref"); ref != "#/components/responses/ManagedCredentialConflict" {
		t.Errorf("saveUserCredential 409 $ref = %v, want ManagedCredentialConflict", ref)
	}

	update := credentialOperation(t, "/api/integrations/credentials", "put", "updateUserCredential")
	if ref := mustLookup(t, update, "responses", "409", "$ref"); ref != "#/components/responses/CredentialUpdateConflict" {
		t.Fatalf("updateUserCredential 409 $ref = %v, want CredentialUpdateConflict", ref)
	}
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), credentialSpec))
	content := mustLookup(t, doc, "components", "responses", "CredentialUpdateConflict", "content")
	// The fingerprint refusal is plain text and the managed refusal is a
	// MeshKit error, so the one 409 declares both bodies.
	mustLookup(t, content, "text/plain", "schema", "type")
	ref := mustLookup(t, content, "application/json", "schema", "$ref")
	if !strings.HasSuffix(fmt.Sprint(ref), "core/api.yml#/components/schemas/MeshkitError") {
		t.Errorf("CredentialUpdateConflict JSON body $ref = %v, want the MeshKit error", ref)
	}

	want := "An update of a managed credential (the stored or the submitted `type` is a `ManagedCredentialType`) is refused with a 409 MeshKit error, with or without `expectedFingerprint`, and nothing is changed"
	if got := flatDescription(update); !strings.Contains(got, want) {
		t.Errorf("updateUserCredential must state the managed refusal %q; description is %q", want, got)
	}
}

// Intent: the credential list never returns the secret of a managed
// credential. Cloud does not serve the omission yet, and the description must
// keep saying so (docs/schema-review-checklist.md, common mistake 33).
func TestManagedCredentialSecretIsNotListed(t *testing.T) {
	list := credentialOperation(t, "/api/integrations/credentials", "get", "getUserCredentials")
	got := flatDescription(list)
	for _, want := range []string{
		"The item of a managed credential (one whose `type` is a `ManagedCredentialType`) carries no `secret`: the list never returns it.",
		"Meshery Cloud does not serve that omission yet (layer5io/meshery-cloud#6856): today the list returns the stored secret of every credential.",
	} {
		if !strings.Contains(got, want) {
			t.Errorf("getUserCredentials must state %q; description is %q", want, got)
		}
	}

	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), credentialSpec))
	credential := mustLookup(t, doc, "components", "schemas", "Credential")
	// These two descriptions reach the generated Go and TypeScript, where no
	// operation text stands beside them to say what is not served.
	secret := flatDescription(mustLookup(t, credential, "properties", "secret"))
	wantSecret := "Planned and not yet served (layer5io/meshery-cloud#6856): `getUserCredentials` omits it for a managed credential. Today the list returns it for every credential."
	if !strings.Contains(secret, wantSecret) {
		t.Errorf("Credential.secret must state %q; description is %q", wantSecret, secret)
	}
	managed := flatDescription(mustLookup(t, doc, "components", "schemas", "ManagedCredentialType"))
	wantManaged := "Planned and not yet served (layer5io/meshery-cloud#6856): `transferCredentialOwnership` refuses it with a 409 and `getUserCredentials` returns it without its `secret`."
	if !strings.Contains(managed, wantManaged) {
		t.Errorf("ManagedCredentialType must state %q; description is %q", wantManaged, managed)
	}
	required, _ := mustValue(credential, "required").([]any)
	for _, r := range required {
		if r == "secret" {
			t.Error("Credential.secret must stay optional so a managed credential can be listed without it")
		}
	}
}

// Intent: a managed credential does not change owner apart from its
// connection, and the right to transfer any credential never reads its secret.
func TestManagedCredentialIsRefusedOnTransfer(t *testing.T) {
	transfer := credentialOperation(t, "/api/integrations/credentials/{credentialId}/transfer", "post", "transferCredentialOwnership")
	if ref := mustLookup(t, transfer, "responses", "409", "$ref"); ref != "#/components/responses/ManagedCredentialConflict" {
		t.Errorf("transferCredentialOwnership 409 $ref = %v, want ManagedCredentialConflict", ref)
	}
	got := flatDescription(transfer)
	for _, want := range []string{
		"The 200 answer carries no `secret` for any credential",
		"Meshery Cloud does not serve this operation yet (layer5io/meshery-cloud#6856).",
	} {
		if !strings.Contains(got, want) {
			t.Errorf("transferCredentialOwnership must state %q; description is %q", want, got)
		}
	}
}

// Intent: the generic delete never removes a managed credential from under
// its connection; disconnecting the connection is the one way to remove it.
func TestManagedCredentialIsRefusedOnDelete(t *testing.T) {
	del := credentialOperation(t, "/api/integrations/credentials", "delete", "deleteUserCredential")
	if ref := mustLookup(t, del, "responses", "409", "$ref"); ref != "#/components/responses/ManagedCredentialConflict" {
		t.Errorf("deleteUserCredential 409 $ref = %v, want ManagedCredentialConflict", ref)
	}
	want := "it is removed only by disconnecting the connection that references it"
	if got := flatDescription(del); !strings.Contains(got, want) {
		t.Errorf("deleteUserCredential must state %q; description is %q", want, got)
	}
}
