package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

const contentItemDir = "schemas/constructs/v1beta3/content_item"

// Content items are one generic, organization-scoped construct served at
// /api/content-items. The construct was named content_piece (served at
// /api/content/pieces) until it was renamed; the old construct and paths must
// stay gone, and the org-wide row numbering and conditional writes carry over.
func TestContentItemContract(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, contentItemDir, "api.yml"))
	paths := mustLookup(t, doc, "paths")

	wantOps := map[string]map[string]string{
		"/api/content-items":                         {"get": "listContentItems", "post": "insertContentItem"},
		"/api/content-items/{contentItemId}":         {"get": "getContentItem", "put": "updateContentItem", "delete": "deleteContentItem"},
		"/api/content-items/{contentItemId}/fields":  {"put": "updateContentItemFields"},
		"/api/content-items/{contentItemId}/retract": {"post": "retractContentItem"},
	}
	for path, ops := range wantOps {
		for method, operationID := range ops {
			op := mustLookup(t, paths, path, method)
			got, _ := mappingValue(op, "operationId")
			if got != operationID {
				t.Errorf("%s %s operationId = %v, want %s", method, path, got, operationID)
			}
		}
	}
	for path, item := range paths.(map[string]any) {
		if strings.Contains(path, "piece") {
			t.Errorf("path %s still uses the retired content piece name", path)
		}
		// Retract is a state change, never a delete; the only DELETE is the
		// person's soft delete of one item.
		if _, has := mappingValue(item, "patch"); has {
			t.Errorf("%s declares PATCH; content item writes are PUT or POST", path)
		}
		if _, has := mappingValue(item, "delete"); has && path != "/api/content-items/{contentItemId}" {
			t.Errorf("%s declares DELETE; only the item itself is deleted", path)
		}
	}

	// A supplied rowNumber another live item holds, and a stale fingerprint,
	// are refused with a 409 on every write.
	for path, methods := range map[string][]string{
		"/api/content-items":                         {"post"},
		"/api/content-items/{contentItemId}":         {"put", "delete"},
		"/api/content-items/{contentItemId}/fields":  {"put"},
		"/api/content-items/{contentItemId}/retract": {"post"},
	} {
		for _, method := range methods {
			responses := mustLookup(t, paths, path, method, "responses")
			if _, ok := mappingValue(responses, "409"); !ok {
				t.Errorf("%s %s must document 409", method, path)
			}
		}
	}

	// DELETE takes the optional expectedFingerprint precondition.
	params, _ := mustLookup(t, paths, "/api/content-items/{contentItemId}", "delete", "parameters").([]any)
	found := false
	for _, p := range params {
		if m, ok := p.(map[string]any); ok && m["$ref"] == "#/components/parameters/expectedFingerprint" {
			found = true
		}
	}
	if !found {
		t.Error("deleteContentItem must accept the expectedFingerprint query precondition")
	}
	if required, _ := mustLookup(t, doc, "components", "parameters", "expectedFingerprint", "required").(bool); required {
		t.Error("expectedFingerprint must stay optional on delete")
	}

	page := mustLookup(t, doc, "components", "schemas", "ContentItemPage", "properties")
	if _, ok := mappingValue(page, "contentItems"); !ok {
		t.Error("ContentItemPage must list its items under contentItems")
	}

	for _, gone := range []string{"schemas/constructs/v1beta3/content_piece", "models/v1beta3/content_piece", "typescript/generated/v1beta3/content_piece"} {
		if _, err := os.Stat(filepath.Join(root, gone)); err == nil {
			t.Errorf("%s must be removed after the rename to content_item", gone)
		}
	}
}

