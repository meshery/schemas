package validation

import (
	"path/filepath"
	"reflect"
	"testing"
)

// Intent: meshery/schemas#1650. Meshery Server registers no route at
// /api/identity/orgs/{orgId}/users, so a "meshery" tag on getUsersForOrg ships
// a mesheryApi request that answers 404. In Meshery the remote provider's route
// is reached through the server's /api/extensions proxy instead.
func TestGetUsersForOrgIsCloudOnly(t *testing.T) {
	for _, spec := range []string{
		"schemas/constructs/v1beta1/user/api.yml",
		"schemas/constructs/v1beta2/user/api.yml",
	} {
		doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), spec))
		operation := mustLookup(t, doc, "paths", "/api/identity/orgs/{orgId}/users", "get")
		if got := mustValue(operation, "operationId"); got != "getUsersForOrg" {
			t.Errorf("%s: operationId = %v, want getUsersForOrg", spec, got)
		}
		if got := sequenceStrings(mustValue(operation, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
			t.Errorf("%s: getUsersForOrg x-internal = %v, want [cloud]", spec, got)
		}
	}
}
