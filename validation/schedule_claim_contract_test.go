package validation

import (
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"strings"
	"testing"

	"gopkg.in/yaml.v3"
)

const (
	claimV1beta3Spec    = "schemas/constructs/v1beta3/claim/api.yml"
	claimV1beta3Entity  = "schemas/constructs/v1beta3/claim/claim.yaml"
	scheduleV1beta3Spec = "schemas/constructs/v1beta3/schedule/api.yml"
	scheduleV1beta3Ent  = "schemas/constructs/v1beta3/schedule/schedule.yaml"
)

func loadYAMLMap(t *testing.T, rel string) map[string]any {
	t.Helper()
	raw, err := os.ReadFile(filepath.Join(repoRootDir(t), rel))
	if err != nil {
		t.Fatalf("read %s: %v", rel, err)
	}
	var out map[string]any
	if err := yaml.Unmarshal(raw, &out); err != nil {
		t.Fatalf("parse %s: %v", rel, err)
	}
	return out
}

// A claim is a generic, standalone construct: it names the resource it holds
// by type and ID, so any construct can be claimed.
func TestClaimContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), claimV1beta3Spec))
	ops := []struct{ path, method, operationID string }{
		{"/api/claims", "get", "listClaims"},
		{"/api/claims", "post", "createClaim"},
		{"/api/claims/{claimId}", "get", "getClaim"},
		{"/api/claims/{claimId}/renew", "post", "renewClaim"},
		{"/api/claims/{claimId}/release", "post", "releaseClaim"},
	}
	for _, op := range ops {
		operation := mustLookup(t, doc, "paths", op.path, op.method)
		if got := mustValue(operation, "operationId"); got != op.operationID {
			t.Errorf("%s %s operationId = %v, want %q", op.method, op.path, got, op.operationID)
		}
	}
	for _, p := range []string{"/api/claims", "/api/claims/{claimId}/renew", "/api/claims/{claimId}/release"} {
		if _, ok := mappingValue(mustLookup(t, doc, "paths", p, "post", "responses"), "409"); !ok {
			t.Errorf("POST %s must answer 409 when another claimant holds the claim", p)
		}
	}

	entity := loadYAMLMap(t, claimV1beta3Entity)
	props := entity["properties"].(map[string]any)
	for _, name := range []string{"resourceType", "resourceId", "claimantConnectionId", "claimantUserId", "claimedAt", "expiresAt", "status"} {
		if _, ok := props[name]; !ok {
			t.Errorf("Claim must carry %q", name)
		}
	}
	if got := sequenceStrings(props["status"].(map[string]any)["enum"]); !reflect.DeepEqual(got, []string{"active", "released", "expired"}) {
		t.Errorf("Claim status enum = %v", got)
	}
}