// Per-item rules of engagement are not in the contract: the posting client
// accepted and stored none and Cloud dropped them silently. They are gone from
// the payload and the entity, and the payloads are closed so a write that
// sends one answers 400. See docs/content-item-contract.md, "Not in the
// contract". The thread fields are in the contract (TestContentItemThreadFields).
func TestContentItemRulesFieldsAreGone(t *testing.T) {
	root := repoRootDir(t)
	dir := filepath.Join(root, contentItemDir)
	doc := loadOpenAPIDocument(t, filepath.Join(dir, "api.yml"))
	entity := loadOpenAPIDocument(t, filepath.Join(dir, "content_item.yaml"))

	if _, has := mappingValue(mustLookup(t, entity, "properties"), "rulesOfEngagement"); has {
		t.Error("ContentItem.rulesOfEngagement must not be in the entity: no server stores it")
	}
	for _, payload := range []string{"ContentItemPayload", "ContentItemFieldsPayload", "ContentItemRetractPayload"} {
		if _, has := mappingValue(mustLookup(t, doc, "components", "schemas", payload, "properties"), "rulesOfEngagement"); has {
			t.Errorf("%s.rulesOfEngagement must not be accepted: the posting client cannot run it", payload)
		}
		if got := mustLookup(t, doc, "components", "schemas", payload, "additionalProperties"); got != false {
			t.Errorf("%s additionalProperties = %v, want false so an unknown field answers 400", payload, got)
		}
	}
	schemas := mustLookup(t, doc, "components", "schemas")
	for _, name := range []string{"ContentItemRulesOfEngagement", "ContentItemRulesOfEngagementDials", "ContentItemQuietHours"} {
		if _, has := mappingValue(schemas, name); has {
			t.Errorf("components.schemas.%s must be gone with rulesOfEngagement", name)
		}
	}

	if got := mustLookup(t, entity, "properties", "rowNumber", "minimum"); got != 1 {
		t.Errorf("ContentItem.rowNumber minimum = %v, want 1 (row numbers start at 1)", got)
	}
	if got := mustLookup(t, doc, "components", "schemas", "ContentItemPayload", "properties", "rowNumber", "minimum"); got != 1 {
		t.Errorf("ContentItemPayload.rowNumber minimum = %v, want 1 (row numbers start at 1)", got)
	}
}

// A reply or a split thread is posted with threadId, replyToId and
// threadIndex. They are optional and set on insert: the insert payload and the
// entity carry them, the merge and retract bodies do not, the insert conflict
// can name thread_index_taken, and there is no threadId list filter. See
// docs/content-item-contract.md, "Threads".
func TestContentItemThreadFields(t *testing.T) {
	root := repoRootDir(t)
	dir := filepath.Join(root, contentItemDir)
	doc := loadOpenAPIDocument(t, filepath.Join(dir, "api.yml"))
	entity := loadOpenAPIDocument(t, filepath.Join(dir, "content_item.yaml"))

	for _, name := range []string{"threadId", "replyToId", "threadIndex"} {
		for _, r := range mustLookup(t, entity, "required").([]any) {
			if r == name {
				t.Errorf("ContentItem.%s must stay optional: a standalone item has none", name)
			}
		}
		if _, has := mappingValue(mustLookup(t, entity, "properties"), name); !has {
			t.Errorf("ContentItem.%s must be in the entity", name)
		}
		if _, has := mappingValue(mustLookup(t, doc, "components", "schemas", "ContentItemPayload", "properties"), name); !has {
			t.Errorf("ContentItemPayload.%s must be accepted on insert", name)
		}
		for _, payload := range []string{"ContentItemFieldsPayload", "ContentItemRetractPayload"} {
			if _, has := mappingValue(mustLookup(t, doc, "components", "schemas", payload, "properties"), name); has {
				t.Errorf("%s.%s must not be accepted: thread fields are fixed at insert", payload, name)
			}
		}
	}
	for name, column := range map[string]string{"threadId": "thread_id", "replyToId": "reply_to_id", "threadIndex": "thread_index"} {
		if got := mustLookup(t, entity, "properties", name, "x-oapi-codegen-extra-tags", "db"); got != column {
			t.Errorf("ContentItem.%s db tag = %v, want %s", name, got, column)
		}
	}
	for _, name := range []string{"threadId", "replyToId"} {
		if got := mustLookup(t, entity, "properties", name, "format"); got != "uuid" {
			t.Errorf("ContentItem.%s format = %v, want uuid", name, got)
		}
		if got := mustLookup(t, doc, "components", "schemas", "ContentItemPayload", "properties", name, "format"); got != "uuid" {
			t.Errorf("ContentItemPayload.%s format = %v, want uuid", name, got)
		}
	}
	if got := mustLookup(t, entity, "properties", "threadIndex", "minimum"); got != 1 {
		t.Errorf("ContentItem.threadIndex minimum = %v, want 1 (the root counts as 0 and is never an item of its own thread)", got)
	}
	if got := mustLookup(t, doc, "components", "schemas", "ContentItemPayload", "properties", "threadIndex", "minimum"); got != 1 {
		t.Errorf("ContentItemPayload.threadIndex minimum = %v, want 1", got)
	}
	// Cloud stores it in a 32-bit integer column, so both schemas stop there.
	if got := mustLookup(t, entity, "properties", "threadIndex", "maximum"); got != 2147483647 {
		t.Errorf("ContentItem.threadIndex maximum = %v, want 2147483647", got)
	}
	if got := mustLookup(t, doc, "components", "schemas", "ContentItemPayload", "properties", "threadIndex", "maximum"); got != 2147483647 {
		t.Errorf("ContentItemPayload.threadIndex maximum = %v, want 2147483647", got)
	}

	schemas := mustLookup(t, doc, "components", "schemas")
	codes := anyStrings(mustLookup(t, schemas, "ContentItemInsertConflict", "properties", "code", "enum"))
	if !reflect.DeepEqual(codes, []string{"row_number_taken", "thread_index_taken"}) {
		t.Errorf("ContentItemInsertConflict codes = %v, want [row_number_taken thread_index_taken]", codes)
	}

	if _, has := mappingValue(mustLookup(t, doc, "components", "parameters"), "threadId"); has {
		t.Error("there is no threadId list filter: a client groups a listed thread by the three fields")
	}
	for _, p := range mustLookup(t, doc, "paths", "/api/content-items", "get", "parameters").([]any) {
		if ref, _ := mappingValue(p, "$ref"); ref == "#/components/parameters/threadId" {
			t.Error("listContentItems must not take threadId")
		}
	}
}

