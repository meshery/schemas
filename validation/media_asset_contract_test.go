package validation

import (
	"path/filepath"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// The media asset contract (docs/media-asset-contract.md): an asset is
// referenced by id, a transfer URL is minted per use and never stored, no
// schema carries a storage credential, and the create payload cannot set a
// server-owned field.

const mediaAssetDir = "schemas/constructs/v1beta3/media_asset"

// Substrings that name a storage credential or a storage location. None may
// appear in a property name anywhere in the construct.
var mediaAssetForbiddenPropertyParts = []string{
	"secret", "token", "password", "credential", "bucket",
	"accesskey", "objectkey", "storagekey", "apikey", "authorization",
}

func collectPropertyNames(node any, out map[string]bool) {
	switch n := node.(type) {
	case map[string]any:
		if props, ok := n["properties"].(map[string]any); ok {
			for name := range props {
				out[name] = true
			}
		}
		for _, v := range n {
			collectPropertyNames(v, out)
		}
	case []any:
		for _, v := range n {
			collectPropertyNames(v, out)
		}
	}
}

func TestMediaAssetCarriesNoStorageCredential(t *testing.T) {
	root := repoRootDir(t)
	for _, file := range []string{"api.yml", "media_asset.yaml"} {
		doc := loadOpenAPIDocument(t, filepath.Join(root, mediaAssetDir, file))
		names := map[string]bool{}
		collectPropertyNames(doc, names)
		for name := range names {
			lower := strings.ToLower(name)
			for _, part := range mediaAssetForbiddenPropertyParts {
				if strings.Contains(lower, part) {
					t.Errorf("%s: property %q names a storage credential or location (%q)", file, name, part)
				}
			}
		}
	}
}

// The stored asset never holds a URL: a download URL is minted per use.
func TestMediaAssetEntityStoresNoURL(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "media_asset.yaml"))
	if got := mustValue(doc, "additionalProperties"); got != false {
		t.Errorf("media_asset.yaml additionalProperties = %v, want false", got)
	}
	props, _ := mustValue(doc, "properties").(map[string]any)
	for name := range props {
		if strings.Contains(strings.ToLower(name), "url") {
			t.Errorf("MediaAsset property %q stores a URL; a URL is minted by getMediaAssetDownload and never stored", name)
		}
	}
}

func TestMediaAssetPayloadExcludesServerOwnedFields(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))
	for _, schema := range []string{"MediaAssetPayload", "MediaAssetUpdatePayload"} {
		payload := mustLookup(t, doc, "components", "schemas", schema)
		if got := mustValue(payload, "additionalProperties"); got != false {
			t.Errorf("%s additionalProperties = %v, want false", schema, got)
		}
		props, _ := mustValue(payload, "properties").(map[string]any)
		for _, owned := range []string{
			"id", "organizationId", "createdBy", "kind", "status", "rejectionReason",
			"externalId", "completedAt", "expiresAt", "createdAt", "updatedAt", "deletedAt",
		} {
			if _, ok := props[owned]; ok {
				t.Errorf("%s must not accept server-owned %q", schema, owned)
			}
		}
	}
	update, _ := mustValue(mustLookup(t, doc, "components", "schemas", "MediaAssetUpdatePayload"), "properties").(map[string]any)
	if len(update) != 1 {
		t.Errorf("MediaAssetUpdatePayload must carry retainUntil alone, got %d properties", len(update))
	}
}

