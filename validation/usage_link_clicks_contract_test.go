package validation

import (
	"encoding/json"
	"slices"
	"testing"
)

// These tests pin the schema step of Blowhorn issue 2228 (anonymous link
// click counts), as decided in the approved plan: a closed LinkClickBatchPayload
// with a random installId, POST /api/usage/link-clicks secured by the
// X-Client-Key pre-shared key alone (no bearer, so Cloud never attaches an
// organization), a 429 with Retry-After, and usageEndpoint on the
// capabilities document. docs/usage-link-clicks-contract.md explains each
// pin.

const usageSpecPath = "schemas/constructs/v1beta1/usage/api.yml"

func linkClickBatch() map[string]any {
	return map[string]any{
		"installId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
		"client": map[string]any{
			"kind":    "blowhorn-desktop",
			"version": "1.36.6",
			"channel": "stable",
		},
		"counts": []any{
			map[string]any{"day": "2026-12-18", "linkId": "docs:getting-started", "surface": "popover-link", "count": 3},
			map[string]any{"day": "2026-12-18", "linkId": "host:github.com", "surface": "console-tip", "count": 1},
		},
	}
}

func mutatedBatch(mutate func(batch map[string]any)) map[string]any {
	batch := linkClickBatch()
	mutate(batch)
	return batch
}

func firstCount(batch map[string]any) map[string]any {
	return batch["counts"].([]any)[0].(map[string]any)
}

func TestLinkClickBatchIsClosedAndAnonymous(t *testing.T) {
	doc := loadYAMLMap(t, usageSpecPath)
	schemas := specMap(t, specMap(t, doc, "components"), "schemas")
	assertAdditionalPropertiesFalse(t, "LinkClickBatchPayload", specMap(t, schemas, "LinkClickBatchPayload"))
	assertAdditionalPropertiesFalse(t, "LinkClickCount", specMap(t, schemas, "LinkClickCount"))
	props, required := schemaProps(t, doc, "LinkClickBatchPayload")
	assertKeysEqual(t, "LinkClickBatchPayload", props, "installId", "client", "counts")
	assertStringSliceEqual(t, "LinkClickBatchPayload.required", required, "installId", "client", "counts")
	assertAdditionalPropertiesFalse(t, "LinkClickBatchPayload.client", prop(t, props, "client"))
	countProps, countRequired := schemaProps(t, doc, "LinkClickCount")
	assertKeysEqual(t, "LinkClickCount", countProps, "day", "linkId", "surface", "count")
	assertStringSliceEqual(t, "LinkClickCount.required", countRequired, "day", "linkId", "surface", "count")
}

func TestLinkClickBatchValidation(t *testing.T) {
	spec := loadSpec(t, usageSpecPath)
	batch := schemaOf(t, spec, "LinkClickBatchPayload")
	checkCases(t, batch, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"a realistic batch", linkClickBatch(), false},
		{"unknown top-level field", mutatedBatch(func(b map[string]any) { b["userId"] = sampleUUID }), true},
		{"unknown count field", mutatedBatch(func(b map[string]any) { firstCount(b)["url"] = "https://github.com/meshery" }), true},
		{"unknown client field", mutatedBatch(func(b map[string]any) { b["client"].(map[string]any)["buildSha"] = "abc" }), true},
		{"missing installId", mutatedBatch(func(b map[string]any) { delete(b, "installId") }), true},
		{"installId not a uuid", mutatedBatch(func(b map[string]any) { b["installId"] = "my-laptop" }), true},
		{"missing client channel", mutatedBatch(func(b map[string]any) { delete(b["client"].(map[string]any), "channel") }), true},
		{"missing client version", mutatedBatch(func(b map[string]any) { delete(b["client"].(map[string]any), "version") }), true},
		{"empty batch", mutatedBatch(func(b map[string]any) { b["counts"] = []any{} }), true},
		{"count zero", mutatedBatch(func(b map[string]any) { firstCount(b)["count"] = 0 }), true},
		{"count negative", mutatedBatch(func(b map[string]any) { firstCount(b)["count"] = -2 }), true},
		{"count fractional", mutatedBatch(func(b map[string]any) { firstCount(b)["count"] = 1.5 }), true},
		{"missing day", mutatedBatch(func(b map[string]any) { delete(firstCount(b), "day") }), true},
		{"day with a time", mutatedBatch(func(b map[string]any) { firstCount(b)["day"] = "2026-12-18T14:03:00Z" }), true},
		{"missing surface", mutatedBatch(func(b map[string]any) { delete(firstCount(b), "surface") }), true},
		{"a surface no schema names yet", mutatedBatch(func(b map[string]any) { firstCount(b)["surface"] = "menu_bar" }), false},
		{"console-link surface", mutatedBatch(func(b map[string]any) { firstCount(b)["surface"] = "console-link" }), false},
		{"surface starting with a hyphen", mutatedBatch(func(b map[string]any) { firstCount(b)["surface"] = "-link" }), true},
		{"surface not lowercase", mutatedBatch(func(b map[string]any) { firstCount(b)["surface"] = "Popover" }), true},
		{"link id with a query string", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "host:github.com?tab=repositories" }), true},
		{"host link id with a platform path", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "host:github.com/some-account" }), true},
		{"docs link id with a path", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "docs:guides/install" }), true},
		{"more counts than the body cap holds", mutatedBatch(func(b map[string]any) {
			counts := make([]any, 41)
			for i := range counts {
				counts[i] = map[string]any{"day": "2026-12-18", "linkId": "host:github.com", "surface": "console-link", "count": 1}
			}
			b["counts"] = counts
		}), true},
		{"forty counts", mutatedBatch(func(b map[string]any) {
			counts := make([]any, 40)
			for i := range counts {
				counts[i] = map[string]any{"day": "2026-12-18", "linkId": "host:github.com", "surface": "console-link", "count": 1}
			}
			b["counts"] = counts
		}), false},
		{"link id with a fragment", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "docs:getting-started#install" }), true},
		{"link id with a user and port", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "host:someone@example.com:8443" }), true},
		{"link id that is a full URL", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "https://github.com/meshery" }), true},
		{"link id without a prefix", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "github.com" }), true},
	})
}

