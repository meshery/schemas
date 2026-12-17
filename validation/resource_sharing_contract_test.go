package validation

import (
	"slices"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// The resource sharing contract (docs/resource-sharing-contract.md). Sources:
// meshery/schemas#1144 (typed share request and response), meshery/schemas#1147
// (partial updateView), and the ask for Google Docs style sharing: public is
// view-only, edit access is reported separately from visibility, and a design
// owner may stop editors from sharing.

const (
	designV3API = "schemas/constructs/v1beta3/design/api.yml"
	viewV2API   = "schemas/constructs/v1beta2/view/api.yml"
)

func property(t *testing.T, schema *openapi3.Schema, name string) *openapi3.Schema {
	t.Helper()
	ref := schema.Properties[name]
	if ref == nil || ref.Value == nil {
		t.Fatalf("property %q is not declared", name)
	}
	return ref.Value
}

func TestResourceShareRequest(t *testing.T) {
	schema := schemaOf(t, loadSpec(t, designV3API), "ResourceAccessMappingPayload")
	const id = "7c9e6679-7425-40de-944b-e07fc1f90ae7"
	request := func(actorType string) map[string]any {
		return map[string]any{
			"grantAccess":  []any{map[string]any{"actorId": id, "actorType": actorType}},
			"revokeAccess": []any{},
			"notifyUsers":  false,
		}
	}
	withSetting := request("user")
	withSetting["editorsCanShare"] = false

	checkCases(t, schema, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"user actor, setting not sent", request("user"), false},
		{"team actor", request("team"), false},
		{"setting turned off", withSetting, false},
		{"organization actor", request("organization"), true},
		{"capitalized actor type", request("User"), true},
	})
}

func TestResourceShareResponse(t *testing.T) {
	doc := loadSpec(t, designV3API)
	op := doc.Paths.Value("/api/resource/{resourceType}/share/{resourceId}").Post
	body := op.Responses.Status(200).Value.Content.Get("application/json").Schema.Value
	record := map[string]any{
		"id":           "0f8fad5b-d9cb-469f-a165-70867728950e",
		"actorId":      "7c9e6679-7425-40de-944b-e07fc1f90ae7",
		"actorType":    "team",
		"resourceId":   "3b241101-e2bb-4255-8caf-4136c566a962",
		"resourceType": "pattern",
		"owner":        "9a7b330a-a736-21e2-ea5f-2bbc0a3a4e2b",
		"createdAt":    "2026-12-16T00:00:00Z",
		"updatedAt":    "2026-12-16T00:00:00Z",
		"deletedAt":    nil,
	}
	if err := body.VisitJSON([]any{record}); err != nil {
		t.Errorf("list of granted records refused: %v", err)
	}
	// A request that changes nothing is answered with JSON null.
	if err := body.VisitJSON(nil); err != nil {
		t.Errorf("null answer refused: %v", err)
	}
	if err := body.VisitJSON(record); err == nil {
		t.Error("a single record outside a list was accepted")
	}
}

func TestUpdateViewIsPartial(t *testing.T) {
	doc := loadSpec(t, viewV2API)
	update := doc.Paths.Value("/api/content/views/{viewId}").Put.RequestBody.Value.Content.Get("application/json").Schema.Value

	checkCases(t, update, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"visibility alone", map[string]any{"visibility": "public"}, false},
		{"name alone", map[string]any{"name": "Production overview"}, false},
		{"unknown visibility", map[string]any{"visibility": "editable"}, true},
		{"empty name", map[string]any{"name": ""}, true},
		{"empty filters clear them", map[string]any{"filters": map[string]any{}}, false},
		{"empty body", map[string]any{}, true},
		{"misspelled field alone", map[string]any{"visibilty": "public"}, true},
		{"misspelled field beside a known one", map[string]any{"name": "Overview", "visibilty": "public"}, true},
	})

	// The generated Go client needs omitzero: omitempty drops an empty map, so
	// it could not clear either field.
	for _, name := range []string{"filters", "metadata"} {
		ref := schemaOf(t, doc, "ViewUpdatePayload").Properties[name]
		tags, ok := ref.Extensions["x-oapi-codegen-extra-tags"].(map[string]any)
		if !ok {
			tags, _ = ref.Value.Extensions["x-oapi-codegen-extra-tags"].(map[string]any)
		}
		if want := name + ",omitzero"; tags["json"] != want {
			t.Errorf("%s json tag = %v, want %q", name, tags["json"], want)
		}
	}

	create := schemaOf(t, doc, "ViewPayload")
	if err := create.VisitJSON(map[string]any{"visibility": "public"}); err == nil {
		t.Error("createView accepted a view without a name")
	}
}

