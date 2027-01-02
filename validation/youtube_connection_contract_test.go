package validation

import (
	"fmt"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	connectionv1beta3 "github.com/meshery/schemas/models/v1beta3/connection"
)

// The YouTube connection contract (the Blowhorn request: connect YouTube
// through one Blowhorn-owned Google app, read-only scopes, the refresh token
// and client secret never leave the account service). Reuses the helpers and
// spec path of gdrive_authorization_contract_test.go.

func TestYouTubeOperationsContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))

	ops := []struct {
		path          string
		method        string
		operationID   string
		tags          []string
		params        []string
		body          string
		okSchema      string
		responseCodes []string
	}{
		{"/api/integrations/youtube/authorize", "get", "startYouTubeAuthorization", []string{"youtube"}, []string{"signInReturnTo"}, "", "", []string{"302", "401", "403", "500"}},
		{"/api/integrations/youtube/callback", "get", "handleYouTubeCallback", []string{"youtube"}, []string{"signInState", "signInCode", "signInProviderError"}, "", "", []string{"302", "401", "403", "500"}},
		{"/api/integrations/youtube/{connectionId}", "get", "getYouTubeSignIn", []string{"Connections", "youtube"}, []string{"connectionId"}, "", "HeldSignInState", []string{"200", "400", "401", "403", "404", "500"}},
		{"/api/integrations/youtube/{connectionId}/access-token", "post", "issueYouTubeAccessToken", []string{"Connections", "youtube"}, []string{"connectionId"}, "HeldSignInAccessTokenPayload", "HeldSignInAccessToken", []string{"200", "400", "401", "403", "404", "409", "429", "500"}},
		{"/api/integrations/youtube/{connectionId}/revoke", "post", "revokeYouTubeSignIn", []string{"Connections", "youtube"}, []string{"connectionId"}, "", "Connection", []string{"200", "400", "401", "403", "404", "500"}},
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
			_, hasBody := mappingValue(operation, "requestBody")
			if hasBody != (op.body != "") {
				t.Errorf("requestBody present = %v, want %v", hasBody, op.body != "")
			}
			if op.body != "" {
				if ref := mustLookup(t, operation, "requestBody", "content", "application/json", "schema", "$ref"); ref != "#/components/schemas/"+op.body {
					t.Errorf("requestBody schema = %v, want %s", ref, op.body)
				}
			}
			responses := mustValue(operation, "responses")
			if got := sortedMappingKeys(responses); !reflect.DeepEqual(got, op.responseCodes) {
				t.Errorf("responses = %v, want %v", got, op.responseCodes)
			}
			if op.method == "get" && op.okSchema == "" {
				if got := mustLookup(t, responses, "302", "headers", "Location", "required"); got != true {
					t.Errorf("302 Location.required = %v, want true", got)
				}
				if _, hasContent := mappingValue(mustValue(responses, "302"), "content"); hasContent {
					t.Errorf("302 declares a body; it answers none")
				}
			} else if ref := mustLookup(t, responses, "200", "content", "application/json", "schema", "$ref"); ref != "#/components/schemas/"+op.okSchema {
				t.Errorf("200 schema = %v, want %s", ref, op.okSchema)
			}
		})
	}
}

// The two scopes the request names, and no write scope.
func TestYouTubeScopesAreReadOnly(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	got := sequenceStrings(mustLookup(t, doc, "components", "schemas", "YouTubeReadOnlyScope", "enum"))
	want := []string{
		"https://www.googleapis.com/auth/youtube.readonly",
		"https://www.googleapis.com/auth/yt-analytics.readonly",
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("YouTubeReadOnlyScope enum = %v, want %v", got, want)
	}
}