func TestMediaAssetOperations(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))

	cases := []struct {
		path, method, id, success, schemaRef string
	}{
		{"/api/media-assets", "get", "listMediaAssets", "200", "#/components/schemas/MediaAssetPage"},
		{"/api/media-assets", "post", "createMediaAsset", "201", "#/components/schemas/MediaAssetUpload"},
		{"/api/media-assets/quota", "get", "getMediaAssetQuota", "200", "#/components/schemas/MediaAssetQuota"},
		{"/api/media-assets/{mediaAssetId}", "get", "getMediaAsset", "200", "#/components/schemas/MediaAsset"},
		{"/api/media-assets/{mediaAssetId}", "put", "updateMediaAsset", "200", "#/components/schemas/MediaAsset"},
		{"/api/media-assets/{mediaAssetId}", "delete", "deleteMediaAsset", "204", ""},
		{"/api/media-assets/{mediaAssetId}/complete", "post", "completeMediaAsset", "200", "#/components/schemas/MediaAsset"},
		{"/api/media-assets/{mediaAssetId}/download", "get", "getMediaAssetDownload", "200", "#/components/schemas/MediaAssetTransfer"},
		{"/api/media-assets/{mediaAssetId}/content", "get", "getMediaAssetContent", "200", ""},
	}
	for _, c := range cases {
		op := mustLookup(t, doc, "paths", c.path, c.method)
		if got := mustValue(op, "operationId"); got != c.id {
			t.Errorf("%s %s operationId = %v, want %s", c.method, c.path, got, c.id)
		}
		if got := sequenceStrings(mustLookup(t, op, "x-internal")); len(got) != 1 || got[0] != "cloud" {
			t.Errorf("%s x-internal = %v, want [cloud]", c.id, got)
		}
		resp := mustLookup(t, op, "responses", c.success)
		if c.schemaRef != "" {
			if got := mustLookup(t, resp, "content", "application/json", "schema", "$ref"); got != c.schemaRef {
				t.Errorf("%s %s schema = %v, want %s", c.id, c.success, got, c.schemaRef)
			}
		}
		_, overridesSecurity := mappingValue(op, "security")
		if c.id == "getMediaAssetContent" {
			// The signed relay is reached without a session: the signature is the grant.
			if sec, _ := mappingValue(op, "security"); sec == nil || len(sec.([]any)) != 0 {
				t.Errorf("getMediaAssetContent security = %v, want []", sec)
			}
		} else if overridesSecurity {
			t.Errorf("%s must keep the session (jwt) security", c.id)
		}
	}

	for _, id := range []string{"createMediaAsset", "completeMediaAsset", "getMediaAssetDownload", "updateMediaAsset"} {
		found := false
		for _, c := range cases {
			if c.id != id {
				continue
			}
			found = true
			if _, ok := mappingValue(mustLookup(t, doc, "paths", c.path, c.method, "responses"), "409"); !ok {
				t.Errorf("%s must document 409", id)
			}
		}
		if !found {
			t.Errorf("no case for %s", id)
		}
	}

	content := mustLookup(t, doc, "paths", "/api/media-assets/{mediaAssetId}/content", "get")
	required := map[string]bool{}
	params, _ := mustValue(content, "parameters").([]any)
	for _, p := range params {
		if name, ok := mappingValue(p, "name"); ok {
			if req, _ := mappingValue(p, "required"); req == true {
				required[name.(string)] = true
			}
		}
	}
	for _, name := range []string{"expires", "signature"} {
		if !required[name] {
			t.Errorf("getMediaAssetContent must require the %q query parameter", name)
		}
	}
}

// bytesUsed must be able to say "not measured" rather than publish a 0
// nobody measured (schema-review-checklist Common Mistake 34).
// The hosted MCP surface of media assets (docs/media-asset-contract.md,
// "Hosted MCP tools"): every operation but the signed relay takes the optional
// X-Current-Orgid header; six carry x-mcp with the content scopes; delete, the
// download mint and the relay carry none; and the create tool description
// teaches the whole upload flow and names no product client.
func TestMediaAssetHostedMcpTools(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))

	cases := []struct {
		path, method, id, scope string // scope "" means no x-mcp
		header                  bool
	}{
		{"/api/media-assets", "get", "listMediaAssets", "content:read", true},
		{"/api/media-assets", "post", "createMediaAsset", "content:write", true},
		{"/api/media-assets/quota", "get", "getMediaAssetQuota", "content:read", true},
		{"/api/media-assets/{mediaAssetId}", "get", "getMediaAsset", "content:read", true},
		{"/api/media-assets/{mediaAssetId}", "put", "updateMediaAsset", "content:write", true},
		{"/api/media-assets/{mediaAssetId}", "delete", "deleteMediaAsset", "", true},
		{"/api/media-assets/{mediaAssetId}/complete", "post", "completeMediaAsset", "content:write", true},
		{"/api/media-assets/{mediaAssetId}/download", "get", "getMediaAssetDownload", "", true},
		{"/api/media-assets/{mediaAssetId}/content", "get", "getMediaAssetContent", "", false},
	}
	const orgRef = "#/components/parameters/currentOrgId"
	for _, c := range cases {
		op := mustLookup(t, doc, "paths", c.path, c.method)
		hasHeader := false
		if params, ok := mappingValue(op, "parameters"); ok {
			for _, p := range params.([]any) {
				if ref, _ := mappingValue(p, "$ref"); ref == orgRef {
					hasHeader = true
				}
			}
		}
		if hasHeader != c.header {
			t.Errorf("%s takes X-Current-Orgid = %v, want %v", c.id, hasHeader, c.header)
		}
		mcp, annotated := mappingValue(op, "x-mcp")
		if (c.scope != "") != annotated {
			t.Errorf("%s carries x-mcp = %v, want %v", c.id, annotated, c.scope != "")
			continue
		}
		if !annotated {
			continue
		}
		if got := mustValue(mcp, "expose"); got != true {
			t.Errorf("%s x-mcp.expose = %v, want true", c.id, got)
		}
		if got := mustValue(mcp, "scope"); got != c.scope {
			t.Errorf("%s x-mcp.scope = %v, want %s", c.id, got, c.scope)
		}
		desc := mustValue(mcp, "description").(string)
		if c.method == "get" && !strings.HasPrefix(desc, "Read-only.") {
			t.Errorf("%s x-mcp.description must start with \"Read-only.\"", c.id)
		}
		if len(desc) > 2000 {
			t.Errorf("%s x-mcp.description is %d characters, want at most 2000", c.id, len(desc))
		}
		for _, banned := range []string{"ETag"} {
			if strings.Contains(desc, banned) {
				t.Errorf("%s x-mcp.description must not mention %q", c.id, banned)
			}
		}
		// A caller that names no organization may be asked to pick one.
		if ref, _ := mappingValue(mustLookup(t, op, "responses", "409"), "$ref"); c.method != "post" && c.method != "put" && ref != "#/components/responses/OrganizationSelectionRequired" {
			t.Errorf("%s 409 $ref = %v, want OrganizationSelectionRequired", c.id, ref)
		}
	}

	conflict := mustLookup(t, doc, "components", "responses", "409", "content")
	if _, ok := mappingValue(conflict, "application/json"); !ok {
		t.Error("the shared 409 must declare the organization selection JSON body")
	}

	create := mustValue(mustLookup(t, doc, "paths", "/api/media-assets", "post", "x-mcp"), "description").(string)
	for _, want := range []string{
		"getMediaAssetQuota", "backends", "gdrive", "connectionId", "getConnections",
		"upload.method", "upload.url", "upload.headers", "upload.expiresAt",
		"never store, log, show or post it", "completeMediaAsset", "mediaAssetIds",
		"insertContentItem", "updateContentItem",
	} {
		if !strings.Contains(create, want) {
			t.Errorf("createMediaAsset x-mcp.description must mention %q", want)
		}
	}
	complete := mustValue(mustLookup(t, doc, "paths", "/api/media-assets/{mediaAssetId}/complete", "post", "x-mcp"), "description").(string)
	for _, want := range []string{"`ready`", "`rejected`", "rejectionReason", "409", "unchanged"} {
		if !strings.Contains(complete, want) {
			t.Errorf("completeMediaAsset x-mcp.description must mention %q", want)
		}
	}
}

