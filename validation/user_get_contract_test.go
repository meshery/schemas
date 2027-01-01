package validation

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/getkin/kin-openapi/openapi3"
	"github.com/gofrs/uuid"
	"github.com/meshery/schemas/models/core"
	userv1beta3 "github.com/meshery/schemas/models/v1beta3/user"
)

const profileRoute = "/api/identity/users/profile"

// Meshery Cloud serves GET /api/identity/users/profile from the v1beta3 User,
// whose preferences carry unreadProfileEmail and shareActivityPublicly. While
// the route was declared only by v1beta2, the generated getUser response typed
// preferences with the v1beta2 Preference, which has neither field, so clients
// had to read them untyped. v1beta3 owns the route through x-supersedes, and
// the hosted MCP annotation moves with it (x-mcp may sit on one declaration).
func TestGetUserOwnedByV1beta3(t *testing.T) {
	doc := loadSpec(t, userV1beta3Spec)
	item := doc.Paths.Find(profileRoute)
	if item == nil || item.Get == nil {
		t.Fatalf("v1beta3 user must declare GET %s: it owns the route", profileRoute)
	}
	op := item.Get
	if op.OperationID != "getUser" {
		t.Errorf("operationId = %q, want getUser", op.OperationID)
	}
	raw := loadOpenAPIDocument(t, repoRootDir(t)+"/"+userV1beta3Spec)
	if got := mustLookup(t, raw, "paths", profileRoute, "get", "x-supersedes"); got != "v1beta2" {
		t.Errorf("x-supersedes = %v, want v1beta2", got)
	}
	if got := sequenceStrings(mustLookup(t, raw, "paths", profileRoute, "get", "x-internal")); len(got) != 2 || got[0] != "cloud" || got[1] != "meshery" {
		t.Errorf("getUser x-internal = %v, want [cloud meshery]", got)
	}

	resp := op.Responses.Status(200)
	if resp == nil || resp.Value == nil {
		t.Fatal("getUser must document 200")
	}
	media := resp.Value.Content.Get("application/json")
	if media == nil || media.Schema == nil || media.Schema.Value != schemaOf(t, doc, "User") {
		t.Fatal("getUser 200 must resolve to the v1beta3 User")
	}
	prefs := media.Schema.Value.Properties["preferences"]
	if prefs == nil || prefs.Value != schemaOf(t, doc, "Preference") {
		t.Fatal("getUser 200 preferences must resolve to the v1beta3 Preference")
	}
	for _, field := range []string{"unreadProfileEmail", "shareActivityPublicly", "agentsActWithoutApproval"} {
		p := prefs.Value.Properties[field]
		if p == nil || p.Value == nil || !p.Value.Type.Is("boolean") {
			t.Errorf("getUser 200 preferences.%s must be a declared boolean", field)
		}
	}

	old := loadSpec(t, userV1beta2Spec).Paths.Find(profileRoute)
	if old == nil || old.Get == nil {
		t.Fatalf("v1beta2 user must keep its GET %s declaration for its own version's types", profileRoute)
	}
	if _, ok := old.Get.Extensions[mcpExtension]; ok {
		t.Error("v1beta2 getUser still carries x-mcp: the annotation belongs to the owning v1beta3 declaration")
	}
	if _, ok := op.Extensions[mcpExtension]; !ok {
		t.Error("v1beta3 getUser must carry the hosted MCP annotation")
	}
}

// The consumer audit's endpoint index must see the route once, as v1beta3
// declares it.
func TestEndpointIndexIndexesGetUserOnce(t *testing.T) {
	idx, err := buildEndpointIndex(repoRootDir(t))
	if err != nil {
		t.Fatalf("buildEndpointIndex: %v", err)
	}
	var found []schemaEndpoint
	for _, ep := range idx.Endpoints {
		if ep.Path == profileRoute && ep.Method == "GET" {
			found = append(found, ep)
		}
	}
	if len(found) != 1 {
		t.Fatalf("GET %s indexed %d times, want once", profileRoute, len(found))
	}
	if ep := found[0]; ep.Version != "v1beta3" || ep.OperationID != "getUser" || ep.SourceFile != userV1beta3Spec {
		t.Errorf("GET %s indexed as %s %s from %s, want v1beta3 getUser from %s", profileRoute, ep.Version, ep.OperationID, ep.SourceFile, userV1beta3Spec)
	}
}