// The refresh token and the client secret appear in no response. Walks every
// schema reachable from the 200 response of the state, access-token and
// revoke operations (revoke answers a Connection, so its metadata projection
// is a root too) and the callback landing, and fails on a property that names a secret other than
// the short-lived accessToken that issueYouTubeAccessToken exists to hand out.
func TestYouTubeResponsesCarryNoRefreshTokenOrClientSecret(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	schemas := mustLookup(t, doc, "components", "schemas")

	var roots []string
	for _, p := range []struct{ path, method string }{
		{"/api/integrations/youtube/{connectionId}", "get"},
		{"/api/integrations/youtube/{connectionId}/access-token", "post"},
		{"/api/integrations/youtube/{connectionId}/revoke", "post"},
	} {
		ref := mustLookup(t, doc, "paths", p.path, p.method, "responses", "200", "content", "application/json", "schema", "$ref").(string)
		roots = append(roots, strings.TrimPrefix(ref, "#/components/schemas/"))
	}
	roots = append(roots, "HeldSignInConnectionMetadata", "HeldSignInCallbackLanding")

	seen := map[string]bool{}
	var walkNode func(path string, node any)
	walkComponent := func(name string) {
		if seen[name] {
			return
		}
		seen[name] = true
		walkNode(name, mustLookup(t, schemas, name))
	}
	// Inline objects, composition branches and map-valued additionalProperties
	// declare properties without a $ref, so every schema node is visited, not
	// only the referenced components.
	walkNode = func(path string, node any) {
		if ref, ok := mappingValue(node, "$ref"); ok {
			if r := strings.TrimPrefix(ref.(string), "#/components/schemas/"); r != ref {
				walkComponent(r)
			}
			return
		}
		if props, ok := mappingValue(node, "properties"); ok {
			for _, key := range sortedMappingKeys(props) {
				lower := strings.ToLower(key)
				if strings.Contains(lower, "refresh") || strings.Contains(lower, "secret") {
					t.Errorf("%s.%s: a YouTube response must not name a refresh token or client secret", path, key)
				}
				walkNode(path+"."+key, mustValue(props, key))
			}
		}
		for _, key := range []string{"items", "additionalProperties"} {
			if child, ok := mappingValue(node, key); ok {
				walkNode(path+"."+key, child)
			}
		}
		for _, key := range []string{"allOf", "anyOf", "oneOf"} {
			if branches, ok := mappingValue(node, key); ok {
				if list, ok := branches.([]any); ok {
					for n, branch := range list {
						walkNode(fmt.Sprintf("%s.%s[%d]", path, key, n), branch)
					}
				}
			}
		}
	}
	for _, root := range roots {
		walkComponent(root)
	}
	if !seen["HeldSignInAccessToken"] || !seen["HeldSignInState"] || !seen["HeldSignInAccount"] {
		t.Errorf("the walk missed a response schema: %v", seen)
	}
}

func TestYouTubeCredentialShape(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	schemas := mustLookup(t, doc, "components", "schemas")

	credential := mustLookup(t, schemas, "HeldSignInCredential")
	wantProps := []string{"account", "consentCheckedAt", "grantedAt", "refreshToken", "scopes"}
	wantAllProps := []string{"account", "consentCheckedAt", "googleAccountKey", "grantedAt", "refreshToken", "scopes"}
	if got := sortedMappingKeys(mustLookup(t, credential, "properties")); !reflect.DeepEqual(got, wantAllProps) {
		t.Errorf("HeldSignInCredential properties = %v, want %v", got, wantAllProps)
	}
	if got := sortedStrings(sequenceStrings(mustValue(credential, "required"))); !reflect.DeepEqual(got, wantProps) {
		t.Errorf("HeldSignInCredential required = %v, want %v", got, wantProps)
	}
	if got := mustValue(credential, "additionalProperties"); got != false {
		t.Errorf("HeldSignInCredential additionalProperties = %v, want false", got)
	}

	// The credential type is managed, so the generic credential writes refuse it.
	credDoc := loadYAMLMap(t, "schemas/constructs/v1beta2/credential/api.yml")
	managed := enumStrings(t, mustLookup(t, credDoc, "components", "schemas", "ManagedCredentialType"), "ManagedCredentialType")
	if !containsString(managed, "youtube-oauth") {
		t.Errorf("ManagedCredentialType = %v, want it to list youtube-oauth", managed)
	}

	// The projection a client may read includes the grant identity, not the token.
	wantMeta := []string{"accountId", "accountName", "consentCheckedAt", "disconnectedReason", "googleAccountKey", "scopes"}
	if got := sortedMappingKeys(mustLookup(t, schemas, "HeldSignInConnectionMetadata", "properties")); !reflect.DeepEqual(got, wantMeta) {
		t.Errorf("HeldSignInConnectionMetadata properties = %v, want %v", got, wantMeta)
	}
	key := mustLookup(t, schemas, "HeldSignInConnectionMetadata", "properties", "googleAccountKey")
	if got := mustValue(key, "type"); got != "string" {
		t.Errorf("googleAccountKey type = %v, want string", got)
	}
	if got := mustValue(key, "pattern"); got != "^[0-9a-f]{64}$" {
		t.Errorf("googleAccountKey pattern = %v, want lowercase SHA-256 hex", got)
	}
}