// mediaAssetIds is an optional, ordered, unique list of at most 20 asset ids
// on the entity and on both write bodies that carry it.
func TestContentItemMediaAssetIds(t *testing.T) {
	root := repoRootDir(t)
	dir := filepath.Join(root, contentItemDir)
	doc := loadOpenAPIDocument(t, filepath.Join(dir, "api.yml"))
	entity := loadOpenAPIDocument(t, filepath.Join(dir, "content_item.yaml"))

	for _, r := range mustLookup(t, entity, "required").([]any) {
		if r == "mediaAssetIds" {
			t.Error("ContentItem.mediaAssetIds must stay optional")
		}
	}
	if got := mustLookup(t, entity, "properties", "mediaAssetIds", "x-oapi-codegen-extra-tags", "db"); got != "media_asset_ids" {
		t.Errorf("ContentItem.mediaAssetIds db tag = %v, want media_asset_ids", got)
	}
	for name, schema := range map[string]any{
		"ContentItem":              mustLookup(t, entity, "properties", "mediaAssetIds"),
		"ContentItemPayload":       mustLookup(t, doc, "components", "schemas", "ContentItemPayload", "properties", "mediaAssetIds"),
		"ContentItemFieldsPayload": mustLookup(t, doc, "components", "schemas", "ContentItemFieldsPayload", "properties", "mediaAssetIds"),
	} {
		if got := mustLookup(t, schema, "type"); got != "array" {
			t.Errorf("%s.mediaAssetIds type = %v, want array", name, got)
		}
		if got := mustLookup(t, schema, "uniqueItems"); got != true {
			t.Errorf("%s.mediaAssetIds uniqueItems = %v, want true", name, got)
		}
		if got := mustLookup(t, schema, "maxItems"); got != 20 {
			t.Errorf("%s.mediaAssetIds maxItems = %v, want 20", name, got)
		}
		if got := mustLookup(t, schema, "items", "format"); got != "uuid" {
			t.Errorf("%s.mediaAssetIds items format = %v, want uuid", name, got)
		}
	}
}

// postingClientPlatforms is every platform the posting client publishes to
// (SUPPORTED_POST_PLATFORMS in the Blowhorn engine,
// engine/rust/core/src/content.rs). ContentItemPlatform must list exactly
// these, so an item Cloud accepts is one the engine recognizes. `bsky` is
// absent: Bluesky has the one value `bluesky`, and the engine reads `bsky`
// only as an alias of a stored value.
var postingClientPlatforms = []string{"linkedin", "x", "twitter", "reddit", "hn", "slack", "bluesky", "github", "youtube", "layer5", "meshery"}

