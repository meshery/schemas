package validation

import (
	"os"
	"path/filepath"
	"reflect"
	"sort"
	"strings"
	"testing"
)

// Tenant transactional email: an organization registers templates
// (tenant_email_template) and its sending worker sends them
// (tenant_email_message). The prose form is docs/tenant-email-contract.md.
const (
	tenantEmailTemplateSpec = "schemas/constructs/v1beta3/tenant_email_template/api.yml"
	tenantEmailMessageSpec  = "schemas/constructs/v1beta3/tenant_email_message/api.yml"

	tenantEmailSendKeychainID = "30dbf0d9-4b55-45ed-b722-5ca23756d0c0"
	tenantEmailSendKeyID      = "0dedcdf5-dda3-4139-827f-3592eee72cb7"
)

// A realistic key: <slug>:<rowId>:<RFC3339 timestamp with micros and offset>,
// padded with a long row ID so it runs past 200 characters.
var longIdempotencyKey = "newsletter-confirm:" + strings.Repeat("0a1b2c3d-", 16) + "0a1b2c3d-4e5f-6789-abcd-ef0123456789:2026-12-04T08:15:30.123456+00:00"

func TestTenantEmailOperations(t *testing.T) {
	root := repoRootDir(t)
	want := []struct {
		spec, path, method, operationID string
		codes                           []string
	}{
		{tenantEmailTemplateSpec, "/api/orgs/{orgId}/email/templates", "get", "getTenantEmailTemplates", []string{"200", "400", "401", "403", "404", "500"}},
		{tenantEmailTemplateSpec, "/api/orgs/{orgId}/email/templates/{templateSlug}", "get", "getTenantEmailTemplate", []string{"200", "400", "401", "403", "404", "500"}},
		{tenantEmailTemplateSpec, "/api/orgs/{orgId}/email/templates/{templateSlug}", "put", "upsertTenantEmailTemplate", []string{"200", "201", "400", "401", "403", "404", "409", "413", "415", "500"}},
		{tenantEmailTemplateSpec, "/api/orgs/{orgId}/email/templates/{templateSlug}", "delete", "deleteTenantEmailTemplate", []string{"204", "400", "401", "403", "404", "500"}},
		{tenantEmailMessageSpec, "/api/orgs/{orgId}/email/messages", "post", "sendTenantEmailMessage", []string{"200", "201", "400", "401", "403", "404", "412", "413", "415", "429", "500", "503"}},
		{tenantEmailMessageSpec, "/api/orgs/{orgId}/email/messages/{emailMessageId}", "get", "getTenantEmailMessage", []string{"200", "400", "401", "403", "404", "500", "503"}},
	}
	for _, w := range want {
		doc := loadOpenAPIDocument(t, filepath.Join(root, w.spec))
		op := mustLookup(t, doc, "paths", w.path, w.method)
		if got := mustValue(op, "operationId"); got != w.operationID {
			t.Errorf("%s %s operationId = %v, want %s", w.method, w.path, got, w.operationID)
		}
		if _, ok := mappingValue(op, "x-mcp"); ok {
			t.Errorf("%s must not carry x-mcp: sending mail is deliberately not an AI tool, and template writes are administration", w.operationID)
		}
		if got, _ := mustValue(op, "x-internal").([]any); len(got) != 1 || got[0] != "cloud" {
			t.Errorf("%s x-internal = %v, want [cloud]", w.operationID, got)
		}
		responses := mustLookup(t, op, "responses")
		for _, code := range w.codes {
			if _, ok := mappingValue(responses, code); !ok {
				t.Errorf("%s must document a %s response", w.operationID, code)
			}
		}
		if w.operationID == "sendTenantEmailMessage" {
			// A repeated key is never an error: it answers 200 deduplicated.
			for _, code := range []string{"409", "422"} {
				if _, ok := mappingValue(responses, code); ok {
					t.Errorf("%s must not document %s: a repeated idempotencyKey answers 200 deduplicated", w.operationID, code)
				}
			}
		}
	}
}

