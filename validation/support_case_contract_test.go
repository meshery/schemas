package validation

import (
	"encoding/json"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// The support case contract: POST /api/support/cases takes caseId, reason,
// message, contactPreference and an optional reply address, packageSha256 and
// appVersion, so Cloud and the Blowhorn engine share one generated type. The
// accepted bodies are what the engine sends and Cloud's PostSupportCase takes
// (server/support/types.go normalize). The schema is deliberately stricter
// than Cloud's decoder today: Cloud lowercases packageSha256 and ignores
// unknown keys and a non-string appVersion, while the schema refuses them so
// generated clients cannot produce them.

func caseBodyErr(t *testing.T, doc *openapi3.T, body string) error {
	t.Helper()
	var v any
	if err := json.Unmarshal([]byte(body), &v); err != nil {
		t.Fatalf("test body is not JSON: %v", err)
	}
	return schemaOf(t, doc, "SupportCaseRequest").VisitJSON(v, openapi3.MultiErrors())
}

const (
	caseUUID = "6f1d3a52-0a5e-4a53-9b0e-1c7d2f4a8e10"
	caseSHA  = "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
)

func TestSupportCaseOperation(t *testing.T) {
	doc := loadYAMLMap(t, supportSpecPath)
	op := operation(t, doc, "/api/support/cases", "post")
	if op["operationId"] != "createSupportCase" {
		t.Errorf("operationId = %v, want createSupportCase", op["operationId"])
	}
	assertClientKeyOrJWT(t, "support case operation", op)
	// Cloud answers 201 for a new case and 200 for a replay; 409 when the
	// caseId was reused with different content.
	assertResponseCodes(t, "createSupportCase", op, "200", "201", "400", "401", "409", "413", "429", "500")
	assertRetryAfterOn429(t, doc, "createSupportCase", op)

	// A replay without the proof is documented to answer 200, so the header
	// cannot be required at the operation level.
	params, _ := op["parameters"].([]any)
	if len(params) != 1 || params[0].(map[string]any)["name"] != "X-Support-Creation-Proof" || params[0].(map[string]any)["required"] != false {
		t.Errorf("parameters = %v, want only an optional X-Support-Creation-Proof", params)
	}
	// Cloud issues the management token on every 201, and clients rely on it.
	created := responseSchema(t, doc, op, "201")
	if created["$ref"] != "#/components/schemas/SupportCaseCreated" {
		t.Errorf("201 schema = %v, want SupportCaseCreated", created)
	}
	createdSchema := specMap(t, specMap(t, specMap(t, doc, "components"), "schemas"), "SupportCaseCreated")
	var requiresToken bool
	for _, part := range createdSchema["allOf"].([]any) {
		if req, ok := part.(map[string]any)["required"].([]any); ok && len(req) == 1 && req[0] == "managementToken" {
			requiresToken = true
		}
	}
	if !requiresToken {
		t.Errorf("SupportCaseCreated does not require managementToken: %v", createdSchema)
	}

	props, required := schemaProps(t, doc, "SupportCaseRequest")
	assertKeysEqual(t, "SupportCaseRequest", props,
		"caseId", "reason", "message", "contactPreference", "email", "name",
		"packageSha256", "appVersion", "consentChecksum", "consentTime")
	assertStringSliceEqual(t, "SupportCaseRequest.required", required,
		"caseId", "reason", "message", "contactPreference")
	assertAdditionalPropertiesFalse(t, "SupportCaseRequest", specMap(t, specMap(t, specMap(t, doc, "components"), "schemas"), "SupportCaseRequest"))
	if got := prop(t, props, "appVersion")["type"]; got != "string" {
		t.Errorf("appVersion type = %v, want string", got)
	}
	reasons := stringList(t, "reason enum", prop(t, props, "reason")["enum"])
	assertStringSliceEqual(t, "reason enum", reasons, "issue", "feedback", "product", "pricing", "connect")
}

func TestSupportCaseRequestBodies(t *testing.T) {
	doc := loadSpec(t, supportSpecPath)
	accepted := map[string]string{
		"package-less case with the app version": `{"caseId":"` + caseUUID + `","reason":"feedback","message":"The sidebar is too narrow.","contactPreference":"reply","email":"person@example.com","appVersion":"1.4.2"}`,
		"case with a package":                    `{"caseId":"` + caseUUID + `","reason":"issue","message":"Sync fails on launch.","contactPreference":"fix-update","email":"person@example.com","packageSha256":"` + caseSHA + `","consentChecksum":"abc","consentTime":"2026-12-18T09:30:00Z"}`,
		"appVersion of exactly 64":               `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","appVersion":"` + strings.Repeat("1", 64) + `"}`,
		"anonymous case":                         `{"caseId":"` + caseUUID + `","reason":"pricing","message":"Is there a team plan?","contactPreference":"anonymous"}`,
	}
	for name, body := range accepted {
		if err := caseBodyErr(t, doc, body); err != nil {
			t.Errorf("%s: schema refused a body the contract accepts: %v", name, err)
		}
	}
	refused := map[string]string{
		"no message":             `{"caseId":"` + caseUUID + `","reason":"issue","contactPreference":"anonymous"}`,
		"unknown reason":         `{"caseId":"` + caseUUID + `","reason":"complaint","message":"x","contactPreference":"anonymous"}`,
		"caseId is not a uuid":   `{"caseId":"123","reason":"issue","message":"x","contactPreference":"anonymous"}`,
		"uppercase package hash": `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","packageSha256":"` + strings.ToUpper(caseSHA) + `"}`,
		"appVersion is a number": `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","appVersion":1.4}`,
		"unknown key":            `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","version":"1.4.2"}`,
		"empty appVersion":       `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","appVersion":""}`,
		"appVersion over 64":     `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","appVersion":"` + strings.Repeat("1", 65) + `"}`,
		"unknown contact choice": `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"phone"}`,
	}
	for name, body := range refused {
		if err := caseBodyErr(t, doc, body); err == nil {
			t.Errorf("%s: schema accepted a body the contract refuses", name)
		}
	}
}
