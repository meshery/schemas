package validation

import (
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
	"gopkg.in/yaml.v3"
)

const (
	modelProviderAPI  = "schemas/constructs/v1beta3/model_provider/api.yml"
	modelProviderDoc  = "docs/model-provider-connection-contract.md"
	modelProviderID   = "00000000-0000-0000-0000-000000000000"
	modelProviderTime = "2026-12-24T09:00:00Z"
)

var modelProviderFailures = []string{
	"auth_invalid", "credential_expired", "credential_revoked", "permission_denied",
	"rate_limited", "quota_exceeded", "model_not_found", "invalid_request",
	"content_filtered", "context_length_exceeded", "provider_unavailable",
	"timeout", "network_error", "unknown",
}

func modelProviderSchema(t *testing.T, spec *openapi3.T, name string) *openapi3.Schema {
	t.Helper()
	ref := spec.Components.Schemas[name]
	if ref == nil || ref.Value == nil {
		t.Fatalf("schema %s is not declared", name)
	}
	return ref.Value
}

func modelProviderEnum(t *testing.T, spec *openapi3.T, name string) []string {
	t.Helper()
	var values []string
	for _, v := range modelProviderSchema(t, spec, name).Enum {
		values = append(values, v.(string))
	}
	return values
}

// with returns a copy of body with key set, or removed when value is nil.
func with(body map[string]any, key string, value any) map[string]any {
	out := map[string]any{}
	for k, v := range body {
		out[k] = v
	}
	if value == nil {
		delete(out, key)
	} else {
		out[key] = value
	}
	return out
}

func modelProviderConnection() map[string]any {
	return map[string]any{
		"id": modelProviderID, "organizationId": modelProviderID, "environmentId": modelProviderID,
		"name": "Team key", "kind": "openai", "defaultModel": "any-model", "authMethod": "api_key",
		"status": "registered", "credentialState": "unknown",
		"createdAt": modelProviderTime, "updatedAt": modelProviderTime,
	}
}

func modelProviderVerification() map[string]any {
	return map[string]any{
		"status": "connected", "verifiedAt": modelProviderTime,
		"credentialState": "valid", "warnings": []any{},
	}
}

type modelProviderCase struct {
	name, schema string
	body         map[string]any
	ok           bool
}

func runModelProviderCases(t *testing.T, spec *openapi3.T, cases []modelProviderCase) {
	t.Helper()
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			err := modelProviderSchema(t, spec, c.schema).VisitJSON(c.body)
			if c.ok && err != nil {
				t.Errorf("want valid, got %v", err)
			}
			if !c.ok && err == nil {
				t.Errorf("want invalid, got valid: %v", c.body)
			}
		})
	}
}

