package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"slices"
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
		body          string
		responseCodes []string
	}{
		{
			path:          "/api/integrations/linkedin/authorize",
			method:        "get",
			operationID:   "startLinkedInAuthorization",
			tags:          []string{"linkedin"},
			params:        []string{"linkedinReturnTo", "linkedinGrants", "linkedinConnectionId"},
			responseCodes: []string{"302", "401", "403", "500"},
		},
		{
			path:          "/api/integrations/linkedin/callback",
			method:        "get",
			operationID:   "handleLinkedInCallback",
			tags:          []string{"linkedin"},
			params:        []string{"linkedinState", "linkedinCode", "linkedinProviderError"},
			responseCodes: []string{"302", "401", "403", "500"},
		},
		{
			path:        "/api/integrations/linkedin/{connectionId}/disconnect",
			method:      "post",
			operationID: "disconnectLinkedIn",
			// Connections too, so the generated client refreshes the connection
			// list and reads after a disconnect.
			tags:          []string{"Connections", "linkedin"},
			params:        []string{"connectionId"},
			body:          "LinkedInDisconnectPayload",
			responseCodes: []string{"200", "400", "401", "403", "404", "409", "500"},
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
			if _, hasBody := mappingValue(operation, "requestBody"); hasBody != (op.body != "") {
				t.Errorf("declares a requestBody = %v, want %v", hasBody, op.body != "")
			}
			if op.body != "" {
				body := mustValue(operation, "requestBody")
				if required, _ := mappingValue(body, "required"); required != false {
					t.Errorf("requestBody required = %v, want false: a call with no body stays valid", required)
				}
				if ref := mustLookup(t, body, "content", "application/json", "schema", "$ref"); ref != "#/components/schemas/"+op.body {
					t.Errorf("requestBody schema = %v, want %s", ref, op.body)
				}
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
		"figures-access-not-granted",
		"grants-invalid",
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
	wantProps := []string{"accessToken", "app", "expiresAt", "memberEmailDigest", "memberId", "memberName", "refreshToken", "refreshTokenExpiresAt", "scopes"}
	if got := sortedMappingKeys(props); !reflect.DeepEqual(got, wantProps) {
		t.Errorf("LinkedInCredential properties = %v, want %v", got, wantProps)
	}
	// The refresh fields and the issuing app are optional: LinkedIn issues a
	// refresh token only sometimes, and a credential stored before the app was
	// recorded has none.
	wantRequired := []string{"accessToken", "expiresAt", "memberId", "memberName", "scopes"}
	if got := sortedStrings(sequenceStrings(mustValue(credential, "required"))); !reflect.DeepEqual(got, wantRequired) {
		t.Errorf("LinkedInCredential required = %v, want %v", got, wantRequired)
	}
	if got := mustValue(credential, "additionalProperties"); got != false {
		t.Errorf("LinkedInCredential additionalProperties = %v, want false", got)
	}
	// Intent (the captain chose the verified-email check across the two LinkedIn
	// apps): the digest of that email is stored with the credential and never read.
	for _, name := range []string{"memberEmailDigest", "refreshToken", "refreshTokenExpiresAt"} {
		if got := mustLookup(t, props, name, "writeOnly"); got != true {
			t.Errorf("LinkedInCredential %s writeOnly = %v, want true", name, got)
		}
	}
	if got := mustLookup(t, props, "memberEmailDigest", "pattern"); got != "^[0-9a-f]{64}$" {
		t.Errorf("memberEmailDigest pattern = %v, want 64 lowercase hex characters", got)
	}
	if got := mustLookup(t, props, "expiresAt", "format"); got != "date-time" {
		t.Errorf("expiresAt format = %v, want date-time", got)
	}

	// The metadata expiry is the shared sign-in expiry, stated once.
	if ref := mustLookup(t, schemas, "LinkedInConnectionMetadata", "properties", "expiresAt", "$ref"); ref != "#/components/schemas/SignInExpiresAt" {
		t.Errorf("LinkedInConnectionMetadata.expiresAt.$ref = %v, want the shared SignInExpiresAt", ref)
	}

	// The readable projection must never carry the token.
	metadata := mustLookup(t, schemas, "LinkedInConnectionMetadata", "properties")
	wantMeta := []string{"app", "credentialFingerprint", "expiresAt", "grants", "lastGrants", "memberName", "needsReconnect", "postingMemberName", "reconnectReason", "scopes", "userId"}
	if got := sortedMappingKeys(metadata); !reflect.DeepEqual(got, wantMeta) {
		t.Errorf("LinkedInConnectionMetadata properties = %v, want %v", got, wantMeta)
	}

	// The projection mirrors the credential: a stored credential always holds
	// the posting scope, so neither side may represent an empty name or scope list.
	for name, spec := range map[string]struct{ path []string }{
		"credential scopes minItems":      {[]string{"LinkedInCredential", "properties", "scopes", "minItems"}},
		"metadata scopes minItems":        {[]string{"LinkedInConnectionMetadata", "properties", "scopes", "minItems"}},
		"metadata memberName minLength":   {[]string{"LinkedInConnectionMetadata", "properties", "memberName", "minLength"}},
		"metadata scopes items minLength": {[]string{"LinkedInConnectionMetadata", "properties", "scopes", "items", "minLength"}},
	} {
		if got := mustLookup(t, schemas, spec.path...); got != 1 {
			t.Errorf("%s = %v, want 1", name, got)
		}
	}

	// userId is the member URN of memberId, so the longest memberId the
	// credential accepts must still project to a userId its own schema accepts.
	memberIDMax, ok := mustLookup(t, schemas, "LinkedInCredential", "properties", "memberId", "maxLength").(int)
	if !ok {
		t.Fatal("LinkedInCredential memberId maxLength must be an integer")
	}
	userID := "urn:li:person:" + strings.Repeat("a", memberIDMax)
	if userIDMax, ok := mustLookup(t, schemas, "LinkedInConnectionMetadata", "properties", "userId", "maxLength").(int); !ok || len(userID) > userIDMax {
		t.Errorf("projected userId of a %d-char memberId is %d chars, over userId maxLength %v", memberIDMax, len(userID), userIDMax)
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

func TestLinkedInMemberURN(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	pattern := mustLookup(t, doc, "components", "schemas", "LinkedInConnectionMetadata", "properties", "userId", "pattern")
	if pattern != "^urn:li:person:.+$" {
		t.Errorf("userId pattern = %v, want the member URN form", pattern)
	}
}

// registerConnection answers a LinkedIn connect-address registration with the
// Connection itself and refuses any other linkedin/oauth registration with a
// MeshKit 409; the connect address is never a stored metadata key.
func TestLinkedInRegisterDeclaresConnectAddress(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	responses := mustLookup(t, doc, "paths", "/api/integrations/connections", "post", "responses")

	if got := mustLookup(t, responses, "201", "content", "application/json", "schema", "$ref"); got != "#/components/schemas/Connection" {
		t.Errorf("registerConnection 201 schema = %v, want #/components/schemas/Connection", got)
	}
	if got := mustLookup(t, responses, "409", "$ref"); got != "#/components/responses/MeshkitError409" {
		t.Errorf("registerConnection 409 = %v, want #/components/responses/MeshkitError409", got)
	}

	props := mustLookup(t, doc, "components", "schemas", "LinkedInConnectionMetadata", "properties")
	if _, ok := mappingValue(props, "connectUrl"); ok {
		t.Error("LinkedInConnectionMetadata must not declare connectUrl: the connect address is never stored or read back")
	}
}

// The refusal and the connect address are prose contracts: the response codes
// they ride on were already declared before the LinkedIn connection, so only
// the sentences show that this change added them. docs/schema-review-checklist.md
// item 33 pins description contracts with strings.Contains.
func TestLinkedInUpdateRefusalSentences(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	update := mustLookup(t, doc, "paths", "/api/integrations/connections/{connectionId}", "put")
	desc, _ := mustValue(update, "description").(string)
	for _, sentence := range []string{
		"An edit that would give a connection kind `linkedin` with sub-type `oauth`",
		"is refused with a `409` MeshKit error",
		"`status` is carried forward too, so only",
	} {
		if !strings.Contains(desc, sentence) {
			t.Errorf("updateConnection description lacks the refusal sentence %q", sentence)
		}
	}
}

func TestLinkedInConnectAddressSentences(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	register := mustLookup(t, doc, "paths", "/api/integrations/connections", "post")
	desc, _ := mustValue(register, "description").(string)
	for _, sentence := range []string{
		"the `201` connection carries `metadata.connectUrl`",
		"never stores or returns it from a read",
		"which the connect address requests exactly",
		"`metadata.connectionId`, the caller's own `oauth` `linkedin`",
		"Any other registration naming that kind and sub-type, with another status or with a credential, is refused with a `409` MeshKit error",
	} {
		if !strings.Contains(desc, sentence) {
			t.Errorf("registerConnection description lacks %q", sentence)
		}
	}
	callback, _ := mustLookup(t, doc, "paths", "/api/integrations/linkedin/callback", "get", "description").(string)
	if !strings.Contains(callback, "An attempt started from a connect address") {
		t.Error("handleLinkedInCallback must describe the connect-address exception")
	}
}

// A heartbeat must not set a disconnected LinkedIn sign-in connection back to
// connected: only sign-in and disconnect change its status.
func TestLinkedInHeartbeatLeavesStatusUnchanged(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	hb := mustLookup(t, doc, "paths", "/api/integrations/connections/{connectionId}/heartbeat", "post")
	desc, _ := mustValue(hb, "description").(string)
	desc = strings.Join(strings.Fields(desc), " ")
	for _, sentence := range []string{
		"A connection of kind `linkedin` and sub-type `oauth` is the exception to all three status rules",
		"its `status` is written only by `handleLinkedInCallback` and `disconnectLinkedIn`",
		"a heartbeat does not set it back to `connected`, silence does not make it read `disconnected`, and a `426` is still answered without setting `maintenance`",
	} {
		if !strings.Contains(desc, sentence) {
			t.Errorf("recordConnectionHeartbeat description lacks %q", sentence)
		}
	}
}

// A disconnect names the sign-in it ends by the credential fingerprint the
// caller read from the connection, so the two sides must accept the same
// values as Credential.fingerprint, which the server copies into the metadata.
func TestLinkedInDisconnectIsScopedToItsSignIn(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	schemas := mustLookup(t, doc, "components", "schemas")

	payload := mustLookup(t, schemas, "LinkedInDisconnectPayload")
	if got := mustValue(payload, "additionalProperties"); got != false {
		t.Errorf("LinkedInDisconnectPayload additionalProperties = %v, want false", got)
	}
	if got := sortedMappingKeys(mustValue(payload, "properties")); !reflect.DeepEqual(got, []string{"expectedFingerprint"}) {
		t.Errorf("LinkedInDisconnectPayload properties = %v, want [expectedFingerprint]", got)
	}
	if _, required := mappingValue(payload, "required"); required {
		t.Error("LinkedInDisconnectPayload must require nothing: omitting expectedFingerprint keeps the unscoped disconnect")
	}

	credential := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta2/credential/api.yml"))
	fingerprint := mustLookup(t, credential, "components", "schemas", "Credential", "properties", "fingerprint")
	for name, path := range map[string][]string{
		"LinkedInConnectionMetadata.credentialFingerprint": {"LinkedInConnectionMetadata", "properties", "credentialFingerprint"},
		"LinkedInDisconnectPayload.expectedFingerprint":    {"LinkedInDisconnectPayload", "properties", "expectedFingerprint"},
	} {
		field := mustLookup(t, schemas, path...)
		for _, key := range []string{"type", "minLength", "maxLength"} {
			if got, want := mustValue(field, key), mustValue(fingerprint, key); got != want {
				t.Errorf("%s %s = %v, want Credential.fingerprint's %v", name, key, got, want)
			}
		}
	}

	disconnect := mustLookup(t, doc, "paths", "/api/integrations/linkedin/{connectionId}/disconnect", "post")
	if ref := mustLookup(t, disconnect, "responses", "409", "$ref"); ref != "#/components/responses/MeshkitError409" {
		t.Errorf("disconnectLinkedIn 409 = %v, want #/components/responses/MeshkitError409", ref)
	}

	// The response codes do not say when each applies; docs/schema-review-checklist.md
	// item 33 pins description contracts with strings.Contains.
	desc, _ := mustValue(disconnect, "description").(string)
	desc = strings.Join(strings.Fields(desc), " ")
	for _, sentence := range []string{
		"when the connection is `connected` and its stored credential's fingerprint differs, the credential was rewritten after the caller read it (the person connected again, or the server refreshed the token), so the call is refused with a 409 MeshKit error and changes nothing: no revocation is asked of LinkedIn, the credential is kept and the status stays `connected`",
		"finds the connection `disconnected` and answers `200`, whatever fingerprint it carries",
		"Without `expectedFingerprint`, or with no body, the call ends whatever sign-in the connection holds when it arrives",
		"A body that is not a valid `LinkedInDisconnectPayload` (an empty or over-long `expectedFingerprint`, or an unknown key) is refused with `400` and changes nothing: it is never read as a call that omitted the field",
		"Meshery Cloud does not serve the scoped call yet",
	} {
		if !strings.Contains(desc, sentence) {
			t.Errorf("disconnectLinkedIn description lacks %q", sentence)
		}
	}

	metadata, _ := mustLookup(t, schemas, "LinkedInConnectionMetadata", "description").(string)
	if !strings.Contains(strings.Join(strings.Fields(metadata), " "), "`disconnectLinkedIn` removes `expiresAt`, `scopes`, `credentialFingerprint`") {
		t.Error("LinkedInConnectionMetadata must say disconnect removes credentialFingerprint, so a disconnected connection names no sign-in")
	}
}

// Intent: startLinkedInAuthorization requests the union of the grants a
// profile turned on and never more. The permission sets are checked in
// models/v1beta3/connection (LinkedInPermissionsFor); here the operation takes
// the grants as an optional, unique list of the three values.
func TestLinkedInGrantsNamePermissions(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	grant := mustLookup(t, doc, "components", "schemas", "LinkedInGrant")
	if got := sequenceStrings(mustValue(grant, "enum")); !reflect.DeepEqual(got, []string{"posting", "ownFigures", "pages"}) {
		t.Errorf("LinkedInGrant enum = %v, want [posting ownFigures pages]", got)
	}
	params := mustLookup(t, doc, "components", "parameters", "linkedinGrants")
	if got := mustValue(params, "name"); got != "grants" {
		t.Errorf("linkedinGrants name = %v, want grants", got)
	}
	if required, _ := mappingValue(params, "required"); required == true {
		t.Error("grants must be optional: a call without it asks for posting, as before grants existed")
	}
	schema := mustValue(params, "schema")
	if got := mustValue(schema, "uniqueItems"); got != true {
		t.Errorf("grants uniqueItems = %v, want true", got)
	}
	if ref := mustLookup(t, schema, "items", "$ref"); ref != "#/components/schemas/LinkedInGrant" {
		t.Errorf("grants items $ref = %v", ref)
	}
}

// Intent: a refresh token and its expiry are kept in the credential and no read
// returns them. The reads are the v1beta2 credential routes, so the credential
// type must be managed there, both fields are writeOnly, and no schema of
// either construct beside the LinkedIn credential declares them.
func TestLinkedInRefreshTokenAppearsOnlyInTheCredential(t *testing.T) {
	for _, spec := range []string{connectionV1beta3GDriveSpec, credentialSpec} {
		doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), spec))
		schemas := mustLookup(t, doc, "components", "schemas")
		for _, name := range sortedMappingKeys(schemas) {
			// HeldSignInCredential is the YouTube sign-in's own credential, with its own
			// refresh token that no operation returns (youtube-connection-contract.md).
			if name == "LinkedInCredential" || name == "HeldSignInCredential" {
				continue
			}
			props, ok := mappingValue(mustValue(schemas, name), "properties")
			if !ok {
				continue
			}
			for _, secret := range []string{"refreshToken", "refreshTokenExpiresAt", "memberEmailDigest"} {
				if _, found := mappingValue(props, secret); found {
					t.Errorf("%s schema %s declares %s; only LinkedInCredential may", spec, name, secret)
				}
			}
		}
	}

	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	for _, field := range []string{"refreshToken", "refreshTokenExpiresAt", "memberEmailDigest"} {
		if got := mustLookup(t, doc, "components", "schemas", "LinkedInCredential", "properties", field, "writeOnly"); got != true {
			t.Errorf("%s writeOnly = %v, want true", field, got)
		}
	}

	creds := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), credentialSpec))
	managed := sequenceStrings(mustLookup(t, creds, "components", "schemas", "ManagedCredentialType", "enum"))
	if !slices.Contains(managed, "linkedin-oauth") {
		t.Errorf("ManagedCredentialType = %v, want it to list linkedin-oauth, the type of the LinkedIn credential", managed)
	}
	read := strings.Join(strings.Fields(fmt.Sprint(mustLookup(t, creds, "paths", "/api/integrations/credentials/{credentialId}", "get", "description"))), " ")
	if !strings.Contains(read, "A `linkedin-oauth` credential is read without `refreshToken`, `refreshTokenExpiresAt` and `memberEmailDigest`") {
		t.Errorf("getCredentialById description does not say the refresh fields are not read: %q", read)
	}
}

