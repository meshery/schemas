package validation

import (
	"fmt"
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
			"createdByClient",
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
		{"/api/media-assets/settings", "get", "getMediaAssetSettings", "200", "#/components/schemas/MediaAssetSettings"},
		{"/api/media-assets/settings", "put", "updateMediaAssetSettings", "200", "#/components/schemas/MediaAssetSettings"},
		{"/api/media-assets/{mediaAssetId}/copy", "post", "copyMediaAsset", "201", "#/components/schemas/MediaAsset"},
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

	// Every operation but the signed relay takes the organization header, so
	// every one of them documents 409 (conflict, or the organization selection).
	for _, c := range cases {
		if c.id == "getMediaAssetContent" {
			continue
		}
		if _, ok := mappingValue(mustLookup(t, doc, "paths", c.path, c.method, "responses"), "409"); !ok {
			t.Errorf("%s must document 409", c.id)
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

// The hosted MCP surface of media assets (docs/media-asset-contract.md,
// "Hosted MCP tools"): every operation but the signed relay takes the optional
// X-Current-Orgid header; five carry x-mcp with the content scopes; delete,
// update (it can shorten retention, a de facto delete), the download mint and
// the relay carry none; and the create tool description teaches the whole
// upload flow.
func TestMediaAssetHostedMcpTools(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))

	cases := []struct {
		path, method, id, scope string // scope "" means no x-mcp
		header                  bool
	}{
		{"/api/media-assets", "get", "listMediaAssets", "content:read", true},
		{"/api/media-assets", "post", "createMediaAsset", "content:write", true},
		{"/api/media-assets/quota", "get", "getMediaAssetQuota", "content:read", true},
		{"/api/media-assets/settings", "get", "getMediaAssetSettings", "", true},
		{"/api/media-assets/settings", "put", "updateMediaAssetSettings", "", true},
		{"/api/media-assets/{mediaAssetId}/copy", "post", "copyMediaAsset", "", true},
		{"/api/media-assets/{mediaAssetId}", "get", "getMediaAsset", "content:read", true},
		{"/api/media-assets/{mediaAssetId}", "put", "updateMediaAsset", "", true},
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
		// The Read-only and ETag rules of every x-mcp description are pinned once
		// by TestHostedMcpDescriptions.
		desc, isString := mustValue(mcp, "description").(string)
		if !isString {
			t.Errorf("%s x-mcp has no string description", c.id)
		} else if len(desc) > 2000 {
			t.Errorf("%s x-mcp.description is %d characters, want at most 2000", c.id, len(desc))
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

	create := mcpDescription(t, doc, "/api/media-assets", "post")
	for _, want := range []string{
		"getMediaAssetQuota", "backends", "gdrive", "connectionId", "driveConnections",
		"`locationStripped` `false` unless you removed location metadata before hashing",
		"an image or video", "the `organizationId` argument",
		"a 404 means no live Google Drive connection", "a 429 means", "a 502 means",
		"answer 400 for an asset that is not `ready`",
		"upload.method", "upload.url", "upload.headers", "upload.expiresAt",
		"never store, log, show or post it", "completeMediaAsset", "mediaAssetIds",
		"insertContentItem", "updateContentItem",
	} {
		if !strings.Contains(create, want) {
			t.Errorf("createMediaAsset x-mcp.description must mention %q", want)
		}
	}
	for _, banned := range []string{"getConnections", "as `X-Current-Orgid`"} {
		if strings.Contains(create, banned) {
			t.Errorf("createMediaAsset x-mcp.description must not mention %q", banned)
		}
	}
	complete := mcpDescription(t, doc, "/api/media-assets/{mediaAssetId}/complete", "post")
	for _, want := range []string{
		"`ready`", "`rejected`", "rejectionReason", "409", "unchanged",
		"the asset stays `pending`", "retry after the upload finishes",
	} {
		if !strings.Contains(complete, want) {
			t.Errorf("completeMediaAsset x-mcp.description must mention %q", want)
		}
	}
}

// bytesUsed must be able to say "not measured" rather than publish a 0
// nobody measured (schema-review-checklist Common Mistake 34).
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

// mcpDescription returns an operation's x-mcp description, failing the test
// when it is missing instead of panicking.
func mcpDescription(t *testing.T, doc any, path, method string) string {
	t.Helper()
	mcp := mustLookup(t, doc, "paths", path, method, "x-mcp")
	desc, ok := mappingValue(mcp, "description")
	text, isString := desc.(string)
	if !ok || !isString {
		t.Fatalf("%s %s x-mcp has no string description", method, path)
	}
	return text
}

// A tool description may name an operation only when it is a hosted MCP tool,
// so a rename or removal cannot leave an instruction pointing at a tool the
// server lacks.
func TestMediaAssetToolDescriptionsNameLiveTools(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))
	live := hostedMcpTools()
	for _, c := range []struct{ path, method string }{
		{"/api/media-assets", "post"},
		{"/api/media-assets/{mediaAssetId}/complete", "post"},
		{"/api/media-assets/quota", "get"},
	} {
		desc := mcpDescription(t, doc, c.path, c.method)
		for _, id := range []string{
			"getMediaAssetQuota", "createMediaAsset", "completeMediaAsset", "insertContentItem", "updateContentItem",
			"updateMediaAsset", "deleteMediaAsset", "getMediaAssetDownload", "getConnections",
		} {
			if !strings.Contains(desc, "`"+id+"`") {
				continue
			}
			if _, ok := live[id]; !ok {
				t.Errorf("%s %s x-mcp.description names `%s`, which is not a hosted MCP tool", c.method, c.path, id)
			}
		}
	}
}

// The MediaAsset entity records the AI app that created it, server-set and
// mirroring ContentItem.createdByClient; it is never in a payload (see
// TestMediaAssetPayloadExcludesServerOwnedFields).
func TestMediaAssetRecordsCreatingClient(t *testing.T) {
	root := repoRootDir(t)
	asset := loadOpenAPIDocument(t, filepath.Join(root, mediaAssetDir, "media_asset.yaml"))
	item := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/content_item/content_item.yaml"))
	got := mustLookup(t, asset, "properties", "createdByClient")
	want := mustLookup(t, item, "properties", "createdByClient")
	for _, key := range []string{"type", "maxLength"} {
		if mustValue(got, key) != mustValue(want, key) {
			t.Errorf("MediaAsset.createdByClient %s = %v, want %v (as ContentItem)", key, mustValue(got, key), mustValue(want, key))
		}
	}
	tags := mustLookup(t, got, "x-oapi-codegen-extra-tags")
	if mustValue(tags, "db") != "created_by_client" || mustValue(tags, "json") != "createdByClient,omitempty" {
		t.Errorf("MediaAsset.createdByClient tags = %v, want db created_by_client and json createdByClient,omitempty", tags)
	}
	if required, ok := mappingValue(asset, "required"); ok {
		for _, name := range required.([]any) {
			if name == "createdByClient" {
				t.Error("MediaAsset.createdByClient must not be required: a person's asset has none")
			}
		}
	}
	order := fmt.Sprint(mustValue(got, "x-order"))
	deleted := fmt.Sprint(mustValue(mustLookup(t, asset, "properties", "deletedAt"), "x-order"))
	if order != "21" || deleted != "20" {
		t.Errorf("createdByClient x-order = %s (deletedAt %s), want 21 after 20", order, deleted)
	}
}

// completeMediaAsset leaves a pending asset whose bytes are not stored yet
// pending (409), the quota lists the caller's Drive connections, a create past
// the per-client cap answers 429, and a content item write needs ready assets.
func TestMediaAssetContractRules(t *testing.T) {
	root := repoRootDir(t)
	api := loadOpenAPIDocument(t, filepath.Join(root, mediaAssetDir, "api.yml"))
	if !strings.Contains(strings.Join(sequenceStrings(mustLookup(t, api, "components", "schemas", "MediaAssetRejectionReason", "enum")), ","), "missing") {
		t.Error("MediaAssetRejectionReason must keep `missing` for compatibility")
	}

	if _, ok := mappingValue(mustLookup(t, api, "paths", "/api/media-assets", "post", "responses"), "429"); !ok {
		t.Error("createMediaAsset must declare 429")
	}

	quota := mustLookup(t, api, "components", "schemas", "MediaAssetQuota")
	if !strings.Contains(strings.Join(sequenceStrings(mustLookup(t, quota, "required")), ","), "driveConnections") {
		t.Error("MediaAssetQuota must require driveConnections (empty when none)")
	}
	drive := mustLookup(t, quota, "properties", "driveConnections")
	if mustValue(drive, "type") != "array" {
		t.Error("MediaAssetQuota.driveConnections must be an array")
	}
	item := mustLookup(t, drive, "items")
	itemProps, _ := mustValue(item, "properties").(map[string]any)
	if len(itemProps) != 2 || itemProps["id"] == nil || itemProps["name"] == nil {
		t.Errorf("driveConnections items must carry id and name alone, got %v", itemProps)
	}
	if mustValue(item, "additionalProperties") != false {
		t.Error("driveConnections items must set additionalProperties false")
	}
}

// Drive import (docs/media-asset-contract.md, "Importing a Drive file"): a
// person picks files with Google Picker in a session the desktop
// opens in the system browser, reads the picked ids back, and imports each as
// a ready asset with no upload. None of the three operations is a hosted tool,
// and the Picker session carries no Google token.
func TestMediaAssetDriveImportOperations(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))

	cases := []struct {
		path, method, id, success, schemaRef, body, conflict string
	}{
		{"/api/media-assets/import", "post", "importMediaAsset", "201", "#/components/schemas/MediaAsset", "#/components/schemas/MediaAssetImportPayload", "#/components/responses/409"},
		{"/api/media-assets/picker-sessions", "post", "createMediaAssetPickerSession", "201", "#/components/schemas/MediaAssetPickerSession", "#/components/schemas/MediaAssetPickerSessionPayload", "#/components/responses/OrganizationSelectionRequired"},
		{"/api/media-assets/picker-sessions/{pickerSessionId}", "get", "getMediaAssetPickerSession", "200", "#/components/schemas/MediaAssetPickerSession", "", "#/components/responses/OrganizationSelectionRequired"},
	}
	for _, c := range cases {
		op := mustLookup(t, doc, "paths", c.path, c.method)
		if got := mustValue(op, "operationId"); got != c.id {
			t.Errorf("%s %s operationId = %v, want %s", c.method, c.path, got, c.id)
		}
		if got := sequenceStrings(mustLookup(t, op, "x-internal")); len(got) != 1 || got[0] != "cloud" {
			t.Errorf("%s x-internal = %v, want [cloud]", c.id, got)
		}
		if _, ok := mappingValue(op, "x-mcp"); ok {
			t.Errorf("%s must not be a hosted MCP tool: the pick is a browser page only a person can use", c.id)
		}
		if _, ok := mappingValue(op, "security"); ok {
			t.Errorf("%s must keep the session (jwt) security", c.id)
		}
		if got := mustLookup(t, op, "responses", c.success, "content", "application/json", "schema", "$ref"); got != c.schemaRef {
			t.Errorf("%s %s schema = %v, want %s", c.id, c.success, got, c.schemaRef)
		}
		if c.body != "" {
			if got := mustLookup(t, op, "requestBody", "content", "application/json", "schema", "$ref"); got != c.body {
				t.Errorf("%s requestBody = %v, want %s", c.id, got, c.body)
			}
		}
		for _, code := range []string{"401", "404", "409", "429"} {
			if _, ok := mappingValue(mustLookup(t, op, "responses"), code); !ok {
				t.Errorf("%s must document %s", c.id, code)
			}
		}
		if got, _ := mappingValue(mustLookup(t, op, "responses", "409"), "$ref"); got != c.conflict {
			t.Errorf("%s 409 $ref = %v, want %s", c.id, got, c.conflict)
		}
	}
	// A Drive read can fail at Google, so the operations that make it answer 502.
	for _, c := range cases[:2] {
		if _, ok := mappingValue(mustLookup(t, doc, "paths", c.path, c.method, "responses"), "502"); !ok {
			t.Errorf("%s must document 502", c.id)
		}
	}
}

