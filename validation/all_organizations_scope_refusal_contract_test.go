package validation

import (
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// Meshery Cloud answers two kinds of 403 on each read below, the reads whose
// orgId it lets be "all": the environment reads, getWorkspaces and
// getWorkspaceById (orgId query), and seven organization-scoped identity
// reads (path orgId). Other /api/identity/orgs/{orgId}/... routes answer all
// with 400 before the organization context runs. These are the bodies it
// serves, captured from its production route table (the echo body names the
// caller's email):
//
//   - orgId=all from a caller without View All Organizations: the org-context
//     middleware returns echo.NewHTTPError(403, "user <email> lacks ..."), which
//     echo's default error handler writes as {"message": ...}.
//   - A keychain-scoped token its route does not admit: TokenScopeRouteGate
//     answers a MeshKit error body.
const (
	servedAllOrganizationsScopeRefusal = `{"message":"user someone@example.com lacks the permission to operate across all organizations"}`
	servedTokenScopeRefusal            = `{"code":"meshery_cloud-3639","error":"This token is restricted to keychains and cannot be used for this request","probableCause":["The token was issued restricted to keychains, and the route is not yet gated by a permission key"],"severity":"alert","suggestedRemediation":["Use an unrestricted token for this request, or wait until the route is gated by a permission key a keychain can grant"]}`
)

func TestAllOrganizationsScopeRefusalIsDeclared(t *testing.T) {
	root := repoRootDir(t)
	core := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/core/api.yml"))
	v1alpha1 := loadOpenAPIDocument(t, filepath.Join(root, coreV1alpha1Spec))
	if !reflect.DeepEqual(mustLookup(t, core, "components", "schemas", "AllOrganizationsScopeRefusedError"),
		mustLookup(t, v1alpha1, "components", "schemas", "AllOrganizationsScopeRefusedError")) {
		t.Error("v1alpha1/core AllOrganizationsScopeRefusedError differs from v1beta2/core; keep the mirror identical")
	}

	// v1beta1 declares the environment reads' orgId as a bare string that never
	// rejected anything, so only those rows skip the rejection checks. The
	// exception is listed here rather than read from the schema under test, so
	// a constrained orgId that loses its pattern still fails.
	reads := []struct {
		spec, path, operationID, orgIDIn string
		unconstrainedOrgID               bool
	}{
		{"schemas/constructs/v1beta1/environment/api.yml", "/api/environments", "getEnvironments", "query", true},
		{"schemas/constructs/v1beta1/environment/api.yml", "/api/environments/{environmentId}", "getEnvironmentById", "query", true},
		{"schemas/constructs/v1beta3/environment/api.yml", "/api/environments", "getEnvironments", "query", false},
		{"schemas/constructs/v1beta3/environment/api.yml", "/api/environments/{environmentId}", "getEnvironmentById", "query", false},
		{"schemas/constructs/v1beta3/workspace/api.yml", "/api/workspaces", "getWorkspaces", "query", false},
		{"schemas/constructs/v1beta3/workspace/api.yml", "/api/workspaces/{workspaceId}", "getWorkspaceById", "query", false},
		{"schemas/constructs/v1beta2/user/api.yml", "/api/identity/orgs/{orgId}/users", "getUsersForOrg", "path", false},
		{"schemas/constructs/v1beta2/key/api.yml", "/api/identity/orgs/{orgId}/users/keys", "getUserKeys", "path", false},
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams", "getTeams", "path", false},
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams/{teamId}", "getTeamById", "path", false},
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams/{teamId}/users", "listUsersNotInTeam", "path", false},
		{"schemas/constructs/v1beta2/role/api.yml", "/api/identity/orgs/{orgId}/roles", "getAllRoles", "path", false},
		{"schemas/constructs/v1beta2/role/api.yml", "/api/identity/orgs/{orgId}/roles/{roleId}/keychains", "getRoleKeychains", "path", false},
	}
	for _, r := range reads {
		version := strings.Split(r.spec, "/")[2]
		t.Run(version+"/"+r.operationID, func(t *testing.T) {
			spec := mustLoadAPISpec(t, r.spec)
			op := spec.Paths.Value(r.path).Get
			if op == nil || op.OperationID != r.operationID {
				t.Fatalf("GET %s is not %s", r.path, r.operationID)
			}
			forbidden := op.Responses.Status(403)
			if forbidden == nil || forbidden.Value == nil {
				t.Fatal("declares no 403")
			}
			body := forbidden.Value.Content.Get("application/json")
			if body == nil || body.Schema == nil || body.Schema.Value == nil {
				t.Fatal("the 403 declares no application/json body")
			}
			schema := body.Schema.Value
			for name, served := range map[string]string{
				"orgId=all refusal":   servedAllOrganizationsScopeRefusal,
				"token scope refusal": servedTokenScopeRefusal,
			} {
				if err := schema.VisitJSON(mustDecodeJSON(t, served)); err != nil {
					t.Errorf("the %s Meshery Cloud serves does not match the declared 403: %v", name, err)
				}
			}
			for _, wrong := range []string{`{}`, `{"message":""}`, `{"error":""}`} {
				if err := schema.VisitJSON(mustDecodeJSON(t, wrong)); err == nil {
					t.Errorf("the declared 403 accepts %s", wrong)
				}
			}

			orgID := op.Parameters.GetByInAndName(r.orgIDIn, "orgId")
			if orgID == nil || orgID.Schema == nil || orgID.Schema.Value == nil {
				t.Fatalf("takes no orgId %s parameter", r.orgIDIn)
			}
			assertOrgIDAdmitsAllScope(t, orgID.Schema.Value, !r.unconstrainedOrgID)
		})
	}
}

// A write names one organization, so only the reads above admit "all". On
// the write routes of the same paths Meshery Cloud has no all-scope
// behavior to honor: createTeam with orgId=all from a View All
// Organizations holder files the team under whichever organization comes
// first. Their orgId stays a UUID.
func TestIdentityWritesRefuseAllOrganizationsScope(t *testing.T) {
	writes := []struct {
		spec, path, method, operationID string
	}{
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams", "POST", "createTeam"},
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams/{teamId}", "PUT", "updateTeam"},
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams/{teamId}", "DELETE", "deleteTeam"},
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams/{teamId}/users/{userId}", "POST", "addUserToTeam"},
		{"schemas/constructs/v1beta2/team/api.yml", "/api/identity/orgs/{orgId}/teams/{teamId}/users/{userId}", "DELETE", "removeUserFromTeam"},
		{"schemas/constructs/v1beta2/role/api.yml", "/api/identity/orgs/{orgId}/roles", "POST", "upsertRole"},
		{"schemas/constructs/v1beta2/role/api.yml", "/api/identity/orgs/{orgId}/roles", "PUT", "bulkEditRoleHolder"},
		{"schemas/constructs/v1beta2/role/api.yml", "/api/identity/orgs/{orgId}/roles/{roleId}/keychains/{keychainId}", "POST", "assignKeychainToRole"},
		{"schemas/constructs/v1beta2/role/api.yml", "/api/identity/orgs/{orgId}/roles/{roleId}/keychains/{keychainId}", "DELETE", "unassignKeychainFromRole"},
	}
	for _, w := range writes {
		t.Run(w.operationID, func(t *testing.T) {
			spec := mustLoadAPISpec(t, w.spec)
			op := spec.Paths.Value(w.path).GetOperation(w.method)
			if op == nil || op.OperationID != w.operationID {
				t.Fatalf("%s %s is not %s", w.method, w.path, w.operationID)
			}
			orgID := op.Parameters.GetByInAndName("path", "orgId")
			if orgID == nil || orgID.Schema == nil || orgID.Schema.Value == nil {
				t.Fatal("takes no orgId path parameter")
			}
			if err := orgID.Schema.Value.VisitJSON("all"); err == nil {
				t.Error("orgId accepts all on a write")
			}
			if err := orgID.Schema.Value.VisitJSON("3a1c1f1e-2b64-4f4c-9d7e-6c8b5a4e2f10"); err != nil {
				t.Errorf("orgId rejects a UUID: %v", err)
			}
		})
	}
}

// Meshery Cloud compares orgId with the literal "all" and otherwise parses a
// UUID, so those two are the values the contract admits.
func assertOrgIDAdmitsAllScope(t *testing.T, schema *openapi3.Schema, rejectsOthers bool) {
	t.Helper()
	for _, accepted := range []string{"all", "3a1c1f1e-2b64-4f4c-9d7e-6c8b5a4e2f10"} {
		if err := schema.VisitJSON(accepted); err != nil {
			t.Errorf("orgId rejects %q: %v", accepted, err)
		}
	}
	if !rejectsOthers {
		return
	}
	for _, rejected := range []string{"everything", "ALL", "all ", "3a1c1f1e-2b64-4f4c-9d7e"} {
		if err := schema.VisitJSON(rejected); err == nil {
			t.Errorf("orgId accepts %q", rejected)
		}
	}
}