func TestModelProviderOperations(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)

	const env = "/api/orgs/{orgId}/environments/model-provider"
	const list = env + "/connections"
	const one = list + "/{connectionId}"
	cases := []struct {
		path, method, operationID string
		success                   map[string]string // status to response schema, "" for no body
		extra                     []string
	}{
		{env, "GET", "getModelProviderEnvironment", map[string]string{"200": "Environment"}, nil},
		{env, "POST", "createModelProviderEnvironment", map[string]string{"200": "Environment", "201": "Environment"}, nil},
		{env, "DELETE", "deleteModelProviderEnvironment", map[string]string{"204": ""}, nil},
		{list, "GET", "listModelProviderConnections", map[string]string{"200": "ModelProviderConnectionList"}, nil},
		{list, "POST", "createModelProviderConnection", map[string]string{"201": "ModelProviderConnection"}, []string{"409"}},
		{one, "GET", "getModelProviderConnection", map[string]string{"200": "ModelProviderConnection"}, nil},
		{one, "PUT", "updateModelProviderConnection", map[string]string{"200": "ModelProviderConnection"}, []string{"409"}},
		{one, "DELETE", "deleteModelProviderConnection", map[string]string{"204": ""}, nil},
		{one + "/verify", "POST", "verifyModelProviderConnection", map[string]string{"200": "ModelProviderVerification"}, []string{"429"}},
		{one + "/models", "GET", "listModelProviderConnectionModels", map[string]string{"200": "ModelProviderModelList"}, []string{"429", "502"}},
		{env + "/generate", "POST", "generateModelProviderCompletion", map[string]string{"200": "ModelProviderGenerateResult"}, []string{"413", "429", "502"}},
	}

	declared := 0
	for _, item := range spec.Paths.Map() {
		declared += len(item.Operations())
	}
	if declared != len(cases) {
		t.Errorf("declared operations = %d, want %d", declared, len(cases))
	}

	for _, c := range cases {
		t.Run(c.operationID, func(t *testing.T) {
			item := spec.Paths.Value(c.path)
			if item == nil || item.GetOperation(c.method) == nil {
				t.Fatalf("%s %s is not declared", c.method, c.path)
			}
			op := item.GetOperation(c.method)
			if op.OperationID != c.operationID {
				t.Errorf("operationId = %q, want %q", op.OperationID, c.operationID)
			}
			if internal, _ := op.Extensions["x-internal"].([]any); len(internal) != 1 || internal[0] != "cloud" {
				t.Errorf("x-internal = %v, want [cloud]", op.Extensions["x-internal"])
			}

			want := append([]string{"400", "401", "403", "404", "500"}, c.extra...)
			for status, schema := range c.success {
				want = append(want, status)
				response := op.Responses.Value(status)
				if response == nil {
					t.Fatalf("no %s response", status)
				}
				body := response.Value.Content.Get("application/json")
				if schema == "" {
					if body != nil {
						t.Errorf("%s declares a body", status)
					}
					continue
				}
				if body == nil || !strings.HasSuffix(body.Schema.Ref, "/"+schema) {
					t.Errorf("%s does not answer %s", status, schema)
				}
			}
			var got []string
			for status := range op.Responses.Map() {
				got = append(got, status)
			}
			slices.Sort(want)
			slices.Sort(got)
			if !slices.Equal(got, want) {
				t.Errorf("responses = %v, want %v", got, want)
			}

			for _, status := range []string{"400", "401", "403", "404", "409", "413", "429", "500"} {
				if slices.Contains(want, status) {
					assertMeshkitErrorBody(t, spec, c.path, c.method, status)
				}
			}
			if slices.Contains(want, "502") {
				body := op.Responses.Value("502").Value.Content.Get("application/json")
				if body == nil || body.Schema.Ref != "#/components/schemas/ModelProviderCallError" {
					t.Error("502 does not answer ModelProviderCallError")
				}
			}
		})
	}
}

// xAI, Grok and Cursor are one kind. Each kind has a title to show a person and
// lists the credentials it supports, which always include the API key that is
// served first.
func TestModelProviderKinds(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)

	kinds := modelProviderEnum(t, spec, "ModelProviderKind")
	want := []string{"openai", "anthropic", "gemini", "xai", "meta", "openai-compatible"}
	if !slices.Equal(kinds, want) {
		t.Fatalf("kinds = %v, want %v", kinds, want)
	}

	extensions := modelProviderSchema(t, spec, "ModelProviderKind").Extensions
	titles, _ := extensions["x-enumTitles"].(map[string]any)
	methods, _ := extensions["x-auth-methods"].(map[string]any)
	if titles["xai"] != "xAI (Grok, Cursor)" {
		t.Errorf("xai title = %v", titles["xai"])
	}
	if len(titles) != len(kinds) || len(methods) != len(kinds) {
		t.Errorf("titles = %d, auth methods = %d, want %d of each", len(titles), len(methods), len(kinds))
	}

	oauth := []string{"gemini", "xai"}
	for _, kind := range kinds {
		if title, _ := titles[kind].(string); title == "" {
			t.Errorf("%s has no title", kind)
		}
		wantMethods := []any{"api_key"}
		if slices.Contains(oauth, kind) {
			wantMethods = append(wantMethods, "oauth")
		}
		got, _ := methods[kind].([]any)
		if !slices.Equal(got, wantMethods) {
			t.Errorf("%s auth methods = %v, want %v", kind, got, wantMethods)
		}
	}
	if got := modelProviderEnum(t, spec, "ModelProviderAuthMethod"); !slices.Equal(got, []string{"api_key", "oauth"}) {
		t.Errorf("auth methods = %v", got)
	}
}