// Intent: the metadata names the grants the token holds and a needs-reconnect
// state, and its reasons are the four the contract doc explains.
func TestLinkedInMetadataGrantsAndReconnect(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	schemas := mustLookup(t, doc, "components", "schemas")
	if ref := mustLookup(t, schemas, "LinkedInConnectionMetadata", "properties", "grants", "items", "$ref"); ref != "#/components/schemas/LinkedInGrant" {
		t.Errorf("metadata grants items $ref = %v", ref)
	}
	if got := mustLookup(t, schemas, "LinkedInConnectionMetadata", "properties", "needsReconnect", "type"); got != "boolean" {
		t.Errorf("needsReconnect type = %v, want boolean", got)
	}
	want := []string{"token-expired", "refresh-failed", "token-revoked", "grant-missing"}
	if got := sequenceStrings(mustLookup(t, schemas, "LinkedInReconnectReason", "enum")); !reflect.DeepEqual(got, want) {
		t.Errorf("LinkedInReconnectReason enum = %v, want %v", got, want)
	}
	if got := sequenceStrings(mustLookup(t, schemas, "LinkedInApp", "enum")); !reflect.DeepEqual(got, []string{"posting", "community"}) {
		t.Errorf("LinkedInApp enum = %v, want [posting community]", got)
	}
}

