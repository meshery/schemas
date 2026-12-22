package validation

import "testing"

const identityProviderAPI = "schemas/constructs/v1beta3/identity_provider/api.yml"

func TestIdentityProviderOperations(t *testing.T) {
	spec := mustLoadAPISpec(t, identityProviderAPI)

	const env = "/api/orgs/{orgId}/environments/identity-providers"
	const list = env + "/connections"
	const one = list + "/{providerId}"
	cases := []struct {
		path, method, operationID string
		responses                 []string
	}{
		{env, "GET", "getIdentityProvidersEnvironment", []string{"200", "400"}},
		{env, "POST", "createIdentityProvidersEnvironment", []string{"200", "201", "400"}},
		{env, "DELETE", "deleteIdentityProvidersEnvironment", []string{"204", "400"}},
		{list, "GET", "listIdentityProviderConnections", []string{"200", "400"}},
		{list, "POST", "createIdentityProviderConnection", []string{"201", "400", "409"}},
		{one, "GET", "getIdentityProviderConnection", []string{"200", "400"}},
		{one, "PUT", "updateIdentityProviderConnection", []string{"200", "400"}},
		{one, "DELETE", "deleteIdentityProviderConnection", []string{"204", "400"}},
	}

	declared := 0
	for _, item := range spec.Paths.Map() {
		declared += len(item.Operations())
	}
	if declared != len(cases) {
		t.Errorf("declared operations = %d, want %d", declared, len(cases))
	}

	for _, c := range cases {
		item := spec.Paths.Value(c.path)
		if item == nil || item.GetOperation(c.method) == nil {
			t.Errorf("%s %s is not declared", c.method, c.path)
			continue
		}
		op := item.GetOperation(c.method)
		if op.OperationID != c.operationID {
			t.Errorf("%s %s operationId = %q, want %q", c.method, c.path, op.OperationID, c.operationID)
		}
		for _, status := range c.responses {
			if op.Responses.Value(status) == nil {
				t.Errorf("%s has no %s response", c.operationID, status)
			}
		}
	}
}

func TestIdentityProvidersEnvironmentResponse(t *testing.T) {
	spec := mustLoadAPISpec(t, identityProviderAPI)
	const route = "/api/orgs/{orgId}/environments/identity-providers"
	const id = "00000000-0000-0000-0000-000000000000"
	const schemaName = "IdentityProvidersEnvironment"

	item := spec.Paths.Value(route)
	if item == nil {
		t.Fatalf("route %s is not declared", route)
	}
	for _, c := range []struct{ method, status string }{{"GET", "200"}, {"POST", "200"}, {"POST", "201"}} {
		op := item.GetOperation(c.method)
		if op == nil {
			t.Fatalf("%s %s is not declared", c.method, route)
		}
		response := op.Responses.Value(c.status)
		if response == nil || response.Value == nil {
			t.Fatalf("%s %s response missing", c.method, c.status)
		}
		body := response.Value.Content.Get("application/json")
		if body == nil || body.Schema == nil || body.Schema.Ref != "#/components/schemas/"+schemaName {
			t.Errorf("%s %s must return %s", c.method, c.status, schemaName)
		}
	}

	ref := spec.Components.Schemas[schemaName]
	if ref == nil || ref.Value == nil {
		t.Fatalf("schema %s is not declared", schemaName)
	}
	minimal := func() map[string]any {
		return map[string]any{"id": id, "name": "Identity providers", "orgId": id}
	}
	full := minimal()
	full["description"] = "Organization identity providers"
	full["createdByUserId"] = id
	full["createdAt"] = "2026-12-20T20:00:00Z"
	full["updatedAt"] = "2026-12-20T21:00:00Z"
	for _, response := range []map[string]any{minimal(), full} {
		if err := ref.Value.VisitJSON(response); err != nil {
			t.Errorf("valid wire environment rejected: %v", err)
		}
	}
	for _, required := range []string{"id", "name", "orgId"} {
		response := minimal()
		delete(response, required)
		if err := ref.Value.VisitJSON(response); err == nil {
			t.Errorf("environment without %s was accepted", required)
		}
	}
	for _, genericField := range []string{"schemaVersion", "organizationId"} {
		response := minimal()
		response[genericField] = id
		if err := ref.Value.VisitJSON(response); err == nil {
			t.Errorf("generic environment field %s was accepted", genericField)
		}
	}
}

func TestIdentityProviderConnectionSchemas(t *testing.T) {
	spec := mustLoadAPISpec(t, identityProviderAPI)
	const id = "00000000-0000-0000-0000-000000000000"

	connection := func(secret string) map[string]any {
		return map[string]any{
			"connectionId": id, "orgId": id, "environmentId": id,
			"provider": "github", "clientId": "abc", "clientSecret": secret,
		}
	}
	payload := func(change func(map[string]any)) map[string]any {
		body := map[string]any{"provider": "google", "clientId": "abc", "clientSecret": "s3cret"}
		change(body)
		return body
	}

	cases := []struct {
		name, schema string
		body         map[string]any
		ok           bool
	}{
		{"masked secret on read", "IdentityProviderConnection", connection("***"), true},
		{"real secret on read", "IdentityProviderConnection", connection("s3cret"), false},
		{"create", "IdentityProviderConnectionPayload", payload(func(map[string]any) {}), true},
		{"oidc with issuer", "IdentityProviderConnectionPayload", payload(func(b map[string]any) {
			b["provider"], b["issuer"] = "oidc", "https://issuer.example.com"
		}), true},
		{"no secret", "IdentityProviderConnectionPayload", payload(func(b map[string]any) { delete(b, "clientSecret") }), false},
		{"empty secret", "IdentityProviderConnectionPayload", payload(func(b map[string]any) { b["clientSecret"] = "" }), false},
		{"sentinel as secret", "IdentityProviderConnectionPayload", payload(func(b map[string]any) { b["clientSecret"] = "***" }), false},
		{"empty scope", "IdentityProviderConnectionPayload", payload(func(b map[string]any) { b["scopes"] = []any{""} }), false},
		{"unknown provider", "IdentityProviderConnectionPayload", payload(func(b map[string]any) { b["provider"] = "gitlab" }), false},
		{"server field sent", "IdentityProviderConnectionPayload", payload(func(b map[string]any) { b["orgId"] = id }), false},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			ref := spec.Components.Schemas[c.schema]
			if ref == nil || ref.Value == nil {
				t.Fatalf("schema %s is not declared", c.schema)
			}
			err := ref.Value.VisitJSON(c.body)
			if c.ok && err != nil {
				t.Errorf("want valid, got %v", err)
			}
			if !c.ok && err == nil {
				t.Errorf("want invalid, got valid: %v", c.body)
			}
		})
	}
}

func TestIdentityProviderIDParameterAcceptsProviderName(t *testing.T) {
	spec := mustLoadAPISpec(t, identityProviderAPI)
	param := spec.Components.Parameters["providerId"]
	if param == nil || param.Value == nil {
		t.Fatal("parameter providerId is not declared")
	}
	schema := param.Value.Schema.Value
	for _, v := range []string{"github", "google", "oidc"} {
		if err := schema.VisitJSON(v); err != nil {
			t.Errorf("%q should be accepted: %v", v, err)
		}
	}
	for _, v := range []string{"", "00000000-0000-0000-0000-000000000000"} {
		if err := schema.VisitJSON(v); err == nil {
			t.Errorf("%q should be rejected", v)
		}
	}
}