// The keys of data the posting client reads are typed, with the Go type kept
// as core.Map so stored keys outside the typed set survive a round trip.
func TestContentItemDataIsTyped(t *testing.T) {
	root := repoRootDir(t)
	dir := filepath.Join(root, contentItemDir)
	doc := loadOpenAPIDocument(t, filepath.Join(dir, "api.yml"))
	entity := loadOpenAPIDocument(t, filepath.Join(dir, "content_item.yaml"))
	schemas := mustLookup(t, doc, "components", "schemas")

	if got := anyStrings(mustLookup(t, schemas, "ContentItemPlatform", "enum")); !reflect.DeepEqual(got, postingClientPlatforms) {
		t.Errorf("ContentItemPlatform enum = %v, want the posting client's spellings %v", got, postingClientPlatforms)
	}

	data := mustLookup(t, schemas, "ContentItemData")
	if got := mustValue(data, "additionalProperties"); got != true {
		t.Errorf("ContentItemData additionalProperties = %v, want true: stored keys outside the typed set are kept", got)
	}
	if _, has := mappingValue(data, "required"); has {
		t.Error("ContentItemData must require no key: a merge sends only the keys it changes")
	}
	wantKeys := []string{"platform", "approved", "promote_on", "date_promoted", "promotion_link", "message_text", "title", "destination", "encoded_post", "image_url", "video_url", "gdrive_link", "amplify", "comment_on", "extra"}
	props := mustLookup(t, data, "properties")
	if got := sortedAnyKeys(props.(map[string]any)); !reflect.DeepEqual(got, sortedStrings(wantKeys)) {
		t.Errorf("ContentItemData properties = %v, want %v", got, sortedStrings(wantKeys))
	}
	if got := mustLookup(t, props, "approved", "type"); got != "boolean" {
		t.Errorf("data.approved type = %v, want boolean: a text value reads as ready to an older engine", got)
	}
	if got := mustLookup(t, props, "promote_on", "format"); got != "date-time" {
		t.Errorf("data.promote_on format = %v, want date-time", got)
	}
	extra := mustLookup(t, schemas, "ContentItemDataExtra", "properties")
	for _, key := range []string{"Visibility", "Short", "Community", "Approved by"} {
		mustLookup(t, extra, key)
	}

	// Every carrier of data references the typed schema and keeps core.Map.
	carriers := map[string]any{
		"ContentItem.data":              mustLookup(t, entity, "properties", "data"),
		"ContentItemPayload.data":       mustLookup(t, schemas, "ContentItemPayload", "properties", "data"),
		"ContentItemFieldsPayload.data": mustLookup(t, schemas, "ContentItemFieldsPayload", "properties", "data"),
	}
	for name, prop := range carriers {
		ref := fmt.Sprint(mustValue(prop, "$ref"))
		if !strings.HasSuffix(ref, "#/components/schemas/ContentItemData") {
			t.Errorf("%s $ref = %v, want ContentItemData", name, ref)
		}
		if got := mustValue(prop, "x-go-type"); got != "core.Map" {
			t.Errorf("%s x-go-type = %v, want core.Map", name, got)
		}
	}
}

// contentItemSchema is a named component schema of the content item api.yml,
// with every $ref resolved, ready to validate an example instance.
func contentItemSchema(t *testing.T, name string) *openapi3.Schema {
	t.Helper()
	doc, err := loadAPISpec(filepath.Join(repoRootDir(t), contentItemDir, "api.yml"))
	if err != nil {
		t.Fatalf("load content_item api.yml: %v", err)
	}
	ref := doc.Components.Schemas[name]
	if ref == nil || ref.Value == nil {
		t.Fatalf("components.schemas.%s is not declared", name)
	}
	return ref.Value
}

type contentItemExample struct {
	name    string
	body    map[string]any
	wantErr bool
}

func runContentItemExamples(t *testing.T, schema *openapi3.Schema, cases []contentItemExample, opts ...openapi3.SchemaValidationOption) {
	t.Helper()
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := schema.VisitJSON(tc.body, opts...)
			if (err != nil) != tc.wantErr {
				t.Errorf("VisitJSON(%v) error = %v, wantErr %v", tc.body, err, tc.wantErr)
			}
		})
	}
}