// Intent: the callback keeps one connection per profile though LinkedIn's
// member id differs between two applications, so the start operation takes the
// connection the sign-in is for and the callback is documented to store on it.
func TestLinkedInCallbackKeepsOneConnectionPerProfile(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	param := mustLookup(t, doc, "components", "parameters", "linkedinConnectionId")
	if got := mustValue(param, "name"); got != "connectionId" {
		t.Errorf("name = %v, want connectionId", got)
	}
	if in := mustValue(param, "in"); in != "query" {
		t.Errorf("in = %v, want query", in)
	}
	if required, _ := mappingValue(param, "required"); required == true {
		t.Error("connectionId must be optional: a first connection has none")
	}
	callback, _ := mustLookup(t, doc, "paths", "/api/integrations/linkedin/callback", "get", "description").(string)
	callback = strings.Join(strings.Fields(callback), " ")
	for _, sentence := range []string{
		"the one `startLinkedInAuthorization` sealed as",
		"LinkedIn names a member",
		"differently for each of two applications",
		"a connection never changes member within one application, except that a sign-in whose grants are `pages` alone may replace a Community Management credential with another member's",
		"a posting sign-in replaces a credential from the other application only when both carry a verified email (`email_verified` true)",
		"equal when lower-cased",
		"`memberEmailDigest`",
		"A connection that never held a sign-in is filled only by a posting sign-in.",
		"must carry the same member as the credential it replaces, and, when its grants include `posting` or `ownFigures`, the name check above must also pass",
		"it keeps the `memberEmailDigest` of the credential it replaces",
		"so every Community Management credential carries one",
		"is refused with `account-identity`. The server keeps only a keyed one-way digest",
		"is filled again only by a posting sign-in, whatever application its last credential came from",
		"they remove the connection with `deleteConnection` and connect anew",
		"The member id of the credential that was removed is not compared, so another member's earlier pages-only sign-in does not lock the owner out",
		"A sign-in through the Community Management application on such a connection is refused with `account-identity` until a posting sign-in is stored",
		"the basic profile read for the Community Management application",
		"It is stored only on the connection the state names, and only when that connection already holds a credential that carries a `memberEmailDigest` (a posting sign-in records one and a Community Management sign-in keeps it)",
		"a connection with no credential, as after `disconnectLinkedIn`, refuses it with `account-identity` until a posting sign-in fills it",
		"A sign-in through it that names no connection is refused with `account-identity`",
		"A posting sign-in records it and a Community Management sign-in keeps the one it replaces",
	} {
		if !strings.Contains(callback, sentence) {
			t.Errorf("handleLinkedInCallback description lacks %q", sentence)
		}
	}
}

