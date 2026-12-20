package validation

import "testing"

const identityProviderAPI = "schemas/constructs/v1beta3/identity_provider/api.yml"

func TestIdentityProviderOperations(t *testing.T) {
	spec := mustLoadAPISpec(t, identityProviderAPI)

	const env = "/api/orgs/{orgId}/environments/identity-providers"
	const list = env + "/connections"
	const one = list + "/{providerId}"
	cases := []struct{ path, method, operationID, success string }{
		{env, "GET", "getIdentityProvidersEnvironment", "200"},
		{env, "POST", "createIdentityProvidersEnvironment", "201"},
		{env, "DELETE", "deleteIdentityProvidersEnvironment", "204"},
		{list, "GET", "listIdentityProviderConnections", "200"},
		{list, "POST", "createIdentityProviderConnection", "201"},
		{one, "GET", "getIdentityProviderConnection", "200"},
		{one, "PUT", "updateIdentityProviderConnection", "200"},
		{one, "DELETE", "deleteIdentityProviderConnection", "204"},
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
		if op.Responses.Value(c.success) == nil {
			t.Errorf("%s has no %s response", c.operationID, c.success)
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
