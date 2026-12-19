package validation

import (
	"testing"
)

// These tests pin the schema step of Blowhorn issue 2228 (anonymous link
// click counts), as decided in the approved plan: a closed LinkClickBatch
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
			map[string]any{"day": "2026-12-18", "linkId": "docs:getting-started", "surface": "popover", "count": 3},
			map[string]any{"day": "2026-12-18", "linkId": "host:github.com", "surface": "console", "count": 1},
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
	assertAdditionalPropertiesFalse(t, "LinkClickBatch", specMap(t, schemas, "LinkClickBatch"))
	assertAdditionalPropertiesFalse(t, "LinkClickCount", specMap(t, schemas, "LinkClickCount"))
	props, required := schemaProps(t, doc, "LinkClickBatch")
	assertKeysEqual(t, "LinkClickBatch", props, "installId", "client", "counts")
	assertStringSliceEqual(t, "LinkClickBatch.required", required, "installId", "client", "counts")
	assertAdditionalPropertiesFalse(t, "LinkClickBatch.client", prop(t, props, "client"))
	countProps, countRequired := schemaProps(t, doc, "LinkClickCount")
	assertKeysEqual(t, "LinkClickCount", countProps, "day", "linkId", "surface", "count")
	assertStringSliceEqual(t, "LinkClickCount.required", countRequired, "day", "linkId", "surface", "count")
}

func TestLinkClickBatchValidation(t *testing.T) {
	spec := loadSpec(t, usageSpecPath)
	batch := schemaOf(t, spec, "LinkClickBatch")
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
		{"surface not lowercase", mutatedBatch(func(b map[string]any) { firstCount(b)["surface"] = "Popover" }), true},
		{"link id with a query string", mutatedBatch(func(b map[string]any) { firstCount(b)["linkId"] = "host:github.com?tab=repositories" }), true},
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
	if body["$ref"] != "#/components/schemas/LinkClickBatch" {
		t.Errorf("requestBody schema = %v, want LinkClickBatch", body["$ref"])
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
		{"usageEndpoint not a string", map[string]any{"providerType": "remote", "usageEndpoint": true}, true},
	}
	checkCases(t, capability, nil, cases)
}
