package validation

import (
	"maps"
	"net/http"
	"slices"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// The server takes an invitation's organization from the caller's selected
// organization, so neither write may demand orgId, while every response still
// carries it.
func TestInvitationWritesDoNotRequireOrgID(t *testing.T) {
	spec := mustLoadAPISpec(t, invitationV1beta3Spec)
	const orgID = "3f8c5c0e-6b7a-4c53-9a53-0f6f2f1f7a10"
	minimal := map[string]any{"name": "Onboarding", "status": "enabled"}
	with := func(key string, value any) map[string]any {
		body := maps.Clone(minimal)
		body[key] = value
		return body
	}
	without := func(key string) map[string]any {
		body := maps.Clone(minimal)
		delete(body, key)
		return body
	}

	for _, op := range []struct{ method, path string }{
		{http.MethodPost, "/api/organizations/invitations"},
		{http.MethodPut, "/api/organizations/invitations/{invitationId}"},
	} {
		body := invitationRequestSchema(t, spec, op.method, op.path)
		for name, tc := range map[string]struct {
			value map[string]any
			valid bool
		}{
			"orgId omitted":    {minimal, true},
			"orgId sent":       {with("orgId", orgID), true},
			"orgId not string": {with("orgId", 7), false},
			"orgId null":       {with("orgId", nil), false},
			"name omitted":     {without("name"), false},
			"status omitted":   {without("status"), false},
		} {
			t.Run(op.method+" "+name, func(t *testing.T) {
				if err := body.VisitJSON(tc.value); (err == nil) != tc.valid {
					t.Errorf("valid = %v, want %v (error: %v)", err == nil, tc.valid, err)
				}
			})
		}
	}

	if !slices.Contains(spec.Components.Schemas["Invitation"].Value.Required, "orgId") {
		t.Error("the Invitation response must keep orgId in required")
	}
}

func invitationRequestSchema(t *testing.T, spec *openapi3.T, method, path string) *openapi3.Schema {
	t.Helper()
	operation := spec.Paths.Value(path).GetOperation(method)
	if operation == nil || operation.RequestBody == nil {
		t.Fatalf("%s %s declares no request body", method, path)
	}
	return operation.RequestBody.Value.Content.Get("application/json").Schema.Value
}

// An invitation's message is written to the people invited and its description
// is the organization's own note, so the two are separate properties: both
// writes take a message, it is optional, and every read may carry one.
func TestInvitationMessageIsOptionalAndSeparateFromDescription(t *testing.T) {
	spec := mustLoadAPISpec(t, invitationV1beta3Spec)
	body := func(message any) map[string]any {
		return map[string]any{"name": "Onboarding", "status": "enabled", "description": "Contractor seats", "message": message}
	}

	for _, op := range []struct{ method, path string }{
		{http.MethodPost, "/api/organizations/invitations"},
		{http.MethodPut, "/api/organizations/invitations/{invitationId}"},
	} {
		request := invitationRequestSchema(t, spec, op.method, op.path)
		if slices.Contains(request.Required, "message") {
			t.Errorf("%s must not require message", op.method)
		}
		for name, tc := range map[string]struct {
			message any
			valid   bool
		}{
			"sent":           {"We launch on Tuesday.", true},
			"empty":          {"", true},
			"longest":        {strings.Repeat("é", 1000), true},
			"over the limit": {strings.Repeat("é", 1001), false},
			"not a string":   {7, false},
		} {
			t.Run(op.method+" "+name, func(t *testing.T) {
				if err := request.VisitJSON(body(tc.message)); (err == nil) != tc.valid {
					t.Errorf("valid = %v, want %v (error: %v)", err == nil, tc.valid, err)
				}
			})
		}
	}

	entity := spec.Components.Schemas["Invitation"].Value
	if entity.Properties["message"] == nil {
		t.Fatal("the Invitation response must carry message: additionalProperties is false")
	}
	if slices.Contains(entity.Required, "message") {
		t.Error("message must stay optional in the response: invitations made before it have none")
	}
}
