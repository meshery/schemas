package validation

import (
	"maps"
	"path/filepath"
	"reflect"
	"slices"
	"testing"
)

const badgeV1beta2Spec = "schemas/constructs/v1beta2/badge/api.yml"

// Intent: the assignBadges contract Meshery Cloud's badge authority (#6120) is
// coded against. It refuses a caller without the authority with a 403, and a
// write that would wipe or overwrite badges with a 409, both as MeshKit JSON
// error bodies; an unknown recipient is a 404.
func TestAssignBadgesDeclaresItsRefusals(t *testing.T) {
	const path = "/api/identity/users/badges"
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), badgeV1beta2Spec))

	operation := mustLookup(t, doc, "paths", path, "put")
	if got := mustValue(operation, "operationId"); got != "assignBadges" {
		t.Fatalf("PUT %s operationId = %v, want assignBadges", path, got)
	}
	want := []string{"200", "400", "401", "403", "404", "409", "500"}
	if got := sortedMappingKeys(mustValue(operation, "responses")); !reflect.DeepEqual(got, want) {
		t.Fatalf("assignBadges responses = %v, want %v", got, want)
	}

	spec := mustLoadAPISpec(t, badgeV1beta2Spec)
	for _, code := range []string{"403", "409"} {
		assertMeshkitErrorBody(t, spec, path, "put", code)
	}
}

// Intent: the assignBadges 200 is what Meshery Cloud answers. Its handler writes
// the status and no body, so a declared body types a value that never arrives.
func TestAssignBadgesDeclaresNoSuccessBody(t *testing.T) {
	spec := mustLoadAPISpec(t, badgeV1beta2Spec)

	item := spec.Paths.Value("/api/identity/users/badges")
	if item == nil || item.Put == nil {
		t.Fatal("PUT /api/identity/users/badges is not declared")
	}
	response := item.Put.Responses.Status(200)
	if response == nil || response.Value == nil {
		t.Fatal("assignBadges does not declare 200")
	}
	if got := slices.Sorted(maps.Keys(response.Value.Content)); len(got) != 0 {
		t.Errorf("assignBadges 200 media types = %v, want none", got)
	}
}
