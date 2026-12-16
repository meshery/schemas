package validation

import (
	"encoding/json"
	"fmt"
	"maps"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// The Blowhorn desktop aggregate reads (docs/blowhorn-desktop-contract.md):
// the shell, the posts and routines activity and the revision token. They are
// additive reads over existing constructs, so the tests pin that each embedded
// object is the existing construct by $ref, that no answer can carry a secret,
// and that the three reads share one revision token.

const blowhornDesktopDir = "schemas/constructs/v1beta3/blowhorn_desktop"

func loadBlowhornDesktopSpec(t *testing.T) *openapi3.T {
	t.Helper()
	// Loaded with every $ref resolved, as the code generators load it. It is
	// not run through openapi3 Validate: the embedded constructs' entity files
	// carry a draft-07 `$schema` key that kin-openapi refuses in OpenAPI 3.0,
	// and make validate-schemas already audits the document.
	return mustLoadAPISpec(t, filepath.Join(blowhornDesktopDir, "api.yml"))
}

func TestBlowhornDesktopOperations(t *testing.T) {
	spec := loadBlowhornDesktopSpec(t)
	if spec.Info.Title != "BlowhornDesktop" {
		t.Errorf("info.title = %q, want \"BlowhornDesktop\" (it prefixes the generated RTK cache tag)", spec.Info.Title)
	}

	cases := []struct {
		path, operationID, success string
		params                     []string
	}{
		{"/api/blowhorn/desktop/shell", "getBlowhornDesktopShell", "BlowhornDesktopShell", []string{"X-Current-Orgid"}},
		{"/api/blowhorn/desktop/activity", "listBlowhornDesktopActivity", "BlowhornDesktopActivityPage", []string{"view", "cursor", "limit", "X-Current-Orgid"}},
		{"/api/blowhorn/desktop/revision", "getBlowhornDesktopRevision", "BlowhornDesktopRevision", []string{"X-Current-Orgid"}},
	}
	if got := slices.Sorted(maps.Keys(spec.Paths.Map())); len(got) != len(cases) {
		t.Errorf("declared paths = %v, want exactly the %d desktop reads", got, len(cases))
	}
	wantResponses := []string{"200", "400", "401", "403", "404", "409", "429", "500"}

	for _, c := range cases {
		item := spec.Paths.Value(c.path)
		if item == nil {
			t.Errorf("%s is not declared", c.path)
			continue
		}
		if len(item.Operations()) != 1 || item.Get == nil {
			t.Errorf("%s must declare only GET: the reads are additive and read-only", c.path)
			continue
		}
		op := item.Get
		if op.OperationID != c.operationID {
			t.Errorf("%s operationId = %q, want %q", c.path, op.OperationID, c.operationID)
		}
		if !reflect.DeepEqual(op.Tags, []string{"blowhornDesktop"}) {
			t.Errorf("%s tags = %v, want [blowhornDesktop]", c.operationID, op.Tags)
		}
		if got := fmt.Sprint(op.Extensions["x-internal"]); got != "[cloud]" {
			t.Errorf("%s x-internal = %s, want [cloud]", c.operationID, got)
		}
		// The parts span several scope keychains and the member list carries
		// email addresses, so no scope can bound these reads; each part is
		// already a hosted tool on its own route (mcpNeverAnnotated).
		if _, ok := op.Extensions[mcpExtension]; ok {
			t.Errorf("%s must not carry x-mcp", c.operationID)
		}
		var params []string
		for _, p := range op.Parameters {
			params = append(params, p.Value.Name)
		}
		if !reflect.DeepEqual(params, c.params) {
			t.Errorf("%s parameters = %v, want %v", c.operationID, params, c.params)
		}
		if got := slices.Sorted(maps.Keys(op.Responses.Map())); !reflect.DeepEqual(got, wantResponses) {
			t.Errorf("%s responses = %v, want %v", c.operationID, got, wantResponses)
		}
		body := op.Responses.Value("200").Value.Content.Get("application/json")
		if body == nil || body.Schema == nil || !strings.HasSuffix(body.Schema.Ref, "/"+c.success) {
			t.Errorf("%s 200 body must be #/components/schemas/%s", c.operationID, c.success)
		}
	}

	// The shared parameters are aliases of the core definitions, so the
	// activity read pages exactly as every other cursor list does.
	raw := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), blowhornDesktopDir, "api.yml"))
	for name, want := range map[string]string{
		"currentOrgId": "../../v1beta2/core/api.yml#/components/parameters/currentOrgId",
		"cursor":       "../../v1beta2/core/api.yml#/components/parameters/cursor",
		"limit":        "../../v1beta2/core/api.yml#/components/parameters/limit",
	} {
		if got := mustValue(mustLookup(t, raw, "components", "parameters", name), "$ref"); got != want {
			t.Errorf("components.parameters.%s $ref = %v, want %s", name, got, want)
		}
	}
	view := spec.Paths.Value("/api/blowhorn/desktop/activity").Get.Parameters.GetByInAndName("query", "view")
	if view == nil || !view.Required {
		t.Fatal("view must be a required query parameter")
	}
	if got := view.Schema.Value.Enum; !reflect.DeepEqual(got, []any{"posts", "routines"}) {
		t.Errorf("view enum = %v, want [posts routines]", got)
	}
	limit := spec.Paths.Value("/api/blowhorn/desktop/activity").Get.Parameters.GetByInAndName("query", "limit").Schema.Value
	if limit.Min == nil || *limit.Min != 1 || limit.Max == nil || *limit.Max != 500 || limit.Default != float64(100) {
		t.Errorf("limit must be 1 to 500 with default 100, got min %v max %v default %v", limit.Min, limit.Max, limit.Default)
	}
}

