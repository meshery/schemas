package validation

import (
	"encoding/json"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

const telemetrySpec = "schemas/constructs/v1beta3/telemetry/api.yml"

// Intent: these are the telemetry routes Meshery Server registers. A route that
// is added, dropped or renamed here has to match a change in the server router.
func TestTelemetryDeclaresServedRoutes(t *testing.T) {
	const grafana = "/api/telemetry/grafana/{connectionId}"
	const prometheus = "/api/telemetry/prometheus/{connectionId}"
	want := []string{
		"GET " + grafana + "/ping",
		"GET " + grafana + "/boards",
		"GET " + grafana + "/boards/{boardId}",
		"GET " + grafana + "/datasources",
		"GET " + grafana + "/query_range",
		"POST " + grafana + "/query_range_batch",
		"GET " + grafana + "/pinned",
		"POST " + grafana + "/pinned",
		"GET " + prometheus + "/ping",
		"GET " + prometheus + "/metrics",
		"GET " + prometheus + "/labels",
		"GET " + prometheus + "/label_values",
		"GET " + prometheus + "/metadata",
		"GET " + prometheus + "/query",
		"GET " + prometheus + "/query_range",
		"POST " + prometheus + "/query_range_batch",
		"GET " + prometheus + "/panels",
		"POST " + prometheus + "/panels",
	}

	var got []string
	for path, item := range mustLoadAPISpec(t, telemetrySpec).Paths.Map() {
		for method := range item.Operations() {
			got = append(got, method+" "+path)
		}
	}
	slices.Sort(got)
	slices.Sort(want)
	if !slices.Equal(got, want) {
		t.Fatalf("telemetry routes = %v, want %v", got, want)
	}
}

// Intent: only the batch and save routes read a body, so only they can answer
// 413, and only the routes that call Grafana or Prometheus can answer 502.
func TestTelemetryDeclaresBodyAndUpstreamRefusals(t *testing.T) {
	for path, item := range mustLoadAPISpec(t, telemetrySpec).Paths.Map() {
		saved := item.Post != nil && item.Get != nil
		for method, operation := range item.Operations() {
			has := func(code int) bool {
				return operation.Responses.Value(strconv.Itoa(code)) != nil
			}
			if got, want := has(http.StatusRequestEntityTooLarge), method == http.MethodPost; got != want {
				t.Errorf("%s %s declares 413 = %v, want %v", method, path, got, want)
			}
			upstream := method == http.MethodGet && !saved
			if got := has(http.StatusBadGateway); got != upstream {
				t.Errorf("%s %s declares 502 = %v, want %v", method, path, got, upstream)
			}
		}
	}
}

// Intent: the server refuses a batch with no queries or more than 200.
func TestTelemetryBatchPayloadsBoundQueries(t *testing.T) {
	spec := mustLoadAPISpec(t, telemetrySpec)
	for _, name := range []string{"GrafanaQueryRangeBatchPayload", "PrometheusQueryRangeBatchPayload"} {
		queries := telemetryProperty(t, spec, name, "queries")
		if queries.MinItems != 1 || queries.MaxItems == nil || *queries.MaxItems != 200 {
			t.Errorf("%s queries bounds = %d..%v, want 1..200", name, queries.MinItems, queries.MaxItems)
		}
	}
}

func telemetryProperty(t *testing.T, spec *openapi3.T, schema, property string) *openapi3.Schema {
	t.Helper()
	ref := spec.Components.Schemas[schema]
	if ref == nil || ref.Value == nil || ref.Value.Properties[property] == nil {
		t.Fatalf("%s.%s is not declared", schema, property)
	}
	return ref.Value.Properties[property].Value
}

// Intent: the server does not check saved items, so these permissive cases are
// valid today and the missing bounds are listed in the advisory baseline.
// meshery/schemas#1659 tracks what the limits should be. Adding them is a
// planned contract change, so update these cases along with it.
func TestTelemetrySavedItemsContract(t *testing.T) {
	spec := mustLoadAPISpec(t, telemetrySpec)
	long := strings.Repeat("a", 17000)
	cases := []struct {
		path  string
		body  any
		valid bool
	}{
		{"/api/telemetry/grafana/{connectionId}/pinned", []any{map[string]any{"uid": long, "title": long}}, true},
		{"/api/telemetry/grafana/{connectionId}/pinned", []any{map[string]any{"uid": "board"}}, true},
		{"/api/telemetry/grafana/{connectionId}/pinned", []any{map[string]any{"uid": ""}}, false},
		{"/api/telemetry/grafana/{connectionId}/pinned", []any{map[string]any{}}, false},
		{"/api/telemetry/prometheus/{connectionId}/panels", []any{map[string]any{}}, true},
		{"/api/telemetry/prometheus/{connectionId}/panels", []any{map[string]any{"id": long, "title": long, "expr": long, "type": long, "unit": long, "gridPos": map[string]any{"x": -1, "y": -1, "w": -1, "h": -1}}}, true},
		{"/api/telemetry/prometheus/{connectionId}/panels", []any{map[string]any{"gridPos": map[string]any{}}}, true},
	}
	for _, tc := range cases {
		schema := spec.Paths.Value(tc.path).Post.RequestBody.Value.Content.Get("application/json").Schema.Value
		if err := schema.VisitJSON(tc.body); (err == nil) != tc.valid {
			t.Errorf("%s valid = %v, error: %v", tc.path, tc.valid, err)
		}
	}
	for name, value := range map[string]any{
		"GrafanaPinnedBoard":    map[string]any{"uid": long, "title": long},
		"PrometheusMetricPanel": map[string]any{"id": long, "title": long, "expr": long, "type": long, "unit": long, "gridPos": map[string]any{"x": -1, "y": -1, "w": -1, "h": -1}},
		"GridPos":               map[string]any{"x": -1, "y": -1, "w": -1, "h": -1},
	} {
		if err := spec.Components.Schemas[name].Value.VisitJSON(value); err != nil {
			t.Errorf("%s response rejected: %v", name, err)
		}
	}
	for name, want := range map[string][]string{
		"GrafanaPinnedBoard":    {"uid", "title"},
		"PrometheusMetricPanel": {"id", "title", "expr", "type", "gridPos"},
		"GridPos":               {"x", "y", "w", "h"},
	} {
		if got := spec.Components.Schemas[name].Value.Required; !slices.Equal(got, want) {
			t.Errorf("%s required = %v, want %v", name, got, want)
		}
	}
}

// Intent: these bodies were captured from Meshery Server after saving a full
// item and an almost empty one. The server fills in every key on the way back.
func TestTelemetryCapturedSavedResponses(t *testing.T) {
	spec := mustLoadAPISpec(t, telemetrySpec)
	for path, body := range map[string]string{
		"/api/telemetry/grafana/{connectionId}/pinned":    `[{"uid":"cluster-overview","title":"Cluster overview"},{"uid":"minimal","title":""}]`,
		"/api/telemetry/prometheus/{connectionId}/panels": `[{"id":"cpu","title":"CPU","expr":"rate(process_cpu_seconds_total[5m])","type":"timeseries","unit":"s","gridPos":{"x":0,"y":0,"w":12,"h":8}},{"id":"","title":"","expr":"","type":"","gridPos":{"x":0,"y":0,"w":0,"h":0}}]`,
	} {
		var value any
		if err := json.Unmarshal([]byte(body), &value); err != nil {
			t.Fatalf("%s captured body: %v", path, err)
		}
		item := spec.Paths.Value(path)
		for method, operation := range item.Operations() {
			schema := operation.Responses.Status(http.StatusOK).Value.Content.Get("application/json").Schema.Value
			if err := schema.VisitJSON(value); err != nil {
				t.Errorf("%s %s rejects the captured response: %v", method, path, err)
			}
		}
	}
}
