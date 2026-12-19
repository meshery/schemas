package validation

import (
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	connectionv1beta3 "github.com/meshery/schemas/models/v1beta3/connection"
)

// The LinkedIn connection contract: two Cloud-only browser navigations that
// connect a LinkedIn member and return the browser to a same-site path, one
// disconnect call, and the credential those store. Additive to the
// browser-session LinkedIn connection and to the Drive contract. Reuses the
// helpers and spec path of gdrive_authorization_contract_test.go.

func TestLinkedInAuthorizationOperationsContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))

	ops := []struct {
		path          string
		method        string
		operationID   string
		tags          []string
		params        []string
		responseCodes []string
	}{
		{
			path:          "/api/integrations/linkedin/authorize",
			method:        "get",
			operationID:   "startLinkedInAuthorization",
			tags:          []string{"linkedin"},
			params:        []string{"linkedinReturnTo"},
			responseCodes: []string{"302", "401", "403"},
		},
		{
			path:          "/api/integrations/linkedin/callback",
			method:        "get",
			operationID:   "handleLinkedInCallback",
			tags:          []string{"linkedin"},
			params:        []string{"linkedinState", "linkedinCode", "linkedinProviderError"},
			responseCodes: []string{"302", "401", "403"},
		},
		{
			path:        "/api/integrations/linkedin/{connectionId}/disconnect",
			method:      "post",
			operationID: "disconnectLinkedIn",
			// Connections too, so the generated client refreshes the connection
			// list and reads after a disconnect.
			tags:          []string{"Connections", "linkedin"},
			params:        []string{"connectionId"},
			responseCodes: []string{"200", "401", "403", "404", "500"},
		},
	}

	for _, op := range ops {
		op := op
		t.Run(op.operationID, func(t *testing.T) {
			operation := mustLookup(t, doc, "paths", op.path, op.method)

			if got := mustValue(operation, "operationId"); got != op.operationID {
				t.Errorf("operationId = %v, want %q", got, op.operationID)
			}
			if got := sequenceStrings(mustValue(operation, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
				t.Errorf("x-internal = %v, want [cloud]", got)
			}
			if got := sequenceStrings(mustValue(operation, "tags")); !reflect.DeepEqual(got, op.tags) {
				t.Errorf("tags = %v, want %v", got, op.tags)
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
			if ref, _ := mappingValue(mustValue(responses, "403"), "$ref"); ref != "#/components/responses/MeshkitError403" {
				t.Errorf("403 $ref = %v, want #/components/responses/MeshkitError403", ref)
			}

			if op.method == "get" {
				found := mustValue(responses, "302")
				if _, hasContent := mappingValue(found, "content"); hasContent {
					t.Errorf("302 declares a body; it answers none")
				}
				if got := mustLookup(t, found, "headers", "Location", "required"); got != true {
					t.Errorf("302 Location.required = %v, want true", got)
				}
			} else {
				ref := mustLookup(t, responses, "200", "content", "application/json", "schema", "$ref")
				if ref != "#/components/schemas/Connection" {
					t.Errorf("200 schema = %v, want the Connection", ref)
				}
			}
		})
	}
}

func TestLinkedInAuthorizationParameters(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	params := mustLookup(t, doc, "components", "parameters")

	for _, want := range []struct {
		key, name string
		required  bool
	}{
		{"linkedinReturnTo", "returnTo", false},
		{"linkedinState", "state", true},
		{"linkedinCode", "code", false},
		{"linkedinProviderError", "error", false},
	} {
		got := mustLookup(t, params, want.key)
		if name := mustValue(got, "name"); name != want.name {
			t.Errorf("%s name = %v, want %q", want.key, name, want.name)
		}
		if in := mustValue(got, "in"); in != "query" {
			t.Errorf("%s in = %v, want query", want.key, in)
		}
		if required, _ := mappingValue(got, "required"); required != want.required {
			t.Errorf("%s required = %v, want %v", want.key, required, want.required)
		}
	}
}

func TestLinkedInCallbackLanding(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	want := []string{
		"authorization-failed",
		"authorization-stale",
		"authorization-unavailable",
		"account-identity",
		"connection-failed",
		"organization-unresolved",
		"posting-access-not-granted",
	}
	got := sequenceStrings(mustLookup(t, doc, "components", "schemas", "LinkedInCallbackError", "enum"))
	if !reflect.DeepEqual(got, want) {
		t.Errorf("LinkedInCallbackError enum = %v, want %v", got, want)
	}

	landing := mustLookup(t, doc, "components", "schemas", "LinkedInCallbackLanding", "properties")
	wantKeys := []string{"connectionId", "kind", "linkedinConnected", "linkedinError"}
	if got := sortedMappingKeys(landing); !reflect.DeepEqual(got, wantKeys) {
		t.Errorf("LinkedInCallbackLanding properties = %v, want %v", got, wantKeys)
	}
	if got := mustLookup(t, landing, "kind", "enum"); !reflect.DeepEqual(sequenceStrings(got), []string{"linkedin"}) {
		t.Errorf("kind enum = %v, want [linkedin]", got)
	}
	if got := mustLookup(t, landing, "linkedinConnected", "enum"); !reflect.DeepEqual(sequenceStrings(got), []string{"1"}) {
		t.Errorf("linkedinConnected enum = %v, want [1]", got)
	}
	if got := mustLookup(t, landing, "linkedinError", "$ref"); got != "#/components/schemas/LinkedInCallbackError" {
		t.Errorf("linkedinError $ref = %v", got)
	}
}

func TestLinkedInCredentialShape(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	schemas := mustLookup(t, doc, "components", "schemas")

	credential := mustLookup(t, schemas, "LinkedInCredential")
	props := mustLookup(t, credential, "properties")
	wantProps := []string{"accessToken", "expiresAt", "memberId", "memberName", "scopes"}
	if got := sortedMappingKeys(props); !reflect.DeepEqual(got, wantProps) {
		t.Errorf("LinkedInCredential properties = %v, want %v", got, wantProps)
	}
	if got := sortedStrings(sequenceStrings(mustValue(credential, "required"))); !reflect.DeepEqual(got, wantProps) {
		t.Errorf("LinkedInCredential required = %v, want %v", got, wantProps)
	}
	if got := mustValue(credential, "additionalProperties"); got != false {
		t.Errorf("LinkedInCredential additionalProperties = %v, want false", got)
	}
	if got := mustLookup(t, props, "expiresAt", "format"); got != "date-time" {
		t.Errorf("expiresAt format = %v, want date-time", got)
	}

	// The readable projection must never carry the token.
	metadata := mustLookup(t, schemas, "LinkedInConnectionMetadata", "properties")
	wantMeta := []string{"expiresAt", "memberName", "scopes", "userId"}
	if got := sortedMappingKeys(metadata); !reflect.DeepEqual(got, wantMeta) {
		t.Errorf("LinkedInConnectionMetadata properties = %v, want %v", got, wantMeta)
	}
}

// The connection kind is a Platform value, so the LinkedIn connection is a
// publishing destination like the existing one.
func TestLinkedInConnectionKindIsAPlatform(t *testing.T) {
	found := false
	for _, v := range enumStrings(t, loadYAMLMap(t, "schemas/constructs/v1beta3/platform/platform.yaml"), "Platform") {
		if v == "linkedin" {
			found = true
		}
	}
	if !found {
		t.Error("Platform must include linkedin, the kind of a LinkedIn connection")
	}
}

// The LinkedIn and Drive callback enums share values; the Drive Go constants
// keep the names they were published under only while the LinkedIn enums name
// their own constants.
func TestDriveCallbackConstantsKeepPublishedNames(t *testing.T) {
	for _, c := range []struct{ got, want string }{
		{string(connectionv1beta3.AccountIdentity), "account-identity"},
		{string(connectionv1beta3.AuthorizationFailed), "authorization-failed"},
		{string(connectionv1beta3.AuthorizationStale), "authorization-stale"},
		{string(connectionv1beta3.AuthorizationUnavailable), "authorization-unavailable"},
		{string(connectionv1beta3.ConnectionFailed), "connection-failed"},
		{string(connectionv1beta3.DriveAccessNotGranted), "drive-access-not-granted"},
		{string(connectionv1beta3.OrganizationUnresolved), "organization-unresolved"},
		{string(connectionv1beta3.N1), "1"},
		{string(connectionv1beta3.LinkedInCallbackErrorAccountIdentity), "account-identity"},
	} {
		if c.got != c.want {
			t.Errorf("constant value = %q, want %q", c.got, c.want)
		}
	}
}

func TestLinkedInUpdateRefusesOAuthIdentity(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	update := mustLookup(t, doc, "paths", "/api/integrations/connections/{connectionId}", "put")
	if _, ok := mappingValue(mustValue(update, "responses"), "409"); !ok {
		t.Error("updateConnection must declare 409 for a linkedin/oauth identity change")
	}
	desc, _ := mustValue(update, "description").(string)
	for _, sentence := range []string{
		"An edit that would give a connection kind `linkedin` with sub-type `oauth`",
		"is refused with a `409` MeshKit error",
	} {
		if !strings.Contains(desc, sentence) {
			t.Errorf("updateConnection description lacks the refusal sentence %q", sentence)
		}
	}
}

func TestLinkedInMemberURN(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	pattern := mustLookup(t, doc, "components", "schemas", "LinkedInConnectionMetadata", "properties", "userId", "pattern")
	if pattern != "^urn:li:person:.+$" {
		t.Errorf("userId pattern = %v, want the member URN form", pattern)
	}
}

func TestLinkedInRegisterDeclaresConnectAddress(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	register := mustLookup(t, doc, "paths", "/api/integrations/connections", "post")
	desc, _ := mustValue(register, "description").(string)
	for _, sentence := range []string{
		"the `201` connection carries `metadata.connectUrl`",
		"never stores or returns it from a read",
		"Any other registration naming that kind and sub-type, with another status or with a credential, is refused with a `409` MeshKit error",
	} {
		if !strings.Contains(desc, sentence) {
			t.Errorf("registerConnection description lacks %q", sentence)
		}
	}
	for _, path := range []string{"/api/integrations/linkedin/callback"} {
		d, _ := mustLookup(t, doc, "paths", path, "get", "description").(string)
		if !strings.Contains(d, "An attempt started from a connect address") {
			t.Errorf("%s must describe the connect-address exception", path)
		}
	}
}