// A schedule is a job. It is claimed through the generic claim at
// /api/claims; the schedule contract's only claim route is the create-and-claim
// one, and it carries its live claim as a read-only view.
func TestScheduleClaimContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	ops := []struct{ path, method, operationID string }{
		{"/api/schedules", "get", "listSchedules"},
		{"/api/schedules", "post", "createSchedule"},
		{"/api/schedules/{scheduleId}", "get", "getScheduleById"},
		{"/api/schedules/{scheduleId}", "put", "updateSchedule"},
		{"/api/schedules/{scheduleId}", "delete", "deleteScheduleById"},
		{"/api/workspaces/{workspaceId}/schedules", "get", "getSchedulesOfWorkspace"},
		{"/api/workspaces/{workspaceId}/schedules/{scheduleId}", "post", "assignScheduleToWorkspace"},
		{"/api/workspaces/{workspaceId}/schedules/{scheduleId}", "delete", "unassignScheduleFromWorkspace"},
	}
	for _, op := range ops {
		operation := mustLookup(t, doc, "paths", op.path, op.method)
		if got := mustValue(operation, "operationId"); got != op.operationID {
			t.Errorf("%s %s operationId = %v, want %q", op.method, op.path, got, op.operationID)
		}
		if got := sequenceStrings(mustValue(operation, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
			t.Errorf("%s x-internal = %v, want [cloud]", op.operationID, got)
		}
	}
	paths := mustValue(doc, "paths").(map[string]any)
	for path := range paths {
		// Schedules are claimed at /api/claims; the one other route creates
		// and claims in a single transaction (TestCreateScheduleClaimContract).
		if strings.Contains(path, "/claim") && path != "/api/schedules/claims" {
			t.Errorf("schedule contract must not define its own claim route: %s", path)
		}
		// Status never goes in a path: pause and resume are fields, not routes.
		if strings.HasSuffix(path, "/pause") || strings.HasSuffix(path, "/resume") {
			t.Errorf("schedule contract must not route pause state: %s", path)
		}
	}
	schemas := mustLookup(t, doc, "components", "schemas").(map[string]any)
	for _, gone := range []string{"ScheduleClaimRequest", "ScheduleTargetedClaimRequest", "ScheduleClaimReleaseRequest"} {
		if _, has := schemas[gone]; has {
			t.Errorf("schedule contract must not define %s; claims use the claim construct", gone)
		}
	}

	// Optimistic concurrency: GET answers an ETag, PUT honours If-Match with 412.
	if _, ok := mappingValue(mustLookup(t, doc, "paths", "/api/schedules/{scheduleId}", "get", "responses", "200", "headers"), "ETag"); !ok {
		t.Errorf("getScheduleById must answer an ETag header")
	}
	if _, ok := mappingValue(mustLookup(t, doc, "paths", "/api/schedules/{scheduleId}", "put", "responses"), "412"); !ok {
		t.Errorf("updateSchedule must answer 412 when If-Match is stale")
	}
	if got := mustLookup(t, doc, "components", "parameters", "ifMatch", "name"); got != "If-Match" {
		t.Errorf("ifMatch parameter name = %v", got)
	}
	link := mustLookup(t, doc, "paths", "/api/workspaces/{workspaceId}/schedules/{scheduleId}").(map[string]any)
	if _, ok := mappingValue(mustLookup(t, link, "post", "responses"), "400"); !ok {
		t.Errorf("assignScheduleToWorkspace must answer 400")
	}
	if _, ok := mappingValue(mustLookup(t, link, "delete", "responses"), "204"); !ok {
		t.Errorf("unassignScheduleFromWorkspace must answer 204")
	}

	// The status enum is declared once and referenced everywhere.
	want := []string{"pending", "scheduled", "assigned", "claimed", "running", "retrying", "completed", "failed", "cancelled"}
	if got := sequenceStrings(mustLookup(t, doc, "components", "schemas", "ScheduleStatus", "enum")); !reflect.DeepEqual(got, want) {
		t.Errorf("ScheduleStatus enum = %v, want %v", got, want)
	}
	if got := mustLookup(t, doc, "components", "parameters", "statusQuery", "schema", "$ref"); got != "#/components/schemas/ScheduleStatus" {
		t.Errorf("statusQuery schema = %v, want the ScheduleStatus ref", got)
	}

	entity := loadYAMLMap(t, scheduleV1beta3Ent)
	props := entity["properties"].(map[string]any)
	if got := props["status"].(map[string]any)["$ref"]; got != "./api.yml#/components/schemas/ScheduleStatus" {
		t.Errorf("Schedule.status = %v, want the ScheduleStatus ref", got)
	}
	claim := props["claim"].(map[string]any)
	if got := claim["$ref"]; got != "../claim/api.yml#/components/schemas/Claim" {
		t.Errorf("Schedule.claim = %v, want the claim construct", got)
	}
	for _, name := range []string{"id", "organizationId", "createdBy", "claim", "pausedAt", "pausedBy", "lastRunAt", "lastError", "createdAt", "updatedAt", "deletedAt"} {
		if ro, _ := props[name].(map[string]any)["readOnly"].(bool); !ro {
			t.Errorf("Schedule.%s is server-managed and must be readOnly", name)
		}
	}
	for name, max := range map[string]int{"lastError": 5000, "pauseReason": 1000} {
		if got := props[name].(map[string]any)["maxLength"]; got != max {
			t.Errorf("Schedule.%s maxLength = %v, want %d", name, got, max)
		}
	}
	if got := props["pausedBy"].(map[string]any)["$ref"]; got != "../../v1beta2/core/api.yml#/components/schemas/Uuid" {
		t.Errorf("Schedule.pausedBy = %v, want a user ID", got)
	}
	for _, name := range []string{"createdBy", "timezone", "targetType", "targetId", "recurrence"} {
		if _, ok := props[name]; !ok {
			t.Errorf("Schedule must carry %q", name)
		}
	}
	// The legacy next_run and last_run columns carry the run times.
	for name, col := range map[string]string{"nextRunAt": "next_run", "lastRunAt": "last_run", "createdBy": "owner"} {
		if got := props[name].(map[string]any)["x-oapi-codegen-extra-tags"].(map[string]any)["db"]; got != col {
			t.Errorf("Schedule.%s db = %v, want %q", name, got, col)
		}
	}

	payload := mustLookup(t, doc, "components", "schemas", "SchedulePayload").(map[string]any)
	if got := payload["additionalProperties"]; got != false {
		t.Errorf("SchedulePayload additionalProperties = %v, want false", got)
	}
	payloadProps := payload["properties"].(map[string]any)
	for _, name := range []string{"paused", "pauseReason", "nextRunAt", "retryCount", "timezone", "targetType", "targetId"} {
		if _, has := payloadProps[name]; !has {
			t.Errorf("SchedulePayload must carry client-settable %q", name)
		}
	}
	for _, name := range []string{"claim", "pausedAt", "pausedBy", "lastRunAt", "lastError", "organizationId", "createdBy"} {
		if _, has := payloadProps[name]; has {
			t.Errorf("SchedulePayload must not carry server-managed %q", name)
		}
	}
	for name, def := range map[string]any{"enabled": true, "maxRetries": 0, "retryDelayMinutes": 0} {
		if got := payloadProps[name].(map[string]any)["default"]; got != def {
			t.Errorf("SchedulePayload.%s default = %v, want %v", name, got, def)
		}
	}
}