// Example insert and update bodies, valid and invalid, against
// ContentItemPayload. The valid ones are the shapes a hosted writer and the
// posting client's own writer send.
func TestContentItemPayloadExamples(t *testing.T) {
	schema := contentItemSchema(t, "ContentItemPayload")
	profile := "6c7a5b9e-1f0e-4c33-9d39-2a1f5e0b7c11"
	item := func(data map[string]any) map[string]any {
		return map[string]any{"profile": profile, "data": data}
	}
	with := func(key string, value any) map[string]any {
		body := item(map[string]any{"platform": "linkedin", "message_text": "Hello"})
		body[key] = value
		return body
	}
	long := strings.Repeat("a", 40001)
	cases := []contentItemExample{
		{"a profile alone", map[string]any{"profile": profile}, false},
		{"a ready LinkedIn post at a time", item(map[string]any{"platform": "linkedin", "message_text": "Launch day.", "approved": true, "promote_on": "2026-12-06T15:00:00Z"}), false},
		{"a draft X reply with an image", item(map[string]any{"platform": "x", "message_text": "Agreed.", "comment_on": "https://x.com/a/status/1", "image_url": "https://example.com/a.png"}), false},
		{"a time with an offset and fraction", item(map[string]any{"platform": "bluesky", "promote_on": "2026-12-06T15:00:00.250000+02:00"}), false},
		{"a YouTube upload with its settings", item(map[string]any{"platform": "youtube", "title": "Demo", "video_url": "https://example.com/v.mp4", "extra": map[string]any{"Visibility": "unlisted", "Short": "no", "Community": "yes"}}), false},
		{"the posting client's full write, blanks included", item(map[string]any{
			"platform": "reddit", "destination": "r/golang", "title": "T", "message_text": "M", "encoded_post": "",
			"date_promoted": "", "promotion_link": "", "gdrive_link": "", "image_url": "", "video_url": "",
			"amplify": "", "comment_on": "", "approved": false, "promote_on": nil, "extra": map[string]any{"Notes": "kept"},
		}), false},
		{"a thread reply", func() map[string]any {
			b := with("threadId", "0b4e7c2a-5d0e-4b8e-9f3e-1c2d3e4f5a6b")
			b["replyToId"] = "1c5f8d3b-6e1f-4c9f-8a4f-2d3e4f5a6b7c"
			b["threadIndex"] = 2
			return b
		}(), false},
		{"a result write-back", item(map[string]any{"platform": "slack", "message_text": "M", "approved": true, "date_promoted": "2026-12-06 09:00:00", "promotion_link": "https://slack.com/archives/C1/p1", "extra": map[string]any{"Approved by": "ada at 2026-12-05 18:00:00"}}), false},
		{"a key outside the typed set is kept", item(map[string]any{"platform": "hn", "Visibility": "public", "foo": 1}), false},
		{"every platform alias", item(map[string]any{"platform": "twitter"}), false},
		{"approvalPolicy and the fingerprint", func() map[string]any {
			b := with("approvalPolicy", "inherit")
			b["expectedFingerprint"] = "abc"
			return b
		}(), false},

		{"an unknown platform", item(map[string]any{"platform": "facebook"}), true},
		{"a platform not in lower case", item(map[string]any{"platform": "LinkedIn"}), true},
		{"approved as text", item(map[string]any{"platform": "x", "approved": "yes"}), true},
		{"approved as a number", item(map[string]any{"platform": "x", "approved": 1}), true},
		{"promote_on in words", item(map[string]any{"platform": "x", "promote_on": "tomorrow"}), true},
		{"promote_on without a zone", item(map[string]any{"platform": "x", "promote_on": "2026-12-06 15:00:00"}), true},
		{"promote_on as a date alone", item(map[string]any{"platform": "x", "promote_on": "2026-12-06"}), true},
		{"an image that is not a web link", item(map[string]any{"platform": "x", "image_url": "ftp://example.com/a.png"}), true},
		{"a comment target that is not a link", item(map[string]any{"platform": "x", "comment_on": "that post"}), true},
		{"a message past the limit", item(map[string]any{"platform": "reddit", "message_text": long}), true},
		{"a YouTube visibility YouTube does not offer", item(map[string]any{"platform": "youtube", "extra": map[string]any{"Visibility": "friends"}}), true},
		{"a YouTube Short as a boolean", item(map[string]any{"platform": "youtube", "extra": map[string]any{"Short": true}}), true},
		{"data that is not an object", map[string]any{"profile": profile, "data": "post this"}, true},
		{"a thread position of 0", with("threadIndex", 0), true},
		{"a thread position as text", with("threadIndex", "1"), true},
		{"a thread position past a 32-bit integer", with("threadIndex", 2147483648), true},
		{"rules of engagement", with("rulesOfEngagement", map[string]any{"preset": "cautious"}), true},
		{"approved at the top level", with("approved", true), true},
		{"an unknown field", with("foo", "bar"), true},
		{"no profile", map[string]any{"data": map[string]any{"platform": "x"}}, true},
	}
	runContentItemExamples(t, schema, cases, openapi3.VisitAsRequest())
}

