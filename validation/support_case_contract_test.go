package validation

import (
	"encoding/json"
	"path/filepath"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// Intent: the captain asked for a support-case API construct, POST
// /api/support/cases with caseId, reason, message, a reply address, an
// optional packageSha256 and an optional appVersion string, so Cloud and the
// Blowhorn engine use the generated type. The bodies below are what the
// Blowhorn engine sends and what Cloud's PostSupportCase accepts or refuses
// (server/support/types.go normalize).

func loadSupportSpec(t *testing.T) *openapi3.T {
	t.Helper()
	loader := openapi3.NewLoader()
	loader.IsExternalRefsAllowed = true
	doc, err := loader.LoadFromFile(filepath.Join(repoRootDir(t), supportSpecPath))
	if err != nil {
		t.Fatalf("load %s: %v", supportSpecPath, err)
	}
	return doc
}

func caseBodyErr(t *testing.T, doc *openapi3.T, body string) error {
	t.Helper()
	var v any
	if err := json.Unmarshal([]byte(body), &v); err != nil {
		t.Fatalf("test body is not JSON: %v", err)
	}
	schema := doc.Components.Schemas["SupportCaseRequest"]
	if schema == nil {
		t.Fatal("SupportCaseRequest is not declared")
	}
	return schema.Value.VisitJSON(v, openapi3.MultiErrors())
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
	doc := loadSupportSpec(t)
	accepted := map[string]string{
		"package-less case with the app version": `{"caseId":"` + caseUUID + `","reason":"feedback","message":"The sidebar is too narrow.","contactPreference":"reply","email":"person@example.com","appVersion":"1.4.2"}`,
		"case with a package":                    `{"caseId":"` + caseUUID + `","reason":"issue","message":"Sync fails on launch.","contactPreference":"fix-update","email":"person@example.com","packageSha256":"` + caseSHA + `","consentChecksum":"abc","consentTime":"2026-12-18T09:30:00Z"}`,
		"anonymous case":                         `{"caseId":"` + caseUUID + `","reason":"pricing","message":"Is there a team plan?","contactPreference":"anonymous"}`,
	}
	for name, body := range accepted {
		if err := caseBodyErr(t, doc, body); err != nil {
			t.Errorf("%s: schema refused a body Cloud accepts: %v", name, err)
		}
	}
	refused := map[string]string{
		"no message":             `{"caseId":"` + caseUUID + `","reason":"issue","contactPreference":"anonymous"}`,
		"unknown reason":         `{"caseId":"` + caseUUID + `","reason":"complaint","message":"x","contactPreference":"anonymous"}`,
		"caseId is not a uuid":   `{"caseId":"123","reason":"issue","message":"x","contactPreference":"anonymous"}`,
		"uppercase package hash": `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","packageSha256":"` + strings.ToUpper(caseSHA) + `"}`,
		"appVersion is a number": `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","appVersion":1.4}`,
		"unknown key":            `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","version":"1.4.2"}`,
		"unknown contact choice": `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"phone"}`,
	}
	for name, body := range refused {
		if err := caseBodyErr(t, doc, body); err == nil {
			t.Errorf("%s: schema accepted a body Cloud refuses", name)
		}
	}
}
