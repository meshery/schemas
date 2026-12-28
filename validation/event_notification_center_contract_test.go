package validation

import (
	"reflect"
	"slices"
	"strings"
	"testing"
)

// TestEventShowInNotificationCenterContract pins showInNotificationCenter on
// EventPayload, Event, and EventResult (meshery/meshery#11982): optional
// boolean everywhere, snake_case DB mapping on Event/EventResult, no OpenAPI
// default on responses so legacy rows stay valid, and schema validation for
// omitted, boolean, and malformed values.
func TestEventShowInNotificationCenterContract(t *testing.T) {
	shapes := eventShapes(t)
	payloadProps := eventMetadataProperties(t, "EventPayload", shapes["EventPayload"])
	payloadDef, ok := payloadProps["showInNotificationCenter"].(map[string]any)
	if !ok {
		t.Fatalf("EventPayload does not declare showInNotificationCenter")
	}
	wantContract := contractOf(payloadDef)

	for _, name := range []string{"EventPayload", "Event", "EventResult"} {
		shape := shapes[name]
		props := eventMetadataProperties(t, name, shape)
		required := eventMetadataRequired(t, name, shape)

		def, ok := props["showInNotificationCenter"].(map[string]any)
		if !ok {
			t.Fatalf("%s does not declare showInNotificationCenter", name)
		}
		if slices.Contains(required, "showInNotificationCenter") {
			t.Errorf("%s must not require showInNotificationCenter so legacy payloads and rows remain valid", name)
		}
		if def["type"] != "boolean" {
			t.Errorf("%s.showInNotificationCenter type = %v, want boolean", name, def["type"])
		}
		if _, hasDefault := def["default"]; hasDefault {
			t.Errorf("%s.showInNotificationCenter declares OpenAPI default %v; omit default so legacy rows without the column remain optional", name, def["default"])
		}
		if def["readOnly"] == true {
			t.Errorf("%s.showInNotificationCenter is readOnly; clients must be able to set it on createEvent", name)
		}
		if desc, _ := def["description"].(string); strings.TrimSpace(desc) == "" {
			t.Errorf("%s.showInNotificationCenter has no description", name)
		}
		if got := contractOf(def); !reflect.DeepEqual(got, wantContract) {
			t.Errorf("%s.showInNotificationCenter = %v, want EventPayload contract %v", name, got, wantContract)
		}
	}

	if got := mustLookup(t, payloadProps, "showInNotificationCenter", "x-oapi-codegen-extra-tags", "json"); got != "showInNotificationCenter,omitempty" {
		t.Errorf("EventPayload.showInNotificationCenter json tag = %v, want showInNotificationCenter,omitempty", got)
	}
	for _, name := range []string{"Event", "EventResult"} {
		props := eventMetadataProperties(t, name, shapes[name])
		if got := mustLookup(t, props, "showInNotificationCenter", "x-oapi-codegen-extra-tags", "db"); got != "show_in_notification_center" {
			t.Errorf("%s.showInNotificationCenter db tag = %v, want show_in_notification_center", name, got)
		}
	}
}

func TestEventShowInNotificationCenterValidation(t *testing.T) {
	doc := loadSpec(t, designEventSpec)

	payloadSchema := schemaOf(t, doc, "EventPayload")
	for _, body := range []map[string]any{
		{"category": "relationship", "action": "evaluation", "description": "Evaluated"},
		{"category": "relationship", "action": "evaluation", "description": "Evaluated", "showInNotificationCenter": false},
		{"category": "connection", "action": "connect", "description": "Connected", "showInNotificationCenter": true},
	} {
		if err := payloadSchema.VisitJSON(body); err != nil {
			t.Errorf("EventPayload %v failed validation: %v", body, err)
		}
	}
	if err := payloadSchema.VisitJSON(map[string]any{
		"category":                 "relationship",
		"action":                   "evaluation",
		"showInNotificationCenter": "false",
	}); err == nil {
		t.Error("EventPayload accepted string \"false\" for boolean showInNotificationCenter")
	}

	eventSchema := schemaOf(t, doc, "Event")
	eventFalse := cloneJSON(t, constructTemplate(t, eventTemplates, "correlated_event"))
	eventFalse["showInNotificationCenter"] = false
	if err := eventSchema.VisitJSON(eventFalse); err != nil {
		t.Errorf("Event with showInNotificationCenter=false failed validation: %v", err)
	}
	if err := eventSchema.VisitJSON(map[string]any{
		"id":                       sampleUUID,
		"actedUpon":                sampleUUID2,
		"action":                   "evaluation",
		"category":                 "relationship",
		"description":              "Evaluated",
		"metadata":                 nil,
		"operationId":              sampleUUID,
		"severity":                 "informational",
		"status":                   "unread",
		"systemId":                 sampleUUID2,
		"organizationId":           sampleUUID,
		"createdAt":                "2026-11-06T10:00:00Z",
		"updatedAt":                "2026-11-06T10:00:00Z",
		"visibility":               "private",
		"showInNotificationCenter": "no",
	}); err == nil {
		t.Error("Event accepted non-boolean showInNotificationCenter")
	}

	resultSchema := schemaOf(t, doc, "EventResult")
	if err := resultSchema.VisitJSON(map[string]any{
		"owner":    sampleUUID,
		"category": "relationship",
		"action":   "evaluation",
	}); err != nil {
		t.Errorf("EventResult without showInNotificationCenter failed validation: %v", err)
	}
	for _, value := range []any{true, false} {
		row := map[string]any{
			"owner":                    sampleUUID,
			"category":                 "relationship",
			"action":                   "evaluation",
			"showInNotificationCenter": value,
		}
		if err := resultSchema.VisitJSON(row); err != nil {
			t.Errorf("EventResult with showInNotificationCenter=%v failed validation: %v", value, err)
		}
	}
	for _, bad := range []any{0, nil} {
		if err := resultSchema.VisitJSON(map[string]any{
			"owner":                    sampleUUID,
			"category":                 "relationship",
			"action":                   "evaluation",
			"showInNotificationCenter": bad,
		}); err == nil {
			t.Errorf("EventResult accepted %v for boolean showInNotificationCenter", bad)
		}
	}
}