// Example merge bodies against ContentItemFieldsPayload.
func TestContentItemFieldsPayloadExamples(t *testing.T) {
	schema := contentItemSchema(t, "ContentItemFieldsPayload")
	cases := []contentItemExample{
		{"mark ready", map[string]any{"expectedFingerprint": "f1", "data": map[string]any{"approved": true}}, false},
		{"clear the time", map[string]any{"expectedFingerprint": "f1", "data": map[string]any{"promote_on": nil}}, false},
		{"remove an extra key", map[string]any{"expectedFingerprint": "f1", "data": map[string]any{"extra": map[string]any{"Notes": nil}}}, false},
		{"move to another profile and row", map[string]any{"expectedFingerprint": "f1", "profile": "p", "rowNumber": 7}, false},
		{"only the fingerprint", map[string]any{"expectedFingerprint": "f1"}, false},

		{"no fingerprint", map[string]any{"data": map[string]any{"approved": true}}, true},
		{"an empty fingerprint", map[string]any{"expectedFingerprint": "", "data": map[string]any{"approved": true}}, true},
		{"a value outside its type", map[string]any{"expectedFingerprint": "f1", "data": map[string]any{"approved": "true"}}, true},
		{"a thread field", map[string]any{"expectedFingerprint": "f1", "threadId": "0b4e7c2a-5d0e-4b8e-9f3e-1c2d3e4f5a6b"}, true},
		{"approved at the top level", map[string]any{"expectedFingerprint": "f1", "approved": true}, true},
	}
	runContentItemExamples(t, schema, cases, openapi3.VisitAsRequest())
}

// Example retract bodies against ContentItemRetractPayload.
func TestContentItemRetractPayloadExamples(t *testing.T) {
	schema := contentItemSchema(t, "ContentItemRetractPayload")
	cases := []contentItemExample{
		{"empty", map[string]any{}, false},
		{"a reason and a fingerprint", map[string]any{"reason": "Wrong date.", "expectedFingerprint": "f1"}, false},
		{"a reason past the limit", map[string]any{"reason": strings.Repeat("r", 501)}, true},
		{"anything that sets approval", map[string]any{"approved": true}, true},
	}
	runContentItemExamples(t, schema, cases, openapi3.VisitAsRequest())
}

// Example responses against ContentItem: the stored item carries the
// server-owned Approved? mirror in data and, after a retraction, its record.
func TestContentItemResponseExamples(t *testing.T) {
	schema := contentItemSchema(t, "ContentItem")
	base := func() map[string]any {
		return map[string]any{
			"id": "2f1d4c6e-8a0b-4c2d-9e1f-3a5b7c9d1e2f", "organizationId": "4b6d8f0a-2c4e-4f60-8a1b-3c5d7e9f1a2b",
			"profile": "6c7a5b9e-1f0e-4c33-9d39-2a1f5e0b7c11", "rowNumber": 3, "fingerprint": "abc",
			"createdAt": "2026-12-06T10:00:00Z", "updatedAt": "2026-12-06T10:00:00Z",
			"data":     map[string]any{"platform": "linkedin", "message_text": "M", "approved": false, "Approved?": false},
			"approved": false,
		}
	}
	retracted := base()
	retracted["retractedAt"] = "2026-12-06T11:00:00Z"
	retracted["retractedBy"] = "8d0f2b4c-6e8a-4c1e-9f3a-5b7d9f1b3d5f"
	retracted["retractedByClient"] = "claude-ai"
	retracted["retractionReason"] = "Wrong date."
	threaded := base()
	threaded["threadId"] = "0b4e7c2a-5d0e-4b8e-9f3e-1c2d3e4f5a6b"
	threaded["replyToId"] = "1c5f8d3b-6e1f-4c9f-8a4f-2d3e4f5a6b7c"
	threaded["threadIndex"] = 2
	cases := []contentItemExample{
		{"a stored item with the mirror", base(), false},
		{"a retracted item", retracted, false},
		{"an item that carries thread fields", threaded, false},
	}
	runContentItemExamples(t, schema, cases, openapi3.VisitAsResponse())
}

