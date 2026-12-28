package validation

import (
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

// The Google Drive authorization contract: two Cloud-only browser
// navigations that connect a gdrive account and return the browser to a
// same-site path with a machine-readable query. These tests pin the operation
// IDs, parameters, status codes and landing keys the Cloud server and clients
// are coded against. Intent: the schema matches what Cloud serves since
// layer5io/meshery-cloud#6812.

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
			params:        []string{"gdriveScope", "gdriveReturnTo"},
			responseCodes: []string{"302", "401", "403"},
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
		{"gdriveReturnTo", "returnTo", "query"},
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
	if required, _ := mappingValue(mustLookup(t, params, "gdriveReturnTo"), "required"); required != false {
		t.Errorf("gdriveReturnTo.required = %v, want false", required)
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
	// Exactly the keys Cloud adds: a client must not be promised a key that
	// never arrives.
	wantKeys := []string{"connectionId", "gdriveConnected", "gdriveError", "kind"}
	if got := sortedMappingKeys(landing); !reflect.DeepEqual(got, wantKeys) {
		t.Errorf("GDriveCallbackLanding properties = %v, want %v", got, wantKeys)
	}
	if got := mustLookup(t, landing, "kind", "enum"); !reflect.DeepEqual(sequenceStrings(got), []string{"gdrive"}) {
		t.Errorf("kind enum = %v, want [gdrive]", got)
	}
	if got := mustLookup(t, landing, "gdriveConnected", "enum"); !reflect.DeepEqual(sequenceStrings(got), []string{"1"}) {
		t.Errorf("gdriveConnected enum = %v, want [1]", got)
	}
	if got := mustLookup(t, landing, "connectionId", "format"); got != "uuid" {
		t.Errorf("connectionId format = %v, want uuid", got)
	}
	if got := mustLookup(t, landing, "gdriveError", "$ref"); got != "#/components/schemas/GDriveCallbackError" {
		t.Errorf("gdriveError $ref = %v", got)
	}
}
