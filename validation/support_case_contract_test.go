package validation

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
	"github.com/getkin/kin-openapi/openapi3filter"
	"github.com/getkin/kin-openapi/routers"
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
		"packageSha256", "appVersion", "consentChecksum", "consentTime",
		"kind", "driftFingerprint")
	assertStringSliceEqual(t, "SupportCaseRequest.required", required,
		"caseId", "reason", "message", "contactPreference")
	assertAdditionalPropertiesFalse(t, "SupportCaseRequest", specMap(t, specMap(t, specMap(t, doc, "components"), "schemas"), "SupportCaseRequest"))
	if got := prop(t, props, "appVersion")["type"]; got != "string" {
		t.Errorf("appVersion type = %v, want string", got)
	}
	reasons := stringList(t, "reason enum", prop(t, props, "reason")["enum"])
	assertStringSliceEqual(t, "reason enum", reasons, "issue", "feedback", "product", "pricing", "connect")
	kinds := stringList(t, "kind enum", prop(t, props, "kind")["enum"])
	assertStringSliceEqual(t, "kind enum", kinds, "user", "platform-drift")
	if got := prop(t, props, "kind")["default"]; got != "user" {
		t.Errorf("kind default = %v, want user", got)
	}
}

func TestSupportCaseRequestBodies(t *testing.T) {
	doc := loadSpec(t, supportSpecPath)
	accepted := map[string]string{
		"package-less case with the app version": `{"caseId":"` + caseUUID + `","reason":"feedback","message":"The sidebar is too narrow.","contactPreference":"reply","email":"person@example.com","appVersion":"1.4.2"}`,
		"case with a package":                    `{"caseId":"` + caseUUID + `","reason":"issue","message":"Sync fails on launch.","contactPreference":"fix-update","email":"person@example.com","packageSha256":"` + caseSHA + `","consentChecksum":"abc","consentTime":"2026-12-18T09:30:00Z"}`,
		"appVersion of exactly 64":               `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","appVersion":"` + strings.Repeat("1", 64) + `"}`,
		"anonymous case":                         `{"caseId":"` + caseUUID + `","reason":"pricing","message":"Is there a team plan?","contactPreference":"anonymous"}`,
		"explicit user kind":                     `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","kind":"user"}`,
		"platform-drift case with fingerprint":   `{"caseId":"` + caseUUID + `","reason":"issue","message":"drift","contactPreference":"anonymous","kind":"platform-drift","driftFingerprint":"` + caseSHA + `","packageSha256":"` + caseSHA + `"}`,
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
		"unknown kind":           `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","kind":"auto"}`,
		"uppercase fingerprint":  `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","kind":"platform-drift","driftFingerprint":"` + strings.ToUpper(caseSHA) + `"}`,
		"short fingerprint":      `{"caseId":"` + caseUUID + `","reason":"issue","message":"x","contactPreference":"anonymous","kind":"platform-drift","driftFingerprint":"deadbeef"}`,
	}
	for name, body := range refused {
		if err := caseBodyErr(t, doc, body); err == nil {
			t.Errorf("%s: schema accepted a body the contract refuses", name)
		}
	}
}

// The package upload and status read: PUT /api/support/cases/{caseId}/package
// and GET /api/support/cases/{caseId}, which the Blowhorn engine calls with the
// management token createSupportCase issued. The requests are the ones the
// engine builds (engine/rust/cli/src/native/diagnostics/case_send.rs) and the
// answers the shapes Cloud's handlers write (server/handlers/support_cases.go
// supportPackageBody and GetSupportCaseStatus): Cloud's token is "sc1." plus
// 64 hex, its package reference the release-asset address of the stored
// archive, and the status read writes issueUrl and packageReference as null
// until they exist.