// A body encoded from the v1beta3 User that Meshery Cloud serves, with both
// preference switches set, validates against the getUser 200 schema.
func TestGetUserResponseAcceptsServedPreferences(t *testing.T) {
	off, on := false, true
	orgID := uuid.Must(uuid.FromString("5b4c1c2e-8f0a-4a57-9a3e-2d6f1b7c9e10"))
	at := time.Date(2026, 12, 30, 15, 4, 5, 0, time.UTC)
	avatar, bio := "https://avatars.githubusercontent.com/u/1?v=4", "Analyst"
	socials := userv1beta3.UserSocials{{Site: "github", Link: "https://github.com/ada"}}
	served := userv1beta3.User{
		ID:        core.Uuid(uuid.Must(uuid.FromString("0f5e7d7a-3c1b-4f4e-9b2a-6a8d2c1e4b3f"))),
		Provider:  "github",
		Email:     "ada@example.com",
		FirstName: "Ada",
		LastName:  "Lovelace",
		AvatarUrl: &avatar,
		Bio:       &bio,
		Country:   core.Map{"name": "United Kingdom"},
		Region:    core.Map{},
		Socials:   &socials,
		Status:    userv1beta3.Active,
		Preferences: &userv1beta3.Preference{
			SelectedOrganizationId:            orgID,
			SelectedWorkspaceForOrganizations: map[string]string{},
			DashboardPreferences:              map[string]interface{}{},
			UsersExtensionPreferences:         map[string]interface{}{},
			RemoteProviderPreferences:         map[string]interface{}{},
			UnreadProfileEmail:                &off,
			ShareActivityPublicly:             &on,
			UpdatedAt:                         at,
		},
		LastLoginTime: at,
		CreatedAt:     at,
		UpdatedAt:     at,
		DeletedAt:     &core.NullTime{},
	}

	encoded, err := json.Marshal(served)
	if err != nil {
		t.Fatalf("encode served user: %v", err)
	}
	var body map[string]any
	if err := json.Unmarshal(encoded, &body); err != nil {
		t.Fatalf("decode served user: %v", err)
	}
	// GetUserWithRoles fills the memberships beside the user.
	body["teams"] = map[string]any{"teamsWithRoles": []any{}, "totalCount": 0}
	body["organizations"] = map[string]any{"organizationsWithRoles": []any{}, "totalCount": 0}
	body["roleNames"] = []any{"user"}
	prefs, _ := body["preferences"].(map[string]any)
	if prefs["unreadProfileEmail"] != false || prefs["shareActivityPublicly"] != true {
		t.Fatalf("served preferences = %v, want unreadProfileEmail false and shareActivityPublicly true", prefs)
	}

	if err := getUserSchema(t).VisitJSON(body); err != nil {
		t.Errorf("served getUser body does not validate against the getUser 200 schema: %v", err)
	}
}

// getUserSchema is the getUser 200 body schema as v1beta3 declares it.
func getUserSchema(t *testing.T) *openapi3.Schema {
	t.Helper()
	item := loadSpec(t, userV1beta3Spec).Paths.Find(profileRoute)
	if item == nil || item.Get == nil {
		t.Fatalf("v1beta3 user declares no GET %s", profileRoute)
	}
	resp := item.Get.Responses.Status(200)
	if resp == nil || resp.Value == nil || resp.Value.Content.Get("application/json") == nil {
		t.Fatal("getUser declares no 200 application/json body")
	}
	return resp.Value.Content.Get("application/json").Schema.Value
}