// The recurrence grammar is defined, so every client and server agrees on
// which values repeat and how.
func TestScheduleRecurrenceGrammar(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	pattern, _ := mustLookup(t, doc, "components", "schemas", "ScheduleRecurrence", "pattern").(string)
	re := regexp.MustCompile(pattern)
	for _, ok := range []string{"", "once", "none", "hourly", "daily", "weekdays", "weekly", "monthly", "every:1", "every:1440"} {
		if !re.MatchString(ok) {
			t.Errorf("recurrence %q must be accepted", ok)
		}
	}
	for _, bad := range []string{"every:0", "every:", "every:5m", "Daily", "weekday", "0 * * * *", "yearly", "every:-1"} {
		if re.MatchString(bad) {
			t.Errorf("recurrence %q must be refused", bad)
		}
	}
}

// Schedule visibility is client-settable with default public, persisted via db: visibility.
func TestScheduleVisibility(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	wantEnum := []string{"public", "org", "private"}
	if got := sequenceStrings(mustLookup(t, doc, "components", "schemas", "ScheduleVisibility", "enum")); !reflect.DeepEqual(got, wantEnum) {
		t.Errorf("ScheduleVisibility enum = %v, want %v", got, wantEnum)
	}

	entity := loadYAMLMap(t, scheduleV1beta3Ent)
	props := entity["properties"].(map[string]any)
	vis := props["visibility"].(map[string]any)
	if got := vis["$ref"]; got != "./api.yml#/components/schemas/ScheduleVisibility" {
		t.Errorf("Schedule.visibility $ref = %v, want ScheduleVisibility ref", got)
	}
	if got := vis["default"]; got != "public" {
		t.Errorf("Schedule.visibility default = %v, want public", got)
	}
	if got := vis["x-oapi-codegen-extra-tags"].(map[string]any)["db"]; got != "visibility" {
		t.Errorf("Schedule.visibility db tag = %v, want visibility", got)
	}
	req := sequenceStrings(entity["required"])
	foundReq := false
	for _, r := range req {
		if r == "visibility" {
			foundReq = true
			break
		}
	}
	if !foundReq {
		t.Errorf("Schedule.visibility must be in required list")
	}

	payload := mustLookup(t, doc, "components", "schemas", "SchedulePayload").(map[string]any)
	payloadProps := payload["properties"].(map[string]any)
	payloadVis, ok := payloadProps["visibility"].(map[string]any)
	if !ok {
		t.Fatalf("SchedulePayload must carry visibility")
	}
	if got := payloadVis["$ref"]; got != "#/components/schemas/ScheduleVisibility" {
		t.Errorf("SchedulePayload.visibility $ref = %v, want #/components/schemas/ScheduleVisibility", got)
	}
	for _, reqName := range sequenceStrings(payload["required"]) {
		if reqName == "visibility" {
			t.Errorf("SchedulePayload must not require visibility (clients must be able to omit it on create/update)")
		}
	}
}