const (
	caseToken     = "sc1.4f9c2e0a7b1d36e8a5c04f7e9b2d1a6c3e8f05b7d9a2c4e61f0b3d5a7c9e1f2a"
	caseReference = "https://github.com/blowhorn-ai/blowhorn/releases/download/diag-storage-0001/" + caseUUID + ".tgz"
	caseIssueURL  = "https://github.com/blowhorn-ai/blowhorn/issues/7"
)

// caseRoute binds one support case operation for openapi3filter, which then
// checks a request's path, headers and body, and an answer's status and body,
// against the declared operation.
func caseRoute(t *testing.T, doc *openapi3.T, path, method string) *routers.Route {
	t.Helper()
	item := doc.Paths.Value(path)
	if item == nil || item.GetOperation(method) == nil {
		t.Fatalf("%s %s is not declared", method, path)
	}
	return &routers.Route{Spec: doc, Path: path, PathItem: item, Method: method, Operation: item.GetOperation(method)}
}

func caseRequestErr(t *testing.T, route *routers.Route, req *http.Request) error {
	t.Helper()
	return openapi3filter.ValidateRequest(context.Background(), &openapi3filter.RequestValidationInput{
		Request:    req,
		PathParams: map[string]string{"caseId": caseUUID},
		Route:      route,
	})
}

func caseResponseErr(t *testing.T, route *routers.Route, status int, body string) error {
	t.Helper()
	req := httptest.NewRequest(route.Method, "/", nil)
	input := &openapi3filter.ResponseValidationInput{
		RequestValidationInput: &openapi3filter.RequestValidationInput{Request: req, Route: route},
		Status:                 status,
		Header:                 http.Header{"Content-Type": {"application/json"}},
		Options:                &openapi3filter.Options{IncludeResponseStatus: true},
	}
	input.SetBodyBytes([]byte(body))
	return openapi3filter.ValidateResponse(context.Background(), input)
}

// engineUpload is the upload request the engine sends: the reviewed archive as
// application/gzip with the token and the archive's digest.
func engineUpload(archive []byte, digest string) *http.Request {
	req := httptest.NewRequest(http.MethodPut, "/api/support/cases/"+caseUUID+"/package", bytes.NewReader(archive))
	req.Header.Set("X-Support-Case-Token", caseToken)
	req.Header.Set("X-Content-SHA256", digest)
	req.Header.Set("Content-Type", "application/gzip")
	return req
}

