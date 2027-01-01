package validation

import (
	"path/filepath"
	"strings"
	"testing"
)

func deleteConnectionOperation(t *testing.T) any {
	t.Helper()
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	op := mustLookup(t, doc, "paths", "/api/integrations/connections/{connectionId}", "delete")
	if got := mustValue(op, "operationId"); got != "deleteConnection" {
		t.Fatalf("DELETE /api/integrations/connections/{connectionId} operationId = %v, want deleteConnection", got)
	}
	return op
}

// Intent: a generic delete must not remove the connection a person needs to
// end a sign-in through while its token stays stored and its grant stays live
// (docs/credential-contract.md, Managed credentials). The rule rides on the
// 204 the operation always declared, so its sentences are the contract;
// docs/schema-review-checklist.md item 33 pins description contracts this way.
func TestConnectionDeleteEndsTheSignInThatStoredItsCredential(t *testing.T) {
	desc := flatDescription(deleteConnectionOperation(t))
	for _, sentence := range []string{
		"A connection whose sign-in flow stored its credential is never deleted from under that sign-in",
		"the delete first ends the sign-in, then removes the connection and its credential together",
		"a connection whose `credentialId` names a managed credential (`ManagedCredentialType` in the v1beta2 `credential` construct), a `linkedin` connection of sub-type `oauth` and a `youtube` connection of sub-type `oauth`",
		"Deleting a `gdrive` connection that holds a `gdrive-oauth` credential asks Google to revoke the grant when no other live connection holds that Google account, then deletes the connection and the credential",
		"Deleting a `linkedin` connection of sub-type `oauth` whose status is `connected` does what `disconnectLinkedIn` does before the row goes",
		"deletes the stored `LinkedInCredential` without waiting on LinkedIn, then deletes the connection and answers `204`",
		"Deleting a `youtube` connection of sub-type `oauth` whose status is `connected` does what `revokeYouTubeSignIn` does before the row goes",
		"deletes the stored `youtube-oauth` credential, with its refresh token, without waiting on Google, then deletes the connection and answers `204`",
		"asks Google to revoke the grant when no other live `youtube` connection of sub-type `oauth`, of any person, holds the same Google account's grant",
		"while another live connection holds it the grant stays live",
		"its `metadata.googleAccountKey` is the same, or when it is on the same channel and either connection has no `googleAccountKey`",
		"Two Google accounts managing one channel each hold their own grant",
	} {
		if !strings.Contains(desc, sentence) {
			t.Errorf("deleteConnection description lacks %q", sentence)
		}
	}
}

// Intent: a Drive delete Google did not confirm must not strand the grant, so
// it is refused with a typed 502 and keeps both rows for a repeat.
func TestConnectionDeleteDeclaresTheUnconfirmedRevoke(t *testing.T) {
	del := deleteConnectionOperation(t)
	if ref := mustLookup(t, del, "responses", "502", "$ref"); ref != "#/components/responses/MeshkitError502" {
		t.Errorf("deleteConnection 502 $ref = %v, want MeshkitError502", ref)
	}
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	if ref := mustLookup(t, doc, "components", "responses", "MeshkitError502", "$ref"); ref != "../../v1beta2/core/api.yml#/components/responses/MeshkitError502" {
		t.Errorf("connection MeshkitError502 $ref = %v, want the shared core response", ref)
	}
	want := "the call answers a `502` MeshKit error and the connection and its credential stay"
	if got := flatDescription(del); !strings.Contains(got, want) {
		t.Errorf("deleteConnection must state %q; description is %q", want, got)
	}
}