// Public activity-feed endpoint and response schema contract.
func TestPublicActivityFeed(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	op := mustLookup(t, doc, "paths", "/api/public/activity-feed", "get")
	if got := mustValue(op, "operationId"); got != "getPublicActivityFeed" {
		t.Errorf("getPublicActivityFeed operationId = %v, want getPublicActivityFeed", got)
	}
	if got := sequenceStrings(mustValue(op, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
		t.Errorf("getPublicActivityFeed x-internal = %v, want [cloud]", got)
	}
	// Route is unauthenticated: security requirement is empty list
	sec, ok := op.(map[string]any)["security"]
	secList, isList := sec.([]any)
	if !ok || !isList || len(secList) != 0 {
		t.Errorf("getPublicActivityFeed must have empty security requirement (unauthenticated)")
	}

	// Parameter contract: page (min 1, default 1) and pageSize (min 1, max 50, default 20)
	params, ok := op.(map[string]any)["parameters"].([]any)
	if !ok || len(params) < 2 {
		t.Fatalf("getPublicActivityFeed must declare query parameters")
	}
	var foundPage, foundPageSize bool
	for _, pAny := range params {
		p, isMap := pAny.(map[string]any)
		if !isMap {
			continue
		}
		name, _ := p["name"].(string)
		schema, _ := p["schema"].(map[string]any)
		switch name {
		case "page":
			foundPage = true
			if schema["minimum"] != 1 {
				t.Errorf("page parameter minimum = %v, want 1", schema["minimum"])
			}
			if schema["default"] != 1 {
				t.Errorf("page parameter default = %v, want 1", schema["default"])
			}
		case "pageSize":
			foundPageSize = true
			if schema["minimum"] != 1 {
				t.Errorf("pageSize parameter minimum = %v, want 1", schema["minimum"])
			}
			if schema["maximum"] != 50 {
				t.Errorf("pageSize parameter maximum = %v, want 50", schema["maximum"])
			}
			if schema["default"] != 20 {
				t.Errorf("pageSize parameter default = %v, want 20", schema["default"])
			}
		}
	}
	if !foundPage {
		t.Errorf("getPublicActivityFeed missing page parameter")
	}
	if !foundPageSize {
		t.Errorf("getPublicActivityFeed missing pageSize parameter")
	}

	resp200 := mustLookup(t, op, "responses", "200")
	schemaRef := mustLookup(t, resp200, "content", "application/json", "schema", "$ref")
	if schemaRef != "#/components/schemas/PublicActivityFeedPage" && schemaRef != "#/components/schemas/PublicActivityFeed" {
		t.Errorf("200 schema ref = %v, want PublicActivityFeedPage", schemaRef)
	}

	if _, ok := mappingValue(mustLookup(t, resp200, "headers"), "Cache-Control"); !ok {
		t.Errorf("getPublicActivityFeed must include Cache-Control header")
	}

	item := mustLookup(t, doc, "components", "schemas", "PublicActivityFeedItem").(map[string]any)
	if got := item["additionalProperties"]; got != false {
		t.Errorf("PublicActivityFeedItem additionalProperties = %v, want false", got)
	}
	itemProps := item["properties"].(map[string]any)
	required := make(map[string]bool)
	for _, name := range sequenceStrings(item["required"]) {
		required[name] = true
	}
	for _, req := range []string{"userId", "platform", "roleResult", "completedAt", "visibility"} {
		if _, ok := itemProps[req]; !ok {
			t.Errorf("PublicActivityFeedItem must contain %s", req)
		}
		if !required[req] {
			t.Errorf("PublicActivityFeedItem must require %s", req)
		}
	}

	visProp, ok := itemProps["visibility"].(map[string]any)
	if !ok {
		t.Fatalf("PublicActivityFeedItem must declare visibility property")
	}
	visEnum := sequenceStrings(visProp["enum"])
	if !reflect.DeepEqual(visEnum, []string{"public"}) {
		t.Errorf("PublicActivityFeedItem.visibility enum = %v, want [public]", visEnum)
	}

	pageSchema := mustLookup(t, doc, "components", "schemas", "PublicActivityFeedPage").(map[string]any)
	pageProps := pageSchema["properties"].(map[string]any)
	pageNumProp := pageProps["page"].(map[string]any)
	if pageNumProp["minimum"] != 1 {
		t.Errorf("PublicActivityFeedPage.page minimum = %v, want 1", pageNumProp["minimum"])
	}

	for _, opt := range []string{"displayName", "avatarUrl", "organizationName", "publicProfileUrl"} {
		if _, ok := itemProps[opt]; !ok {
			t.Errorf("PublicActivityFeedItem must contain %s", opt)
		}
	}
	for _, banned := range []string{"email", "emails", "mail", "firstName", "lastName", "password", "token"} {
		if _, has := itemProps[banned]; has {
			t.Errorf("PublicActivityFeedItem must NEVER expose %s", banned)
		}
	}
}

// createScheduleClaim records and holds a schedule in one call: its body is the
// createSchedule body plus the createClaim holder, and its answer is the
// schedule and the claim.
func TestCreateScheduleClaimContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	op := mustLookup(t, doc, "paths", "/api/schedules/claims", "post")
	if got := mustValue(op, "operationId"); got != "createScheduleClaim" {
		t.Fatalf("operationId = %v, want createScheduleClaim", got)
	}
	if got := sequenceStrings(mustValue(op, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
		t.Errorf("x-internal = %v, want [cloud]", got)
	}
	responses := mustLookup(t, doc, "paths", "/api/schedules/claims", "post", "responses")
	for _, code := range []string{"201", "400", "401", "403", "404", "409", "422", "429", "500"} {
		if _, ok := mappingValue(responses, code); !ok {
			t.Errorf("createScheduleClaim must answer %s", code)
		}
	}
	for _, never := range []string{"200", "412"} {
		if _, ok := mappingValue(responses, never); ok {
			t.Errorf("createScheduleClaim never answers %s: the schedule is new, so no replay and no precondition", never)
		}
	}
	if got := mustLookup(t, doc, "paths", "/api/schedules/claims", "post", "requestBody", "content", "application/json", "schema", "$ref"); got != "#/components/schemas/ScheduleClaimPayload" {
		t.Errorf("request body = %v, want ScheduleClaimPayload", got)
	}
	if got := mustLookup(t, doc, "paths", "/api/schedules/claims", "post", "responses", "201", "content", "application/json", "schema", "$ref"); got != "#/components/schemas/ScheduleClaim" {
		t.Errorf("201 body = %v, want ScheduleClaim", got)
	}
	params := mustLookup(t, doc, "paths", "/api/schedules/claims", "post", "parameters").([]any)
	refs := []string{}
	for _, p := range params {
		refs = append(refs, p.(map[string]any)["$ref"].(string))
	}
	if !reflect.DeepEqual(refs, []string{"#/components/parameters/idempotencyKey", "#/components/parameters/currentOrgId"}) {
		t.Errorf("parameters = %v, want the createSchedule Idempotency-Key and X-Current-Orgid", refs)
	}

	payload := mustLookup(t, doc, "components", "schemas", "ScheduleClaimPayload").(map[string]any)
	if got := sequenceStrings(payload["required"]); !reflect.DeepEqual(got, []string{"schedule", "connectionId"}) {
		t.Errorf("ScheduleClaimPayload required = %v", got)
	}
	if got := payload["additionalProperties"]; got != false {
		t.Errorf("ScheduleClaimPayload additionalProperties = %v, want false", got)
	}
	props := payload["properties"].(map[string]any)
	if got := props["schedule"].(map[string]any)["$ref"]; got != "#/components/schemas/SchedulePayload" {
		t.Errorf("ScheduleClaimPayload.schedule = %v, want the createSchedule body", got)
	}
	for _, name := range []string{"organizationId", "claimantUserId", "status", "resourceType", "resourceId"} {
		if _, has := props[name]; has {
			t.Errorf("ScheduleClaimPayload must not carry server-managed or implied %q", name)
		}
	}
	answer := mustLookup(t, doc, "components", "schemas", "ScheduleClaim").(map[string]any)
	if got := sequenceStrings(answer["required"]); !reflect.DeepEqual(got, []string{"schedule", "claim"}) {
		t.Errorf("ScheduleClaim required = %v", got)
	}
	if got := answer["additionalProperties"]; got != false {
		t.Errorf("ScheduleClaim additionalProperties = %v, want false", got)
	}
	if got := answer["properties"].(map[string]any)["claim"].(map[string]any)["$ref"]; got != "../claim/api.yml#/components/schemas/Claim" {
		t.Errorf("ScheduleClaim.claim = %v, want the claim construct's Claim", got)
	}
}
