package validation

import (
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

// The Google Drive authorization contract, all Cloud-only: the browser
// navigations that connect a gdrive account and land with a machine-readable
// query, and the data call that issues a one-time connect code. These tests pin the operation IDs, parameters, status codes,
// landing reasons and code answer the Cloud server and clients are coded
// against.

const connectionV1beta3GDriveSpec = "schemas/constructs/v1beta3/connection/api.yml"

func TestGDriveAuthorizationOperationsContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))

	ops := []struct {
		path          string
		operationID   string
		params        []string
		responseCodes []string
	}{
		{
			path:          "/api/integrations/gdrive/authorize",
			operationID:   "startGDriveAuthorization",
			params:        []string{"gdriveScope", "gdriveConnectCode"},
			responseCodes: []string{"200", "302", "401", "403"},
		},
		{
			path:          "/api/integrations/gdrive/callback",
			operationID:   "handleGDriveCallback",
			params:        []string{"gdriveState", "gdriveCode", "gdriveProviderError"},
			responseCodes: []string{"302", "401", "403"},
		},
	}

	for _, op := range ops {
		op := op
		t.Run(op.operationID, func(t *testing.T) {
			operation := mustLookup(t, doc, "paths", op.path, "get")

			if got := mustValue(operation, "operationId"); got != op.operationID {
				t.Errorf("operationId = %v, want %q", got, op.operationID)
			}
			if got := sequenceStrings(mustValue(operation, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
				t.Errorf("x-internal = %v, want [cloud]", got)
			}
			if got := sequenceStrings(mustValue(operation, "tags")); !reflect.DeepEqual(got, []string{"gdrive"}) {
				t.Errorf("tags = %v, want [gdrive]", got)
			}

			var params []string
			if raw, ok := mappingValue(operation, "parameters"); ok {
				for _, p := range raw.([]any) {
					ref, _ := mappingValue(p, "$ref")
					params = append(params, strings.TrimPrefix(ref.(string), "#/components/parameters/"))
				}
			}
			if !reflect.DeepEqual(params, op.params) {
				t.Errorf("parameters = %v, want %v", params, op.params)
			}
			if _, hasBody := mappingValue(operation, "requestBody"); hasBody {
				t.Errorf("declares a requestBody; it takes none")
			}

			responses := mustValue(operation, "responses")
			if got := sortedMappingKeys(responses); !reflect.DeepEqual(got, op.responseCodes) {
				t.Errorf("responses = %v, want %v", got, op.responseCodes)
			}

			found := mustValue(responses, "302")
			if _, hasContent := mappingValue(found, "content"); hasContent {
				t.Errorf("302 declares a body; it answers none")
			}
			if got := mustLookup(t, found, "headers", "Location", "required"); got != true {
				t.Errorf("302 Location.required = %v, want true", got)
			}
			if ref, _ := mappingValue(mustValue(responses, "403"), "$ref"); ref != "#/components/responses/MeshkitError403" {
				t.Errorf("403 $ref = %v, want #/components/responses/MeshkitError403", ref)
			}
		})
	}
}

func TestGDriveAuthorizationParameters(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	params := mustLookup(t, doc, "components", "parameters")

	for _, want := range []struct{ key, name, in string }{
		{"gdriveScope", "scope", "query"},
		{"gdriveConnectCode", "connectCode", "query"},
		{"gdriveState", "state", "query"},
		{"gdriveCode", "code", "query"},
		{"gdriveProviderError", "error", "query"},
	} {
		got := mustLookup(t, params, want.key)
		if name := mustValue(got, "name"); name != want.name {
			t.Errorf("%s name = %v, want %q", want.key, name, want.name)
		}
		if in := mustValue(got, "in"); in != want.in {
			t.Errorf("%s in = %v, want %q", want.key, in, want.in)
		}
	}

	if required := mustValue(mustLookup(t, params, "gdriveState"), "required"); required != true {
		t.Errorf("gdriveState.required = %v, want true", required)
	}
	if required, _ := mappingValue(mustLookup(t, params, "gdriveCode"), "required"); required != false {
		t.Errorf("gdriveCode.required = %v, want false", required)
	}
	if required, _ := mappingValue(mustLookup(t, params, "gdriveScope"), "required"); required != false {
		t.Errorf("gdriveScope.required = %v, want false", required)
	}
}