func TestModelProviderPayloads(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)
	const create, update = "ModelProviderConnectionPayload", "ModelProviderConnectionUpdatePayload"

	for schema, want := range map[string][]string{
		create: {"baseUrl", "defaultModel", "kind", "name", "secret"},
		update: {"baseUrl", "defaultModel", "name", "secret"},
	} {
		var got []string
		for name := range modelProviderSchema(t, spec, schema).Properties {
			got = append(got, name)
		}
		slices.Sort(got)
		if !slices.Equal(got, want) {
			t.Errorf("%s properties = %v, want %v", schema, got, want)
		}
	}

	body := map[string]any{"name": "Team key", "kind": "openai", "defaultModel": "any-model", "secret": "s3cret"}
	compatible := with(with(body, "kind", "openai-compatible"), "baseUrl", "https://models.example.com/v1")
	replace := map[string]any{"name": "Team key", "defaultModel": "any-model"}

	runModelProviderCases(t, spec, []modelProviderCase{
		{"create", create, body, true},
		{"create compatible", create, compatible, true},
		{"create without secret", create, with(body, "secret", nil), false},
		{"create with empty secret", create, with(body, "secret", ""), false},
		{"create with placeholder secret", create, with(body, "secret", "***"), false},
		{"create with blank name", create, with(body, "name", "  "), false},
		{"create without model", create, with(body, "defaultModel", nil), false},
		{"grok kind", create, with(body, "kind", "grok"), false},
		{"cursor kind", create, with(body, "kind", "cursor"), false},
		{"http base url", create, with(compatible, "baseUrl", "http://models.example.com/v1"), false},
		{"base url with a user name", create, with(compatible, "baseUrl", "https://a:b@models.example.com"), false},
		{"base url with a query", create, with(compatible, "baseUrl", "https://models.example.com/v1?a=b"), false},
		{"client sends expiry", create, with(body, "credentialExpiresAt", modelProviderTime), false},
		{"client sends status", create, with(body, "status", "connected"), false},
		{"update keeping the secret", update, replace, true},
		{"update with a new secret", update, with(replace, "secret", "n3w"), true},
		{"update with placeholder secret", update, with(replace, "secret", "***"), false},
		{"update of the kind", update, with(replace, "kind", "openai"), false},
		{"update without name", update, with(replace, "name", nil), false},
	})
}

// The credential goes in through the two payloads and never comes out. The walk
// covers every schema a response can answer, so a later property that carries it
// fails here.
func TestModelProviderSecretIsNeverRead(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)

	var walk func(where string, ref *openapi3.SchemaRef, seen map[*openapi3.Schema]bool)
	walk = func(where string, ref *openapi3.SchemaRef, seen map[*openapi3.Schema]bool) {
		if ref == nil || ref.Value == nil || seen[ref.Value] {
			return
		}
		seen[ref.Value] = true
		for name, property := range ref.Value.Properties {
			lower := strings.ToLower(name)
			for _, banned := range []string{"secret", "apikey", "token", "password"} {
				// tokensRemaining and tokensLimit are quota figures.
				if strings.Contains(lower, banned) && !strings.HasPrefix(lower, "tokens") {
					t.Errorf("%s answers a %q property", where, name)
				}
			}
			walk(where+"."+name, property, seen)
		}
		walk(where+"[]", ref.Value.Items, seen)
	}
	for path, item := range spec.Paths.Map() {
		for method, op := range item.Operations() {
			for status, response := range op.Responses.Map() {
				if body := response.Value.Content.Get("application/json"); body != nil {
					walk(method+" "+path+" "+status, body.Schema, map[*openapi3.Schema]bool{})
				}
			}
		}
	}

	for _, value := range []string{"s3cret", "***"} {
		if err := modelProviderSchema(t, spec, "ModelProviderConnection").VisitJSON(with(modelProviderConnection(), "secret", value)); err == nil {
			t.Errorf("a connection with secret %q was accepted", value)
		}
	}
}

func TestModelProviderFailures(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)

	if got := modelProviderEnum(t, spec, "ModelProviderFailure"); !slices.Equal(got, modelProviderFailures) {
		t.Fatalf("failures = %v, want %v", got, modelProviderFailures)
	}
	descriptions, _ := modelProviderSchema(t, spec, "ModelProviderFailure").Extensions["x-enumDescriptions"].(map[string]any)
	if len(descriptions) != len(modelProviderFailures) {
		t.Errorf("x-enumDescriptions has %d entries, want %d", len(descriptions), len(modelProviderFailures))
	}

	retryable := []string{"rate_limited", "provider_unavailable", "timeout", "network_error"}
	for _, failure := range modelProviderFailures {
		t.Run(failure, func(t *testing.T) {
			description, _ := descriptions[failure].(string)
			if description == "" {
				t.Error("no description")
			}
			if got, want := strings.Contains(description, "Retryable."), slices.Contains(retryable, failure); got != want {
				t.Errorf("described as retryable = %v, want %v", got, want)
			}
			failed := with(with(modelProviderVerification(), "status", "disconnected"), "failure", failure)
			if err := modelProviderSchema(t, spec, "ModelProviderVerification").VisitJSON(failed); err != nil {
				t.Errorf("verification: %v", err)
			}
			last := with(with(modelProviderConnection(), "status", "disconnected"), "lastFailure", failure)
			if err := modelProviderSchema(t, spec, "ModelProviderConnection").VisitJSON(last); err != nil {
				t.Errorf("connection: %v", err)
			}
			call := map[string]any{"error": "The model could not be called.", "failure": failure}
			if err := modelProviderSchema(t, spec, "ModelProviderCallError").VisitJSON(call); err != nil {
				t.Errorf("call error: %v", err)
			}
		})
	}

	runModelProviderCases(t, spec, []modelProviderCase{
		{"unlisted failure", "ModelProviderCallError", map[string]any{"error": "x", "failure": "overloaded"}, false},
		{"call error without failure", "ModelProviderCallError", map[string]any{"error": "x"}, false},
		{"provider text", "ModelProviderCallError", map[string]any{"error": "x", "failure": "unknown", "providerBody": "raw"}, false},
	})
}