// Production Meshery Cloud rows (non-deleted users, read at the end of 2026):
// of 18,550, bio was NULL for 6,929, socials for 7,000 and country and region
// for 897 each, while avatar_url is NOT NULL and was the empty string for
// 7,816. The generated User tags these fields without omitempty, so a NULL
// column reaches the wire as null and an unset avatar as "". Meshery Cloud's
// getUser also lists the social sign-ins linked to the session's account
// (GetLinkedSocialAccountsForTheUser: github, google) as linkedAccounts.
func TestGetUserResponseAcceptsServedNullsAndLinkedAccounts(t *testing.T) {
	at := time.Date(2026, 12, 30, 15, 4, 5, 0, time.UTC)
	noAvatar := ""
	served := userv1beta3.User{
		ID:        core.Uuid(uuid.Must(uuid.FromString("0f5e7d7a-3c1b-4f4e-9b2a-6a8d2c1e4b3f"))),
		Provider:  "google",
		Email:     "grace@example.com",
		FirstName: "Grace",
		LastName:  "Hopper",
		AvatarUrl: &noAvatar,
		Status:    userv1beta3.Active,
		Preferences: &userv1beta3.Preference{
			SelectedOrganizationId:            core.Uuid(uuid.Must(uuid.FromString("5b4c1c2e-8f0a-4a57-9a3e-2d6f1b7c9e10"))),
			SelectedWorkspaceForOrganizations: map[string]string{},
			DashboardPreferences:              map[string]interface{}{},
			UsersExtensionPreferences:         map[string]interface{}{},
			RemoteProviderPreferences:         map[string]interface{}{},
			UpdatedAt:                         at,
		},
		LastLoginTime: at,
		CreatedAt:     at,
		UpdatedAt:     at,
		DeletedAt:     &core.NullTime{},
	}
	encoded, err := json.Marshal(served)
	if err != nil {
		t.Fatalf("encode served user: %v", err)
	}
	var body map[string]any
	if err := json.Unmarshal(encoded, &body); err != nil {
		t.Fatalf("decode served user: %v", err)
	}
	for _, field := range []string{"bio", "socials", "country", "region"} {
		if v, ok := body[field]; !ok || v != nil {
			t.Fatalf("served %s = %v (present %v), want null: the generated model sends a NULL column as null", field, v, ok)
		}
	}
	if body["avatarUrl"] != "" {
		t.Fatalf("served avatarUrl = %v, want the empty string", body["avatarUrl"])
	}
	if _, ok := body["linkedAccounts"]; ok {
		t.Fatal("a User with no linked accounts must omit linkedAccounts, as Meshery Cloud does")
	}
	body["teams"] = map[string]any{"teamsWithRoles": []any{}, "totalCount": 0}
	body["organizations"] = map[string]any{"organizationsWithRoles": []any{}, "totalCount": 0}
	// Meshery Cloud's UserWithRoles sets roleNames and linkedAccounts on
	// fields that shadow the embedded User's.
	body["roleNames"] = []any{"user"}
	body["linkedAccounts"] = []any{"github", "google"}

	schema := getUserSchema(t)
	if err := schema.VisitJSON(body); err != nil {
		t.Errorf("served getUser body does not validate against the getUser 200 schema: %v", err)
	}

	rejects := map[string]func(map[string]any){
		"null avatarUrl, which the NOT NULL column never serves": func(b map[string]any) { b["avatarUrl"] = nil },
		"bio that is not a string":                               func(b map[string]any) { b["bio"] = 42 },
		"socials that is not an array":                           func(b map[string]any) { b["socials"] = "github" },
		"linkedAccounts naming an unknown provider":              func(b map[string]any) { b["linkedAccounts"] = []any{"gitlab"} },
	}
	for name, mutate := range rejects {
		bad := map[string]any{}
		for k, v := range body {
			bad[k] = v
		}
		mutate(bad)
		if err := schema.VisitJSON(bad); err == nil {
			t.Errorf("getUser 200 schema accepted a %s", name)
		}
	}
}