// Intent (the captain's answers on the identity and reconnect gaps): a figures
// sign-in about a member is compared by name with the posting sign-in's
// memberName and a mismatch is refused with account-identity, a sign-in about
// pages alone is compared with no member and its figures are checked against the
// page, and a disconnect records the grants it removes in metadata.lastGrants so
// a reconnect that names none asks for posting as well as figures.
func TestLinkedInFiguresIdentityAndReconnectGrants(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	for name, c := range map[string]struct {
		path   []string
		phrase []string
	}{
		"callback compares a member's name and exempts pages": {
			[]string{"paths", "/api/integrations/linkedin/callback", "get"},
			[]string{
				"whose grants include `posting` or `ownFigures`",
				"(`localizedFirstName`, one space, `localizedLastName`) must equal the `metadata.postingMemberName` the posting sign-in recorded (OpenID `given_name`, one space, `family_name`, else the OpenID `name`)",
				"including one that follows a pages-only sign-in by another member",
				"the browser returns to the return path with `linkedinError=account-identity`",
				"Only a posting sign-in sets `postingMemberName`",
				"Unicode-normalized (NFC) and case-folded",
				"Two members who share a name are not told apart",
				"A sign-in whose grants are `pages` alone is about pages and not a member, so it is compared with no member",
			},
		},
		"update carries the server-written keys forward": {
			[]string{"paths", "/api/integrations/connections/{connectionId}", "put"},
			[]string{"`postingMemberName`, `expiresAt`, `scopes`, `credentialFingerprint`, `app`, `grants`, `lastGrants`, `needsReconnect` and `reconnectReason`"},
		},
		"start reconnect asks for the last grants": {
			[]string{"paths", "/api/integrations/linkedin/authorize", "get"},
			[]string{"the server requests `posting`, which the posting application issues", "the grants it held when it was disconnected stay in `metadata.lastGrants`", "a reconnect that names no grants never asks for figures first"},
		},
		"disconnect records the grants it removes": {
			[]string{"paths", "/api/integrations/linkedin/{connectionId}/disconnect", "post"},
			[]string{"first writes the grants the connection held to `metadata.lastGrants`", "a reconnect that names no grants asks for `posting`"},
		},
		"a page is checked against its address": {
			[]string{"components", "schemas", "LinkedInGrant"},
			[]string{"only when they were read for that URN", "`urn:li:organization:<id>`", "not compared with the posting member"},
		},
	} {
		got := flatDescription(mustLookup(t, doc, c.path...))
		for _, p := range c.phrase {
			if !strings.Contains(got, p) {
				t.Errorf("%s: description lacks %q", name, p)
			}
		}
	}
	posting := mustLookup(t, doc, "components", "schemas", "LinkedInConnectionMetadata", "properties", "postingMemberName")
	if got := mustValue(posting, "type"); got != "string" {
		t.Errorf("postingMemberName type = %v, want string", got)
	}
	design, err := os.ReadFile(filepath.Join(repoRootDir(t), "docs", "http-api-design.md"))
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(strings.Join(strings.Fields(string(design)), " "), "the grants it held when it was disconnected stay in `metadata.lastGrants`") {
		t.Error("docs/http-api-design.md placeholder default lacks metadata.lastGrants")
	}
	contract, err := os.ReadFile(filepath.Join(repoRootDir(t), "docs", "linkedin-connection-contract.md"))
	if err != nil {
		t.Fatal(err)
	}
	flat := strings.Join(strings.Fields(string(contract)), " ")
	for _, want := range []string{
		"The client names them in `grants` only after the posting sign-in is stored",
		"they remove the connection with `deleteConnection` and connect anew",
	} {
		if !strings.Contains(flat, want) {
			t.Errorf("docs/linkedin-connection-contract.md lacks %q", want)
		}
	}
	if strings.Contains(flat, "Naming `grants` on the reconnect overrides it") {
		t.Error("docs/linkedin-connection-contract.md still says naming grants overrides lastGrants")
	}
	last := mustLookup(t, doc, "components", "schemas", "LinkedInConnectionMetadata", "properties", "lastGrants")
	if got := mustValue(last, "type"); got != "array" {
		t.Errorf("lastGrants type = %v, want array", got)
	}
	if ref := mustLookup(t, last, "items", "$ref"); ref != "#/components/schemas/LinkedInGrant" {
		t.Errorf("lastGrants items $ref = %v, want LinkedInGrant", ref)
	}
}