// Retry-After is always present on the server's own limit. On a provider
// failure it is optional and belongs to rate_limited, never quota_exceeded.
func TestModelProviderRetryAfter(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)
	for name, required := range map[string]bool{"RateLimited429": true, "ModelProviderFailure502": false} {
		header := spec.Components.Responses[name].Value.Headers["Retry-After"]
		if header == nil {
			t.Fatalf("%s declares no Retry-After", name)
		}
		if header.Value.Required != required {
			t.Errorf("%s Retry-After required = %v, want %v", name, header.Value.Required, required)
		}
		if !header.Value.Schema.Value.Type.Is("integer") {
			t.Errorf("%s Retry-After is not an integer", name)
		}
	}
	description := spec.Components.Responses["ModelProviderFailure502"].Value.Headers["Retry-After"].Value.Description
	for _, failure := range []string{"`rate_limited`", "`quota_exceeded`"} {
		if !strings.Contains(description, failure) {
			t.Errorf("the 502 Retry-After description does not name %s", failure)
		}
	}
}

func TestModelProviderHealth(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)
	const verification = "ModelProviderVerification"

	for name, want := range map[string][]string{
		"ModelProviderCredentialState":  {"valid", "expiring", "expired", "revoked", "unknown"},
		"ModelProviderQuotaState":       {"ok", "low", "exhausted", "unknown"},
		"ModelProviderQuotaSource":      {"provider_headers", "provider_error", "not_exposed"},
		"ModelProviderWarningCode":      {"quota_nearing_limit", "credential_expiring"},
		"ModelProviderConnectionStatus": {"registered", "connected", "disconnected"},
	} {
		if got := modelProviderEnum(t, spec, name); !slices.Equal(got, want) {
			t.Errorf("%s = %v, want %v", name, got, want)
		}
	}

	var cases []modelProviderCase
	for _, state := range modelProviderEnum(t, spec, "ModelProviderCredentialState") {
		cases = append(cases,
			modelProviderCase{"verification credential " + state, verification, with(modelProviderVerification(), "credentialState", state), true},
			modelProviderCase{"connection credential " + state, "ModelProviderConnection", with(modelProviderConnection(), "credentialState", state), true},
		)
	}
	generated := map[string]any{
		"connectionId": modelProviderID, "model": "any-model", "text": "Hello", "finishReason": "stop", "warnings": []any{},
	}
	for _, code := range modelProviderEnum(t, spec, "ModelProviderWarningCode") {
		warnings := []any{map[string]any{"code": code}}
		cases = append(cases,
			modelProviderCase{"verification warning " + code, verification, with(modelProviderVerification(), "warnings", warnings), true},
			modelProviderCase{"completion warning " + code, "ModelProviderGenerateResult", with(generated, "warnings", warnings), true},
			modelProviderCase{"connection warning " + code, "ModelProviderConnection", with(modelProviderConnection(), "warnings", warnings), true},
		)
	}

	unknown := map[string]any{"state": "unknown", "source": "not_exposed"}
	full := map[string]any{
		"state": "low", "source": "provider_headers", "requestsRemaining": 9.0, "requestsLimit": 100.0,
		"tokensRemaining": 900.0, "tokensLimit": 10000.0, "resetAt": modelProviderTime,
	}
	cases = append(cases,
		modelProviderCase{"quota unknown", verification, with(modelProviderVerification(), "quota", unknown), true},
		modelProviderCase{"quota with every figure", verification, with(modelProviderVerification(), "quota", full), true},
		modelProviderCase{"quota omitted", verification, modelProviderVerification(), true},
		modelProviderCase{"quota without state", verification, with(modelProviderVerification(), "quota", with(unknown, "state", nil)), false},
		modelProviderCase{"negative remaining", verification, with(modelProviderVerification(), "quota", with(full, "tokensRemaining", -1.0)), false},
		modelProviderCase{"expiry", verification, with(modelProviderVerification(), "credentialExpiresAt", modelProviderTime), true},
		modelProviderCase{"credential state omitted", verification, with(modelProviderVerification(), "credentialState", nil), false},
		modelProviderCase{"warnings omitted", verification, with(modelProviderVerification(), "warnings", nil), false},
		modelProviderCase{"verified as registered", verification, with(modelProviderVerification(), "status", "registered"), false},
		modelProviderCase{"unlisted warning", verification, with(modelProviderVerification(), "warnings", []any{map[string]any{"code": "other"}}), false},
	)
	runModelProviderCases(t, spec, cases)

	// `unknown` must not read as healthy, and the threshold is part of the contract.
	quota := modelProviderSchema(t, spec, "ModelProviderQuotaState").Description
	for _, phrase := range []string{"less than 10%", "must never be shown or treated as healthy"} {
		if !strings.Contains(quota, phrase) {
			t.Errorf("ModelProviderQuotaState description lacks %q", phrase)
		}
	}
}