func TestEditAccessIsServerReported(t *testing.T) {
	for _, tc := range []struct {
		spec, read string
		writes     []string
	}{
		{designV3API, "MesheryPattern", []string{"MesheryPatternPayload"}},
		// Workspace design lists still answer with this superseded shape.
		{"schemas/constructs/v1beta1/design/api.yml", "MesheryPattern", nil},
		{"schemas/constructs/v1beta3/filter/api.yml", "MesheryFilter", []string{"MesheryFilterPayload"}},
		{viewV2API, "MesheryView", []string{"ViewPayload", "ViewUpdatePayload"}},
		{viewV2API, "MesheryViewWithLocation", nil},
		{"schemas/constructs/v1beta1/view/api.yml", "MesheryView", []string{"ViewPayload"}},
		{"schemas/constructs/v1beta1/view/api.yml", "MesheryViewWithLocation", nil},
	} {
		t.Run(tc.spec+" "+tc.read, func(t *testing.T) {
			doc := loadSpec(t, tc.spec)
			read := schemaOf(t, doc, tc.read)
			if canEdit := property(t, read, "canEdit"); !canEdit.Type.Is("boolean") || !canEdit.ReadOnly {
				t.Errorf("canEdit must be a read-only boolean, got type %v, readOnly %v", canEdit.Type, canEdit.ReadOnly)
			}
			// Optional, so a server that does not report it is not read as false.
			if slices.Contains(read.Required, "canEdit") {
				t.Error("canEdit is required")
			}
			for _, name := range tc.writes {
				write := schemaOf(t, doc, name)
				for _, field := range []string{"canEdit", "canShare"} {
					if write.Properties[field] != nil {
						t.Errorf("%s accepts %s from a client", name, field)
					}
				}
			}
		})
	}
}

func TestDesignEditorsCanShareSetting(t *testing.T) {
	doc := loadSpec(t, designV3API)
	design := schemaOf(t, doc, "MesheryPattern")
	if canShare := property(t, design, "canShare"); !canShare.Type.Is("boolean") || !canShare.ReadOnly || slices.Contains(design.Required, "canShare") {
		t.Error("canShare must be an optional read-only boolean on design reads")
	}

	metadata := property(t, schemaOf(t, doc, "PatternFile"), "metadata")
	setting := property(t, metadata, "editorsCanShare")
	if !setting.Type.Is("boolean") {
		t.Errorf("editorsCanShare type = %v, want boolean", setting.Type)
	}
	// Designs saved before the setting existed have no key, and absent means
	// true: a default would tell generated clients the key is always there.
	if setting.Default != nil || slices.Contains(metadata.Required, "editorsCanShare") {
		t.Error("editorsCanShare must be optional with no default")
	}
}

// Every write the edit rule covers declares the refusal, so a client can tell a
// caller without edit access from a failed request.
func TestEditWritesDeclareRefusal(t *testing.T) {
	const filterAPI = "schemas/constructs/v1beta3/filter/api.yml"
	const workspaceAPI = "schemas/constructs/v1beta3/workspace/api.yml"
	for _, tc := range []struct{ spec, method, path string }{
		{designV3API, "POST", "/api/content/patterns"},
		{designV3API, "POST", "/api/resource/{resourceType}/share/{resourceId}"},
		{designV3API, "POST", "/api/content/patterns/upload/{designId}"},
		{filterAPI, "POST", "/api/content/filters"},
		{filterAPI, "PUT", "/api/content/filters/{filterId}"},
		{viewV2API, "PUT", "/api/content/views/{viewId}"},
		{workspaceAPI, "POST", "/api/workspaces/{workspaceId}/designs/{designId}"},
		{workspaceAPI, "POST", "/api/workspaces/{workspaceId}/views/{viewId}"},
	} {
		op := loadSpec(t, tc.spec).Paths.Value(tc.path).GetOperation(tc.method)
		if op.Responses.Status(403) == nil {
			t.Errorf("%s %s declares no 403 answer", tc.method, tc.path)
		}
	}
}