func TestMediaAssetDriveImportSchemas(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, mediaAssetDir, "api.yml"))

	imp := mustLookup(t, doc, "components", "schemas", "MediaAssetImportPayload")
	if got := mustValue(imp, "additionalProperties"); got != false {
		t.Errorf("MediaAssetImportPayload additionalProperties = %v, want false", got)
	}
	props, _ := mustValue(imp, "properties").(map[string]any)
	// The server reads the type, size, hash and name from Drive; a client that could send them could misdeclare the file.
	for _, derived := range []string{
		"contentType", "bytes", "sha256", "name", "backend", "locationStripped",
		"externalId", "status", "organizationId",
	} {
		if _, ok := props[derived]; ok {
			t.Errorf("MediaAssetImportPayload must not accept server-derived %q", derived)
		}
	}
	// A file the connection can already read imports with no Picker session.
	if got := sequenceStrings(mustLookup(t, imp, "required")); len(got) != 1 || got[0] != "driveFileId" {
		t.Errorf("MediaAssetImportPayload required = %v, want [driveFileId]", got)
	}
	for _, optional := range []string{"pickerSessionId", "connectionId", "contentItemId", "retainUntil"} {
		prop, ok := props[optional].(map[string]any)
		if !ok {
			t.Errorf("MediaAssetImportPayload must accept optional %q", optional)
			continue
		}
		// An overridden json tag is emitted verbatim; without omitempty a Go client sends null for a non-nullable field.
		if tags, ok := prop["x-oapi-codegen-extra-tags"].(map[string]any); ok {
			if tag, _ := tags["json"].(string); tag != optional+",omitempty" {
				t.Errorf("MediaAssetImportPayload.%s json tag = %q, want %q", optional, tag, optional+",omitempty")
			}
		}
	}

	session := mustLookup(t, doc, "components", "schemas", "MediaAssetPickerSession")
	if got := mustValue(session, "additionalProperties"); got != false {
		t.Errorf("MediaAssetPickerSession additionalProperties = %v, want false", got)
	}
	sessionProps, _ := mustValue(session, "properties").(map[string]any)
	for _, want := range []string{"id", "status", "pickerUrl", "includeSharedDrives", "pickedFiles", "expiresAt"} {
		if _, ok := sessionProps[want]; !ok {
			t.Errorf("MediaAssetPickerSession must carry %q", want)
		}
	}

	statuses := sequenceStrings(mustLookup(t, doc, "components", "schemas", "MediaAssetPickerSessionStatus", "enum"))
	want := []string{"pending", "picked", "canceled", "expired"}
	if strings.Join(statuses, ",") != strings.Join(want, ",") {
		t.Errorf("MediaAssetPickerSessionStatus = %v, want %v", statuses, want)
	}

	// Shared drives are offered by default; false limits the Picker to My Drive.
	start := mustLookup(t, doc, "components", "schemas", "MediaAssetPickerSessionPayload", "properties", "includeSharedDrives")
	if got := mustValue(start, "default"); got != true {
		t.Errorf("includeSharedDrives default = %v, want true", got)
	}

	// The copy is the provider's own, so an asset records no Drive revision.
	entity := loadOpenAPIDocument(t, filepath.Join(root, mediaAssetDir, "media_asset.yaml"))
	entityProps, _ := mustValue(entity, "properties").(map[string]any)
	if _, ok := entityProps["externalRevision"]; ok {
		t.Error("MediaAsset must not pin a Drive revision: the import copies the file")
	}

	// A dropped gdrive file lands in the same Blowhorn/activity/<id> folder as an import.
	create := mustLookup(t, doc, "components", "schemas", "MediaAssetPayload", "properties", "contentItemId")
	if got := mustValue(create, "$ref"); got != "../../v1beta2/core/api.yml#/components/schemas/Uuid" {
		t.Errorf("MediaAssetPayload.contentItemId $ref = %v, want the core Uuid", got)
	}
	if desc, _ := mustValue(create, "description").(string); !strings.Contains(desc, "Blowhorn/activity/<contentItemId>/media/") || !strings.Contains(desc, "Blowhorn/drafts/") {
		t.Error("MediaAssetPayload.contentItemId must name the Blowhorn/activity/<contentItemId>/media/ and Blowhorn/drafts/ folders")
	}
	// A folder is made only for a live content item, so an id that is none answers 400.
	imp2, _ := mustLookup(t, doc, "paths", "/api/media-assets/import", "post", "description").(string)
	imp2 = strings.Join(strings.Fields(imp2), " ")
	createOp, _ := mustLookup(t, doc, "paths", "/api/media-assets", "post", "description").(string)
	createOp = strings.Join(strings.Fields(createOp), " ")
	createProp, _ := mustValue(create, "description").(string)
	importProp, _ := mustValue(mustLookup(t, doc, "components", "schemas", "MediaAssetImportPayload", "properties", "contentItemId"), "description").(string)
	for name, text := range map[string]string{
		"importMediaAsset": imp2, "createMediaAsset": createOp,
		"MediaAssetPayload.contentItemId": createProp, "MediaAssetImportPayload.contentItemId": importProp,
	} {
		if !strings.Contains(strings.Join(strings.Fields(text), " "), "does not name a live content item of the session organization") {
			t.Errorf("%s must say a contentItemId that is no live content item of the session organization answers 400", name)
		}
	}
	// Drive allows names longer than the 255 characters MediaAsset.name holds.
	if !strings.Contains(imp2, "longer than 255 characters is shortened to 255, keeping its extension") {
		t.Error("importMediaAsset must say a Drive name longer than 255 characters is shortened to 255, keeping its extension")
	}
	for _, want := range []string{"Blowhorn/activity/<contentItemId>/media/", "Blowhorn/drafts/", "even when the picked file is already in that Drive"} {
		if !strings.Contains(imp2, want) {
			t.Errorf("importMediaAsset must say it copies the file into Blowhorn/activity/<contentItemId>/ even when it is already in the person's Drive (missing %q)", want)
		}
	}
}