// Each embedded object is the existing construct its route answers, by $ref,
// so a client parses it with the type it already uses.
func TestBlowhornDesktopEmbedsExistingConstructs(t *testing.T) {
	root := repoRootDir(t)
	entity := loadOpenAPIDocument(t, filepath.Join(root, blowhornDesktopDir, "blowhorn_desktop.yaml"))
	api := loadOpenAPIDocument(t, filepath.Join(root, blowhornDesktopDir, "api.yml"))

	cases := []struct {
		node any
		path []string
		want string
	}{
		{entity, []string{"properties", "preferences"}, "../../v1beta2/organization/api.yml#/components/schemas/Preferences"},
		{entity, []string{"properties", "scheduleStop"}, "../schedule_stop/api.yml#/components/schemas/ScheduleStop"},
		{entity, []string{"properties", "members", "items"}, "../user/api.yml#/components/schemas/SearchableUser"},
		{api, []string{"components", "schemas", "BlowhornDesktopProfile", "properties", "profile"}, "../profile/api.yml#/components/schemas/Profile"},
		{api, []string{"components", "schemas", "BlowhornDesktopActivityRow", "properties", "contentItem"}, "../content_item/api.yml#/components/schemas/ContentItem"},
		{api, []string{"components", "schemas", "BlowhornDesktopActivityRow", "properties", "schedule"}, "../schedule/api.yml#/components/schemas/Schedule"},
		{api, []string{"components", "schemas", "BlowhornDesktopActivityRow", "properties", "claim"}, "../claim/api.yml#/components/schemas/Claim"},
	}
	for _, c := range cases {
		if got := mustValue(mustLookup(t, c.node, c.path...), "$ref"); got != c.want {
			t.Errorf("%s $ref = %v, want %s", strings.Join(c.path, "."), got, c.want)
		}
	}

	// The account is the one new shape: its fields keep the names and types
	// of the Connection fields they copy, so a client's Connection parser
	// reads it unchanged.
	spec := loadBlowhornDesktopSpec(t)
	connection := mustLoadAPISpec(t, "schemas/constructs/v1beta3/connection/api.yml").Components.Schemas["Connection"].Value
	account := spec.Components.Schemas["BlowhornDesktopAccount"].Value
	for name, prop := range account.Properties {
		if name == "metadata" {
			continue
		}
		source, ok := connection.Properties[name]
		if !ok {
			t.Errorf("BlowhornDesktopAccount.%s is not a Connection field", name)
			continue
		}
		if got, want := prop.Value.Type.Slice(), source.Value.Type.Slice(); !reflect.DeepEqual(got, want) {
			t.Errorf("BlowhornDesktopAccount.%s type = %v, Connection.%s type = %v", name, got, name, want)
		}
		if got, want := prop.Value.Format, source.Value.Format; got != want {
			t.Errorf("BlowhornDesktopAccount.%s format = %q, Connection.%s format = %q", name, got, name, want)
		}
	}
	destination := mustLoadAPISpec(t, "schemas/constructs/v1beta3/connection/api.yml").Components.Schemas["DestinationConnectionMetadata"].Value
	metadata := account.Properties["metadata"].Value
	if got := slices.Sorted(maps.Keys(metadata.Properties)); !reflect.DeepEqual(got, slices.Sorted(maps.Keys(destination.Properties))) {
		t.Errorf("BlowhornDesktopAccountMetadata keys = %v, want exactly DestinationConnectionMetadata's", got)
	}
	if metadata.AdditionalProperties.Has == nil || *metadata.AdditionalProperties.Has {
		t.Error("BlowhornDesktopAccountMetadata must be closed (additionalProperties: false): no other metadata key may pass")
	}
}