func TestMediaAssetQuotaUsageCanBeUnmeasured(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))
	used := mustLookup(t, doc, "components", "schemas", "MediaAssetQuota", "properties", "bytesUsed")
	if got := mustValue(used, "nullable"); got != true {
		t.Errorf("MediaAssetQuota.bytesUsed nullable = %v, want true", got)
	}
}

// backend is required on create and has no default: the provider's
// MediaAssetQuota.backends is the only statement of what it serves, so a
// create that omitted backend would land on whatever a default named, served
// or not. Both enum values stay valid.
func TestMediaAssetCreateRequiresBackend(t *testing.T) {
	doc, err := loadAPISpec(filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))
	if err != nil {
		t.Fatalf("load %s: %v", mediaAssetDir, err)
	}
	// Resolve the payload through createMediaAsset's request body, so the
	// rule is tested on the schema a create actually validates against.
	create := doc.Paths.Find("/api/media-assets").Post
	if create == nil || create.RequestBody == nil {
		t.Fatal("createMediaAsset has no request body")
	}
	body := create.RequestBody.Value.Content.Get("application/json")
	if body == nil || body.Schema == nil {
		t.Fatal("createMediaAsset has no application/json request schema")
	}
	if body.Schema.Ref != "#/components/schemas/MediaAssetPayload" {
		t.Errorf("createMediaAsset request schema = %q, want #/components/schemas/MediaAssetPayload", body.Schema.Ref)
	}
	payload := body.Schema.Value
	if backend := payload.Properties["backend"]; backend == nil {
		t.Fatal("MediaAssetPayload has no backend property")
	} else if backend.Value.Default != nil {
		t.Errorf("MediaAssetPayload.backend default = %v, want none", backend.Value.Default)
	}
	if got := doc.Components.Schemas["MediaAssetBackend"].Value.Default; got != nil {
		t.Errorf("MediaAssetBackend default = %v, want none", got)
	}

	base := func(backend any) map[string]any {
		body := map[string]any{
			"contentType":      "image/png",
			"bytes":            1,
			"sha256":           strings.Repeat("0", 64),
			"locationStripped": true,
		}
		if backend != nil {
			body["backend"] = backend
		}
		return body
	}
	request := []openapi3.SchemaValidationOption{openapi3.VisitAsRequest()}
	cases := []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"names gdrive", base("gdrive"), false},
		{"names r2", base("r2"), false},
		{"omits backend", base(nil), true},
		{"names an unknown backend", base("s3"), true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := payload.VisitJSON(tc.body, request...)
			if (err != nil) != tc.wantErr {
				t.Errorf("VisitJSON(%v) error = %v, wantErr %v", tc.body, err, tc.wantErr)
			}
		})
	}
}