// Scopes are plain strings in every generic shape, so the next platform's
// scopes need no change to them; the YouTube enum is named by the YouTube
// operations only.
func TestHeldSignInShapesTypeScopesAsStrings(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	schemas := mustLookup(t, doc, "components", "schemas")
	for _, name := range []string{"HeldSignInCredential", "HeldSignInConnectionMetadata", "HeldSignInState", "HeldSignInAccessToken"} {
		items := mustLookup(t, schemas, name, "properties", "scopes", "items")
		if got := mustValue(items, "type"); got != "string" {
			t.Errorf("%s scopes items type = %v, want string", name, got)
		}
		if _, ok := mappingValue(items, "$ref"); ok {
			t.Errorf("%s scopes items reference a platform enum; they must be plain strings", name)
		}
	}
}

func TestYouTubeCallbackLanding(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	want := []string{
		"authorization-failed",
		"authorization-stale",
		"authorization-unavailable",
		"account-identity",
		"connection-failed",
		"organization-unresolved",
		"scopes-not-granted",
	}
	if got := sequenceStrings(mustLookup(t, doc, "components", "schemas", "HeldSignInCallbackError", "enum")); !reflect.DeepEqual(got, want) {
		t.Errorf("HeldSignInCallbackError enum = %v, want %v", got, want)
	}
	landing := mustLookup(t, doc, "components", "schemas", "HeldSignInCallbackLanding", "properties")
	wantKeys := []string{"connectionId", "kind", "signInConnected", "signInError"}
	if got := sortedMappingKeys(landing); !reflect.DeepEqual(got, wantKeys) {
		t.Errorf("HeldSignInCallbackLanding properties = %v, want %v", got, wantKeys)
	}

	// The published Drive and LinkedIn constants keep their names.
	for _, c := range []struct{ got, want string }{
		{string(connectionv1beta3.AccountIdentity), "account-identity"},
		{string(connectionv1beta3.LinkedInCallbackErrorAccountIdentity), "account-identity"},
		{string(connectionv1beta3.HeldSignInCallbackErrorAccountIdentity), "account-identity"},
		{string(connectionv1beta3.HeldSignInCallbackErrorScopesNotGranted), "scopes-not-granted"},
	} {
		if c.got != c.want {
			t.Errorf("constant value = %q, want %q", c.got, c.want)
		}
	}
}

func TestYouTubeConnectionKindIsAPlatform(t *testing.T) {
	for _, v := range enumStrings(t, loadYAMLMap(t, "schemas/constructs/v1beta3/platform/platform.yaml"), "Platform") {
		if v == "youtube" {
			return
		}
	}
	t.Error("Platform must include youtube, the kind of a YouTube connection")
}

