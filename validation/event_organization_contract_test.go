package validation

import (
	"path/filepath"
	"reflect"
	"sort"
	"strings"
	"testing"
)

// Event.organizationId is server-assigned. The list projection (EventResult)
// carries it read-only so organization-scope listings show each row's tenant.
func TestEventOrganizationIDIsServerAssigned(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/event/api.yml"))
	event := mustLookup(t, doc, "components", "schemas", "Event")

	if got := sequenceStrings(mustValue(event, "required")); !containsString(got, "organizationId") {
		t.Errorf("Event.required = %v, want organizationId", got)
	}

	prop := mustLookup(t, event, "properties", "organizationId")
	orgDesc, _ := mustValue(prop, "description").(string)
	for _, phrase := range []string{"organization the event belongs to", "provider organization", "Never accepted from clients"} {
		if !strings.Contains(orgDesc, phrase) {
			t.Errorf("Event.organizationId description = %q, want it to mention %q", orgDesc, phrase)
		}
	}
	if got := mustValue(prop, "$ref"); got != "../../v1beta2/core/api.yml#/components/schemas/Uuid" {
		t.Errorf("Event.organizationId $ref = %v, want the v1beta2 Uuid schema", got)
	}
	if got := mustValue(prop, "readOnly"); got != true {
		t.Errorf("Event.organizationId readOnly = %v, want true", got)
	}
	if got := mustValue(prop, "x-go-name"); got != "OrganizationID" {
		t.Errorf("Event.organizationId x-go-name = %v, want OrganizationID", got)
	}
	if got := mustValue(prop, "x-go-type-skip-optional-pointer"); got != true {
		t.Errorf("Event.organizationId x-go-type-skip-optional-pointer = %v, want true", got)
	}
	tags := mustLookup(t, prop, "x-oapi-codegen-extra-tags")
	if got := mustValue(tags, "db"); got != "organization_id" {
		t.Errorf("Event.organizationId db = %v, want organization_id", got)
	}
	if got := mustValue(tags, "json"); got != "organizationId" {
		t.Errorf("Event.organizationId json = %v, want organizationId", got)
	}
	ownerOrder, ok := asInt(mustLookup(t, event, "properties", "owner", "x-order"))
	orgOrder, okOrg := asInt(mustValue(prop, "x-order"))
	if !ok || !okOrg || orgOrder != ownerOrder+1 {
		t.Errorf("Event.organizationId x-order = %v, owner x-order = %v, want organizationId immediately after owner", orgOrder, ownerOrder)
	}

	payload := mustLookup(t, doc, "components", "schemas", "EventPayload", "properties")
	if _, has := mappingValue(payload, "organizationId"); has {
		t.Errorf("EventPayload must not accept organizationId")
	}
	for _, schema := range []string{"UpdateEventStatusRequest", "BulkDeleteRequest", "BulkUpdateStatusRequest"} {
		props := mustLookup(t, doc, "components", "schemas", schema, "properties")
		if _, has := mappingValue(props, "organizationId"); has {
			t.Errorf("%s must not accept organizationId", schema)
		}
	}

	create := mustLookup(t, doc, "paths", "/api/events", "post")
	desc, _ := mustValue(create, "description").(string)
	if !strings.Contains(desc, "X-Current-Orgid") {
		t.Errorf("createEvent description = %q, want it to say which organization X-Current-Orgid selects", desc)
	}
	params, _ := mustLookup(t, create, "parameters").([]any)
	if len(params) == 0 {
		t.Fatalf("createEvent declares no parameters, want the X-Current-Orgid reference")
	}
	header := params[0]
	if got := mustValue(header, "name"); got != "X-Current-Orgid" {
		t.Errorf("createEvent parameters[0] name = %v, want X-Current-Orgid", got)
	}
	if got := mustValue(header, "in"); got != "header" {
		t.Errorf("createEvent X-Current-Orgid in = %v, want header", got)
	}
	if got := mustValue(header, "required"); got != false {
		t.Errorf("createEvent X-Current-Orgid required = %v, want false", got)
	}
	// `all` is a documented value, so the declaration is a plain string: a
	// `format: uuid` would refuse it.
	if got := mustLookup(t, header, "schema", "type"); got != "string" {
		t.Errorf("createEvent X-Current-Orgid schema type = %v, want string", got)
	}
	if _, has := mappingValue(mustLookup(t, header, "schema"), "format"); has {
		t.Errorf("createEvent X-Current-Orgid schema declares a format, but the value may be `all`")
	}
	// The create is never refused over its organization: no 404 or 409 answer.
	responses := mustLookup(t, create, "responses")
	for _, status := range []string{"404", "409"} {
		if _, has := mappingValue(responses, status); has {
			t.Errorf("createEvent declares %s, but a create is never refused over its organization", status)
		}
	}
	if got := mustLookup(t, create, "requestBody", "content", "application/json", "schema", "$ref"); got != "#/components/schemas/EventPayload" {
		t.Errorf("createEvent requestBody = %v, want EventPayload", got)
	}

	result := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/event/event.yaml"))
	resultOrg, has := mappingValue(mustValue(result, "properties"), "organizationId")
	if !has {
		t.Fatalf("EventResult must carry organizationId so organization-scope listings show each row's tenant")
	}
	if got := mustValue(resultOrg, "readOnly"); got != true {
		t.Errorf("EventResult.organizationId readOnly = %v, want true", got)
	}
}

