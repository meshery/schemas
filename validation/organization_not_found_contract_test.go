package validation

import (
	"encoding/json"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

// Meshery Cloud answers the workspace and environment reads with 404 when the
// organization a request names in X-Current-Orgid or orgId does not exist or
// the caller is not a live member of it. It writes the refusal with
// echo.NewHTTPError(404, "Organization not found") through echo's default
// error handler, so the wire body is this JSON object, not a MeshkitError and
// not text/plain.
const servedOrganizationNotFoundBody = `{"message":"Organization not found"}`

func TestOrganizationNotFoundIsDeclared(t *testing.T) {
	root := repoRootDir(t)
	core := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/core/api.yml"))
	v1alpha1 := loadOpenAPIDocument(t, filepath.Join(root, coreV1alpha1Spec))
	if !reflect.DeepEqual(mustLookup(t, core, "components", "schemas", "OrganizationNotFoundError"),
		mustLookup(t, v1alpha1, "components", "schemas", "OrganizationNotFoundError")) {
		t.Error("v1alpha1/core OrganizationNotFoundError differs from v1beta2/core; keep the mirror identical")
	}

	reads := []struct {
		spec, path, operationID string
		// byID reads also answer a plain-text 404 for an unknown workspace or
		// environment, so their 404 carries both bodies.
		byID bool
	}{
		{"schemas/constructs/v1beta1/workspace/api.yml", "/api/workspaces", "getWorkspaces", false},
		{"schemas/constructs/v1beta1/workspace/api.yml", "/api/workspaces/{workspaceId}", "getWorkspaceById", true},
		{"schemas/constructs/v1beta1/environment/api.yml", "/api/environments", "getEnvironments", false},
		{"schemas/constructs/v1beta1/environment/api.yml", "/api/environments/{environmentId}", "getEnvironmentById", true},
		{"schemas/constructs/v1beta3/workspace/api.yml", "/api/workspaces", "getWorkspaces", false},
		{"schemas/constructs/v1beta3/workspace/api.yml", "/api/workspaces/{workspaceId}", "getWorkspaceById", true},
		{"schemas/constructs/v1beta3/environment/api.yml", "/api/environments", "getEnvironments", false},
		{"schemas/constructs/v1beta3/environment/api.yml", "/api/environments/{environmentId}", "getEnvironmentById", true},
	}
	for _, r := range reads {
		version := strings.Split(r.spec, "/")[2]
		t.Run(version+"/"+r.operationID, func(t *testing.T) {
			spec := mustLoadAPISpec(t, r.spec)
			op := spec.Paths.Value(r.path).Get
			if op == nil || op.OperationID != r.operationID {
				t.Fatalf("GET %s is not %s", r.path, r.operationID)
			}
			notFound := op.Responses.Status(404)
			if notFound == nil || notFound.Value == nil {
				t.Fatal("declares no 404")
			}
			jsonBody := notFound.Value.Content.Get("application/json")
			if jsonBody == nil || jsonBody.Schema == nil || jsonBody.Schema.Value == nil {
				t.Fatal("the 404 declares no application/json body")
			}
			schema := jsonBody.Schema.Value
			if err := schema.VisitJSON(mustDecodeJSON(t, servedOrganizationNotFoundBody)); err != nil {
				t.Errorf("the body Meshery Cloud serves does not match the declared 404: %v", err)
			}
			for _, wrong := range []string{`{}`, `{"error":"Organization not found"}`, `{"message":""}`} {
				if err := schema.VisitJSON(mustDecodeJSON(t, wrong)); err == nil {
					t.Errorf("the declared 404 accepts %s", wrong)
				}
			}
			plain := notFound.Value.Content.Get("text/plain")
			if r.byID && plain == nil {
				t.Error("a by-id read must keep the text/plain 404 of an unknown resource")
			}
			if !r.byID && plain != nil {
				t.Error("a list read names no resource in its path, so its 404 has no text/plain body")
			}
		})
	}
}

func mustDecodeJSON(t *testing.T, text string) any {
	t.Helper()
	var v any
	if err := json.Unmarshal([]byte(text), &v); err != nil {
		t.Fatalf("decode %s: %v", text, err)
	}
	return v
}