func TestGDriveCallbackLandingReasons(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	want := []string{
		"authorization-failed",
		"authorization-stale",
		"authorization-unavailable",
		"account-identity",
		"connection-failed",
		"organization-unresolved",
		"drive-access-not-granted",
	}
	got := sequenceStrings(mustLookup(t, doc, "components", "schemas", "GDriveCallbackError", "enum"))
	if !reflect.DeepEqual(got, want) {
		t.Errorf("GDriveCallbackError enum = %v, want %v", got, want)
	}

	landing := mustLookup(t, doc, "components", "schemas", "GDriveCallbackLanding", "properties")
	if got := mustLookup(t, landing, "gdriveConnected", "enum"); !reflect.DeepEqual(sequenceStrings(got), []string{"1"}) {
		t.Errorf("gdriveConnected enum = %v, want [1]", got)
	}
	if got := mustLookup(t, landing, "id", "format"); got != "uuid" {
		t.Errorf("id format = %v, want uuid", got)
	}
	if got := mustLookup(t, landing, "gdriveError", "$ref"); got != "#/components/schemas/GDriveCallbackError" {
		t.Errorf("gdriveError $ref = %v", got)
	}
}

// The one-time connect code (meshery/schemas#1525): a client that signs in with
// an API token asks for a short-lived code instead of putting the token in a
// browser address. It must stay an authenticated, organization-selecting,
// uncached create that only Cloud serves.
func TestGDriveConnectCodeContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	operation := mustLookup(t, doc, "paths", "/api/integrations/gdrive/connect-codes", "post")

	if got := mustValue(operation, "operationId"); got != "createGDriveConnectCode" {
		t.Errorf("operationId = %v, want createGDriveConnectCode", got)
	}
	if got := sequenceStrings(mustValue(operation, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
		t.Errorf("x-internal = %v, want [cloud]", got)
	}
	// The document-level jwt requirement is what authenticates it.
	if _, overridden := mappingValue(operation, "security"); overridden {
		t.Errorf("declares its own security; it must inherit jwt")
	}
	if _, hasBody := mappingValue(operation, "requestBody"); hasBody {
		t.Errorf("declares a requestBody; user and organization come from the session")
	}
	responses := mustValue(operation, "responses")
	if got, want := sortedMappingKeys(responses), []string{"201", "400", "401", "403", "404", "409", "500"}; !reflect.DeepEqual(got, want) {
		t.Errorf("responses = %v, want %v", got, want)
	}
	if got := sequenceStrings(mustLookup(t, responses, "201", "headers", "Cache-Control", "schema", "enum")); !reflect.DeepEqual(got, []string{"no-store"}) {
		t.Errorf("Cache-Control = %v, want [no-store]", got)
	}

	code := mustLookup(t, doc, "components", "schemas", "GDriveConnectCode")
	if got := sequenceStrings(mustValue(code, "required")); !reflect.DeepEqual(got, []string{"connectCode", "expiresAt"}) {
		t.Errorf("required = %v, want [connectCode expiresAt]", got)
	}
}

// Redeeming a connect code (meshery/schemas#1525): the browser holds no
// session, so opening the link and returning from Google must be reachable
// without one, and only a separate form submission - after a page naming the
// receiving account - may send the browser to Google.
func TestGDriveConnectCodeRedemptionContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	authorize := mustLookup(t, doc, "paths", "/api/integrations/gdrive/authorize")

	optional := []any{map[string]any{"jwt": []any{}}, map[string]any{}}
	for name, operation := range map[string]any{
		"authorize": mustLookup(t, authorize, "get"),
		"callback":  mustLookup(t, doc, "paths", "/api/integrations/gdrive/callback", "get"),
	} {
		if got := mustValue(operation, "security"); !reflect.DeepEqual(got, optional) {
			t.Errorf("%s security = %v, want an optional jwt session", name, got)
		}
	}
	mustLookup(t, authorize, "get", "responses", "200", "content", "text/html")

	confirm := mustLookup(t, authorize, "post")
	if got := mustValue(confirm, "operationId"); got != "continueGDriveAuthorization" {
		t.Errorf("operationId = %v, want continueGDriveAuthorization", got)
	}
	if _, takesQuery := mappingValue(confirm, "parameters"); takesQuery {
		t.Errorf("confirmation takes parameters; the attempt cookie is its only credential")
	}
	if got, want := sortedMappingKeys(mustValue(confirm, "responses")), []string{"302", "400", "500"}; !reflect.DeepEqual(got, want) {
		t.Errorf("responses = %v, want %v", got, want)
	}
}