// getEvents defaults to the caller's own events and can list the session
// organization's events only for an organization administrator.
func TestGetEventsScope(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/event/api.yml"))
	param := mustLookup(t, doc, "components", "parameters", "eventsScope")
	if got := mustValue(param, "name"); got != "scope" {
		t.Errorf("eventsScope name = %v, want scope", got)
	}
	if got := mustValue(param, "in"); got != "query" {
		t.Errorf("eventsScope in = %v, want query", got)
	}
	if got := mustValue(param, "required"); got != false {
		t.Errorf("eventsScope required = %v, want false", got)
	}
	schema := mustValue(param, "schema")
	if got := sequenceStrings(mustValue(schema, "enum")); !reflect.DeepEqual(got, []string{"user", "organization"}) {
		t.Errorf("eventsScope enum = %v, want [user organization]", got)
	}
	if got := mustValue(schema, "default"); got != "user" {
		t.Errorf("eventsScope default = %v, want user", got)
	}
	desc, _ := mustValue(param, "description").(string)
	for _, phrase := range []string{"user", "organization", "403"} {
		if !strings.Contains(desc, phrase) {
			t.Errorf("eventsScope description = %q, want it to mention %q", desc, phrase)
		}
	}

	op := mustLookup(t, doc, "paths", "/api/events/list", "get")
	if got := mustValue(op, "operationId"); got != "getEvents" {
		t.Fatalf("GET /api/events/list operationId = %v, want getEvents", got)
	}
	if !operationReferencesParameter(op, "#/components/parameters/eventsScope") {
		t.Errorf("getEvents must reference eventsScope")
	}
	if ref, _ := mappingValue(mustLookup(t, op, "responses", "403"), "$ref"); ref != "#/components/responses/MeshkitError403" {
		t.Errorf("getEvents 403 $ref = %v, want MeshkitError403", ref)
	}
}