// updateContentItemFields merges and requires the fingerprint; retract is a
// destructive, idempotent state change under content:write that keeps the row
// and records who retracted it.
func TestContentItemFieldsAndRetractOperations(t *testing.T) {
	root := repoRootDir(t)
	dir := filepath.Join(root, contentItemDir)
	doc := loadOpenAPIDocument(t, filepath.Join(dir, "api.yml"))
	entity := loadOpenAPIDocument(t, filepath.Join(dir, "content_item.yaml"))

	fields := mustLookup(t, doc, "paths", "/api/content-items/{contentItemId}/fields", "put")
	if got := mustValue(mustLookup(t, fields, "requestBody", "content", "application/json", "schema"), "$ref"); got != "#/components/schemas/ContentItemFieldsPayload" {
		t.Errorf("updateContentItemFields body = %v, want ContentItemFieldsPayload", got)
	}
	if got := anyStrings(mustLookup(t, doc, "components", "schemas", "ContentItemFieldsPayload", "required")); !reflect.DeepEqual(got, []string{"expectedFingerprint"}) {
		t.Errorf("ContentItemFieldsPayload required = %v, want [expectedFingerprint]: a merge never applies over a write it did not read", got)
	}
	if got := mustLookup(t, fields, "x-mcp", "scope"); got != "content:write" {
		t.Errorf("updateContentItemFields scope = %v, want content:write", got)
	}
	for _, hint := range []string{"destructive", "idempotent", "openWorld"} {
		if _, has := mappingValue(mustLookup(t, fields, "x-mcp"), hint); has {
			t.Errorf("updateContentItemFields states %s; a PUT's defaults already fit", hint)
		}
	}

	retract := mustLookup(t, doc, "paths", "/api/content-items/{contentItemId}/retract", "post")
	if got := mustValue(mustLookup(t, retract, "requestBody", "content", "application/json", "schema"), "$ref"); got != "#/components/schemas/ContentItemRetractPayload" {
		t.Errorf("retractContentItem body = %v, want ContentItemRetractPayload", got)
	}
	mcp := mustLookup(t, retract, "x-mcp")
	if got := mustValue(mcp, "scope"); got != "content:write" {
		t.Errorf("retractContentItem scope = %v, want content:write (its keychain carries Retract Content Item)", got)
	}
	if got := mustValue(mcp, "destructive"); got != true {
		t.Errorf("retractContentItem destructive = %v, want true: it stops a post a person may want", got)
	}
	if got := mustValue(mcp, "idempotent"); got != true {
		t.Errorf("retractContentItem idempotent = %v, want true: retracting a retracted item changes nothing", got)
	}
	if got := fmt.Sprint(mustLookup(t, retract, "responses", "200", "content", "application/json", "schema", "$ref")); got != "#/components/schemas/ContentItem" {
		t.Errorf("retractContentItem 200 = %v, want the kept ContentItem", got)
	}
	desc := strings.Join(strings.Fields(fmt.Sprint(mustValue(retract, "description"))), " ")
	for _, phrase := range []string{"Retract Content Item", "approveRequest", "the row is not deleted"} {
		if !strings.Contains(desc, phrase) {
			t.Errorf("retractContentItem description must state %q", phrase)
		}
	}

	wantDB := map[string]string{"retractedAt": "retracted_at", "retractedBy": "retracted_by", "retractedByClient": "retracted_by_client", "retractionReason": "retraction_reason"}
	required := map[string]bool{}
	for _, r := range mustLookup(t, entity, "required").([]any) {
		required[fmt.Sprint(r)] = true
	}
	for name, column := range wantDB {
		if required[name] {
			t.Errorf("ContentItem.%s must stay optional: an item never retracted has none", name)
		}
		if got := mustLookup(t, entity, "properties", name, "x-oapi-codegen-extra-tags", "db"); got != column {
			t.Errorf("ContentItem.%s db tag = %v, want %s", name, got, column)
		}
		for _, payload := range []string{"ContentItemPayload", "ContentItemFieldsPayload", "ContentItemRetractPayload"} {
			if _, has := mappingValue(mustLookup(t, doc, "components", "schemas", payload, "properties"), name); has {
				t.Errorf("%s.%s must not be client-settable: the server records the retraction", payload, name)
			}
		}
	}
}
