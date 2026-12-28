package validation

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
	invitationv1beta3 "github.com/meshery/schemas/models/v1beta3/invitation"
)

// signupRequestsProviderBody is the page Layer5 Cloud serves for
// getSignupRequests: its SignupRequestsPage puts the rows under signupData
// (meshery/schemas#1159, layer5io/meshery-cloud#5985).
const signupRequestsProviderBody = `{
	"signupData": [{
		"id": "6f1c5b4e-2a3d-4e8f-9b0a-1c2d3e4f5a6b",
		"firstName": "Ada",
		"lastName": "Lovelace",
		"email": "ada@example.com",
		"occupation": "Engineer",
		"organization": "Analytical Engines",
		"role": "Developer",
		"formType": "playground",
		"status": "pending",
		"taskId": "T-1",
		"taskLink": "https://example.com/tasks/T-1",
		"createdAt": "2026-12-01T10:00:00Z",
		"updatedAt": "2026-12-02T10:00:00Z"
	}],
	"page": 0,
	"pageSize": 10,
	"totalCount": 1
}`

func TestSignupRequestsPageMatchesTheProviderWire(t *testing.T) {
	spec := mustLoadAPISpec(t, invitationV1beta3Spec)
	page := signupRequestsResponseSchema(t, spec)

	if _, ok := page.Properties["signupData"]; !ok {
		t.Fatal("SignupRequestsPage must declare its rows as signupData, the key the provider serves")
	}
	if _, ok := page.Properties["data"]; ok {
		t.Error("SignupRequestsPage must not declare data: the provider never serves it")
	}

	var body any
	if err := json.Unmarshal([]byte(signupRequestsProviderBody), &body); err != nil {
		t.Fatal(err)
	}
	if err := page.VisitJSON(body); err != nil {
		t.Errorf("the provider's page does not validate: %v", err)
	}

	// The rows are typed as SignupData, so an undeclared row field is rejected
	// instead of passing through an open object.
	rows := body.(map[string]any)["signupData"].([]any)
	rows[0].(map[string]any)["unknownField"] = "x"
	if err := page.VisitJSON(body); err == nil {
		t.Error("a signupData row with an undeclared field must not validate")
	}
}

func TestSignupRequestsPageGoModelDecodesTheProviderWire(t *testing.T) {
	var page invitationv1beta3.SignupRequestsPage
	if err := json.Unmarshal([]byte(signupRequestsProviderBody), &page); err != nil {
		t.Fatal(err)
	}
	if page.SignupData == nil || len(*page.SignupData) != 1 {
		t.Fatalf("SignupData = %v, want the provider's one row", page.SignupData)
	}
	row := (*page.SignupData)[0]
	if row.FirstName == nil || *row.FirstName != "Ada" || row.Email == nil || string(*row.Email) != "ada@example.com" {
		t.Errorf("row = %+v, want the provider's fields decoded", row)
	}
	if page.TotalCount != 1 || page.PageSize != 10 {
		t.Errorf("totalCount, pageSize = %d, %d, want 1, 10", page.TotalCount, page.PageSize)
	}
}

// An empty Go page must leave signupData out rather than send null: the spec
// does not allow null, and the omitted key is a valid empty page.
func TestSignupRequestsPageGoModelEncodesAnEmptyPageAsValid(t *testing.T) {
	encoded, err := json.Marshal(invitationv1beta3.SignupRequestsPage{PageSize: 10})
	if err != nil {
		t.Fatal(err)
	}
	var body map[string]any
	if err := json.Unmarshal(encoded, &body); err != nil {
		t.Fatal(err)
	}
	if _, ok := body["signupData"]; ok {
		t.Errorf("an empty page encodes as %s, want signupData omitted", encoded)
	}
	page := signupRequestsResponseSchema(t, mustLoadAPISpec(t, invitationV1beta3Spec))
	if err := page.VisitJSON(body); err != nil {
		t.Errorf("an empty page %s does not validate: %v", encoded, err)
	}
}

func signupRequestsResponseSchema(t *testing.T, spec *openapi3.T) *openapi3.Schema {
	t.Helper()
	operation := spec.Paths.Value("/api/identity/users/request").GetOperation(http.MethodGet)
	if operation == nil {
		t.Fatal("GET /api/identity/users/request is not declared")
	}
	response := operation.Responses.Value("200")
	if response == nil || response.Value == nil {
		t.Fatal("getSignupRequests declares no 200 response")
	}
	return response.Value.Content.Get("application/json").Schema.Value
}