// No answer of the three reads can carry a secret, a token, a credential or
// key material, at any depth of any embedded construct.
func TestBlowhornDesktopCarriesNoSecrets(t *testing.T) {
	spec := loadBlowhornDesktopSpec(t)
	forbidden := map[string]bool{
		"secret": true, "password": true, "token": true, "accesstoken": true,
		"refreshtoken": true, "apikey": true, "grafanaapikey": true, "privatekey": true,
		"clientsecret": true, "credential": true, "credentials": true, "tokenid": true,
	}
	for _, name := range []string{"BlowhornDesktopShell", "BlowhornDesktopActivityPage", "BlowhornDesktopRevision"} {
		visited := map[*openapi3.Schema]bool{}
		var walk func(path string, schema *openapi3.SchemaRef)
		walk = func(path string, schema *openapi3.SchemaRef) {
			if schema == nil || schema.Value == nil || visited[schema.Value] {
				return
			}
			visited[schema.Value] = true
			s := schema.Value
			for prop, child := range s.Properties {
				if forbidden[strings.ToLower(prop)] {
					t.Errorf("%s.%s: a desktop read must never carry %q", path, prop, prop)
				}
				walk(path+"."+prop, child)
			}
			walk(path+"[]", s.Items)
			for _, group := range [][]*openapi3.SchemaRef{s.AllOf, s.AnyOf, s.OneOf} {
				for _, child := range group {
					walk(path, child)
				}
			}
			if s.AdditionalProperties.Schema != nil {
				walk(path+"{}", s.AdditionalProperties.Schema)
			}
		}
		walk(name, spec.Components.Schemas[name])
	}

	// The members are the collaboration projection: no roles, preferences
	// (which hold Grafana API keys) or login metadata.
	member := spec.Components.Schemas["BlowhornDesktopShell"].Value.Properties["members"].Value.Items.Value
	for _, prop := range []string{"preferences", "roleNames", "provider", "lastLoginTime"} {
		if _, ok := member.Properties[prop]; ok {
			t.Errorf("a shell member must not carry %q", prop)
		}
	}
	// An account keeps no connection field beyond the projection.
	account := spec.Components.Schemas["BlowhornDesktopAccount"].Value
	for _, prop := range []string{"description", "credentialSchema", "connectionSchema", "environments", "transitionMap", "styles", "modelReference"} {
		if _, ok := account.Properties[prop]; ok {
			t.Errorf("BlowhornDesktopAccount must not carry Connection.%s", prop)
		}
	}
	if account.AdditionalProperties.Has == nil || *account.AdditionalProperties.Has {
		t.Error("BlowhornDesktopAccount must be closed (additionalProperties: false)")
	}
}