// TestMarkAllEventsReadContract pins the operation's authentication, inputs,
// responses, and closed success-response shape.
func TestMarkAllEventsReadContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/event/api.yml"))
	pathItem := mustLookup(t, doc, "paths", "/api/events/mark-all-read")
	op := mustLookup(t, pathItem, "post")

	if got := mustValue(op, "operationId"); got != "markAllEventsRead" {
		t.Errorf("operationId = %v, want markAllEventsRead", got)
	}
	if got := sequenceStrings(mustValue(op, "x-internal")); !reflect.DeepEqual(got, []string{"cloud", "meshery"}) {
		t.Errorf("markAllEventsRead x-internal = %v, want [cloud meshery]", got)
	}
	security := mustValue(op, "security")
	securityRequirements, ok := security.([]any)
	if !ok || len(securityRequirements) != 1 {
		t.Fatalf("markAllEventsRead security = %#v, want one jwt requirement", security)
	}
	if scopes, has := mappingValue(securityRequirements[0], "jwt"); !has || !reflect.DeepEqual(sequenceStrings(scopes), []string{}) {
		t.Errorf("markAllEventsRead security = %#v, want jwt with no scopes", security)
	}
	if _, has := mappingValue(op, "requestBody"); has {
		t.Error("markAllEventsRead must derive the caller from the session, not accept a request body")
	}
	if _, has := mappingValue(op, "parameters"); has {
		t.Error("markAllEventsRead must not declare operation-level parameters")
	}
	if _, has := mappingValue(pathItem, "parameters"); has {
		t.Error("/api/events/mark-all-read must not declare path-level parameters")
	}

	responses := mustValue(op, "responses")
	gotStatuses := mappingKeys(responses)
	sort.Strings(gotStatuses)
	wantStatuses := []string{"200", "400", "401", "429", "500"}
	if !reflect.DeepEqual(gotStatuses, wantStatuses) {
		t.Errorf("markAllEventsRead response codes = %v, want exactly %v", gotStatuses, wantStatuses)
	}
	responseSchema := mustLookup(t, op, "responses", "200", "content", "application/json", "schema")
	if got := mustValue(responseSchema, "$ref"); got != "#/components/schemas/MarkAllEventsReadResponse" {
		t.Errorf("markAllEventsRead 200 response schema = %v, want MarkAllEventsReadResponse", got)
	}

	response := mustLookup(t, doc, "components", "schemas", "MarkAllEventsReadResponse")
	if got := mustValue(response, "additionalProperties"); got != false {
		t.Errorf("MarkAllEventsReadResponse additionalProperties = %v, want false", got)
	}
	if got := sequenceStrings(mustValue(response, "required")); !reflect.DeepEqual(got, []string{"message"}) {
		t.Errorf("MarkAllEventsReadResponse required = %v, want [message]", got)
	}
	if got := mustLookup(t, response, "properties", "message", "type"); got != "string" {
		t.Errorf("MarkAllEventsReadResponse.message type = %v, want string", got)
	}
}

// getEvents accepts a JSON-encoded EventsFilter with createdAt bounds, so a
// client can page one time window instead of the organization's whole run
// history (meshery/schemas#1397, blowhorn-ai/blowhorn#2222). The field set
// mirrors meshkit models/events.EventsFilter plus the two bounds.
func TestGetEventsFilter(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/event/api.yml"))

	op := mustLookup(t, doc, "paths", "/api/events/list", "get")
	if !operationReferencesParameter(op, "#/components/parameters/getEventsFilter") {
		t.Errorf("getEvents must reference getEventsFilter")
	}

	param := mustLookup(t, doc, "components", "parameters", "getEventsFilter")
	if got := mustValue(param, "name"); got != "filter" {
		t.Errorf("getEventsFilter name = %v, want filter", got)
	}
	if got := mustValue(param, "in"); got != "query" {
		t.Errorf("getEventsFilter in = %v, want query", got)
	}
	if got := mustValue(param, "required"); got != false {
		t.Errorf("getEventsFilter required = %v, want false", got)
	}
	if got := mustLookup(t, param, "schema", "type"); got != "string" {
		t.Errorf("getEventsFilter schema type = %v, want string: the filter travels as a JSON-encoded string", got)
	}
	desc, _ := mustValue(param, "description").(string)
	for _, phrase := range []string{"EventsFilter", "createdAfter", "createdBefore", "meshery/schemas#1397"} {
		if !strings.Contains(desc, phrase) {
			t.Errorf("getEventsFilter description = %q, want it to mention %q", desc, phrase)
		}
	}

	filter := mustLookup(t, doc, "components", "schemas", "EventsFilter")
	if got := mustValue(filter, "additionalProperties"); got != true {
		t.Errorf("EventsFilter additionalProperties = %v, want true", got)
	}
	props := mustLookup(t, filter, "properties")
	gotFields := mappingKeys(props)
	sort.Strings(gotFields)
	wantFields := []string{"actedUpon", "action", "category", "createdAfter", "createdBefore", "limit", "offset", "order", "owner", "provider", "search", "severity", "sortOn", "status", "systemId"}
	if !reflect.DeepEqual(gotFields, wantFields) {
		t.Errorf("EventsFilter properties = %v, want %v", gotFields, wantFields)
	}
	for _, bound := range []string{"createdAfter", "createdBefore"} {
		prop := mustLookup(t, props, bound)
		if got := mustValue(prop, "type"); got != "string" {
			t.Errorf("EventsFilter.%s type = %v, want string", bound, got)
		}
		if got := mustValue(prop, "format"); got != "date-time" {
			t.Errorf("EventsFilter.%s format = %v, want date-time", bound, got)
		}
		boundDesc, _ := mustValue(prop, "description").(string)
		for _, phrase := range []string{"createdAt", "meshery/schemas#1397"} {
			if !strings.Contains(boundDesc, phrase) {
				t.Errorf("EventsFilter.%s description = %q, want it to mention %q", bound, boundDesc, phrase)
			}
		}
	}
}

