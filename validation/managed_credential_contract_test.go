package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"unicode"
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

// linkedinCredentialType is the type Meshery Cloud's LinkedIn sign-in must
// store its LinkedInCredential under.
const linkedinCredentialType = "linkedin-oauth"

// Intent: the LinkedIn sign-in credential is a managed credential, so the
// managed credential rules cover it and the LinkedIn contract points at them.
func TestLinkedInCredentialIsManaged(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, credentialSpec))
	managed := mustLookup(t, doc, "components", "schemas", "ManagedCredentialType")
	values, _ := mustValue(managed, "enum").([]any)
	names, _ := mustValue(managed, "x-enum-varnames").([]any)
	if len(names) != len(values) {
		t.Fatalf("ManagedCredentialType has %d values and %d x-enum-varnames", len(values), len(names))
	}
	index := -1
	for i, v := range values {
		if v == linkedinCredentialType {
			index = i
		}
	}
	if index < 0 {
		t.Fatalf("ManagedCredentialType enum = %v, want it to list %q", values, linkedinCredentialType)
	}
	// Downstream Go reads the value through this constant name.
	if names[index] != "ManagedCredentialTypeLinkedInOAuth" {
		t.Errorf("x-enum-varnames for %q = %v, want ManagedCredentialTypeLinkedInOAuth", linkedinCredentialType, names[index])
	}
	// Cloud's refusal checks only the Drive type today
	// (docs/schema-review-checklist.md, common mistake 33).
	wantServed := "Meshery Cloud refuses only `gdrive-oauth` on save, update and delete today; refusing `linkedin-oauth` and `youtube-oauth` there is planned and not yet served (layer5io/meshery-cloud#6856)."
	if got := flatDescription(managed); !strings.Contains(got, wantServed) {
		t.Errorf("ManagedCredentialType must state %q; description is %q", wantServed, got)
	}

	connection := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/connection/api.yml"))
	credential := mustLookup(t, connection, "components", "schemas", "LinkedInCredential")
	gotCredential := flatDescription(credential)
	for _, want := range []string{
		"The credential's `type` is `" + linkedinCredentialType + "`, a v1beta2 `ManagedCredentialType`",
		// This description reaches the generated connection types, where the
		// enum's own not-served sentence does not stand beside it.
		"Planned and not yet served (layer5io/meshery-cloud#6856): Meshery Cloud does not refuse `" + linkedinCredentialType + "` on those operations yet.",
	} {
		if !strings.Contains(gotCredential, want) {
			t.Errorf("LinkedInCredential must state %q; description is %q", want, gotCredential)
		}
	}

	linkedinDoc := readDoc(t, filepath.Join(root, "docs/linkedin-connection-contract.md"))
	link := "](credential-contract.md#managed-credentials)"
	if !strings.Contains(linkedinDoc, link) {
		t.Errorf("docs/linkedin-connection-contract.md must link the managed rules with %q", link)
	}
	wantDocType := "The credential's `type` is `" + linkedinCredentialType + "`, a `ManagedCredentialType`"
	if !strings.Contains(strings.Join(strings.Fields(linkedinDoc), " "), wantDocType) {
		t.Errorf("docs/linkedin-connection-contract.md must state %q", wantDocType)
	}
	credentialDoc := readDoc(t, filepath.Join(root, "docs/credential-contract.md"))
	if !hasHeadingAnchor(credentialDoc, "managed-credentials") {
		t.Error("docs/credential-contract.md has no heading with anchor managed-credentials, so the LinkedIn contract's link is broken")
	}
}

func readDoc(t *testing.T, path string) string {
	t.Helper()
	b, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("read %s: %v", path, err)
	}
	return string(b)
}

// hasHeadingAnchor reports whether a Markdown heading renders to anchor on
// GitHub: lower case, spaces to hyphens, other punctuation dropped. Only ATX
// headings outside fenced code blocks count, so a shell or YAML comment such
// as "# Managed credentials" inside a fence cannot stand in for a renamed
// heading.
func hasHeadingAnchor(markdown, anchor string) bool {
	// A fence closes only on a run of its own character at least as long as
	// the one that opened it, so a four-backtick block may quote a
	// three-backtick one.
	fence := ""
	for _, line := range strings.Split(markdown, "\n") {
		marker := fenceMarker(strings.TrimLeft(line, " "))
		if fence != "" {
			if marker != "" && marker[0] == fence[0] && len(marker) >= len(fence) {
				fence = ""
			}
			continue
		}
		if marker != "" {
			fence = marker
			continue
		}
		level := len(line) - len(strings.TrimLeft(line, "#"))
		if level < 1 || level > 6 || !strings.HasPrefix(line[level:], " ") {
			continue
		}
		title := strings.TrimSpace(line[level:])
		var slug strings.Builder
		for _, r := range strings.ToLower(title) {
			switch {
			case r == ' ' || r == '-':
				slug.WriteRune('-')
			case r == '_' || unicode.IsLetter(r) || unicode.IsDigit(r):
				slug.WriteRune(r)
			}
		}
		if slug.String() == anchor {
			return true
		}
	}
	return false
}

// fenceMarker returns the run of three or more backticks or tildes a line
// starts with, or "" when it starts no fence.
func fenceMarker(line string) string {
	if line == "" || (line[0] != '`' && line[0] != '~') {
		return ""
	}
	n := len(line) - len(strings.TrimLeft(line, line[:1]))
	if n < 3 {
		return ""
	}
	return line[:n]
}