// The shell, every activity page and the revision read answer one token type,
// bounded and opaque.
func TestBlowhornDesktopRevisionToken(t *testing.T) {
	root := repoRootDir(t)
	entity := loadOpenAPIDocument(t, filepath.Join(root, blowhornDesktopDir, "blowhorn_desktop.yaml"))
	api := loadOpenAPIDocument(t, filepath.Join(root, blowhornDesktopDir, "api.yml"))
	refs := map[string]any{
		"BlowhornDesktopShell.revision":        mustValue(mustLookup(t, entity, "properties", "revision"), "$ref"),
		"BlowhornDesktopActivityPage.revision": mustValue(mustLookup(t, api, "components", "schemas", "BlowhornDesktopActivityPage", "properties", "revision"), "$ref"),
		"BlowhornDesktopRevision.revision":     mustValue(mustLookup(t, api, "components", "schemas", "BlowhornDesktopRevision", "properties", "revision"), "$ref"),
	}
	for where, ref := range refs {
		if !strings.HasSuffix(fmt.Sprint(ref), "#/components/schemas/BlowhornDesktopRevisionToken") {
			t.Errorf("%s $ref = %v, want BlowhornDesktopRevisionToken", where, ref)
		}
	}
	token := loadBlowhornDesktopSpec(t).Components.Schemas["BlowhornDesktopRevisionToken"].Value
	if !token.Type.Is("string") || token.MinLength != 1 || token.MaxLength == nil || *token.MaxLength != 128 || token.Pattern == "" {
		t.Errorf("BlowhornDesktopRevisionToken must be a string of 1 to 128 URL-safe characters, got %+v", token)
	}
	for _, name := range []string{"BlowhornDesktopActivityPage", "BlowhornDesktopRevision"} {
		if !slices.Contains(loadBlowhornDesktopSpec(t).Components.Schemas[name].Value.Required, "revision") {
			t.Errorf("%s must require revision", name)
		}
	}
}

// The template is a valid shell, and the parts that can be withheld are
// exactly the optional ones.
func TestBlowhornDesktopTemplateAndWithheldParts(t *testing.T) {
	spec := loadBlowhornDesktopSpec(t)
	raw, err := os.ReadFile(filepath.Join(repoRootDir(t), blowhornDesktopDir, "templates", "blowhorn_desktop_template.json"))
	if err != nil {
		t.Fatal(err)
	}
	var template any
	if err := json.Unmarshal(raw, &template); err != nil {
		t.Fatal(err)
	}
	shell := spec.Components.Schemas["BlowhornDesktopShell"].Value
	if err := shell.VisitJSON(template); err != nil {
		t.Errorf("template is not a valid BlowhornDesktopShell: %v", err)
	}

	if got := spec.Components.Schemas["BlowhornDesktopShellPart"].Value.Enum; !reflect.DeepEqual(got, []any{"stop", "posts", "routines"}) {
		t.Errorf("BlowhornDesktopShellPart = %v, want [stop posts routines]", got)
	}
	if slices.Contains(shell.Required, "scheduleStop") {
		t.Error("scheduleStop can be withheld, so it must not be required")
	}
	counts := spec.Components.Schemas["BlowhornDesktopCounts"].Value
	if !reflect.DeepEqual(counts.Required, []string{"profiles", "members"}) {
		t.Errorf("BlowhornDesktopCounts required = %v, want [profiles members]: posts and routines can be withheld", counts.Required)
	}
	if got := spec.Components.Schemas["BlowhornDesktopActivityPart"].Value.Enum; !reflect.DeepEqual(got, []any{"schedule", "claim"}) {
		t.Errorf("BlowhornDesktopActivityPart = %v, want [schedule claim]", got)
	}
	if row := spec.Components.Schemas["BlowhornDesktopActivityRow"].Value; len(row.Required) != 0 {
		t.Errorf("BlowhornDesktopActivityRow required = %v, want none: each part is view-dependent or can be withheld", row.Required)
	}
}