func TestSupportCasePackageUpload(t *testing.T) {
	// openapi3filter decodes only the media types it registers; an archive is
	// bytes to it, as application/octet-stream already is.
	openapi3filter.RegisterBodyDecoder("application/gzip", openapi3filter.FileBodyDecoder)
	t.Cleanup(func() { openapi3filter.UnregisterBodyDecoder("application/gzip") })

	raw := loadYAMLMap(t, supportSpecPath)
	op := operation(t, raw, "/api/support/cases/{caseId}/package", "put")
	if op["operationId"] != "uploadSupportCasePackage" {
		t.Errorf("operationId = %v, want uploadSupportCasePackage", op["operationId"])
	}
	// The management token is the only credential: a signed-out client
	// uploads, and a shipped client key never proves who owns a case.
	if sec, ok := op["security"].([]any); !ok || len(sec) != 0 {
		t.Errorf("security = %v, want [] (the token header is the credential)", op["security"])
	}
	if op["x-not-found-status"] != "403" {
		t.Errorf("x-not-found-status = %v, want 403: an unknown case is refused like a wrong token", op["x-not-found-status"])
	}
	assertResponseCodes(t, "uploadSupportCasePackage", op, "200", "400", "403", "409", "413", "415", "422", "429", "500", "502", "503")
	assertRetryAfterOn429(t, raw, "uploadSupportCasePackage", op)
	var types []string
	for mediaType := range specMap(t, specMap(t, op, "requestBody"), "content") {
		types = append(types, mediaType)
	}
	assertStringSliceEqual(t, "uploadSupportCasePackage media types", types,
		"application/gzip", "application/zip", "application/octet-stream", "multipart/form-data")

	doc := loadSpec(t, supportSpecPath)
	route := caseRoute(t, doc, "/api/support/cases/{caseId}/package", http.MethodPut)
	archive := []byte{0x1f, 0x8b, 0x08, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x03}
	if err := caseRequestErr(t, route, engineUpload(archive, caseSHA)); err != nil {
		t.Errorf("the engine's upload request does not match the contract: %v", err)
	}
	refusedRequests := map[string]func(*http.Request){
		"no token":          func(r *http.Request) { r.Header.Del("X-Support-Case-Token") },
		"no digest":         func(r *http.Request) { r.Header.Del("X-Content-SHA256") },
		"text/plain body":   func(r *http.Request) { r.Header.Set("Content-Type", "text/plain") },
		"no archive at all": func(r *http.Request) { r.Body = io.NopCloser(bytes.NewReader(nil)); r.ContentLength = 0 },
	}
	for name, breakIt := range refusedRequests {
		req := engineUpload(archive, caseSHA)
		breakIt(req)
		if err := caseRequestErr(t, route, req); err == nil {
			t.Errorf("%s: the contract accepted an upload Cloud refuses", name)
		}
	}
	// Cloud lowercases X-Content-SHA256 before comparing it, but the schema
	// takes only the lowercase form so generated clients never send another.
	upper := engineUpload(archive, caseSHA)
	upper.Header.Set("X-Content-SHA256", strings.ToUpper(caseSHA))
	if err := caseRequestErr(t, route, upper); err == nil {
		t.Error("uppercase digest: the contract accepted a digest it requires in lowercase")
	}

	receipt := func(state, reference string) string {
		return `{"caseId":"` + caseUUID + `","sha256":"` + caseSHA + `","state":"` + state + `","packageReference":` + reference + `}`
	}
	for _, state := range []string{"pending", "submitted"} {
		if err := caseResponseErr(t, route, http.StatusOK, receipt(state, `"`+caseReference+`"`)); err != nil {
			t.Errorf("Cloud's %s receipt does not match the contract: %v", state, err)
		}
	}
	refusedReceipts := map[string]string{
		"no package reference":   `{"caseId":"` + caseUUID + `","sha256":"` + caseSHA + `","state":"pending"}`,
		"null package reference": receipt("pending", "null"),
		"unknown state":          receipt("stored", `"`+caseReference+`"`),
		"uppercase digest":       strings.Replace(receipt("pending", `"`+caseReference+`"`), caseSHA, strings.ToUpper(caseSHA), 1),
		"a token in the receipt": strings.TrimSuffix(receipt("pending", `"`+caseReference+`"`), "}") + `,"managementToken":"` + caseToken + `"}`,
	}
	for name, body := range refusedReceipts {
		if err := caseResponseErr(t, route, http.StatusOK, body); err == nil {
			t.Errorf("%s: the contract accepted a receipt Cloud never writes", name)
		}
	}
}