// The send answers 200 and 201 with TenantEmailSendResult, which always
// carries messageId and status; the 429 declares a required Retry-After.
func TestTenantEmailSendResponseShapes(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), tenantEmailMessageSpec))
	responses := mustLookup(t, doc, "paths", "/api/orgs/{orgId}/email/messages", "post", "responses")
	for _, code := range []string{"200", "201"} {
		ref := mustValue(mustLookup(t, responses, code, "content", "application/json", "schema"), "$ref")
		if ref != "#/components/schemas/TenantEmailSendResult" {
			t.Errorf("%s response schema = %v, want TenantEmailSendResult", code, ref)
		}
	}
	msg := loadSpec(t, tenantEmailMessageSpec)
	result := schemaOf(t, msg, "TenantEmailSendResult")
	for _, name := range []string{"messageId", "status"} {
		found := false
		for _, r := range result.Required {
			found = found || r == name
		}
		if !found {
			t.Errorf("TenantEmailSendResult must require %s", name)
		}
	}
	if result.Properties["id"] != nil {
		t.Error("TenantEmailSendResult must not carry id: messageId is the record ID")
	}
	if result.Properties["smtpMessageId"] == nil {
		t.Error("TenantEmailSendResult must carry the optional smtpMessageId (the RFC 5322 header value)")
	}
	entity := schemaOf(t, msg, "TenantEmailMessage")
	if entity.Properties["messageId"] != nil || entity.Properties["smtpMessageId"] == nil {
		t.Error("TenantEmailMessage carries smtpMessageId and no messageId (its record ID is id)")
	}

	// The 429 is local (it names the send limits) and requires Retry-After.
	retry := mustLookup(t, doc, "components", "responses", "429", "headers", "Retry-After")
	if got := mustValue(retry, "required"); got != true {
		t.Errorf("429 Retry-After required = %v, want true", got)
	}
	desc, _ := mustValue(mustLookup(t, doc, "components", "responses", "429"), "description").(string)
	for _, scope := range []string{"org_minute", "org_day", "global_day", "recipient_10m", "recipient_day"} {
		if !strings.Contains(desc, scope) {
			t.Errorf("429 description must name the limit %s", scope)
		}
	}
}