func TestSubmitLinkClickCountsOperation(t *testing.T) {
	doc := loadYAMLMap(t, usageSpecPath)
	op := operation(t, doc, "/api/usage/link-clicks", "post")
	if op["operationId"] != "submitLinkClickCounts" {
		t.Errorf("operationId = %v, want submitLinkClickCounts", op["operationId"])
	}

	// Key only: a bearer alternative would let Cloud attach an organization
	// to a count, which the approved plan rules out.
	security, ok := op["security"].([]any)
	if !ok || len(security) != 1 {
		t.Fatalf("security = %v, want exactly the clientKey alternative", op["security"])
	}
	var schemes []string
	for scheme := range security[0].(map[string]any) {
		schemes = append(schemes, scheme)
	}
	assertStringSliceEqual(t, "security schemes", schemes, "clientKey")

	assertResponseCodes(t, "link click operation", op, "202", "400", "401", "413", "429", "500")
	assertRetryAfterOn429(t, doc, "link click operation", op)
	accepted := responseSchema(t, doc, op, "202")
	assertKeysEqual(t, "202 body", specMap(t, accepted, "properties"), "accepted")

	body := specMap(t, specMap(t, specMap(t, specMap(t, op, "requestBody"), "content"), "application/json"), "schema")
	if body["$ref"] != "#/components/schemas/LinkClickBatchPayload" {
		t.Errorf("requestBody schema = %v, want LinkClickBatchPayload", body["$ref"])
	}
	scheme := specMap(t, specMap(t, specMap(t, doc, "components"), "securitySchemes"), "clientKey")
	if scheme["type"] != "apiKey" || scheme["in"] != "header" || scheme["name"] != "X-Client-Key" {
		t.Errorf("clientKey scheme = %v, want an apiKey in the X-Client-Key header", scheme)
	}
}

func TestCapabilitiesAdvertiseUsageEndpoint(t *testing.T) {
	spec := loadSpec(t, "schemas/constructs/v1beta3/provider_capability/api.yml")
	capability := schemaOf(t, spec, "ProviderCapability")
	cases := []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"usageEndpoint beside the other endpoints", map[string]any{
			"providerType":        "remote",
			"contractVersion":     "1.3",
			"diagnosticsEndpoint": "/api/diagnostics/failures",
			"supportEndpoint":     "/api/support/anonymous",
			"usageEndpoint":       "/api/usage/link-clicks",
		}, false},
		{"a provider that serves none", map[string]any{"providerType": "remote", "contractVersion": "1.2"}, false},
		{"usageEndpoint an absolute URL", map[string]any{"providerType": "remote", "usageEndpoint": "https://collector.example.com/api/usage/link-clicks"}, true},
		{"usageEndpoint a protocol-relative URL", map[string]any{"providerType": "remote", "usageEndpoint": "//collector.example.com/api/usage/link-clicks"}, true},
		{"diagnosticsEndpoint an absolute URL", map[string]any{"providerType": "remote", "diagnosticsEndpoint": "https://collector.example.com/x"}, true},
		{"usageEndpoint a backslash host a URL parser resolves off-origin", map[string]any{"providerType": "remote", "usageEndpoint": "/\\collector.example.com/x"}, true},
		{"usageEndpoint a backslash later in the path", map[string]any{"providerType": "remote", "usageEndpoint": "/api/usage\\link-clicks"}, true},
		{"supportEndpoint with a space", map[string]any{"providerType": "remote", "supportEndpoint": "/api/support /anonymous"}, true},
		{"usageEndpoint not a string", map[string]any{"providerType": "remote", "usageEndpoint": true}, true},
	}
	checkCases(t, capability, nil, cases)
}