func TestSupportCaseStatusRead(t *testing.T) {
	raw := loadYAMLMap(t, supportSpecPath)
	op := operation(t, raw, "/api/support/cases/{caseId}", "get")
	if op["operationId"] != "getSupportCaseStatus" {
		t.Errorf("operationId = %v, want getSupportCaseStatus", op["operationId"])
	}
	if sec, ok := op["security"].([]any); !ok || len(sec) != 0 {
		t.Errorf("security = %v, want [] (the token header is the credential)", op["security"])
	}
	if op["x-not-found-status"] != "403" {
		t.Errorf("x-not-found-status = %v, want 403: an unknown case is refused like a wrong token", op["x-not-found-status"])
	}
	assertResponseCodes(t, "getSupportCaseStatus", op, "200", "400", "403", "429", "500")
	assertRetryAfterOn429(t, raw, "getSupportCaseStatus", op)

	doc := loadSpec(t, supportSpecPath)
	route := caseRoute(t, doc, "/api/support/cases/{caseId}", http.MethodGet)
	read := httptest.NewRequest(http.MethodGet, "/api/support/cases/"+caseUUID, nil)
	read.Header.Set("X-Support-Case-Token", caseToken)
	if err := caseRequestErr(t, route, read); err != nil {
		t.Errorf("a status read with the token does not match the contract: %v", err)
	}
	read.Header.Del("X-Support-Case-Token")
	if err := caseRequestErr(t, route, read); err == nil {
		t.Error("the contract accepted a status read without the token")
	}

	accepted := map[string]string{
		"new case, nothing filed yet": `{"caseId":"` + caseUUID + `","state":"pending","reason":"issue","createdAt":"2026-12-18T09:30:00Z","hasContact":false,"issueUrl":null,"packageReference":null}`,
		"filed case with its package": `{"caseId":"` + caseUUID + `","state":"submitted","reason":"feedback","createdAt":"2026-12-18T09:30:00Z","hasContact":true,"issueUrl":"` + caseIssueURL + `","packageReference":"` + caseReference + `"}`,
	}
	for name, body := range accepted {
		if err := caseResponseErr(t, route, http.StatusOK, body); err != nil {
			t.Errorf("%s: Cloud's status body does not match the contract: %v", name, err)
		}
	}
	refused := map[string]string{
		"carries the message": `{"caseId":"` + caseUUID + `","state":"pending","reason":"issue","createdAt":"2026-12-18T09:30:00Z","hasContact":false,"issueUrl":null,"packageReference":null,"message":"Sync fails on launch."}`,
		"carries the email":   `{"caseId":"` + caseUUID + `","state":"pending","reason":"issue","createdAt":"2026-12-18T09:30:00Z","hasContact":true,"issueUrl":null,"packageReference":null,"email":"person@example.com"}`,
		"no hasContact":       `{"caseId":"` + caseUUID + `","state":"pending","reason":"issue","createdAt":"2026-12-18T09:30:00Z","issueUrl":null,"packageReference":null}`,
		"issueUrl left out":   `{"caseId":"` + caseUUID + `","state":"pending","reason":"issue","createdAt":"2026-12-18T09:30:00Z","hasContact":false,"packageReference":null}`,
		"unknown reason":      `{"caseId":"` + caseUUID + `","state":"pending","reason":"complaint","createdAt":"2026-12-18T09:30:00Z","hasContact":false,"issueUrl":null,"packageReference":null}`,
	}
	for name, body := range refused {
		if err := caseResponseErr(t, route, http.StatusOK, body); err == nil {
			t.Errorf("%s: the contract accepted a status body Cloud never writes", name)
		}
	}

	// The upload receipt and status read report the same states, and the status
	// read the same reasons, that createSupportCase answers and takes.
	statusProps, _ := schemaProps(t, raw, "SupportCaseStatus")
	receiptProps, _ := schemaProps(t, raw, "SupportCasePackageReceipt")
	stateProps, _ := schemaProps(t, raw, "SupportCaseState")
	requestProps, _ := schemaProps(t, raw, "SupportCaseRequest")
	assertStringSliceEqual(t, "SupportCaseStatus.state enum", stringList(t, "status state", prop(t, statusProps, "state")["enum"]),
		stringList(t, "case state", prop(t, stateProps, "state")["enum"])...)
	assertStringSliceEqual(t, "SupportCasePackageReceipt.state enum", stringList(t, "receipt state", prop(t, receiptProps, "state")["enum"]),
		stringList(t, "case state", prop(t, stateProps, "state")["enum"])...)
	assertStringSliceEqual(t, "SupportCaseStatus.reason enum", stringList(t, "status reason", prop(t, statusProps, "reason")["enum"]),
		stringList(t, "request reason", prop(t, requestProps, "reason")["enum"])...)
}
