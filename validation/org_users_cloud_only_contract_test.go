package validation

import (
	"path/filepath"
	"reflect"
	"testing"
)

// Intent: meshery/schemas#1650. Meshery Server registers no route at
// /api/identity/orgs/{orgId}/users, so a "meshery" tag on getUsersForOrg ships
// a mesheryApi request that answers 404. In Meshery the remote provider's route
// is reached through the server's /api/extensions proxy instead. The owner chose
// to scan every user spec, so a later version cannot repeat the tag unnoticed.
func TestGetUsersForOrgIsCloudOnlyInEveryUserSpec(t *testing.T) {
	const wantPath = "/api/identity/orgs/{orgId}/users"
	specs, err := filepath.Glob(filepath.Join(repoRootDir(t), "schemas/constructs/*/user/api.yml"))
	if err != nil {
		t.Fatalf("globbing user specs: %v", err)
	}

	declaredIn := map[string]bool{}
	for _, spec := range specs {
		doc := loadOpenAPIDocument(t, spec)
		paths, ok := doc["paths"].(map[string]any)
		if !ok {
			t.Errorf("%s: no paths map found", spec)
			continue
		}
		for path, item := range paths {
			methods, ok := item.(map[string]any)
			if !ok {
				t.Errorf("%s: path %s is not a path item", spec, path)
				continue
			}
			for method, raw := range methods {
				operation, ok := raw.(map[string]any)
				if !ok || operation["operationId"] != "getUsersForOrg" {
					continue
				}
				rel, err := filepath.Rel(repoRootDir(t), spec)
				if err != nil {
					t.Fatalf("relative path of %s: %v", spec, err)
				}
				name := filepath.ToSlash(rel)
				declaredIn[name] = true
				if path != wantPath || method != "get" {
					t.Errorf("%s: getUsersForOrg is %s %s, want get %s", name, method, path, wantPath)
				}
				if got := sequenceStrings(operation["x-internal"]); !reflect.DeepEqual(got, []string{"cloud"}) {
					t.Errorf("%s: getUsersForOrg x-internal = %v, want [cloud]", name, got)
				}
			}
		}
	}

	// The issue names both versions that declare the operation today, so an
	// empty or mis-globbed scan must fail rather than pass vacuously.
	for _, required := range []string{
		"schemas/constructs/v1beta1/user/api.yml",
		"schemas/constructs/v1beta2/user/api.yml",
	} {
		if !declaredIn[required] {
			t.Errorf("%s: no getUsersForOrg operation found, want one", required)
		}
	}
}