// A worst-case batch the schema accepts must fit the 16 KB body cap the
// operation declares, or a valid batch would get a 413 "do not retry".
func TestWorstCaseLinkClickBatchFitsTheBodyCap(t *testing.T) {
	const bodyCap = 16 * 1024
	spec := loadSpec(t, usageSpecPath)
	batch := schemaOf(t, spec, "LinkClickBatchPayload")
	maxItems := batch.Properties["counts"].Value.MaxItems
	if maxItems == nil {
		t.Fatal("counts declares no maxItems")
	}
	longest := func(n int) string {
		out := make([]byte, n)
		for i := range out {
			out[i] = 'a'
		}
		return string(out)
	}
	counts := make([]any, *maxItems)
	for i := range counts {
		counts[i] = map[string]any{"day": "2026-12-18", "linkId": "host:" + longest(195), "surface": longest(64), "count": 100000}
	}
	body := map[string]any{
		"installId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
		"client":    map[string]any{"kind": "blowhorn-desktop", "version": longest(64), "channel": longest(64)},
		"counts":    counts,
	}
	if err := batch.VisitJSON(body); err != nil {
		t.Fatalf("worst-case batch is not schema-valid: %v", err)
	}
	raw, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	if len(raw) >= bodyCap {
		t.Errorf("worst-case batch is %d bytes, want under the %d byte cap", len(raw), bodyCap)
	}
}

// The overall computers figure is
// COUNT(DISTINCT install_id), so the schema must not let it be read as a
// sum, and the route is bearer-only with a 404 for non-administrators.
func TestGetLinkClickTotalsOperation(t *testing.T) {
	doc := loadYAMLMap(t, usageSpecPath)
	op := operation(t, doc, "/api/usage/link-clicks/totals", "get")
	if op["operationId"] != "getLinkClickTotals" {
		t.Errorf("operationId = %v, want getLinkClickTotals", op["operationId"])
	}
	security, ok := op["security"].([]any)
	if !ok || len(security) != 1 {
		t.Fatalf("security = %v, want exactly the jwt alternative", op["security"])
	}
	var schemes []string
	for scheme := range security[0].(map[string]any) {
		schemes = append(schemes, scheme)
	}
	assertStringSliceEqual(t, "security schemes", schemes, "jwt")
	assertResponseCodes(t, "link click totals operation", op, "200", "400", "401", "404", "500")
	totals := responseSchema(t, doc, op, "200")
	if totals["$ref"] != "#/components/schemas/LinkClickTotals" {
		t.Errorf("200 body schema = %v, want a reference to LinkClickTotals", totals["$ref"])
	}
}