func flat(v any) string {
	text, _ := v.(string)
	return strings.Join(strings.Fields(text), " ")
}

// Blowhorn owns a copy of every Drive asset, filed per activity (blowhorn
// #2422): a copy operation for each further activity of an order, a named
// refusal for a file the connection cannot copy, and Picker `fileIds` to open
// on the file.
func TestMediaAssetCopiesAndNamedRefusals(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), mediaAssetDir, "api.yml"))

	copyPayload := mustLookup(t, doc, "components", "schemas", "MediaAssetCopyPayload")
	if got := mustValue(copyPayload, "additionalProperties"); got != false {
		t.Errorf("MediaAssetCopyPayload additionalProperties = %v, want false", got)
	}
	if got := sequenceStrings(mustLookup(t, copyPayload, "required")); len(got) != 1 || got[0] != "contentItemId" {
		t.Errorf("MediaAssetCopyPayload required = %v, want [contentItemId]", got)
	}
	if got := mustLookup(t, doc, "paths", "/api/media-assets/{mediaAssetId}/copy", "post", "requestBody", "content", "application/json", "schema", "$ref"); got != "#/components/schemas/MediaAssetCopyPayload" {
		t.Errorf("copyMediaAsset requestBody = %v, want MediaAssetCopyPayload", got)
	}
	if _, ok := mappingValue(mustLookup(t, doc, "paths", "/api/media-assets/{mediaAssetId}/copy", "post", "responses"), "502"); !ok {
		t.Error("copyMediaAsset must document 502: Google can fail to copy")
	}
	copyDesc := flat(mustLookup(t, doc, "paths", "/api/media-assets/{mediaAssetId}/copy", "post", "description"))
	for _, want := range []string{"Blowhorn/activity/<contentItemId>/media/", "The source is untouched", "through the source asset's Google Drive connection", "refused with 404 when that connection is not the caller's own"} {
		if !strings.Contains(copyDesc, want) {
			t.Errorf("copyMediaAsset must say %q", want)
		}
	}

	// The three reasons the import names, in the order the contract lists them.
	codes := sequenceStrings(mustLookup(t, doc, "components", "schemas", "MediaAssetImportRefusalCode", "enum"))
	if strings.Join(codes, ",") != "notShared,copyDisabled,notMedia" {
		t.Errorf("MediaAssetImportRefusalCode = %v, want [notShared copyDisabled notMedia]", codes)
	}
	if got := mustLookup(t, doc, "paths", "/api/media-assets/import", "post", "responses", "422", "$ref"); got != "#/components/responses/MediaAssetImportRefused" {
		t.Errorf("importMediaAsset 422 $ref = %v, want MediaAssetImportRefused", got)
	}
	refusal := mustLookup(t, doc, "components", "schemas", "MediaAssetImportRefusal")
	if got := sequenceStrings(mustLookup(t, refusal, "required")); strings.Join(got, ",") != "code,message" {
		t.Errorf("MediaAssetImportRefusal required = %v, want [code message]", got)
	}

	// The picker opens on the files a link names; Google allows at most 100 picked files per session.
	fileIds := mustLookup(t, doc, "components", "schemas", "MediaAssetPickerSessionPayload", "properties", "fileIds")
	if got := mustValue(fileIds, "type"); got != "array" {
		t.Errorf("fileIds type = %v, want array", got)
	}
	if got := mustValue(fileIds, "maxItems"); got != 100 {
		t.Errorf("fileIds maxItems = %v, want 100", got)
	}
	if got := mustLookup(t, fileIds, "items", "$ref"); got != "#/components/schemas/MediaAssetDriveFileId" {
		t.Errorf("fileIds items = %v, want MediaAssetDriveFileId", got)
	}
}

