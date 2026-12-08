package validation

import (
	"path/filepath"
	"reflect"
	"testing"
)

// A plan miss explains itself. When a call is refused because the acting
// organization's plan lacks a feature (or a plan the route needs), the 403
// MeshkitError body carries `planRequirement`, and a hosted MCP tool error
// with code `plan_required` carries the same object, so a person in a UI, a
// REST client and a model read one set of facts: which feature, in human
// terms; the organization's current plans; the plans that include it; where
// the plan is changed; and who may change it. See
// docs/feature-entitlement-contract.md ("A plan miss explains itself") and
// docs/mcp-operation-contract.md ("Tool errors").

const planMissBody = `{
  "error": "Blowhorn browser automation is not included in this organization's plan (Personal).",
  "code": "meshery_cloud-3924",
  "severity": "alert",
  "suggestedRemediation": ["An Organization Admin can change the plan to Blowhorn Free, Blowhorn Solo or Blowhorn Team."],
  "planRequirement": {
    "organizationId": "11111111-1111-4111-8111-111111111111",
    "feature": "BlowhornBrowserAutomation",
    "featureTitle": "Blowhorn browser automation",
    "currentPlans": ["Personal"],
    "eligiblePlans": ["Blowhorn Free", "Blowhorn Solo", "Blowhorn Team"],
    "upgradeUrl": "https://cloud.example.com/account/plans",
    "upgradeRoles": ["Organization Admin", "Organization Owner"]
  }
}`

const planRequiredToolError = `{
  "code": "plan_required",
  "message": "Blowhorn browser automation is not included in this organization's plan (Personal).",
  "httpStatus": 403,
  "errorCode": "meshery_cloud-3924",
  "remedy": "Tell the user an Organization Admin can change the plan at https://cloud.example.com/account/plans.",
  "planRequirement": {
    "organizationId": "11111111-1111-4111-8111-111111111111",
    "feature": "BlowhornBrowserAutomation",
    "featureTitle": "Blowhorn browser automation",
    "currentPlans": [],
    "eligiblePlans": ["Blowhorn Free"],
    "upgradeRoles": ["Organization Admin"]
  }
}`

func TestPlanRequirementContract(t *testing.T) {
	root := repoRootDir(t)
	v1beta2 := loadOpenAPIDocument(t, filepath.Join(root, coreV1beta2Spec))
	v1alpha1 := loadOpenAPIDocument(t, filepath.Join(root, coreV1alpha1Spec))

	canonical := mustLookup(t, v1beta2, "components", "schemas", "PlanRequirement")
	if mirror := mustLookup(t, v1alpha1, "components", "schemas", "PlanRequirement"); !reflect.DeepEqual(canonical, mirror) {
		t.Error("v1alpha1/core PlanRequirement differs from v1beta2/core; keep the mirror identical (models/core resolves the MeshkitError reference through v1alpha1)")
	}
	if got := sequenceStrings(mustValue(canonical, "required")); !reflect.DeepEqual(got, []string{"organizationId", "currentPlans", "eligiblePlans", "upgradeRoles"}) {
		t.Errorf("PlanRequirement required = %v", got)
	}
	if got := sortedMappingKeys(mustValue(canonical, "properties")); !reflect.DeepEqual(got, []string{"currentPlans", "eligiblePlans", "feature", "featureTitle", "organizationId", "upgradeRoles", "upgradeUrl"}) {
		t.Errorf("PlanRequirement properties = %v", got)
	}
	if got := mustValue(canonical, "additionalProperties"); got != false {
		t.Errorf("PlanRequirement additionalProperties = %v, want false", got)
	}

	for _, schema := range []string{"MeshkitError", "McpToolError"} {
		ref := mustLookup(t, v1beta2, "components", "schemas", schema, "properties", "planRequirement", "$ref")
		if ref != "#/components/schemas/PlanRequirement" {
			t.Errorf("%s.planRequirement $ref = %v, want the named PlanRequirement", schema, ref)
		}
	}

	spec := loadSpec(t, coreV1beta2Spec)
	cases := []struct {
		schema string
		valid  string
		breaks map[string]func(map[string]any)
	}{
		{
			schema: "MeshkitError",
			valid:  planMissBody,
			breaks: map[string]func(map[string]any){
				"unknown requirement field": func(b map[string]any) { b["planRequirement"].(map[string]any)["price"] = 19 },
				"no organization":           func(b map[string]any) { delete(b["planRequirement"].(map[string]any), "organizationId") },
				"no current plans list":     func(b map[string]any) { delete(b["planRequirement"].(map[string]any), "currentPlans") },
				"no eligible plans list":    func(b map[string]any) { delete(b["planRequirement"].(map[string]any), "eligiblePlans") },
				"nobody can upgrade":        func(b map[string]any) { b["planRequirement"].(map[string]any)["upgradeRoles"] = []any{} },
				"empty plan name":           func(b map[string]any) { b["planRequirement"].(map[string]any)["eligiblePlans"] = []any{""} },
			},
		},
		{
			schema: "McpToolError",
			valid:  planRequiredToolError,
			breaks: map[string]func(map[string]any){
				"no code":         func(b map[string]any) { delete(b, "code") },
				"no message":      func(b map[string]any) { delete(b, "message") },
				"unknown field":   func(b map[string]any) { b["hint"] = "x" },
				"negative retry":  func(b map[string]any) { b["retryAfterSeconds"] = -1 },
				"bad requirement": func(b map[string]any) { b["planRequirement"] = map[string]any{"feature": "BlowhornScheduler"} },
				"choice with junk": func(b map[string]any) {
					b["choices"] = []any{map[string]any{"id": "11111111-1111-4111-8111-111111111111", "name": "a", "description": "", "role": "admin"}}
				},
			},
		},
	}
	for _, c := range cases {
		t.Run(c.schema, func(t *testing.T) {
			schema := schemaOf(t, spec, c.schema)
			if err := schema.VisitJSON(decodeExample(t, c.valid)); err != nil {
				t.Fatalf("valid example refused: %v", err)
			}
			for name, br := range c.breaks {
				body := decodeExample(t, c.valid)
				br(body)
				if err := schema.VisitJSON(body); err == nil {
					t.Errorf("%s: invalid example accepted", name)
				}
			}
		})
	}

	// A MeshkitError that is not a plan miss stays valid without the field.
	plain := decodeExample(t, `{"error":"The account lacks the permission","code":"meshery_cloud-1000"}`)
	if err := schemaOf(t, spec, "MeshkitError").VisitJSON(plain); err != nil {
		t.Errorf("a MeshkitError without planRequirement refused: %v", err)
	}
	// An organization selection tool error carries the named choices.
	selection := decodeExample(t, `{"code":"organization_selection_required","message":"Choose an organization.","choices":[{"id":"11111111-1111-4111-8111-111111111111","name":"A","description":""},{"id":"22222222-2222-4222-8222-222222222222","name":"B","description":""}]}`)
	if err := schemaOf(t, spec, "McpToolError").VisitJSON(selection); err != nil {
		t.Errorf("an organization selection tool error refused: %v", err)
	}
}
