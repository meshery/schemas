package validation

import (
	"path/filepath"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

const connectionSpec = "schemas/constructs/v1beta3/connection/api.yml"

// A connection's schedule pause is its administrative duty state. Writes go
// through ConnectionSchedulePausePayload, which is closed and requires
// paused, so a client request cannot forge the server-recorded fields or
// omit paused.
func TestConnectionSchedulePauseRequestValidation(t *testing.T) {
	doc, err := loadAPISpec(filepath.Join(repoRootDir(t), connectionSpec))
	if err != nil {
		t.Fatalf("load %s: %v", connectionSpec, err)
	}
	payload := doc.Components.Schemas["ConnectionSchedulePausePayload"].Value
	pause := doc.Components.Schemas["ConnectionSchedulePause"].Value

	request := []openapi3.SchemaValidationOption{openapi3.VisitAsRequest()}
	response := []openapi3.SchemaValidationOption{openapi3.VisitAsResponse()}
	cases := []struct {
		name    string
		schema  *openapi3.Schema
		body    map[string]any
		opts    []openapi3.SchemaValidationOption
		wantErr bool
	}{
		{"request sets paused and reason", payload, map[string]any{"paused": true, "reason": "maintenance"}, request, false},
		{"request lifts pause", payload, map[string]any{"paused": false}, request, false},
		{"request omits paused", payload, map[string]any{"reason": "freeze"}, request, true},
		{"request empty body omits paused", payload, map[string]any{}, request, true},
		{"request forges pausedBy", payload, map[string]any{"paused": true, "pausedBy": "mallory"}, request, true},
		{"request forges pausedAt", payload, map[string]any{"paused": true, "pausedAt": "2026-10-20T00:00:00Z"}, request, true},
		{"request carries unknown field", payload, map[string]any{"paused": false, "extra": 1}, request, true},
		{"request reason too long", payload, map[string]any{"paused": true, "reason": strings.Repeat("r", 1001)}, request, true},
		{"response reports pausedBy and pausedAt", pause, map[string]any{"paused": true, "pausedBy": "admin", "pausedAt": "2026-10-20T00:00:00Z"}, response, false},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := tc.schema.VisitJSON(tc.body, tc.opts...)
			if (err != nil) != tc.wantErr {
				t.Errorf("VisitJSON(%v) error = %v, wantErr %v", tc.body, err, tc.wantErr)
			}
		})
	}
}

// The summary carries the pause beside, never instead of, connectivity:
// schedulePause resolves to ConnectionSchedulePause while status and
// lastSeenAt stay their own properties.
func TestConnectionSummaryCarriesSchedulePause(t *testing.T) {
	doc, err := loadAPISpec(filepath.Join(repoRootDir(t), connectionSpec))
	if err != nil {
		t.Fatalf("load %s: %v", connectionSpec, err)
	}
	pause := doc.Components.Schemas["ConnectionSchedulePause"].Value
	summary := doc.Components.Schemas["ConnectionSummary"].Value

	got, ok := summary.Properties["schedulePause"]
	if !ok {
		t.Fatal("ConnectionSummary must define schedulePause")
	}
	if got.Value != pause {
		t.Error("ConnectionSummary.schedulePause does not resolve to ConnectionSchedulePause")
	}
	for _, name := range []string{"status", "lastSeenAt"} {
		if _, ok := summary.Properties[name]; !ok {
			t.Errorf("ConnectionSummary must keep %q beside schedulePause", name)
		}
	}
}

// The write path is the narrow sub-resource operation: it takes the closed
// payload, answers the pause, and documents the key refusal (403) beside
// the uniform not-found (404).
func TestUpdateConnectionSchedulePauseOperation(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionSpec))

	op := mustLookup(t, doc, "paths", "/api/integrations/connections/{connectionId}/schedule-pause", "put")
	if got := mustValue(op, "operationId"); got != "updateConnectionSchedulePause" {
		t.Errorf("operationId = %v, want updateConnectionSchedulePause", got)
	}
	schema := mustLookup(t, op, "requestBody", "content", "application/json", "schema")
	if got := mustValue(schema, "$ref"); got != "#/components/schemas/ConnectionSchedulePausePayload" {
		t.Errorf("requestBody schema $ref = %v, want ConnectionSchedulePausePayload", got)
	}
	responses := mustLookup(t, op, "responses")
	for _, code := range []string{"200", "400", "401", "403", "404", "500"} {
		if _, ok := mappingValue(responses, code); !ok {
			t.Errorf("updateConnectionSchedulePause must document a %s response", code)
		}
	}
}