// The organization's removal setting and the lifecycle it drives (blowhorn
// #2422, with the plan's removal_default and retention answers).
func TestMediaAssetRemovalSettingAndLifecycle(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, mediaAssetDir, "api.yml"))

	removal := sequenceStrings(mustLookup(t, doc, "components", "schemas", "MediaAssetRemoval", "enum"))
	if strings.Join(removal, ",") != "rightAfter,after30Days,never" {
		t.Errorf("MediaAssetRemoval = %v, want [rightAfter after30Days never]", removal)
	}
	for _, name := range []string{"MediaAssetSettings", "MediaAssetSettingsPayload"} {
		schema := mustLookup(t, doc, "components", "schemas", name)
		if got := mustValue(schema, "additionalProperties"); got != false {
			t.Errorf("%s additionalProperties = %v, want false", name, got)
		}
		if got := sequenceStrings(mustLookup(t, schema, "required")); len(got) != 1 || got[0] != "removeMediaAfterPosting" {
			t.Errorf("%s required = %v, want [removeMediaAfterPosting]", name, got)
		}
		if got := mustLookup(t, schema, "properties", "removeMediaAfterPosting", "$ref"); got != "#/components/schemas/MediaAssetRemoval" {
			t.Errorf("%s removeMediaAfterPosting = %v, want MediaAssetRemoval", name, got)
		}
	}
	// 30 days is what an organization that never chose reads.
	get := flat(mustLookup(t, doc, "paths", "/api/media-assets/settings", "get", "description"))
	if !strings.Contains(get, "never set it reads `after30Days`") {
		t.Error("getMediaAssetSettings must say an organization that never set it reads `after30Days`")
	}
	// Removal covers media only: proof of posting is kept.
	if !strings.Contains(get, "diagnostics/` is never removed") {
		t.Error("getMediaAssetSettings must say diagnostics/ is never removed")
	}
	put := flat(mustLookup(t, doc, "paths", "/api/media-assets/settings", "put", "description"))
	if !strings.Contains(put, "organization admin") {
		t.Error("updateMediaAssetSettings must require an organization admin: rightAfter deletes files")
	}
	if got := mustLookup(t, doc, "paths", "/api/media-assets/settings", "put", "requestBody", "content", "application/json", "schema", "$ref"); got != "#/components/schemas/MediaAssetSettingsPayload" {
		t.Errorf("updateMediaAssetSettings requestBody = %v, want MediaAssetSettingsPayload", got)
	}

	entity := loadOpenAPIDocument(t, filepath.Join(root, mediaAssetDir, "media_asset.yaml"))
	// An asset an unposted item names, and one kept forever, have no expiry.
	if got := mustLookup(t, entity, "properties", "expiresAt", "nullable"); got != true {
		t.Errorf("MediaAsset.expiresAt nullable = %v, want true", got)
	}
	if _, ok := mappingValue(mustLookup(t, entity, "properties"), "contentItemId"); !ok {
		t.Error("MediaAsset must carry contentItemId: the activity its copy is filed under")
	}
	entityDesc := flat(mustLookup(t, entity, "description"))
	if !strings.Contains(entityDesc, "no item ever named lapses at its `retainUntil` when set") {
		t.Error("MediaAsset must say a never-named asset keeps retainUntil when set, matching expiresAt")
	}
	expires := flat(mustLookup(t, entity, "properties", "expiresAt", "description"))
	for _, want := range []string{"unposted, unretracted content item", "`rightAfter` deletes the asset", "posting time plus 30 days", "moves to Drive trash", "the later of", "no item ever named"} {
		if !strings.Contains(expires, want) {
			t.Errorf("MediaAsset.expiresAt must say %q", want)
		}
	}
	del := flat(mustLookup(t, doc, "paths", "/api/media-assets/{mediaAssetId}", "delete", "description"))
	for _, want := range []string{"moves to the", "Drive trash", "never touched"} {
		if !strings.Contains(del, want) {
			t.Errorf("deleteMediaAsset must say %q", want)
		}
	}

	items := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/content_item/api.yml"))
	for _, op := range []struct {
		path, method string
		wants        []string
	}{
		{"/api/content-items", "post", []string{"Blowhorn/activity/<item id>/media/", "filed under another item answers 400 naming the asset", "deleted at once (no versions)", "who holds Delete Content Item", "moves back to `Blowhorn/drafts/`"}},
		{"/api/content-items/{contentItemId}", "put", []string{"Assets the sent list drops follow the rule of `insertContentItem`", "Delete Content Item", "one filed under another item is refused with 400 naming it"}},
		{"/api/content-items/{contentItemId}/fields", "put", []string{"`mediaAssetIds` sent replaces", "Delete Content Item", "unfiled into `Blowhorn/drafts/`", "refused with 400 naming it"}},
	} {
		desc := flat(mustLookup(t, items, "paths", op.path, op.method, "description"))
		for _, want := range op.wants {
			if !strings.Contains(desc, want) {
				t.Errorf("%s %s must say %q", op.method, op.path, want)
			}
		}
	}
}