func TestModelProviderGenerate(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)
	const payload = "ModelProviderGeneratePayload"

	message := func(role string, parts ...any) []any {
		return []any{map[string]any{"role": role, "content": parts}}
	}
	text := map[string]any{"type": "text", "text": "Hello"}
	image := map[string]any{"type": "image", "mediaType": "image/png", "data": "iVBORw0KGgo="}
	body := map[string]any{"connectionId": modelProviderID, "messages": message("user", text)}

	runModelProviderCases(t, spec, []modelProviderCase{
		{"text", payload, body, true},
		{"text and image", payload, with(body, "messages", message("user", text, image)), true},
		{"model and maxTokens", payload, with(with(body, "model", "other"), "maxTokens", 100.0), true},
		{"no connection", payload, with(body, "connectionId", nil), false},
		{"provider instead of connection", payload, with(with(body, "connectionId", nil), "provider", "openai"), false},
		{"no messages", payload, with(body, "messages", []any{}), false},
		{"message without parts", payload, with(body, "messages", message("user")), false},
		{"unknown role", payload, with(body, "messages", message("tool", text)), false},
		{"image by url", payload, with(body, "messages", message("user", map[string]any{"type": "image", "url": "https://example.com/a.png"})), false},
		{"zero maxTokens", payload, with(body, "maxTokens", 0.0), false},
		{"streaming", payload, with(body, "stream", true), false},
		{"fallback", payload, with(body, "fallbackConnectionId", modelProviderID), false},
	})

	content := spec.Paths.Value("/api/orgs/{orgId}/environments/model-provider/generate").Post.Responses.Value("200").Value.Content
	if len(content) != 1 || content.Get("application/json") == nil {
		t.Errorf("generate must answer one JSON body, never a stream; got %d media types", len(content))
	}
}

func TestModelProviderTemplates(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)
	for _, ext := range []string{"json", "yaml"} {
		path := filepath.Join(repoRootDir(t), filepath.Dir(modelProviderAPI), "templates", "model_provider_template."+ext)
		raw, err := os.ReadFile(path)
		if err != nil {
			t.Fatal(err)
		}
		// Every scalar in the YAML template is quoted, so timestamps stay strings.
		var body map[string]any
		if err := yaml.Unmarshal(raw, &body); err != nil {
			t.Fatalf("%s: %v", path, err)
		}
		if err := modelProviderSchema(t, spec, "ModelProviderConnection").VisitJSON(body); err != nil {
			t.Errorf("%s template is not a valid connection: %v", ext, err)
		}
	}
}

// The contract document names every value a client must handle, so adding one to
// the schema without documenting it fails here.
func TestModelProviderDocNamesEveryValue(t *testing.T) {
	spec := mustLoadAPISpec(t, modelProviderAPI)
	raw, err := os.ReadFile(filepath.Join(repoRootDir(t), modelProviderDoc))
	if err != nil {
		t.Fatal(err)
	}
	doc := string(raw)
	for _, name := range []string{
		"ModelProviderKind", "ModelProviderAuthMethod", "ModelProviderFailure", "ModelProviderCredentialState",
		"ModelProviderQuotaState", "ModelProviderQuotaSource", "ModelProviderWarningCode",
	} {
		for _, value := range modelProviderEnum(t, spec, name) {
			if !strings.Contains(doc, "`"+value+"`") {
				t.Errorf("%s does not document %s value `%s`", modelProviderDoc, name, value)
			}
		}
	}
	for _, item := range spec.Paths.Map() {
		for _, op := range item.Operations() {
			if !strings.Contains(doc, "`"+op.OperationID+"`") {
				t.Errorf("%s does not document %s", modelProviderDoc, op.OperationID)
			}
		}
	}
}