// The wire contract names these three types for the writes and the send, so a
// body is never the entity, and a worker never supplies a server field.
func TestTenantEmailRequestShapes(t *testing.T) {
	tpl := loadSpec(t, tenantEmailTemplateSpec)
	msg := loadSpec(t, tenantEmailMessageSpec)

	payload := schemaOf(t, tpl, "TenantEmailTemplatePayload")
	for _, forbidden := range []string{"id", "organizationId", "slug", "createdAt", "updatedAt", "deletedAt"} {
		if payload.Properties[forbidden] != nil {
			t.Errorf("TenantEmailTemplatePayload must not carry %s: the slug is the path's, the rest are server-owned", forbidden)
		}
	}
	checkCases(t, payload, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"minimal", map[string]any{"category": "transactional", "subject": "{{subject}}", "htmlBody": "<p>x</p>", "variables": []any{}}, false},
		{"full", map[string]any{
			"category": "confirmation", "subject": "s", "htmlBody": "<p>x</p>", "textBody": "x", "listUnsubscribePost": true,
			"variables": []any{map[string]any{"name": "confirmUrl", "required": true, "maxLength": 512}},
		}, false},
		{"slug in the body", map[string]any{"slug": "a", "category": "transactional", "subject": "s", "htmlBody": "x", "variables": []any{}}, true},
		{"unknown category", map[string]any{"category": "marketing", "subject": "s", "htmlBody": "x", "variables": []any{}}, true},
		{"variables missing", map[string]any{"category": "transactional", "subject": "s", "htmlBody": "x"}, true},
		{"variable name starts with a digit", map[string]any{"category": "transactional", "subject": "s", "htmlBody": "x", "variables": []any{map[string]any{"name": "1a", "maxLength": 1}}}, true},
		{"variable without maxLength", map[string]any{"category": "transactional", "subject": "s", "htmlBody": "x", "variables": []any{map[string]any{"name": "a"}}}, true},
		{"variable maxLength too large", map[string]any{"category": "transactional", "subject": "s", "htmlBody": "x", "variables": []any{map[string]any{"name": "a", "maxLength": 2049}}}, true},
		{"empty subject", map[string]any{"category": "transactional", "subject": "", "htmlBody": "x", "variables": []any{}}, true},
	})

	send := schemaOf(t, msg, "TenantEmailSendRequest")
	checkCases(t, send, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"minimal", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": "k-1"}, false},
		{"with variables", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": "k-1", "variables": map[string]any{"a": "b"}}, false},
		{"missing idempotencyKey", map[string]any{"templateSlug": "welcome", "to": "a@example.com"}, true},
		{"realistic 200+ character key", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": longIdempotencyKey}, false},
		{"255 character key", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": strings.Repeat("k", 255)}, false},
		{"256 character key", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": strings.Repeat("k", 256)}, true},
		{"254 character address", map[string]any{"templateSlug": "welcome", "to": strings.Repeat("a", 242) + "@example.com", "idempotencyKey": "k"}, false},
		{"255 character address", map[string]any{"templateSlug": "welcome", "to": strings.Repeat("a", 243) + "@example.com", "idempotencyKey": "k"}, true},
		{"idempotencyKey with a space", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": "a b"}, true},
		{"to is a list", map[string]any{"templateSlug": "welcome", "to": []any{"a@example.com"}, "idempotencyKey": "k"}, true},
		{"variable value is not a string", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": "k", "variables": map[string]any{"a": 1}}, true},
		{"variable value too long", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": "k", "variables": map[string]any{"a": strings.Repeat("x", 2049)}}, true},
		{"slug is not a slug", map[string]any{"templateSlug": "Welcome", "to": "a@example.com", "idempotencyKey": "k"}, true},
		{"a server field", map[string]any{"templateSlug": "welcome", "to": "a@example.com", "idempotencyKey": "k", "organizationId": sampleUUID}, true},
	})
}

// A send answers sent, suppressed, failed, unknown or deduplicated. There is
// no queued: delivery is synchronous, so nothing would emit it. unknown is
// the relay-went-silent outcome: it holds its key and is never re-sent.
func TestTenantEmailStatusEnums(t *testing.T) {
	msg := loadSpec(t, tenantEmailMessageSpec)
	enum := func(name string) []string {
		var out []string
		for _, v := range schemaOf(t, msg, name).Enum {
			out = append(out, v.(string))
		}
		return out
	}
	for name, want := range map[string][]string{
		"TenantEmailSendStatus":    {"sent", "suppressed", "failed", "unknown", "deduplicated"},
		"TenantEmailMessageStatus": {"sending", "sent", "suppressed", "failed", "unknown"},
		"TenantEmailRoute":         {"organization", "provider", "provider_fallback"},
	} {
		if got := enum(name); !reflect.DeepEqual(got, want) {
			t.Errorf("%s = %v, want %v", name, got, want)
		}
	}

	result := schemaOf(t, msg, "TenantEmailSendResult")
	origin := result.Properties["originalStatus"]
	if origin == nil {
		t.Fatal("TenantEmailSendResult has no originalStatus")
	}
	var originEnum []string
	for _, v := range origin.Value.Enum {
		originEnum = append(originEnum, v.(string))
	}
	if !reflect.DeepEqual(originEnum, []string{"sent", "suppressed", "unknown", "sending"}) {
		t.Errorf("originalStatus = %v, want [sent suppressed unknown sending]: a failed send releases its key, so it is never replayed", originEnum)
	}
	checkCases(t, result, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"sent", map[string]any{"messageId": sampleUUID, "status": "sent", "route": "organization", "smtpMessageId": "m@example.com", "serverReply": "250 ok", "createdAt": "2026-12-04T00:00:00Z"}, false},
		{"suppressed has a messageId", map[string]any{"messageId": sampleUUID, "status": "suppressed", "createdAt": "2026-12-04T00:00:00Z"}, false},
		{"unknown", map[string]any{"messageId": sampleUUID, "status": "unknown", "createdAt": "2026-12-04T00:00:00Z"}, false},
		{"deduplicated", map[string]any{"messageId": sampleUUID, "status": "deduplicated", "originalStatus": "sent", "createdAt": "2026-12-04T00:00:00Z"}, false},
		{"deduplicated of an in-flight send", map[string]any{"messageId": sampleUUID, "status": "deduplicated", "originalStatus": "sending", "createdAt": "2026-12-04T00:00:00Z"}, false},
		{"deduplicated of an unknown send", map[string]any{"messageId": sampleUUID, "status": "deduplicated", "originalStatus": "unknown", "createdAt": "2026-12-04T00:00:00Z"}, false},
		{"originalStatus failed", map[string]any{"messageId": sampleUUID, "status": "deduplicated", "originalStatus": "failed", "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"messageId missing", map[string]any{"status": "sent", "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"status missing", map[string]any{"messageId": sampleUUID, "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"id is not a field", map[string]any{"messageId": sampleUUID, "id": sampleUUID, "status": "sent", "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"queued is not a status", map[string]any{"messageId": sampleUUID, "status": "queued", "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"serverReply too long", map[string]any{"messageId": sampleUUID, "status": "sent", "serverReply": strings.Repeat("a", 201), "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"serverReply with a control character", map[string]any{"messageId": sampleUUID, "status": "sent", "serverReply": "250 ok\r\nqueued", "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"serverReply with a non-ASCII character", map[string]any{"messageId": sampleUUID, "status": "sent", "serverReply": "250 ok \u00e9", "createdAt": "2026-12-04T00:00:00Z"}, true},
		{"carries the recipient", map[string]any{"messageId": sampleUUID, "status": "sent", "to": "a@example.com", "createdAt": "2026-12-04T00:00:00Z"}, true},
	})
}

// failureReason is the set of outcomes a failed send can produce: the
// organization mail-relay test outcomes a failed delivery can carry, plus
// relay_required and dropped. The literals must equal the test result's.
func TestTenantEmailFailureReasonMatchesRelayTestOutcomes(t *testing.T) {
	root := repoRootDir(t)
	smtp := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta1/organization_smtp/api.yml"))
	outcomes, _ := mustLookup(t, smtp, "components", "schemas", "OrganizationSmtpTestResult", "properties", "outcome", "enum").([]any)
	var want []string
	for _, o := range outcomes {
		if o != "delivered" {
			want = append(want, o.(string))
		}
	}
	want = append(want, "relay_required", "dropped")

	msg := loadSpec(t, tenantEmailMessageSpec)
	var got []string
	for _, v := range schemaOf(t, msg, "TenantEmailFailureReason").Enum {
		got = append(got, v.(string))
	}
	sort.Strings(got)
	sort.Strings(want)
	if !reflect.DeepEqual(got, want) {
		t.Errorf("TenantEmailFailureReason = %v, want the relay test outcomes but delivered, plus relay_required and dropped = %v", got, want)
	}
}

// The record is the read model of a send and holds no recipient, no variable
// value, no subject, no body and no idempotency key.
func TestTenantEmailMessageHoldsNoContent(t *testing.T) {
	msg := loadSpec(t, tenantEmailMessageSpec)
	entity := schemaOf(t, msg, "TenantEmailMessage")
	for _, forbidden := range []string{"to", "recipient", "recipientHash", "variables", "subject", "htmlBody", "textBody", "idempotencyKey", "requestHash"} {
		if entity.Properties[forbidden] != nil {
			t.Errorf("TenantEmailMessage must not carry %s", forbidden)
		}
	}
	checkCases(t, entity, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"sent", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "templateSlug": "welcome", "status": "sent", "route": "provider_fallback", "smtpMessageId": "m@example.com", "serverReply": "250 ok", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, false},
		{"failed", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "templateSlug": "welcome", "status": "failed", "failureReason": "relay_rejected_recipient", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, false},
		{"unknown outcome", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "templateSlug": "welcome", "status": "unknown", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, false},
		{"in flight", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "templateSlug": "welcome", "status": "sending", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, false},
		{"serverReply with a control character", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "templateSlug": "welcome", "status": "sent", "serverReply": "250 ok\nqueued", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, true},
		{"serverReply with a non-ASCII character", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "templateSlug": "welcome", "status": "sent", "serverReply": "250 ok \u00e9", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, true},
		{"unknown failure reason", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "templateSlug": "welcome", "status": "failed", "failureReason": "boom", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, true},
		{"missing templateSlug", map[string]any{"id": sampleUUID, "organizationId": sampleUUID2, "status": "sent", "createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z"}, true},
	})
}

// A confirmation template is the only one with a body rule; the
// transactional one has none, and nothing restricts either to a previously
// verified recipient.
func TestTenantEmailTemplateEntity(t *testing.T) {
	tpl := loadSpec(t, tenantEmailTemplateSpec)
	entity := schemaOf(t, tpl, "TenantEmailTemplate")
	base := map[string]any{
		"id": sampleUUID, "organizationId": sampleUUID2, "slug": "order-update", "category": "transactional",
		"subject": "{{subject}}", "htmlBody": "<p>x</p>", "variables": []any{}, "listUnsubscribePost": false,
		"createdAt": "2026-12-04T00:00:00Z", "updatedAt": "2026-12-04T00:00:00Z",
	}
	checkCases(t, entity, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"transactional", base, false},
		{"confirmation", withFields(base, map[string]any{"category": "confirmation"}), false},
		{"slug with an underscore", withFields(base, map[string]any{"slug": "a_b"}), true},
		{"slug ending in a hyphen", withFields(base, map[string]any{"slug": "ab-"}), true},
		{"more than 50 variables", withFields(base, map[string]any{"variables": manyVariables(51)}), true},
		{"50 variables", withFields(base, map[string]any{"variables": manyVariables(50)}), false},
		{"listUnsubscribePost is required", withoutField(base, "listUnsubscribePost"), true},
		{"unknown field", withFields(base, map[string]any{"to": "a@example.com"}), true},
	})
	if def := entity.Properties["listUnsubscribePost"]; def == nil || def.Value.Default != false {
		t.Error("listUnsubscribePost must default to false: List-Unsubscribe-Post is opt-in")
	}
}

// The page declares every field required and refuses extras, like the other
// v1beta3 pages; variables is the named list type with a hand-written driver.
func TestTenantEmailTemplatePageShape(t *testing.T) {
	tpl := loadSpec(t, tenantEmailTemplateSpec)
	page := schemaOf(t, tpl, "TenantEmailTemplatePage")
	want := []string{"page", "pageSize", "totalCount", "templates"}
	got := append([]string{}, page.Required...)
	sort.Strings(got)
	sorted := append([]string{}, want...)
	sort.Strings(sorted)
	if !reflect.DeepEqual(got, sorted) {
		t.Errorf("TenantEmailTemplatePage required = %v, want %v", got, want)
	}
	checkCases(t, page, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"empty page", map[string]any{"page": 0, "pageSize": 10, "totalCount": 0, "templates": []any{}}, false},
		{"templates missing", map[string]any{"page": 0, "pageSize": 10, "totalCount": 0}, true},
		{"unknown field", map[string]any{"page": 0, "pageSize": 10, "totalCount": 0, "templates": []any{}, "extra": 1}, true},
	})
}

func manyVariables(n int) []any {
	out := make([]any, n)
	for i := range out {
		out[i] = map[string]any{"name": "v", "maxLength": 1}
	}
	return out
}

func withoutField(base map[string]any, name string) map[string]any {
	out := map[string]any{}
	for k, v := range base {
		if k != name {
			out[k] = v
		}
	}
	return out
}

// Token.organizationId binds a keychain-scoped token to one organization; it
// is optional and read-only on the entity.
func TestTokenOrganizationBinding(t *testing.T) {
	// The loader drops siblings of $ref (readOnly, tags), so read the raw entity.
	raw := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/token/token.yaml"))
	prop := mustLookup(t, raw, "properties", "organizationId")
	if got := mustValue(prop, "readOnly"); got != true {
		t.Errorf("Token.organizationId readOnly = %v, want true: it is set only at creation", got)
	}
	if got := mustValue(mustLookup(t, prop, "x-oapi-codegen-extra-tags"), "db"); got != "organization_id" {
		t.Errorf("Token.organizationId db tag = %v, want organization_id", got)
	}
	required, _ := mustLookup(t, raw, "required").([]any)
	for _, r := range required {
		if r == "organizationId" {
			t.Error("organizationId must be optional so an unbound token stays valid")
		}
	}
	doc := loadSpec(t, tokenSpec)
	for _, r := range schemaOf(t, doc, "TokenCreatePayload").Required {
		t.Errorf("TokenCreatePayload.%s must be optional", r)
	}
}

// The send key and its keychain are pinned like the OAuth scope grants: a
// refresh of the sheet that renames or re-IDs them would change what a worker
// token can do without another check failing. Organization Admin and Provider
// Admin hold the key; nobody else, and not an anonymous role.
func TestTenantEmailPermissionRows(t *testing.T) {
	keys, keychains := readPermissionsCSV(t, repoRootDir(t))
	if got := strings.TrimSpace(keychains["Tenant Transactional Email"]); got != tenantEmailSendKeychainID {
		t.Errorf("keychain Tenant Transactional Email ID = %q, pinned %s", got, tenantEmailSendKeychainID)
	}
	row, ok := keys["IdentityAccessManagementSendTenantTransactionalEmail"]
	if !ok {
		t.Fatal("key IdentityAccessManagementSendTenantTransactionalEmail is missing from build/permissions.csv")
	}
	if strings.TrimSpace(row.id) != tenantEmailSendKeyID {
		t.Errorf("send key ID = %s, pinned %s", row.id, tenantEmailSendKeyID)
	}
	if row.keychain != "Tenant Transactional Email" {
		t.Errorf("send key keychain = %q, want Tenant Transactional Email", row.keychain)
	}
	// Columns 22 and 23 are Org Admin and Provider Admin.
	if !reflect.DeepEqual(row.rolesCols, []int{22, 23}) {
		t.Errorf("send key role columns = %v, want [22 23] (Org Admin, Provider Admin)", row.rolesCols)
	}
	// The keychain holds only that key, so a scoped token carries nothing else.
	for name, other := range keys {
		if other.keychain == "Tenant Transactional Email" && name != "IdentityAccessManagementSendTenantTransactionalEmail" {
			t.Errorf("key %s is in the Tenant Transactional Email keychain; it must hold only the send key", name)
		}
	}
}

// The constructs are generic: no en or em dash belongs in them, and the walk
// must find the files (a renamed directory fails instead of passing on none).
// A tenant or product name denylist is kept out of the repo on purpose.
func TestTenantEmailFilesAreGeneric(t *testing.T) {
	root := repoRootDir(t)
	var files []string
	for _, dir := range []string{"tenant_email_template", "tenant_email_message"} {
		err := filepath.Walk(filepath.Join(root, "schemas/constructs/v1beta3", dir), func(p string, info os.FileInfo, err error) error {
			if err != nil {
				return err
			}
			if !info.IsDir() {
				files = append(files, p)
			}
			return nil
		})
		if err != nil {
			t.Fatalf("walk %s: %v", dir, err)
		}
	}
	if len(files) == 0 {
		t.Fatal("no tenant email construct files found")
	}
	files = append(files, filepath.Join(root, "docs/tenant-email-contract.md"))
	for _, f := range files {
		data, err := os.ReadFile(f)
		if err != nil {
			t.Errorf("read %s: %v", f, err)
			continue
		}
		if strings.ContainsAny(string(data), "\u2013\u2014") {
			t.Errorf("%s contains an en or em dash; use a hyphen", f)
		}
	}
}