// TestGetEventsPaginationAndReadCount pins getEvents to the canonical pageSize
// parameter plus the deprecated pagesize alias, and pins EventsPage.readCount.
func TestGetEventsPaginationAndReadCount(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/event/api.yml"))

	op := mustLookup(t, doc, "paths", "/api/events/list", "get")
	if !operationReferencesParameter(op, "#/components/parameters/pageSize") {
		t.Errorf("getEvents must reference pageSize")
	}
	if !operationReferencesParameter(op, "#/components/parameters/pagesizeLegacy") {
		t.Errorf("getEvents must reference pagesizeLegacy")
	}
	if operationReferencesParameter(op, "#/components/parameters/pagesize") {
		t.Errorf("getEvents must not reference un-deprecated pagesize")
	}

	legacy := mustLookup(t, doc, "components", "parameters", "pagesizeLegacy")
	if got := mustValue(legacy, "name"); got != "pagesize" {
		t.Errorf("pagesizeLegacy name = %v, want pagesize", got)
	}
	if got := mustValue(legacy, "deprecated"); got != true {
		t.Errorf("pagesizeLegacy deprecated = %v, want true", got)
	}

	readCount := mustLookup(t, doc, "components", "schemas", "EventsPage", "properties", "readCount")
	if got := mustValue(readCount, "type"); got != "integer" {
		t.Errorf("EventsPage.readCount type = %v, want integer", got)
	}
	if got := mustValue(readCount, "x-go-type-skip-optional-pointer"); got != true {
		t.Errorf("EventsPage.readCount x-go-type-skip-optional-pointer = %v, want true", got)
	}
	if minVal, ok := asInt(mustValue(readCount, "minimum")); !ok || minVal != 0 {
		t.Errorf("EventsPage.readCount minimum = %v, want 0", mustValue(readCount, "minimum"))
	}
	if got := mustLookup(t, readCount, "x-oapi-codegen-extra-tags", "json"); got != "readCount,omitempty" {
		t.Errorf("EventsPage.readCount json tag = %v, want readCount,omitempty", got)
	}
	desc, _ := mustValue(readCount, "description").(string)
	for _, phrase := range []string{"read", "acting organization", "ignoring filters, search, and paging"} {
		if !strings.Contains(desc, phrase) {
			t.Errorf("EventsPage.readCount description = %q, want it to mention %q", desc, phrase)
		}
	}
}

func asInt(v any) (int, bool) {
	switch n := v.(type) {
	case int:
		return n, true
	case int64:
		return int(n), true
	case uint64:
		return int(n), true
	case float64:
		return int(n), true
	default:
		return 0, false
	}
}