// The behaviors below are prose contracts on operations declared before the
// YouTube connection; docs/schema-review-checklist.md item 33 pins them with
// strings.Contains.
func TestYouTubeProseContracts(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	flat := func(path ...string) string {
		s, _ := mustLookup(t, doc, path...).(string)
		return strings.Join(strings.Fields(s), " ")
	}
	for _, c := range []struct {
		desc      string
		path      []string
		sentences []string
	}{
		{"registerConnection", []string{"paths", "/api/integrations/connections", "post", "description"}, []string{
			"A `youtube` connection of sub-type `oauth` gets its credential only from `handleYouTubeCallback`",
			"the `201` connection carries `metadata.connectUrl`",
			"never stores or returns it from a read",
			"Any other registration naming that kind and sub-type, with another status or with a credential, is refused with a `409` MeshKit error",
			"except over an own YouTube sign-in's id: that registration, of another sub-type, is refused with a `409` MeshKit error whether the sign-in is live or deleted",
			"No registration can set, change or drop `metadata.googleAccountKey` or `secret.googleAccountKey`",
		}},
		{"updateConnection", []string{"paths", "/api/integrations/connections/{connectionId}", "put", "description"}, []string{
			"`accountId`, `accountName`, `scopes`, `consentCheckedAt`, `disconnectedReason` and `googleAccountKey`",
			"only `handleYouTubeCallback`, `revokeYouTubeSignIn`, a consent check and a token request that finds the consent gone change its status",
			"The stored `status`, `credentialId` and server-written metadata are read under the row lock when the edit is written",
			"An edit of a row that is no longer a sign-in when it is written is refused with a `409` MeshKit error and changes nothing",
			"an edit of a connection deleted since it was read answers `404` and does not bring the row back",
		}},
		{"recordConnectionHeartbeat", []string{"paths", "/api/integrations/connections/{connectionId}/heartbeat", "post", "description"}, []string{
			"A connection of kind `youtube` and sub-type `oauth` is the same exception",
		}},
		{"handleYouTubeCallback", []string{"paths", "/api/integrations/youtube/callback", "get", "description"}, []string{
			"An attempt started from a connect address is the exception to this return path",
		}},
		{"getYouTubeSignIn", []string{"paths", "/api/integrations/youtube/{connectionId}", "get", "description"}, []string{
			"A `registered` placeholder from a connect address is not yet a sign-in and answers `404`",
		}},
		{"startYouTubeAuthorization", []string{"paths", "/api/integrations/youtube/authorize", "get", "description"}, []string{
			"Uploads stay on a Google client the person registered themselves",
			"A profile may still hold such a person-registered client, which keeps working",
			"the client gets neither the client secret nor the refresh token",
		}},
		{"issueYouTubeAccessToken", []string{"paths", "/api/integrations/youtube/{connectionId}/access-token", "post", "description"}, []string{
			"as does a `registered` placeholder from a connect address",
			"the refresh token and the client secret appear in no response",
			"valid for at most an hour",
			"Only the connection's owner may call it, unless the connection has been added to a shared workspace in which a team is granted access",
			"is left as it is: its `metadata.disconnectedReason` is never rewritten",
			"or of a team granted access to a shared workspace it was added to",
		}},
		{"HeldSignInCredential", []string{"components", "schemas", "HeldSignInCredential", "description"}, []string{
			"`handleYouTubeCallback` must not be served before that",
		}},
		{"revokeYouTubeSignIn", []string{"paths", "/api/integrations/youtube/{connectionId}/revoke", "post", "description"}, []string{
			"A `registered` placeholder from a connect address holds no sign-in to revoke and answers `404`",
			"only when no other live `youtube` connection of sub-type `oauth`, of any person, holds the same Google account's grant",
			"the same `secret.googleAccountKey`, or the same channel when either connection has no `googleAccountKey`",
			"the credential is deleted anyway and the call still answers `200`",
		}},
	} {
		desc := flat(c.path...)
		for _, sentence := range c.sentences {
			if !strings.Contains(desc, sentence) {
				t.Errorf("%s description lacks %q", c.desc, sentence)
			}
		}
	}
}