func TestLinkClickTotalsValidation(t *testing.T) {
	spec := loadSpec(t, usageSpecPath)
	totals := schemaOf(t, spec, "LinkClickTotals")
	valid := func() map[string]any {
		return map[string]any{
			"from": "2026-12-01", "to": "2026-12-23", "clicks": 9, "computers": 2,
			"links": []any{
				map[string]any{"linkId": "docs:getting-started", "clicks": 6, "computers": 2},
				map[string]any{"linkId": "host:github.com", "clicks": 3, "computers": 2},
			},
			"failureContextMisfits": []any{
				map[string]any{"surface": "cli", "field": "extensionVersion", "reports": 2},
				map[string]any{"surface": "tray", "field": "driver", "reports": 1},
			},
		}
	}
	misfit := func(entry map[string]any) func(m map[string]any) {
		return func(m map[string]any) { m["failureContextMisfits"] = []any{entry} }
	}
	with := func(mutate func(m map[string]any)) map[string]any {
		m := valid()
		mutate(m)
		return m
	}
	checkCases(t, totals, nil, []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"overall computers below the per-link sum", valid(), false},
		{"no links in the range", with(func(m map[string]any) { m["links"] = []any{}; m["clicks"] = 0; m["computers"] = 0 }), false},
		{"missing computers", with(func(m map[string]any) { delete(m, "computers") }), true},
		{"missing from", with(func(m map[string]any) { delete(m, "from") }), true},
		{"from with a time", with(func(m map[string]any) { m["from"] = "2026-12-01T00:00:00Z" }), true},
		{"negative clicks", with(func(m map[string]any) { m["clicks"] = -1 }), true},
		{"an install id leaked", with(func(m map[string]any) { m["installId"] = sampleUUID }), true},
		{"link with a path", with(func(m map[string]any) {
			m["links"] = []any{map[string]any{"linkId": "host:github.com/some-account", "clicks": 1, "computers": 1}}
		}), true},
		{"link missing computers", with(func(m map[string]any) {
			m["links"] = []any{map[string]any{"linkId": "docs:x", "clicks": 1}}
		}), true},
		{"no context misfits in the range", with(func(m map[string]any) { m["failureContextMisfits"] = []any{} }), false},
		{"missing failureContextMisfits", with(func(m map[string]any) { delete(m, "failureContextMisfits") }), true},
		{"misfit with every field", with(func(m map[string]any) {
			var all []any
			for _, field := range []string{"driver", "browserMajor", "extensionVersion", "exitCode"} {
				all = append(all, map[string]any{"surface": "console", "field": field, "reports": 0})
			}
			m["failureContextMisfits"] = all
		}), false},
		{"misfit on a surface diagnostics does not know", with(misfit(map[string]any{"surface": "mobile", "field": "driver", "reports": 1})), true},
		{"misfit on a link click surface", with(misfit(map[string]any{"surface": "popover-link", "field": "driver", "reports": 1})), true},
		{"misfit naming a field that fits every surface", with(misfit(map[string]any{"surface": "cli", "field": "command", "reports": 1})), true},
		{"misfit naming a context value, not a field", with(misfit(map[string]any{"surface": "cli", "field": "1.4.2", "reports": 1})), true},
		{"misfit with negative reports", with(misfit(map[string]any{"surface": "cli", "field": "driver", "reports": -1})), true},
		{"misfit with fractional reports", with(misfit(map[string]any{"surface": "cli", "field": "driver", "reports": 1.5})), true},
		{"misfit missing reports", with(misfit(map[string]any{"surface": "cli", "field": "driver"})), true},
		{"misfit missing surface", with(misfit(map[string]any{"field": "driver", "reports": 1})), true},
		{"misfit carrying report content", with(misfit(map[string]any{"surface": "cli", "field": "extensionVersion", "reports": 1, "value": "1.4.2"})), true},
	})
}

// failureContextMisfits is closed and keyed by the same surfaces the
// failure report accepts, so Cloud can count a misfit for every surface
// submitFailureDiagnostic stores, and none it cannot.
func TestFailureContextMisfitTotalMatchesTheFailureReport(t *testing.T) {
	doc := loadYAMLMap(t, usageSpecPath)
	schemas := specMap(t, specMap(t, doc, "components"), "schemas")
	assertAdditionalPropertiesFalse(t, "FailureContextMisfitTotal", specMap(t, schemas, "FailureContextMisfitTotal"))
	props, required := schemaProps(t, doc, "FailureContextMisfitTotal")
	assertKeysEqual(t, "FailureContextMisfitTotal", props, "surface", "field", "reports")
	assertStringSliceEqual(t, "FailureContextMisfitTotal.required", required, "surface", "field", "reports")
	fields := stringList(t, "field enum", prop(t, props, "field")["enum"])
	assertStringSliceEqual(t, "FailureContextMisfitTotal.field enum", fields,
		"driver", "browserMajor", "extensionVersion", "exitCode")

	diagnostics := loadYAMLMap(t, diagnosticsSpecPath)
	diagnosticProps, _ := schemaProps(t, diagnostics, "FailureDiagnostic")
	failureProps := nestedProps(t, diagnosticProps, "failure")
	want := stringList(t, "FailureDiagnostic.failure.surface enum", prop(t, failureProps, "surface")["enum"])
	got := stringList(t, "FailureContextMisfitTotal.surface enum", prop(t, props, "surface")["enum"])
	// Same values in the same order, so the generated constants line up.
	if !slices.Equal(got, want) {
		t.Errorf("FailureContextMisfitTotal.surface enum = %v, want FailureDiagnostic's %v", got, want)
	}

	// Every field the total can name is a real failure.context field.
	contextProps := nestedProps(t, failureProps, "context")
	for _, field := range fields {
		if _, ok := contextProps[field]; !ok {
			t.Errorf("FailureContextMisfitTotal.field %q is not a FailureDiagnostic failure.context field", field)
		}
	}
}
