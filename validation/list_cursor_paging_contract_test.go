package validation

import (
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// TestOptionalKeysetCursorPagingContract pins the additive optional keyset
// (cursor + limit) paging contract across the seven list routes defined in
// docs/http-api-design.md (layer5io/meshery-cloud#6688).
func TestOptionalKeysetCursorPagingContract(t *testing.T) {
	cases := []struct {
		name           string
		specPath       string
		routePath      string
		operationID    string
		pageSchemaName string
		itemsProp      string
		requiredFields []string
		offsetParams   []string
	}{
		{name: "content_items", specPath: "schemas/constructs/v1beta3/content_item/api.yml", routePath: "/api/content-items", operationID: "listContentItems", pageSchemaName: "ContentItemPage", itemsProp: "contentItems", offsetParams: []string{"page", "pageSize", "pagesize", "order"}},
		{name: "schedules", specPath: "schemas/constructs/v1beta3/schedule/api.yml", routePath: "/api/schedules", operationID: "listSchedules", pageSchemaName: "SchedulePage", itemsProp: "schedules", requiredFields: []string{"page", "pageSize", "totalCount", "schedules"}, offsetParams: []string{"page", "pageSize", "order"}},
		{name: "profiles", specPath: "schemas/constructs/v1beta3/profile/api.yml", routePath: "/api/profiles", operationID: "getProfiles", pageSchemaName: "ProfilePage", itemsProp: "profiles", requiredFields: []string{"page", "pageSize", "totalCount", "profiles"}, offsetParams: []string{"page", "pageSize", "pagesize", "order"}},
		{name: "connections", specPath: "schemas/constructs/v1beta3/connection/api.yml", routePath: "/api/integrations/connections", operationID: "getConnections", pageSchemaName: "ConnectionPage", itemsProp: "connections", requiredFields: []string{"connections", "totalCount", "page", "pageSize"}, offsetParams: []string{"page", "pageSize", "order"}},
		{name: "ledger_entries", specPath: "schemas/constructs/v1beta3/ledger/api.yml", routePath: "/api/ledgers/{ledger}/entries", operationID: "listLedgerEntries", pageSchemaName: "LedgerEntryPage", itemsProp: "ledgerEntries", requiredFields: []string{"page", "pageSize", "totalCount", "ledgerEntries"}, offsetParams: []string{"page", "pageSize", "order"}},
		{name: "events", specPath: "schemas/constructs/v1beta3/event/api.yml", routePath: "/api/events/list", operationID: "getEvents", pageSchemaName: "EventsPage", itemsProp: "data", offsetParams: []string{"page", "pagesize", "order"}},
		{name: "org_users", specPath: "schemas/constructs/v1beta2/user/api.yml", routePath: "/api/identity/orgs/{orgId}/users", operationID: "getUsersForOrg", pageSchemaName: "UsersPageForAdmin", itemsProp: "data", offsetParams: []string{"page", "pageSize", "order"}},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			spec := mustLoadAPISpec(t, tc.specPath)

			pathItem := spec.Paths.Value(tc.routePath)
			if pathItem == nil || pathItem.Get == nil {
				t.Fatalf("%s: GET %s not found", tc.specPath, tc.routePath)
			}
			op := pathItem.Get
			if op.OperationID != tc.operationID {
				t.Fatalf("operationId = %q, want %q", op.OperationID, tc.operationID)
			}

			paramsByName := make(map[string]*openapi3.Parameter, len(op.Parameters))
			for _, pRef := range op.Parameters {
				if pRef == nil || pRef.Value == nil {
					continue
				}
				paramsByName[pRef.Value.Name] = pRef.Value
			}

			for _, name := range tc.offsetParams {
				p, ok := paramsByName[name]
				if !ok {
					t.Errorf("offset parameter %q missing on %s", name, tc.operationID)
					continue
				}
				if p.In != "query" || p.Required {
					t.Errorf("offset parameter %q must be optional query param, got in=%q required=%v", name, p.In, p.Required)
				}
			}

			cursorParam, ok := paramsByName["cursor"]
			if !ok {
				t.Fatalf("cursor parameter missing on %s", tc.operationID)
			}
			if cursorParam.In != "query" || cursorParam.Required {
				t.Errorf("cursor must be optional query param, got in=%q required=%v", cursorParam.In, cursorParam.Required)
			}
			if cursorParam.Schema == nil || cursorParam.Schema.Value == nil {
				t.Fatalf("cursor parameter has nil schema")
			}
			cs := cursorParam.Schema.Value
			if !cs.Type.Is("string") || cs.MinLength != 1 || cs.MaxLength == nil || *cs.MaxLength != 512 {
				t.Errorf("cursor schema must be string 1..512, got type=%v min=%d max=%v", cs.Type, cs.MinLength, cs.MaxLength)
			}

			limitParam, ok := paramsByName["limit"]
			if !ok {
				t.Fatalf("limit parameter missing on %s", tc.operationID)
			}
			if limitParam.In != "query" || limitParam.Required {
				t.Errorf("limit must be optional query param, got in=%q required=%v", limitParam.In, limitParam.Required)
			}
			if limitParam.Schema == nil || limitParam.Schema.Value == nil {
				t.Fatalf("limit parameter has nil schema")
			}
			ls := limitParam.Schema.Value
			if !ls.Type.Is("integer") || ls.Min == nil || *ls.Min != 1 || ls.Max == nil || *ls.Max != 500 {
				t.Errorf("limit schema must be integer 1..500, got type=%v min=%v max=%v", ls.Type, ls.Min, ls.Max)
			}

			if op.Responses == nil || op.Responses.Value("400") == nil {
				t.Errorf("%s must declare a 400 response", tc.operationID)
			}

			pageRef := spec.Components.Schemas[tc.pageSchemaName]
			if pageRef == nil || pageRef.Value == nil {
				t.Fatalf("%s: schema %s not found", tc.specPath, tc.pageSchemaName)
			}
			page := pageRef.Value

			for _, prop := range []string{"page", "pageSize", "totalCount", tc.itemsProp} {
				if _, ok := page.Properties[prop]; !ok {
					t.Errorf("%s missing existing property %q", tc.pageSchemaName, prop)
				}
			}

			reqSet := make(map[string]bool, len(page.Required))
			for _, r := range page.Required {
				reqSet[r] = true
			}
			for _, r := range tc.requiredFields {
				if !reqSet[r] {
					t.Errorf("%s must keep required property %q", tc.pageSchemaName, r)
				}
			}
			if reqSet["nextCursor"] {
				t.Errorf("%s must NOT require nextCursor (must stay omitted in offset mode)", tc.pageSchemaName)
			}

			nextCursorRef, ok := page.Properties["nextCursor"]
			if !ok || nextCursorRef == nil || nextCursorRef.Value == nil {
				t.Fatalf("%s missing nextCursor property", tc.pageSchemaName)
			}
			nc := nextCursorRef.Value
			if !nc.Type.Is("string") || !nc.Nullable || nc.MaxLength == nil || *nc.MaxLength != 512 {
				t.Errorf("%s.nextCursor must be nullable string maxLength 512, got type=%v nullable=%v maxLength=%v", tc.pageSchemaName, nc.Type, nc.Nullable, nc.MaxLength)
			}
		})
	}
}
