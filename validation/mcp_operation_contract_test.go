package validation

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"sort"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// The hosted MCP server generates its tools from x-mcp operations
// (docs/mcp-operation-contract.md). These tests pin which operations carry
// it, that the whole tree passes Rule 48, and the scope map that gives each
// scope exactly one keychain.

// hostedMcpReads is every operation that carries x-mcp, with its scope.
// Adding a tool is one x-mcp annotation plus one line here.
var hostedMcpReads = map[string]string{
	"listContentItems":          "content:read",
	"getContentItem":            "content:read",
	"getConnections":            "connections:read",
	"getEvents":                 "events:read",
	"listSchedules":             "schedule:read",
	"getScheduleById":           "schedule:read",
	"getUser":                   "account:read",
	"getFeaturesByOrganization": "account:read",
	"getPlatformSessions":       "connections:read",
	"getChromeProfileMappings":  "connections:read",
	"listMediaAssets":           "content:read",
	"getMediaAsset":             "content:read",
	"getMediaAssetQuota":        "content:read",
	"getOrgSchedulePause":       "schedule:read",
	"getOrgScheduleStop":        "schedule:read",
	"getMentionAliases":         "content:read",
	// Profiles and the workspaces they are assigned to.
	"getProfiles":                  "profiles:read",
	"getProfileById":               "profiles:read",
	"getProfileConnectionMappings": "profiles:read",
	"getProfileConnections":        "profiles:read",
	"getWorkspaces":                "profiles:read",
	"getWorkspaceById":             "profiles:read",
	"getProfilesOfWorkspace":       "profiles:read",
	// Approval requests: reading only; approve and deny are never tools.
	"listRequests": "approvals:read",
	"getRequest":   "approvals:read",
	// Identity and fleet.
	"getOrgs":                             "account:read",
	"getDesktopConnectionsOfOrganization": "connections:read",
	// Analytics: typed reads over the analytics ledgers and the run records,
	// and the entitlement summary (docs/analytics-contract.md).
	"listFollowerHistory":      "analytics:read",
	"listActivityMetrics":      "analytics:read",
	"listFollowerMetrics":      "analytics:read",
	"listContentMetrics":       "analytics:read",
	"listFollowerDemographics": "analytics:read",
	"getActivityResult":        "analytics:read",
	// The analytics history tables (docs/analytics-history-contract.md): the
	// reads that are tools. The daily reads, the writes and the take-out are not.
	"listMetricSubjects":    "analytics:read",
	"listMetricDefinitions": "analytics:read",
	"listActivities":        "analytics:read",
	"listMetricRollups":     "analytics:read",
	"listMetricTotals":      "analytics:read",
	"listRuns":              "events:read",
	"getRunSummary":         "events:read",
	"listRunKinds":          "events:read",
	"getEntitlementSummary": "account:read",
}

// hostedMcpWrites is every POST or PUT operation that carries x-mcp: the
// content item writes (insert, whole-item update, field merge and retract),
// media asset writes createMediaAsset and completeMediaAsset, the schedule
// writes createSchedule and updateSchedule, and the narrow organization-wide
// pause and stop. No tool approves or denies, so a hold on an AI app's write
// is lifted only by a person, and none deletes or shortens a retention
// (updateMediaAsset is not a tool).
var hostedMcpWrites = map[string]string{
	"insertContentItem":       "content:write",
	"updateContentItem":       "content:write",
	"updateContentItemFields": "content:write",
	"retractContentItem":      "content:write",
	"createMediaAsset":        "content:write",
	"completeMediaAsset":      "content:write",
	"createSchedule":          "schedule:write",
	"updateSchedule":          "schedule:write",
	"updateOrgSchedulePause":  "controls:write",
	"updateOrgScheduleStop":   "controls:write",
}

// hostedMcpTools is every x-mcp operation, reads and writes.
func hostedMcpTools() map[string]string {
	all := map[string]string{}
	for id, scope := range hostedMcpReads {
		all[id] = scope
	}
	for id, scope := range hostedMcpWrites {
		all[id] = scope
	}
	return all
}

type permissionRow struct {
	name      string // generated constant name (the Moniker column)
	function  string
	keychain  string
	rolesCols []int // 1-based role columns marked
	id        string
}

// readPermissionsCSV returns the key rows by constant name and the keychain
// definitions by name (name -> id).
func readPermissionsCSV(t *testing.T, root string) (map[string]permissionRow, map[string]string) {
	t.Helper()
	f, err := os.Open(filepath.Join(root, "build/permissions.csv"))
	if err != nil {
		t.Fatalf("open permissions.csv: %v", err)
	}
	defer func() { _ = f.Close() }()
	r := csv.NewReader(f)
	r.FieldsPerRecord = -1
	rows, err := r.ReadAll()
	if err != nil {
		t.Fatalf("read permissions.csv: %v", err)
	}
	keys := map[string]permissionRow{}
	keychains := map[string]string{}
	for _, row := range rows[2:] {
		if len(row) < 37 {
			continue
		}
		if row[0] == "Security Management" && row[1] == "Keychains" && row[27] != "" {
			keychains[row[2]] = row[27]
			continue
		}
		if row[29] == "" || row[36] == "" {
			continue
		}
		var roles []int
		for col := 17; col <= 23; col++ {
			if strings.TrimSpace(row[col]) != "" {
				roles = append(roles, col)
			}
		}
		keys[row[36]] = permissionRow{name: row[36], function: row[2], keychain: row[27], rolesCols: roles, id: row[29]}
	}
	return keys, keychains
}

// scopeEntry is one scope of build/oauth-scopes.json.
type scopeEntry struct {
	Keychain    string   `json:"keychain"`
	Description string   `json:"description"`
	Keys        []string `json:"keys"`
}

type scopeFile struct {
	Scopes map[string]scopeEntry `json:"scopes"`
}

func readScopeFile(t *testing.T, root string) scopeFile {
	t.Helper()
	data, err := os.ReadFile(filepath.Join(root, "build/oauth-scopes.json"))
	if err != nil {
		t.Fatalf("read oauth-scopes.json: %v", err)
	}
	var sf scopeFile
	if err := json.Unmarshal(data, &sf); err != nil {
		t.Fatalf("parse oauth-scopes.json: %v", err)
	}
	return sf
}

// Only the hosted reads and the hosted writes carry x-mcp, every one
// exposed with its scope, and the real tree passes Rule 48.
func TestHostedMcpOperationsAreExactlyTheHostedReads(t *testing.T) {
	root := repoRootDir(t)
	got := map[string]string{}
	var violations []Violation
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			t.Errorf("%s could not be loaded, so its x-mcp operations went unchecked: %v", relPath, loadErr)
			return
		}
		violations = append(violations, checkRule48(relPath, doc, AuditOptions{RootDir: root})...)
		for _, item := range doc.Paths.Map() {
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil {
					continue
				}
				raw, ok := op.Extensions[mcpExtension]
				if !ok {
					continue
				}
				value, _ := raw.(map[string]any)
				if value["expose"] != true {
					t.Errorf("%s (%s): x-mcp.expose must be true", op.OperationID, relPath)
				}
				if _, isWrite := hostedMcpWrites[op.OperationID]; !isWrite && method != "get" {
					t.Errorf("%s (%s): a hosted read is a GET operation, got %s", op.OperationID, relPath, method)
				}
				if _, isWrite := hostedMcpWrites[op.OperationID]; isWrite && method != "post" && method != "put" {
					t.Errorf("%s (%s): a hosted write is a POST or PUT operation, got %s", op.OperationID, relPath, method)
				}
				if _, dup := got[op.OperationID]; dup {
					t.Errorf("operationId %s carries x-mcp in two places", op.OperationID)
				}
				got[op.OperationID], _ = value["scope"].(string)
			}
		}
	})
	if want := hostedMcpTools(); !reflect.DeepEqual(got, want) {
		t.Errorf("x-mcp operations = %v, want exactly %v", got, want)
	}
	for _, v := range violations {
		t.Errorf("Rule 48 violation in the tree: %s %s", v.File, v.Message)
	}
}

// mcpNeverAnnotated are the operations that never carry x-mcp, with the
// reason. Deciding a request is a human act in the app, so an AI app can never
// approve or deny its own work (Rule 48 refuses these two as well). The broad
// organization writes also change branding, links, membership and
// preferences, and are role gated rather than key gated, so no scope keychain
// can bound them: the narrow updateOrgSchedulePause and updateOrgScheduleStop
// carry the organization pause and stop instead. listRequests and getRequest
// are not on this list: they may be annotated under approvals:read.
var mcpNeverAnnotated = map[string]string{
	"approveRequest":      "approving a request is a human act in the app",
	"denyRequest":         "denying a request is a human act in the app",
	"patchOrgPreferences": "it also writes branding and links and is role gated, so no scope can bound it",
	"updateOrg":           "it rewrites the whole organization and is role gated, so no scope can bound it",
	// The Blowhorn desktop aggregate reads join parts gated by keys of several
	// scope keychains, and the shell lists members' email addresses; each part
	// is already a tool on its own route.
	"getBlowhornDesktopShell":     "an aggregate of parts from several scope keychains, with members' email addresses, so no single scope can bound it",
	"listBlowhornDesktopActivity": "it joins content items, schedules and claims, which need three keys of three scope keychains, so no single scope can bound it",
	"getBlowhornDesktopRevision":  "a desktop cache revalidation token that answers no record data a model could use",
}

// The operations in mcpNeverAnnotated carry no x-mcp, and Rule 48's own
// refusal list is part of it.
func TestNothingElseIsAnnotated(t *testing.T) {
	root := repoRootDir(t)
	for id := range mcpForbiddenOperationIDs {
		if _, listed := mcpNeverAnnotated[id]; !listed {
			t.Errorf("Rule 48 refuses %s, so it belongs in mcpNeverAnnotated", id)
		}
	}
	forbidden := map[string]bool{}
	for id := range mcpNeverAnnotated {
		forbidden[id] = true
	}
	seen := map[string]bool{}
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			t.Errorf("%s could not be loaded, so the annotation check on it proved nothing: %v", relPath, loadErr)
			return
		}
		for _, item := range doc.Paths.Map() {
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil || !forbidden[op.OperationID] {
					continue
				}
				seen[op.OperationID] = true
				if _, annotated := op.Extensions[mcpExtension]; annotated {
					t.Errorf("%s must never carry x-mcp (%s): %s", op.OperationID, relPath, mcpNeverAnnotated[op.OperationID])
				}
			}
		}
	})
	for id := range forbidden {
		if !seen[id] {
			t.Errorf("operation %s was not found, so the check on it proved nothing", id)
		}
	}
}

// X-Current-Orgid and Idempotency-Key are defined once, in the core, and every
// use is a $ref to that definition.
func TestSharedHeaderParameters(t *testing.T) {
	root := repoRootDir(t)
	core := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/core/api.yml"))
	org := mustLookup(t, core, "components", "parameters", "currentOrgId")
	if mustValue(org, "name") != "X-Current-Orgid" || mustValue(org, "in") != "header" || mustValue(org, "required") != false {
		t.Errorf("core currentOrgId must be the optional X-Current-Orgid header, got %v", org)
	}
	idem := mustLookup(t, core, "components", "parameters", "idempotencyKey")
	if mustValue(idem, "name") != "Idempotency-Key" || mustValue(idem, "in") != "header" || mustValue(idem, "required") != false {
		t.Errorf("core idempotencyKey must be the optional Idempotency-Key header, got %v", idem)
	}
	// Every construct alias of currentOrgId / idempotencyKey is a $ref to the core.
	wantRef := func(name string) string {
		return "/v1beta2/core/api.yml#/components/parameters/" + name
	}
	idempotentOps := map[string]bool{}
	currentOrgOps := map[string]bool{}
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			t.Errorf("%s could not be loaded, so the header check on it proved nothing: %v", relPath, loadErr)
			return
		}
		raw := loadOpenAPIDocument(t, filepath.Join(root, relPath))
		// The core holds the definitions, and provider_capability keeps its own
		// older currentOrgId (membership reporting, not an organization selector).
		skipAliases := strings.HasSuffix(relPath, "v1beta2/core/api.yml") || strings.Contains(relPath, "/provider_capability/")
		for _, name := range []string{"currentOrgId", "idempotencyKey"} {
			if skipAliases {
				break
			}
			params, _ := mappingValue(mustLookup(t, raw, "components"), "parameters")
			alias, ok := mappingValue(params, name)
			if !ok {
				continue
			}
			ref := fmt.Sprint(mustValue(alias, "$ref"))
			if !strings.HasSuffix(ref, wantRef(name)) && !strings.HasSuffix(ref, "core/api.yml#/components/parameters/"+name) {
				t.Errorf("%s: components.parameters.%s must $ref the core definition, got %q", relPath, name, ref)
			}
		}
		for _, item := range doc.Paths.Map() {
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil {
					continue
				}
				for _, p := range append(append(openapi3.Parameters{}, item.Parameters...), op.Parameters...) {
					if p == nil || p.Value == nil || p.Value.In != "header" {
						continue
					}
					switch strings.ToLower(p.Value.Name) {
					case "idempotency-key":
						idempotentOps[op.OperationID] = true
						if p.Value.Required {
							t.Errorf("%s: Idempotency-Key must be optional", op.OperationID)
						}
					case "x-current-orgid":
						currentOrgOps[op.OperationID] = true
					}
				}
			}
		}
	})
	if want := map[string]bool{"insertContentItem": true, "createSchedule": true, "createScheduleClaim": true}; !reflect.DeepEqual(idempotentOps, want) {
		t.Errorf("Idempotency-Key operations = %v, want exactly %v", sortedBoolKeys(idempotentOps), sortedBoolKeys(want))
	}
	for id := range hostedMcpTools() {
		if !currentOrgOps[id] {
			t.Errorf("%s must accept the optional X-Current-Orgid header", id)
		}
	}
}

// A retry that arrives while the first request with its key is still being
// processed answers 409 with the distinct in-flight body, and all three
// operations that take Idempotency-Key declare it. createScheduleClaim declares
// ScheduleClaimConflict: the same two core bodies plus a claim refusal.
// createSchedule declares its own CreateConflict, the shared in-flight body or
// the shared organization selection body. insertContentItem declares its own
// InsertConflict, which is the shared in-flight body or its content-specific
// permanent conflicts, so a client tells the cases apart by code.
func TestIdempotencyKeyInFlightIsDeclared(t *testing.T) {
	root := repoRootDir(t)
	core := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/core/api.yml"))
	const inFlight = "idempotency_key_in_flight"

	// The core body: its code is the in-flight code only, and it is required.
	body := mustLookup(t, core, "components", "schemas", "IdempotencyKeyInFlightError")
	// models/core is generated from v1alpha1/core, and a v1beta2/core schema that
	// a construct refers to resolves there, so the mirror must be identical.
	v1alpha1 := loadOpenAPIDocument(t, filepath.Join(root, coreV1alpha1Spec))
	if mirror := mustLookup(t, v1alpha1, "components", "schemas", "IdempotencyKeyInFlightError"); !reflect.DeepEqual(body, mirror) {
		t.Error("v1alpha1/core IdempotencyKeyInFlightError differs from v1beta2/core; keep the mirror identical")
	}
	if got := anyStrings(mustLookup(t, body, "properties", "code", "enum")); !reflect.DeepEqual(got, []string{inFlight}) {
		t.Errorf("IdempotencyKeyInFlightError code enum = %v, want [%s]", got, inFlight)
	}
	if got := anyStrings(mustLookup(t, body, "required")); !reflect.DeepEqual(got, []string{"code", "message"}) {
		t.Errorf("IdempotencyKeyInFlightError required = %v, want [code message]", got)
	}
	if got := mustValue(mustLookup(t, core, "components", "responses", "IdempotencyKeyInFlight", "content", "application/json", "schema"), "$ref"); got != "../../v1beta2/core/api.yml#/components/schemas/IdempotencyKeyInFlightError" {
		t.Errorf("core IdempotencyKeyInFlight must carry the in-flight body, got %v", got)
	}

	// insertContentItem: its 409 body is one of two schemas. The permanent codes are
	// the content-specific schema's; the in-flight body is the core schema, referenced
	// rather than copied, so the two cannot drift apart.
	content := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/content_item/api.yml"))
	if got := mustValue(mustLookup(t, content, "paths", "/api/content-items", "post", "responses", "409"), "$ref"); got != "#/components/responses/InsertConflict" {
		t.Errorf("insertContentItem 409 $ref = %v, want InsertConflict", got)
	}
	branches, _ := mustLookup(t, content, "components", "responses", "InsertConflict", "content", "application/json", "schema", "oneOf").([]any)
	var refs []string
	for _, branch := range branches {
		refs = append(refs, fmt.Sprint(mustValue(branch, "$ref")))
	}
	wantRefs := []string{"#/components/schemas/ContentItemInsertConflict", "../../v1beta2/core/api.yml#/components/schemas/IdempotencyKeyInFlightError", "../../v1beta2/core/api.yml#/components/schemas/OrganizationSelectionRequiredError"}
	if !reflect.DeepEqual(refs, wantRefs) {
		t.Errorf("InsertConflict oneOf refs = %v, want %v", refs, wantRefs)
	}
	codes := anyStrings(mustLookup(t, content, "components", "schemas", "ContentItemInsertConflict", "properties", "code", "enum"))
	want := []string{"row_number_taken"}
	if !reflect.DeepEqual(codes, want) {
		t.Errorf("ContentItemInsertConflict codes = %v, want %v (the in-flight code lives in IdempotencyKeyInFlightError)", codes, want)
	}

	// createSchedule: its 409 body is the core in-flight body or the core
	// organization selection body, both referenced rather than copied. It has
	// no permanent conflict: the server assigns the row number.
	schedule := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/schedule/api.yml"))
	if got := mustValue(mustLookup(t, schedule, "paths", "/api/schedules", "post", "responses", "409"), "$ref"); got != "#/components/responses/CreateConflict" {
		t.Errorf("createSchedule 409 $ref = %v, want CreateConflict", got)
	}
	scheduleBranches, _ := mustLookup(t, schedule, "components", "responses", "CreateConflict", "content", "application/json", "schema", "oneOf").([]any)
	var scheduleRefs []string
	for _, branch := range scheduleBranches {
		scheduleRefs = append(scheduleRefs, fmt.Sprint(mustValue(branch, "$ref")))
	}
	wantScheduleRefs := []string{"../../v1beta2/core/api.yml#/components/schemas/IdempotencyKeyInFlightError", "../../v1beta2/core/api.yml#/components/schemas/OrganizationSelectionRequiredError"}
	if !reflect.DeepEqual(scheduleRefs, wantScheduleRefs) {
		t.Errorf("schedule CreateConflict oneOf refs = %v, want %v", scheduleRefs, wantScheduleRefs)
	}

	// createScheduleClaim: the same two core bodies, referenced, and the claim
	// refusal for a schedule that may not be taken now.
	if got := mustValue(mustLookup(t, schedule, "paths", "/api/schedules/claims", "post", "responses", "409"), "$ref"); got != "#/components/responses/ScheduleClaimConflict" {
		t.Errorf("createScheduleClaim 409 $ref = %v, want ScheduleClaimConflict", got)
	}
	claimBranches, _ := mustLookup(t, schedule, "components", "responses", "ScheduleClaimConflict", "content", "application/json", "schema", "oneOf").([]any)
	var claimRefs []string
	for _, branch := range claimBranches {
		claimRefs = append(claimRefs, fmt.Sprint(mustValue(branch, "$ref")))
	}
	wantClaimRefs := append(append([]string{}, wantScheduleRefs...), "../../v1beta2/core/api.yml#/components/schemas/MeshkitError")
	if !reflect.DeepEqual(claimRefs, wantClaimRefs) {
		t.Errorf("ScheduleClaimConflict oneOf refs = %v, want %v", claimRefs, wantClaimRefs)
	}
}

type hostedMcpRead struct {
	id   string
	file string
	op   any
}

// hostedMcpReadOperations returns every operation that carries x-mcp with
// expose true and accepts the currentOrgId parameter, across all constructs
// (api.yml and split operation files such as feature_operations.yml).
// Operations live under paths in api.yml, but some constructs keep them in a
// sidecar file under keys other than paths, so this walks the document.
func hostedMcpReadOperations(t *testing.T, root string) []hostedMcpRead {
	t.Helper()
	var files []string
	for _, pat := range []string{
		filepath.Join(root, "schemas/constructs/*/*/api.yml"),
		filepath.Join(root, "schemas/constructs/*/*/*_operations.yml"),
	} {
		found, err := filepath.Glob(pat)
		if err != nil {
			t.Fatal(err)
		}
		files = append(files, found...)
	}
	var out []hostedMcpRead
	seen := map[string]bool{}
	var current string
	var walk func(any)
	walk = func(node any) {
		switch n := node.(type) {
		case map[string]any:
			if _, hasID := n["operationId"]; hasID {
				mcp, ok := mappingValue(n, "x-mcp")
				if ok {
					if expose, _ := mappingValue(mcp, "expose"); expose == true {
						params, _ := mustValue(n, "parameters").([]any)
						takesOrg := false
						for _, p := range params {
							if ref, ok := mappingValue(p, "$ref"); ok && strings.HasSuffix(fmt.Sprint(ref), "components/parameters/currentOrgId") {
								takesOrg = true
							}
						}
						if takesOrg {
							id := fmt.Sprint(mustValue(n, "operationId"))
							if !seen[id] {
								seen[id] = true
								out = append(out, hostedMcpRead{id: id, file: current, op: n})
							}
						}
					}
				}
				return
			}
			for _, v := range n {
				walk(v)
			}
		case []any:
			for _, v := range n {
				walk(v)
			}
		}
	}
	for _, file := range files {
		current = file
		walk(loadOpenAPIDocument(t, file))
	}
	return out
}

// A hosted read that takes X-Current-Orgid answers 409 with the selection body
// when the caller named no organization and several of the caller's live
// organizations qualify. Every x-mcp read declares it through the shared
// OrganizationSelectionRequired response in v1beta2 core, and the body's code,
// required fields and choices bound are pinned here.
func TestOrganizationSelectionRequiredIsDeclared(t *testing.T) {
	root := repoRootDir(t)
	core := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/core/api.yml"))
	const code = "organization_selection_required"

	body := mustLookup(t, core, "components", "schemas", "OrganizationSelectionRequiredError")
	v1alpha1 := loadOpenAPIDocument(t, filepath.Join(root, coreV1alpha1Spec))
	if mirror := mustLookup(t, v1alpha1, "components", "schemas", "OrganizationSelectionRequiredError"); !reflect.DeepEqual(body, mirror) {
		t.Error("v1alpha1/core OrganizationSelectionRequiredError differs from v1beta2/core; keep the mirror identical")
	}
	if got := anyStrings(mustLookup(t, body, "properties", "code", "enum")); !reflect.DeepEqual(got, []string{code}) {
		t.Errorf("OrganizationSelectionRequiredError code enum = %v, want [%s]", got, code)
	}
	if got := anyStrings(mustLookup(t, body, "required")); !reflect.DeepEqual(got, []string{"code", "message", "choices"}) {
		t.Errorf("OrganizationSelectionRequiredError required = %v, want [code message choices]", got)
	}
	if got := mustValue(body, "additionalProperties"); got != false {
		t.Errorf("OrganizationSelectionRequiredError additionalProperties = %v, want false", got)
	}
	if got := fmt.Sprint(mustLookup(t, body, "properties", "choices", "minItems")); got != "2" {
		t.Errorf("choices minItems = %v, want 2", got)
	}
	if got := mustValue(mustLookup(t, body, "properties", "choices"), "type"); got != "array" {
		t.Errorf("choices type = %v, want array", got)
	}
	if got := fmt.Sprint(mustLookup(t, body, "properties", "message", "minLength")); got != "1" {
		t.Errorf("message minLength = %v, want 1", got)
	}
	if got := mustValue(mustLookup(t, body, "properties", "choices", "items"), "$ref"); got != "#/components/schemas/OrganizationSelectionChoice" {
		t.Errorf("choices items $ref = %v, want the named OrganizationSelectionChoice", got)
	}
	items := mustLookup(t, core, "components", "schemas", "OrganizationSelectionChoice")
	if mirror := mustLookup(t, v1alpha1, "components", "schemas", "OrganizationSelectionChoice"); !reflect.DeepEqual(items, mirror) {
		t.Error("v1alpha1/core OrganizationSelectionChoice differs from v1beta2/core; keep the mirror identical")
	}
	if got := anyStrings(mustValue(items, "required")); !reflect.DeepEqual(got, []string{"id", "name", "description"}) {
		t.Errorf("choices item required = %v, want [id name description]", got)
	}
	if got := mustValue(items, "additionalProperties"); got != false {
		t.Errorf("choices item additionalProperties = %v, want false", got)
	}
	if got := fmt.Sprint(mustLookup(t, items, "properties", "id", "format")); got != "uuid" {
		t.Errorf("choices[].id format = %v, want uuid", got)
	}
	if got := mustValue(mustLookup(t, core, "components", "responses", "OrganizationSelectionRequired", "content", "application/json", "schema"), "$ref"); got != "../../v1beta2/core/api.yml#/components/schemas/OrganizationSelectionRequiredError" {
		t.Errorf("core OrganizationSelectionRequired must carry the selection body, got %v", got)
	}

	// Every x-mcp read that accepts currentOrgId declares the 409, except the
	// reads whose path orgId always names the acting organization, so the 409
	// can never apply.
	pathOrgExceptions := map[string]bool{"getFeaturesByOrganization": true, "getOrgSchedulePause": true, "getOrgScheduleStop": true}
	checked := 0
	seen := map[string]bool{}
	for _, op := range hostedMcpReadOperations(t, root) {
		if _, isWrite := hostedMcpWrites[op.id]; isWrite {
			continue // the writes declare the selection body in their own conflict responses, below
		}
		if pathOrgExceptions[op.id] {
			if responses, ok := mappingValue(op.op, "responses"); ok {
				if _, has409 := mappingValue(responses, "409"); has409 {
					t.Errorf("%s must not declare 409 OrganizationSelectionRequired; the path already names the organization", op.id)
				}
			}
			seen[op.id] = true
			continue
		}
		ref := mustLookup(t, op.op, "responses", "409", "$ref")
		if ref != "#/components/responses/OrganizationSelectionRequired" {
			t.Errorf("%s 409 $ref = %v, want OrganizationSelectionRequired", op.id, ref)
		}
		aliasFile := op.file
		if strings.HasSuffix(op.file, "_operations.yml") {
			aliasFile = filepath.Join(filepath.Dir(op.file), "api.yml")
		}
		alias := fmt.Sprint(mustLookup(t, loadOpenAPIDocument(t, aliasFile), "components", "responses", "OrganizationSelectionRequired", "$ref"))
		if !strings.HasSuffix(alias, "v1beta2/core/api.yml#/components/responses/OrganizationSelectionRequired") {
			t.Errorf("%s OrganizationSelectionRequired alias $ref = %v, want a v1beta2/core OrganizationSelectionRequired response", op.id, alias)
		}
		seen[op.id] = true
		checked++
	}
	for id := range pathOrgExceptions {
		if _, ok := seen[id]; !ok {
			t.Errorf("hosted reads did not include %s; scan would miss the path-org exception", id)
		}
	}
	if want := len(hostedMcpReads) - len(pathOrgExceptions); checked != want {
		t.Errorf("checked %d hosted reads, want %d (every x-mcp read except %v)", checked, want, sortedBoolKeys(pathOrgExceptions))
	}
}

func sortedBoolKeys(m map[string]bool) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

// The scope strings are defined once, in the extension schema; the scope map
// gives each of them exactly one keychain and existing keys.
func TestScopeKeychainKeyMap(t *testing.T) {
	root := repoRootDir(t)
	defined, err := loadMcpScopes(root)
	if err != nil {
		t.Fatalf("load scopes: %v", err)
	}
	sf := readScopeFile(t, root)
	mapped := map[string]bool{}
	for scope := range sf.Scopes {
		mapped[scope] = true
	}
	if !reflect.DeepEqual(defined, mapped) {
		t.Errorf("scopes in %s = %v, in build/oauth-scopes.json = %v: they must be the same set", mcpExtensionSchema, sortedScopeNames(defined), sortedScopeNames(mapped))
	}

	keys, keychains := readPermissionsCSV(t, root)
	seenKeychain := map[string]string{}
	for scope, entry := range sf.Scopes {
		if _, ok := keychains[entry.Keychain]; !ok {
			t.Errorf("scope %s names keychain %q, which build/permissions.csv does not define", scope, entry.Keychain)
		}
		if other, dup := seenKeychain[entry.Keychain]; dup {
			t.Errorf("scopes %s and %s share keychain %q: a scope is exactly one keychain", other, scope, entry.Keychain)
		}
		seenKeychain[entry.Keychain] = scope
		if existing := keychainUsedElsewhere(entry.Keychain); existing {
			t.Errorf("scope %s must name a new keychain, %q already existed", scope, entry.Keychain)
		}
		for _, k := range entry.Keys {
			if _, ok := keys[k]; !ok {
				t.Errorf("scope %s lists key %s, which build/permissions.csv does not define", scope, k)
			}
		}
	}

	// Seeds: the keys each scope's tools need. A complete keychain carries
	// every key its operations check and nothing more: each read scope its
	// view key, each write scope its create, edit and state-change keys.
	want := map[string][]string{
		"content:read":     {"CatalogManagementViewContentItems"},
		"content:write":    {"CatalogManagementCreateContentItem", "CatalogManagementEditContentItem", "CatalogManagementRetractContentItem"},
		"schedule:read":    {"WorkflowManagementViewSchedules"},
		"schedule:write":   {"WorkflowManagementCreateSchedule", "WorkflowManagementEditSchedule", "WorkflowManagementCancelSchedule"},
		"connections:read": {"WorkspaceManagementViewConnections"},
		"events:read":      {"EventsManagementViewEvents"},
		"account:read":     {"AccountManagementViewProfile", "AccountManagementViewPlans"},
		"profiles:read":    {"WorkspaceManagementViewProfiles", "WorkspaceManagementViewWorkspace"},
		"profiles:write":   {"WorkspaceManagementCreateProfile", "WorkspaceManagementEditProfile"},
		"approvals:read":   {"WorkflowManagementViewRequests"},
		"analytics:read":   {"WorkflowManagementViewLedgerEntries"},
		"controls:write":   {"WorkflowManagementPauseSchedules", "WorkflowManagementStopSchedules"},
		"platforms:read":   {"WorkflowManagementReadReddit"},
	}
	if len(want) != len(sf.Scopes) {
		t.Errorf("the seed table names %d scopes, build/oauth-scopes.json %d", len(want), len(sf.Scopes))
	}
	for scope, wantKeys := range want {
		if got := sf.Scopes[scope].Keys; !reflect.DeepEqual(got, wantKeys) {
			t.Errorf("scope %s keys = %v, want %v", scope, got, wantKeys)
		}
	}

	// The organization-wide pause and stop are their own scope: a token that
	// may edit one schedule cannot halt every schedule of the organization.
	for _, k := range []string{"WorkflowManagementPauseSchedules", "WorkflowManagementStopSchedules"} {
		for scope, entry := range sf.Scopes {
			if scope != "controls:write" && containsString(entry.Keys, k) {
				t.Errorf("%s belongs to controls:write only, and %s carries it", k, scope)
			}
		}
	}
	// No scope keychain carries a delete, remove or decide key:
	// TestNoScopeCarriesDeleteOrDecideKey checks every key by its function.
}

// keychainUsedElsewhere reports whether a keychain name is one of the
// keychains that existed before the OAuth scopes.
func keychainUsedElsewhere(name string) bool {
	switch name {
	case "User View", "User Management", "Team View", "Team Management", "Organization Management",
		"Event Management", "Security Management", "Catalog Management", "Account Management", "Blowhorn Diagnostics":
		return true
	}
	return false
}

// The pause and stop keys sit in the controls:write keychain and are seeded
// to the organization admin role only; the request, retract, cancel and
// ledger keys are seeded as documented.
func TestNewPermissionKeys(t *testing.T) {
	root := repoRootDir(t)
	keys, _ := readPermissionsCSV(t, root)
	const (
		colUser, colTeamAdmin, colWorkspaceAdmin, colOrgBilling, colOrgAdmin, colProviderAdmin = 18, 19, 20, 21, 22, 23
	)
	check := func(name, keychain string, roles ...int) {
		t.Helper()
		k, ok := keys[name]
		if !ok {
			t.Fatalf("permission key %s is missing from build/permissions.csv", name)
		}
		if k.keychain != keychain {
			t.Errorf("%s keychain = %q, want %q", name, k.keychain, keychain)
		}
		if !reflect.DeepEqual(k.rolesCols, roles) {
			t.Errorf("%s role columns = %v, want %v", name, k.rolesCols, roles)
		}
	}
	members := []int{colUser, colTeamAdmin, colWorkspaceAdmin, colOrgAdmin, colProviderAdmin}
	check("WorkflowManagementPauseSchedules", "Control Edit", colOrgAdmin)
	check("WorkflowManagementStopSchedules", "Control Edit", colOrgAdmin)
	check("WorkflowManagementViewRequests", "Organization Management", members...)
	// Reddit reading is decided by this one key for every caller; every member
	// role holds it as shipped, and an organization removes it per role.
	check("WorkflowManagementReadReddit", "Platform Read", members...)
	check("CatalogManagementDecideContentItemApprovals", "Catalog Management", colOrgAdmin, colProviderAdmin)
	check("CatalogManagementRetractContentItem", "Content Edit", members...)
	check("WorkflowManagementCancelSchedule", "Schedule Edit", members...)
	check("WorkflowManagementViewLedgerEntries", "Analytics View", members...)
}

// The narrow pause operation sets and clears schedulePause and nothing else.
func TestOrgSchedulePauseOperation(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/organization/api.yml"))
	op := mustLookup(t, doc, "paths", "/api/identity/orgs/{orgId}/schedule-pause", "put")
	if got := mustValue(op, "operationId"); got != "updateOrgSchedulePause" {
		t.Errorf("operationId = %v, want updateOrgSchedulePause", got)
	}
	if got := sequenceStrings(mustValue(op, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
		t.Errorf("x-internal = %v, want [cloud]", got)
	}
	body := mustLookup(t, op, "requestBody", "content", "application/json", "schema")
	if got := mustValue(body, "$ref"); got != "#/components/schemas/SchedulePausePayload" {
		t.Errorf("request body $ref = %v, want the existing SchedulePausePayload", got)
	}
	ok := mustLookup(t, op, "responses", "200", "content", "application/json", "schema")
	if got := mustValue(ok, "$ref"); got != "#/components/schemas/SchedulePause" {
		t.Errorf("200 body $ref = %v, want the existing SchedulePause", got)
	}
	for _, code := range []string{"400", "401", "403", "404", "500"} {
		if _, has := mappingValue(mustLookup(t, op, "responses"), code); !has {
			t.Errorf("updateOrgSchedulePause must document %s", code)
		}
	}
	// The payload is the closed pause and nothing else.
	payload := mustLookup(t, doc, "components", "schemas", "SchedulePausePayload")
	if mustValue(payload, "additionalProperties") != false {
		t.Error("SchedulePausePayload must stay closed")
	}
	props := mustLookup(t, payload, "properties").(map[string]any)
	if got := sortedAnyKeys(props); !reflect.DeepEqual(got, []string{"paused", "reason"}) {
		t.Errorf("SchedulePausePayload properties = %v, want [paused reason]", got)
	}
	// Defined once: no second schedulePause schema was added.
	for name := range mustLookup(t, doc, "components", "schemas").(map[string]any) {
		if strings.Contains(strings.ToLower(name), "pause") && name != "SchedulePause" && name != "SchedulePausePayload" {
			t.Errorf("schema %s duplicates the schedulePause definition", name)
		}
	}
}

func sortedAnyKeys(m map[string]any) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

// A content item carries a typed approved flag and the OAuth client that
// created it. Both are server-set and so are not in the payload: approved
// becomes true only through approveRequest.
func TestContentItemApprovalFields(t *testing.T) {
	root := repoRootDir(t)
	dir := filepath.Join(root, "schemas/constructs/v1beta3/content_item")
	entity := loadOpenAPIDocument(t, filepath.Join(dir, "content_item.yaml"))
	api := loadOpenAPIDocument(t, filepath.Join(dir, "api.yml"))
	entityProps := mustLookup(t, entity, "properties")
	payloadProps := mustLookup(t, api, "components", "schemas", "ContentItemPayload", "properties")

	if got := mustValue(mustLookup(t, entityProps, "approved"), "type"); got != "boolean" {
		t.Errorf("entity approved type = %v, want boolean", got)
	}
	if got := mustValue(mustLookup(t, entityProps, "createdByClient"), "type"); got != "string" {
		t.Errorf("entity createdByClient type = %v, want string", got)
	}
	if _, has := mappingValue(payloadProps, "createdByClient"); has {
		t.Error("createdByClient is server-set and must not be in ContentItemPayload")
	}
	// Optional on the entity: rows written before the column have none.
	required, _ := mustLookup(t, entity, "required").([]any)
	for _, r := range required {
		if r == "approved" || r == "createdByClient" {
			t.Errorf("%v must stay optional on the entity", r)
		}
	}
	if required, _ := mustLookup(t, api, "components", "schemas", "ContentItemPayload", "required").([]any); len(required) != 1 || required[0] != "profile" {
		t.Errorf("ContentItemPayload required = %v, want [profile] only", required)
	}
}

// No content item write can approve: the request body of insertContentItem
// and updateContentItem has no approved property, so approveRequest is the
// only way an item's approved becomes true. See docs/content-item-contract.md.
func TestContentItemWritePayloadsHaveNoApproved(t *testing.T) {
	root := repoRootDir(t)
	api := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/content_item/api.yml"))

	writes := map[string]string{"/api/content-items": "post", "/api/content-items/{contentItemId}": "put"}
	for path, method := range writes {
		ref := mustValue(mustLookup(t, api, "paths", path, method, "requestBody", "content", "application/json", "schema"), "$ref")
		if ref != "#/components/schemas/ContentItemPayload" {
			t.Errorf("%s %s requestBody = %v, want ContentItemPayload", method, path, ref)
		}
	}

	// Every payload the construct defines, so a new write body is covered too.
	schemas := mustLookup(t, api, "components", "schemas").(map[string]any)
	if _, ok := mappingValue(schemas, "ContentItemPayload"); !ok {
		t.Fatal("ContentItemPayload is missing")
	}
	for _, name := range sortedAnyKeys(schemas) {
		if !strings.HasSuffix(name, "Payload") {
			continue
		}
		props, _ := mappingValue(schemas[name], "properties")
		if _, has := mappingValue(props, "approved"); has {
			t.Errorf("%s must not have approved: only approveRequest approves a content item", name)
		}
	}
}

// The request construct is generic: one kind for now, the deciding key named
// per kind, approve and deny never tools.
func TestRequestConstruct(t *testing.T) {
	root := repoRootDir(t)
	dir := filepath.Join(root, "schemas/constructs/v1beta3/request")
	doc := loadOpenAPIDocument(t, filepath.Join(dir, "api.yml"))
	entity := loadOpenAPIDocument(t, filepath.Join(dir, "request.yaml"))

	wantOps := map[string]map[string]string{
		"/api/requests":                     {"get": "listRequests"},
		"/api/requests/{requestId}":         {"get": "getRequest"},
		"/api/requests/{requestId}/approve": {"post": "approveRequest"},
		"/api/requests/{requestId}/deny":    {"post": "denyRequest"},
	}
	for path, ops := range wantOps {
		for method, id := range ops {
			op := mustLookup(t, doc, "paths", path, method)
			if got := mustValue(op, "operationId"); got != id {
				t.Errorf("%s %s operationId = %v, want %s", method, path, got, id)
			}
			if got := sequenceStrings(mustValue(op, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
				t.Errorf("%s x-internal = %v, want [cloud]", id, got)
			}
			if _, never := mcpNeverAnnotated[id]; !never {
				continue // listRequests and getRequest may be annotated under approvals:read.
			}
			if _, annotated := mappingValue(op, mcpExtension); annotated {
				t.Errorf("%s must not carry x-mcp", id)
			}
		}
	}
	for _, id := range []string{"approve", "deny"} {
		op := mustLookup(t, doc, "paths", "/api/requests/{requestId}/"+id, "post")
		body := mustLookup(t, op, "requestBody")
		if required, _ := mappingValue(body, "required"); required == true {
			t.Errorf("%s body must be optional", id)
		}
		if got := mustValue(mustLookup(t, body, "content", "application/json", "schema"), "$ref"); got != "#/components/schemas/RequestDecisionPayload" {
			t.Errorf("%s body $ref = %v, want RequestDecisionPayload", id, got)
		}
		responses := mustLookup(t, op, "responses")
		if got := mustValue(mustLookup(t, responses, "409"), "$ref"); got != "#/components/responses/409" {
			t.Errorf("%s 409 $ref = %v, want the shared 409 for a request that is not pending or whose subject is soft-deleted", id, got)
		}
		if got := mustValue(mustLookup(t, responses, "404"), "$ref"); got != "#/components/responses/DecisionNotFound" {
			t.Errorf("%s 404 $ref = %v, want DecisionNotFound for a subject that is gone", id, got)
		}
	}
	list := mustLookup(t, doc, "paths", "/api/requests", "get", "parameters").([]any)
	var refs []string
	for _, p := range list {
		refs = append(refs, fmt.Sprint(mustValue(p, "$ref")))
	}
	for _, want := range []string{"#/components/parameters/page", "#/components/parameters/pageSize", "#/components/parameters/kind", "#/components/parameters/status"} {
		if !containsString(refs, want) {
			t.Errorf("listRequests must take %s", want)
		}
	}

	// Kinds and statuses.
	kind := mustLookup(t, doc, "components", "schemas", "RequestKind")
	if got := anyStrings(mustValue(kind, "enum")); !reflect.DeepEqual(got, []string{"content_item_approval"}) {
		t.Errorf("RequestKind enum = %v, want [content_item_approval]", got)
	}
	status := mustLookup(t, doc, "components", "schemas", "RequestStatus")
	if got := anyStrings(mustValue(status, "enum")); !reflect.DeepEqual(got, []string{"pending", "approved", "denied", "superseded"}) {
		t.Errorf("RequestStatus enum = %v, want [pending approved denied superseded]", got)
	}

	// Each kind names the key that may decide it, and the key exists and is
	// in no OAuth scope keychain.
	keys, _ := readPermissionsCSV(t, root)
	decision := mustLookup(t, kind, "x-decision-key").(map[string]any)
	subject := mustLookup(t, kind, "x-subject-type").(map[string]any)
	sf := readScopeFile(t, root)
	for _, k := range anyStrings(mustValue(kind, "enum")) {
		keyName, ok := decision[k].(string)
		if !ok {
			t.Errorf("kind %s names no deciding key in x-decision-key", k)
			continue
		}
		if _, exists := keys[keyName]; !exists {
			t.Errorf("kind %s names deciding key %s, which build/permissions.csv does not define", k, keyName)
		}
		for scope, entry := range sf.Scopes {
			if containsString(entry.Keys, keyName) {
				t.Errorf("deciding key %s of kind %s is in scope %s", keyName, k, scope)
			}
		}
		if _, ok := subject[k].(string); !ok {
			t.Errorf("kind %s names no subject type in x-subject-type", k)
		}
	}
	if len(decision) != len(anyStrings(mustValue(kind, "enum"))) {
		t.Errorf("x-decision-key = %v: it must name exactly the kinds of the enum", sortedAnyKeys(decision))
	}

	// Entity: the fields the contract lists.
	props := mustLookup(t, entity, "properties").(map[string]any)
	for _, field := range []string{"id", "kind", "subjectType", "subjectId", "requesterId", "createdByClient", "status", "decidedBy", "decidedAt", "note", "organizationId", "createdAt", "updatedAt"} {
		if _, has := props[field]; !has {
			t.Errorf("request entity is missing %s", field)
		}
	}
	if mustValue(entity, "additionalProperties") != false {
		t.Error("the request entity must be closed")
	}
	payload := mustLookup(t, doc, "components", "schemas", "RequestDecisionPayload", "properties").(map[string]any)
	if got := sortedAnyKeys(payload); !reflect.DeepEqual(got, []string{"note"}) {
		t.Errorf("RequestDecisionPayload properties = %v, want [note] only", got)
	}
}

func anyStrings(v any) []string {
	items, _ := v.([]any)
	out := make([]string, 0, len(items))
	for _, item := range items {
		out = append(out, fmt.Sprint(item))
	}
	return out
}

// Every operation that takes a UUID-constrained parameter declares the 400
// that a malformed UUID answers (core responses/400: "Invalid request body
// or request param"). The hosted reads take X-Current-Orgid
// and the content item writes validate their body, and getRequest also takes
// requestId; listRequests, approveRequest and denyRequest already declared
// it. A missing 400 leaves clients without a documented answer for invalid
// input.
func TestOperationsWithUuidParametersDeclare400(t *testing.T) {
	root := repoRootDir(t)
	want := map[string]bool{
		"listContentItems": true, "getContentItem": true, "getConnections": true,
		"getEvents": true, "getUser": true, "getFeaturesByOrganization": true,
		"getRequest": true, "getPlatformSessions": true, "getChromeProfileMappings": true,
		"insertContentItem": true, "updateContentItem": true,
		"updateContentItemFields": true, "retractContentItem": true,
		"listMediaAssets": true, "getMediaAsset": true, "getMediaAssetQuota": true,
		"createMediaAsset": true, "completeMediaAsset": true, "updateMediaAsset": true,
		"deleteMediaAsset": true, "getMediaAssetDownload": true,
		"createSchedule": true, "updateSchedule": true,
		"getOrgSchedulePause": true, "updateOrgSchedulePause": true,
		"getOrgScheduleStop": true, "updateOrgScheduleStop": true,
		"getMentionAliases": true, "getProfiles": true, "getProfileById": true,
		"getProfileConnectionMappings": true, "getProfileConnections": true,
		"getWorkspaces": true, "getWorkspaceById": true, "getProfilesOfWorkspace": true,
		"listRequests": true, "getOrgs": true,
		"getDesktopConnectionsOfOrganization": true,

		"listFollowerHistory": true, "listActivityMetrics": true, "listFollowerMetrics": true,
		"listContentMetrics": true, "listFollowerDemographics": true, "getActivityResult": true,
		"listMetricSubjects": true, "listMetricDefinitions": true, "listActivities": true,
		"listMetricRollups": true, "listMetricTotals": true,
		"listRuns": true, "getRunSummary": true, "listRunKinds": true, "getEntitlementSummary": true,
	}
	seen := map[string]bool{}
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			t.Errorf("%s could not be loaded, so the 400 check on it proved nothing: %v", relPath, loadErr)
			return
		}
		for _, item := range doc.Paths.Map() {
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil || !want[op.OperationID] {
					continue
				}
				seen[op.OperationID] = true
				if op.Responses == nil {
					t.Errorf("%s (%s) declares no responses, so no 400 for a malformed UUID parameter", op.OperationID, relPath)
					continue
				}
				ref, ok := op.Responses.Map()["400"]
				if !ok || ref == nil || ref.Value == nil {
					t.Errorf("%s (%s) must declare a 400 response for a malformed UUID parameter", op.OperationID, relPath)
				}
			}
		}
	})
	for id := range want {
		if !seen[id] {
			t.Errorf("operation %s was not found, so the 400 check on it proved nothing", id)
		}
	}
}

// The organization selector (docs/mcp-operation-contract.md, "The organization
// selector"): an operation that takes an organization in its path or query also
// takes X-Current-Orgid, its description points at the rule, and it declares the
// 400 that a header-and-path mismatch answers and the 403 that a membership or
// permission refusal answers. The rule itself is stated once, in the doc.
func TestOrganizationSelectorIsDeclared(t *testing.T) {
	root := repoRootDir(t)
	features := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta1/feature/feature_operations.yml"))
	connections := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/connection/api.yml"))
	profiles := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/profile/api.yml"))
	workspaces := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/workspace/api.yml"))

	cases := []struct {
		operationID, orgRef, currentOrgRef string
		op                                 any
		// doc holds the operation's local response aliases (#/components/responses/...).
		doc any
	}{
		{"getFeaturesByOrganization", "./api.yml#/components/parameters/orgId", "./api.yml#/components/parameters/currentOrgId", mustLookup(t, features, "organizationCollection", "get"), features},
		{"getConnections", "#/components/parameters/orgIdQuery", "#/components/parameters/currentOrgId", mustLookup(t, connections, "paths", "/api/integrations/connections", "get"), connections},
		{"getProfiles", "#/components/parameters/orgIdQuery", "#/components/parameters/currentOrgId", mustLookup(t, profiles, "paths", "/api/profiles", "get"), profiles},
		{"getProfileConnectionMappings", "#/components/parameters/orgIdQuery", "#/components/parameters/currentOrgId", mustLookup(t, profiles, "paths", "/api/profiles/connections", "get"), profiles},
		{"getWorkspaces", "#/components/parameters/orgIdQuery", "#/components/parameters/currentOrgId", mustLookup(t, workspaces, "paths", "/api/workspaces", "get"), workspaces},
	}
	// response resolves a response $ref through the document's own alias, so
	// "#/components/responses/403" and the core reference it names compare equal.
	response := func(doc, op any, code string) string {
		ref := fmt.Sprint(mustLookup(t, op, "responses", code, "$ref"))
		if name, local := strings.CutPrefix(ref, "#/components/responses/"); local {
			if alias, ok := mappingValue(mustLookup(t, doc, "components", "responses"), name); ok {
				if target, ok := mappingValue(alias, "$ref"); ok {
					return fmt.Sprint(target)
				}
			}
		}
		return ref
	}
	for _, tc := range cases {
		if got := mustValue(tc.op, "operationId"); got != tc.operationID {
			t.Fatalf("operation %v has operationId %v, want %s", tc.op, got, tc.operationID)
		}
		refs := map[string]bool{}
		for _, p := range mustValue(tc.op, "parameters").([]any) {
			if ref, ok := mustValue(p, "$ref").(string); ok {
				refs[ref] = true
			}
		}
		for _, ref := range []string{tc.orgRef, tc.currentOrgRef} {
			if !refs[ref] {
				t.Errorf("%s must take %s", tc.operationID, ref)
			}
		}
		want403 := "../../v1beta2/core/api.yml#/components/responses/403"
		if tc.operationID == "getWorkspaces" {
			want403 = "../../v1beta2/core/api.yml#/components/responses/MeshkitError403"
		}
		if ref := response(tc.doc, tc.op, "403"); ref != want403 {
			t.Errorf("%s must declare %s for 403, got %v", tc.operationID, want403, ref)
		}
		if ref := response(tc.doc, tc.op, "400"); !strings.HasSuffix(ref, "components/responses/400") {
			t.Errorf("%s must declare the 400 response for a header and path mismatch, got %q", tc.operationID, ref)
		}
		// Both descriptions point at the rule rather than restate it.
		for _, desc := range []any{mustValue(tc.op, "description"), mustLookup(t, tc.op, "x-mcp", "description")} {
			if !strings.Contains(fmt.Sprint(desc), "the organization selector in docs/mcp-operation-contract.md") {
				t.Errorf("%s description must reference the organization selector, got %q", tc.operationID, desc)
			}
		}
	}

	v1beta1Workspaces := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta1/workspace/api.yml"))
	v1beta1Environments := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta1/environment/api.yml"))
	environments := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/environment/api.yml"))
	meshkit403Reads := []struct {
		version, operationID string
		doc, op              any
	}{
		{"v1beta3", "getWorkspaceById", workspaces, mustLookup(t, workspaces, "paths", "/api/workspaces/{workspaceId}", "get")},
		{"v1beta3", "getEnvironments", environments, mustLookup(t, environments, "paths", "/api/environments", "get")},
		{"v1beta3", "getEnvironmentById", environments, mustLookup(t, environments, "paths", "/api/environments/{environmentId}", "get")},
		{"v1beta1", "getWorkspaces", v1beta1Workspaces, mustLookup(t, v1beta1Workspaces, "paths", "/api/workspaces", "get")},
		{"v1beta1", "getWorkspaceById", v1beta1Workspaces, mustLookup(t, v1beta1Workspaces, "paths", "/api/workspaces/{workspaceId}", "get")},
		{"v1beta1", "getEnvironments", v1beta1Environments, mustLookup(t, v1beta1Environments, "paths", "/api/environments", "get")},
		{"v1beta1", "getEnvironmentById", v1beta1Environments, mustLookup(t, v1beta1Environments, "paths", "/api/environments/{environmentId}", "get")},
	}
	for _, tc := range meshkit403Reads {
		if got := mustValue(tc.op, "operationId"); got != tc.operationID {
			t.Fatalf("%s operation has operationId %v, want %s", tc.version, got, tc.operationID)
		}
		if ref := response(tc.doc, tc.op, "403"); ref != "../../v1beta2/core/api.yml#/components/responses/MeshkitError403" {
			t.Errorf("%s %s must declare MeshkitError403 for 403, got %v", tc.version, tc.operationID, ref)
		}
	}

	// A caller who is not a live member of the organization a workspace read
	// names receives 404, the same answer as an organization that does not
	// exist (Meshery Cloud's requireActingOrganization), so every workspace
	// read declares the 404 its description states.
	for _, tc := range []struct {
		version, operationID string
		op                   any
	}{
		{"v1beta3", "getWorkspaces", mustLookup(t, workspaces, "paths", "/api/workspaces", "get")},
		{"v1beta3", "getWorkspaceById", mustLookup(t, workspaces, "paths", "/api/workspaces/{workspaceId}", "get")},
		{"v1beta1", "getWorkspaces", mustLookup(t, v1beta1Workspaces, "paths", "/api/workspaces", "get")},
		{"v1beta1", "getWorkspaceById", mustLookup(t, v1beta1Workspaces, "paths", "/api/workspaces/{workspaceId}", "get")},
	} {
		if got := mustValue(tc.op, "operationId"); got != tc.operationID {
			t.Fatalf("%s operation has operationId %v, want %s", tc.version, got, tc.operationID)
		}
		if _, ok := mappingValue(mustLookup(t, tc.op, "responses"), "404"); !ok {
			t.Errorf("%s %s must declare the 404 a non-member of the named organization receives", tc.version, tc.operationID)
		}
		texts := map[string]string{"description": fmt.Sprint(mustValue(tc.op, "description"))}
		if mcp, ok := mappingValue(tc.op, "x-mcp"); ok {
			texts["x-mcp description"] = fmt.Sprint(mustValue(mcp, "description"))
		}
		for field, text := range texts {
			assertNonMemberAnswer404(t, tc.version+" "+tc.operationID+" "+field, text)
		}
	}
	// The shared X-Current-Orgid description is what every workspace read's
	// header parameter shows, so it must not carve the workspace reads out as 403.
	coreDoc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/core/api.yml"))
	assertNonMemberAnswer404(t, "v1beta2 core currentOrgId description",
		fmt.Sprint(mustLookup(t, coreDoc, "components", "parameters", "currentOrgId", "description")))

	// The organization schedule pause and stop take their organization in the
	// path and, as hosted tools, X-Current-Orgid too: both, the 400 a
	// mismatch answers, the 403 a missing key answers, and a description that
	// states the mismatch rule.
	orgDoc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta2/organization/api.yml"))
	stopDoc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/schedule_stop/api.yml"))
	controls := []struct {
		operationID string
		op          any
	}{
		{"getOrgSchedulePause", mustLookup(t, orgDoc, "paths", "/api/identity/orgs/{orgId}/schedule-pause", "get")},
		{"updateOrgSchedulePause", mustLookup(t, orgDoc, "paths", "/api/identity/orgs/{orgId}/schedule-pause", "put")},
		{"getOrgScheduleStop", mustLookup(t, stopDoc, "paths", "/api/identity/orgs/{orgId}/schedule-stop", "get")},
		{"updateOrgScheduleStop", mustLookup(t, stopDoc, "paths", "/api/identity/orgs/{orgId}/schedule-stop", "put")},
	}
	for _, tc := range controls {
		if got := mustValue(tc.op, "operationId"); got != tc.operationID {
			t.Fatalf("operation has operationId %v, want %s", got, tc.operationID)
		}
		var takesOrgID, takesCurrentOrg bool
		for _, p := range mustValue(tc.op, "parameters").([]any) {
			ref := fmt.Sprint(mustValue(p, "$ref"))
			takesOrgID = takesOrgID || ref == "#/components/parameters/orgId"
			// The organization construct references the core header directly:
			// a components alias there would change its generated Go types.
			takesCurrentOrg = takesCurrentOrg || strings.HasSuffix(ref, "core/api.yml#/components/parameters/currentOrgId") || ref == "#/components/parameters/currentOrgId"
		}
		if !takesOrgID || !takesCurrentOrg {
			t.Errorf("%s must take the path orgId and the optional X-Current-Orgid header", tc.operationID)
		}
		for _, code := range []string{"400", "403", "404"} {
			if _, ok := mappingValue(mustLookup(t, tc.op, "responses"), code); !ok {
				t.Errorf("%s must declare %s", tc.operationID, code)
			}
		}
		if _, has409 := mappingValue(mustLookup(t, tc.op, "responses"), "409"); has409 {
			t.Errorf("%s must not declare 409: its path names the organization", tc.operationID)
		}
		desc := fmt.Sprint(mustLookup(t, tc.op, "x-mcp", "description"))
		if !strings.Contains(desc, "must name the same organization as `orgId`, else 400") {
			t.Errorf("%s x-mcp.description must state the header and path mismatch rule, got %q", tc.operationID, desc)
		}
	}
}

// No new identifier carries a product name.
func TestHostedMcpIdentifiersAreProductNeutral(t *testing.T) {
	root := repoRootDir(t)
	banned := []string{"meshery", "layer5", "kanvas"}
	check := func(what, value string) {
		// The Go import path of the shared models names the repository, not a
		// new identifier.
		lower := strings.ToLower(strings.ReplaceAll(value, "github.com/meshery/schemas", ""))
		for _, word := range banned {
			if strings.Contains(lower, word) {
				t.Errorf("%s %q contains the product name %q", what, value, word)
			}
		}
	}
	sf := readScopeFile(t, root)
	for scope, entry := range sf.Scopes {
		check("scope", scope)
		check("keychain", entry.Keychain)
		check("scope description", entry.Description)
		for _, k := range entry.Keys {
			check("permission key", k)
		}
	}
	for _, name := range []string{"WorkflowManagementPauseSchedules", "WorkflowManagementViewRequests", "CatalogManagementDecideContentItemApprovals"} {
		check("permission key", name)
	}
	for _, rel := range []string{
		"schemas/extensions/mcp-operation.yaml",
		"schemas/constructs/v1beta3/request/request.yaml",
		"schemas/constructs/v1beta3/request/templates/request_template.json",
		"schemas/constructs/v1beta3/request/templates/request_template.yaml",
	} {
		data, err := os.ReadFile(filepath.Join(root, rel))
		if err != nil {
			t.Errorf("read %s: %v", rel, err)
			continue
		}
		check(rel, string(data))
	}
	// The request api.yml names the project in its contact block, as every
	// api.yml does; its paths and components carry the new identifiers.
	requestAPI := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/request/api.yml"))
	for _, section := range []string{"paths", "components"} {
		encoded, err := json.Marshal(stringKeyed(requestAPI[section]))
		if err != nil {
			t.Fatal(err)
		}
		check("request api.yml "+section, string(encoded))
	}
	// Doc headings are identifiers too.
	for _, rel := range []string{"docs/mcp-operation-contract.md", "docs/request-contract.md", "docs/schedule-pause-contract.md"} {
		data, err := os.ReadFile(filepath.Join(root, rel))
		if err != nil {
			t.Errorf("read %s: %v", rel, err)
			continue
		}
		for _, line := range strings.Split(string(data), "\n") {
			if strings.HasPrefix(line, "#") {
				check(rel+" heading", line)
			}
		}
	}
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			t.Errorf("%s could not be loaded, so the title check on it proved nothing: %v", relPath, loadErr)
			return
		}
		for _, item := range doc.Paths.Map() {
			for _, method := range httpMethods {
				if op := getOperation(item, method); op != nil {
					if value, ok := op.Extensions[mcpExtension].(map[string]any); ok {
						check("x-mcp title of "+op.OperationID, fmt.Sprint(value["title"]))
					}
				}
			}
		}
	})
}

// stringKeyed returns a copy of a decoded YAML tree with every mapping keyed
// by string. yaml.v3 decodes a mapping with an unquoted numeric key (`400:`)
// as map[any]any, which encoding/json rejects on the Go releases CI builds
// with, so the test renders keys by their string form before marshalling.
func stringKeyed(node any) any {
	switch typed := node.(type) {
	case map[string]any:
		out := make(map[string]any, len(typed))
		for key, value := range typed {
			out[key] = stringKeyed(value)
		}
		return out
	case map[any]any:
		out := make(map[string]any, len(typed))
		for key, value := range typed {
			out[fmt.Sprint(key)] = stringKeyed(value)
		}
		return out
	case []any:
		out := make([]any, len(typed))
		for i, value := range typed {
			out[i] = stringKeyed(value)
		}
		return out
	}

	return node
}

// hostedMcpDescriptions pins the MCP tool description of the tools the
// live hosted server offers. These are the texts connecting apps read.
var hostedMcpDescriptions = map[string]string{
	"updateContentItemFields": "Changes some fields of the content item with the given ID and keeps the rest. Whether a person's approval follows depends on the organization's plan, so show the person the exact content and get their yes before calling; in the result, `approved` false means the item is held for a person's decision and `approvalRequired` says whether approval applies to it. Each `data` key you send replaces that key and every other stored key is kept; inside `data.extra` the same holds one level down. A key sent as null is removed (any key but `platform`). `profile`, `rowNumber`, `mediaAssetIds` and `approvalPolicy` are replaced when sent and kept when omitted. Send `expectedFingerprint` from the latest read: a stale value answers 409 and changes nothing. A retry of a call that succeeded also answers 409, because the fingerprint changed, so it never applies twice: read the item again and check whether the change is there. To mark an item ready send `data` with `approved` true; it posts only once no hold is open too (`approved` is true). The result counts as an edit the way `updateContentItem` does: when a person set the item's approval policy to `required`, or it inherits, the organization's plan has publish approval and you lack Decide Content Item Approvals, a content edit holds it, with `approved` false and a pending approval request that only a person decides in the app (no tool can approve or deny). An edit never lifts a hold. `date_promoted`, `promotion_link` and `extra[\"Approved by\"]` are recorded by the posting client and people: an AI app that changes one gets 400. An `approvalPolicy` that differs from the stored one answers 403 without Decide Content Item Approvals, so omit it. An unknown field, a value outside its type or an `X-Current-Orgid` that is not a UUID answers 400.",
	"retractContentItem":      "Takes a queued content item back out of the posting queue without deleting it, for example a post that should not go out. In one step it sets `data.approved` to false (no longer ready), holds the item (`approved` false) with a pending approval request, records who retracted it and when (`retractedBy`, `retractedByClient`, `retractedAt`) and the optional `reason`, and keeps the row. Only a person undoes it: the item is marked ready again and a person then approves its request in the app; no tool can approve. It does not remove a post that was already published, and a posting run that had already started on the item may still finish: read `data.date_promoted` afterwards. An item that is already not ready and held with a pending request (a retracted item, for one) is left as it is and answered, whatever `expectedFingerprint` says, so a retry is safe. Otherwise `expectedFingerprint` is optional, and a stale one answers 409 and changes nothing. A caller without the Retract Content Item permission gets 403. An `X-Current-Orgid` that is not a UUID answers 400.",
	"insertContentItem":       "Adds one planned post to the organization's queue. Whether a person's approval follows depends on the organization's plan, so show the person the exact content and get their yes before calling; in the result, `approved` false means the item is held for a person's decision and `approvalRequired` says whether approval applies to it. Send `profile`, the id of one of the organization's profiles, and `data`: `platform` (linkedin, x, reddit, hn, slack, bluesky, github or youtube), `message_text`, and what the platform needs of `title`, `destination`, `encoded_post`, `image_url`, `video_url`, `gdrive_link`, `amplify` and `comment_on`; `promote_on` (an RFC 3339 time) holds it until then. It posts only when both gates are open: `data.approved` is true (marked ready; leave it out to keep a draft) and no hold is open (`approved` is true). When the organization's plan has publish approval and you lack Decide Content Item Approvals (an AI app's token never carries it), the item lands held, with `approved` false and a pending approval request that only a person decides in the app (no tool can approve or deny); otherwise it lands with no hold, and a ready item posts at the next posting run. Never send `date_promoted`, `promotion_link` or `extra[\"Approved by\"]`: the posting client and people record them, and a value from an AI app answers 400. Send `idempotencyKey` so a retry is safe: the same key with the same request returns the first result and creates nothing again, and the same key with a different request answers 422. The plan limits items created per UTC day, counting every create, deleted ones included, whoever made it; past a positive quantity the call answers 429 until midnight UTC; quantity 0 answers 403. An `approvalPolicy` of `required` or `not_required` answers 403 without Decide Content Item Approvals, so omit it. An unknown field, a value outside its type, a `profile` that names no profile of the organization or an `X-Current-Orgid` that is not a UUID answers 400.",
	"updateContentItem":       "Replaces the fields it sends of the content item with the given ID. Whether a person's approval follows depends on the organization's plan, so show the person the exact content and get their yes before calling; in the result, `approved` false means the item is held for a person's decision and `approvalRequired` says whether approval applies to it. A sent `data` replaces the whole blob: read the item first and send every key back, or use `updateContentItemFields` to change only some keys. `data` takes the keys `insertContentItem` lists (`platform`, `message_text`, `title`, `destination`, `encoded_post`, `promote_on`, `approved`, the media links, `amplify`, `comment_on`, `extra`). Send `expectedFingerprint` from the latest read: a stale value answers 409 and changes nothing. A retry of a call that succeeded also answers 409, because the fingerprint changed, so it never applies twice: read the item again and check whether the change is there. The item posts only when both gates are open: `data.approved` is true (marked ready) and no hold is open (`approved` is true). Set `data.approved` to true to mark it ready, or to false to take it back to a draft. A content edit checks the hold again: the item is held, with `approved` false and a new pending approval request that only a person decides in the app (no tool can approve or deny), when its stored approval policy is `required`, or when it inherits, the organization's plan has publish approval and you lack Decide Content Item Approvals. Otherwise an approved item stays approved. An edit never lifts a hold; a held item stays held with a fresh request. Send `date_promoted`, `promotion_link` and `extra[\"Approved by\"]` back exactly as read: an AI app that changes or drops one gets 400. An `approvalPolicy` that differs from the stored one answers 403 without Decide Content Item Approvals, so omit it or send the stored value. An unknown field, a value outside its type or an `X-Current-Orgid` that is not a UUID answers 400.",
	"listSchedules":           "Read-only. Returns a paginated list of the schedules in the organization of the authenticated session, optionally filtered by workspace or status. If a worker currently holds a schedule, that entry includes the live claim, which names the connection (typically a desktop app install) that is running it.",
	"getScheduleById":         "Read-only. Returns the schedule in the organization of the authenticated session. If a worker currently holds it, the result includes the live claim, which names the connection (typically a desktop app install) that is running it.",
	"getConnections":          "Read-only. Returns a paginated list of connections for the authenticated user with filtering, sorting and pagination support. When `X-Current-Orgid` is also sent, it must name the same organization as the `orgId` query; a mismatch is refused with a 400 (the organization selector in docs/mcp-operation-contract.md). When `X-Current-Orgid` is omitted, a sent `orgId` query names the acting organization (subject to the live-membership rule) and does not have to equal a selected organization.",
	"getEvents":               "Read-only. Returns a page of events. An `X-Current-Orgid` that is not a UUID answers 400.",
	"getContentItem":          "Read-only. Returns the content item with the given ID in the organization of the authenticated session. An `X-Current-Orgid` that is not a UUID answers 400.",
	"listContentItems":        "Read-only. Returns a paginated list of the live content items in the organization of the authenticated session, ordered by `rowNumber` unless `order` names another column (`rowNumber`, `createdAt`, `updatedAt`). `search` matches the profile or the content values, case-insensitively. Each item's `data` holds what it posts (`platform`, `message_text` and the other typed keys), whether it is marked ready (`data.approved`) and, once posted, `date_promoted` and `promotion_link`; its `approved` is false while a person's approval is pending. An `X-Current-Orgid` that is not a UUID answers 400.",
	"listMediaAssets":         "Read-only. Returns a paginated list of the live media assets (uploaded image and video files) in the organization of the authenticated session, newest first unless `order` names another column (`createdAt`, `expiresAt`, `bytes`). `search` matches `name`, case-insensitively; `status` filters by `pending`, `ready`, `rejected` or `expired`. An `X-Current-Orgid` that is not a UUID answers 400.",
	"getMediaAsset":           "Read-only. Returns the media asset with the given ID in the organization of the authenticated session, including its status (`pending`, `ready`, `rejected` or `expired`) and, for a rejected asset, its `rejectionReason`. It carries no download or upload URL. An `X-Current-Orgid` that is not a UUID answers 400.",
	"getMediaAssetQuota":      "Read-only. Returns the limits `createMediaAsset` enforces in the organization of the authenticated session, and how much of its storage is in use: the accepted `contentTypes`, the per-kind byte limits, the retention limit, the storage limit, the `backends` the provider serves and the caller's own live Google Drive connections (`driveConnections`, each with an `id` and a `name`). Read it before uploading, pick a backend from `backends`, and refuse an oversized or unsupported file before calling `createMediaAsset`. An `X-Current-Orgid` that is not a UUID answers 400.",
	"createMediaAsset":        "Starts the upload of an image or video file so a content item can post it. Read `getMediaAssetQuota` first and pick a backend from its `backends`; send `backend`, `contentType`, `bytes` and the file's `sha256`, and send `locationStripped` `false` unless you removed location metadata before hashing. For `gdrive`, omit `connectionId` to use the caller's single live Google Drive connection, or pass one id from the quota's `driveConnections` when there are several; send `contentItemId` for its item; pass neither with `r2`. The answer carries an `upload` object. Send the file's bytes in one request, using `upload.method` to `upload.url` with exactly `upload.headers`, before `upload.expiresAt`. `upload.url` is a secret that grants one file transfer: never store, log, show or post it. Then call `completeMediaAsset` with the asset id. When the asset is `ready`, reference its id in the `mediaAssetIds` of `insertContentItem` or `updateContentItem`, which answer 400 for an asset that is not `ready`. A create that is never completed lapses when the upload window ends, and a member may hold only as many `pending` assets in the organization as their plan allows (the Pending media uploads per member quantity), whoever started them. A 400 means the type, size, backend, `connectionId`, `contentItemId` or `retainUntil` is not accepted, or `gdrive` was named with no `connectionId` while several Google Drive connections exist; a 404 means no live Google Drive connection, or a `connectionId` that is not the caller's own; a 409 means the organization is past its storage limit or no organization was named and several qualify (repeat with one of `choices[].id` as the `organizationId` argument); a 429 means the member already holds as many `pending` assets as their plan's positive quantity allows, or the call is rate limited, and a 403 with a plan requirement means the plan does not list the feature or lists it with quantity 0; a 502 means the storage provider could not start the upload.",
	"completeMediaAsset":      "Call after the file bytes were sent to `upload.url`. Checks the stored bytes against the declared size, content type and SHA-256. On a match the asset becomes `ready` and its id can go in the `mediaAssetIds` of `insertContentItem` or `updateContentItem`. On a size, type or checksum mismatch the asset becomes `rejected` with a `rejectionReason`, its bytes are removed, and the call answers 409: create a new asset to try again. When the bytes are not stored yet the call answers 409 and the asset stays `pending`: retry after the upload finishes. Completing an asset that is already `ready` answers it unchanged, so a retry is safe. Completing a `rejected` or `expired` asset answers 409. An `X-Current-Orgid` that is not a UUID answers 400.",
}

// Every GET x-mcp operation carries a description that starts with
// "Read-only.", the live tools carry exactly the pinned text, and none advertises the
// HTTP-only ETag header.
func TestHostedMcpDescriptions(t *testing.T) {
	root := repoRootDir(t)
	seen := map[string]bool{}
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			t.Errorf("%s could not be loaded: %v", relPath, loadErr)
			return
		}
		for _, item := range doc.Paths.Map() {
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil {
					continue
				}
				raw, ok := op.Extensions[mcpExtension]
				if !ok {
					continue
				}
				value, _ := raw.(map[string]any)
				desc, _ := value["description"].(string)
				seen[op.OperationID] = true
				if method == "get" && !strings.HasPrefix(desc, "Read-only.") {
					t.Errorf("%s: x-mcp.description must start with \"Read-only.\", got %q", op.OperationID, desc)
				}
				if strings.Contains(desc, "ETag") {
					t.Errorf("%s: x-mcp.description must not mention the HTTP-only ETag header", op.OperationID)
				}
				if want, pinned := hostedMcpDescriptions[op.OperationID]; pinned && desc != want {
					t.Errorf("%s: x-mcp.description = %q, want %q", op.OperationID, desc, want)
				}
			}
		}
	})
	for id := range hostedMcpDescriptions {
		if !seen[id] {
			t.Errorf("operation %s was not found, so its description was not checked", id)
		}
	}
}

// The content item writes follow the two-gate rule. They carry the
// content:write scope, accept X-Current-Orgid, declare the conflict that names
// the selection body, and each write tool's description says that no tool
// approves. An AI app can never decide its own request, so no write may carry
// a payload field that sets approval, and the scope holds no decide key.
func TestHostedMcpContentWritesFollowTheTwoGateRule(t *testing.T) {
	root := repoRootDir(t)
	content := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/content_item/api.yml"))
	selection := "../../v1beta2/core/api.yml#/components/schemas/OrganizationSelectionRequiredError"

	insert := mustLookup(t, content, "paths", "/api/content-items", "post")
	update := mustLookup(t, content, "paths", "/api/content-items/{contentItemId}", "put")
	fields := mustLookup(t, content, "paths", "/api/content-items/{contentItemId}/fields", "put")
	retract := mustLookup(t, content, "paths", "/api/content-items/{contentItemId}/retract", "post")
	for id, op := range map[string]any{"insertContentItem": insert, "updateContentItem": update, "updateContentItemFields": fields, "retractContentItem": retract} {
		if got := mustValue(op, "operationId"); got != id {
			t.Fatalf("operation %v has operationId %v, want %s", op, got, id)
		}
		mcp := mustLookup(t, op, "x-mcp")
		if got := mustValue(mcp, "scope"); got != "content:write" {
			t.Errorf("%s scope = %v, want content:write", id, got)
		}
		hasOrg := false
		for _, p := range mustValue(op, "parameters").([]any) {
			if fmt.Sprint(mustValue(p, "$ref")) == "#/components/parameters/currentOrgId" {
				hasOrg = true
			}
		}
		if !hasOrg {
			t.Errorf("%s must take the optional X-Current-Orgid header", id)
		}
		if desc := fmt.Sprint(mustValue(mcp, "description")); !strings.Contains(desc, "no tool can") {
			t.Errorf("%s x-mcp.description must say that no tool can approve or undo it", id)
		}
	}

	// The writes on an existing item answer 409 with the selection body next
	// to the stale-fingerprint text.
	for id, op := range map[string]any{"updateContentItem": update, "updateContentItemFields": fields, "retractContentItem": retract} {
		if ref := mustLookup(t, op, "responses", "409", "$ref"); ref != "#/components/responses/UpdateConflict" {
			t.Errorf("%s 409 $ref = %v, want UpdateConflict", id, ref)
		}
	}
	if got := mustValue(mustLookup(t, content, "components", "responses", "UpdateConflict", "content", "application/json", "schema"), "$ref"); got != selection {
		t.Errorf("UpdateConflict JSON body = %v, want the organization selection body", got)
	}
	if _, ok := mappingValue(mustLookup(t, content, "components", "responses", "UpdateConflict", "content"), "text/plain"); !ok {
		t.Error("UpdateConflict must keep the text body for the stale expectedFingerprint")
	}
	// The plan's daily content item quantity answers 429.
	if ref := mustLookup(t, insert, "responses", "429", "$ref"); ref != "#/components/responses/MeshkitError429" {
		t.Errorf("insertContentItem 429 $ref = %v, want MeshkitError429", ref)
	}

	// No client-settable field sets approval, and the scope's keychain holds no
	// decide key (the scope map test pins the keys).
	for _, payload := range []string{"ContentItemPayload", "ContentItemFieldsPayload", "ContentItemRetractPayload"} {
		props, _ := mappingValue(mustLookup(t, content, "components", "schemas", payload), "properties")
		for _, banned := range []string{"approved", "createdByClient", "approvalRequired", "approvalPolicySource"} {
			if _, ok := mappingValue(props, banned); ok {
				t.Errorf("%s must not carry %s: an AI app could set approval or its own client", payload, banned)
			}
		}
	}
}

var (
	approvalInTitle            = regexp.MustCompile(`(?i)approv`)
	approvalPlanCondition      = regexp.MustCompile(`(?i)organization's plan (has|includes)`)
	approvalConfirmFirst       = regexp.MustCompile(`(?i)show the person the exact content and get their yes before calling`)
	unconditionalApprovalWords = []*regexp.Regexp{
		regexp.MustCompile(`(?i)\bfor (human|a person's) approval\b`),
		regexp.MustCompile(`(?i)\b(always|never) (is |are )?(held|approved|unapproved|queued|needs|requires|lands|waits)\b`),
	}
)

// approvalPromiseProblems says how a write tool's title or description
// promises approval unconditionally, in either direction. Whether a person's
// approval follows an AI app's write depends on the organization's plan, so a
// title names no approval at all, and a description names the plan condition,
// tells the caller to get the person's yes first, and never says that the
// write always or never waits for a person.
func approvalPromiseProblems(title, description string) []string {
	var problems []string
	if approvalInTitle.MatchString(title) {
		problems = append(problems, "the title names approval, which depends on the organization's plan")
	}
	if !approvalPlanCondition.MatchString(description) {
		problems = append(problems, "the description does not make approval depend on the organization's plan")
	}
	if !approvalConfirmFirst.MatchString(description) {
		problems = append(problems, "the description does not tell the caller to show the person the exact content and get their yes before calling")
	}
	for _, re := range unconditionalApprovalWords {
		if found := re.FindString(description); found != "" {
			problems = append(problems, fmt.Sprintf("the description promises approval unconditionally (%q)", found))
		}
	}
	return problems
}

// insertContentItem, updateContentItem and updateContentItemFields promise
// approval in neither direction (retractContentItem always holds, so it is not
// checked).
// The fixtures are the wording this replaced and its opposite, so the check
// itself is proven to refuse both.
func TestHostedMcpContentWritesPromiseApprovalOnlyByPlan(t *testing.T) {
	confirm := "Show the person the exact content and get their yes before calling. "
	refused := map[string][2]string{
		"always, in the title":       {"Queue a content item for approval", confirm + "When the organization's plan has publish approval, the item lands held; otherwise it lands with no hold."},
		"always, in the description": {"Add a content item", confirm + "Queues a new content item for human approval. It lands unapproved with a pending approval request."},
		"always, beside the plan":    {"Edit a content item", confirm + "When the organization's plan has publish approval the item is held. Edits the item and sends it back for human approval."},
		"never":                      {"Add a content item", confirm + "The item never needs a person and lands approved."},
		"never, beside the plan":     {"Add a content item", confirm + "When the organization's plan has publish approval the item is held. It never waits for a person."},
		"no word to ask first":       {"Add a content item", "When the organization's plan has publish approval, the item lands held; otherwise it lands with no hold."},
	}
	for name, c := range refused {
		if len(approvalPromiseProblems(c[0], c[1])) == 0 {
			t.Errorf("fixture %q must be refused", name)
		}
	}

	root := repoRootDir(t)
	content := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/content_item/api.yml"))
	for id, op := range map[string]any{
		"insertContentItem":       mustLookup(t, content, "paths", "/api/content-items", "post"),
		"updateContentItem":       mustLookup(t, content, "paths", "/api/content-items/{contentItemId}", "put"),
		"updateContentItemFields": mustLookup(t, content, "paths", "/api/content-items/{contentItemId}/fields", "put"),
	} {
		if got := mustValue(op, "operationId"); got != id {
			t.Fatalf("operation has operationId %v, want %s", got, id)
		}
		mcp := mustLookup(t, op, "x-mcp")
		for _, problem := range approvalPromiseProblems(fmt.Sprint(mustValue(mcp, "title")), fmt.Sprint(mustValue(mcp, "description"))) {
			t.Errorf("%s: %s", id, problem)
		}
	}
}

// hostedMcpRouteKeys is the permission key the route behind each tool checks
// (or, for a route Cloud has not keyed yet, the key it must check: a scoped
// token is refused on a route that makes no key decision). A token's
// effective keys are the user's keys intersected with its scopes' keychains,
// so a tool whose scope keychain lacks its route's key could never succeed.
var hostedMcpRouteKeys = map[string]string{
	"listContentItems":        "CatalogManagementViewContentItems",
	"getContentItem":          "CatalogManagementViewContentItems",
	"listMediaAssets":         "CatalogManagementViewContentItems",
	"getMediaAsset":           "CatalogManagementViewContentItems",
	"getMediaAssetQuota":      "CatalogManagementViewContentItems",
	"getMentionAliases":       "CatalogManagementViewContentItems",
	"insertContentItem":       "CatalogManagementCreateContentItem",
	"createMediaAsset":        "CatalogManagementCreateContentItem",
	"completeMediaAsset":      "CatalogManagementCreateContentItem",
	"updateContentItem":       "CatalogManagementEditContentItem",
	"updateContentItemFields": "CatalogManagementEditContentItem",
	"retractContentItem":      "CatalogManagementRetractContentItem",

	"listSchedules":          "WorkflowManagementViewSchedules",
	"getScheduleById":        "WorkflowManagementViewSchedules",
	"createSchedule":         "WorkflowManagementCreateSchedule",
	"updateSchedule":         "WorkflowManagementEditSchedule",
	"getOrgSchedulePause":    "WorkflowManagementViewSchedules",
	"updateOrgSchedulePause": "WorkflowManagementPauseSchedules",
	"getOrgScheduleStop":     "WorkflowManagementViewSchedules",
	"updateOrgScheduleStop":  "WorkflowManagementStopSchedules",

	"getConnections":                      "WorkspaceManagementViewConnections",
	"getPlatformSessions":                 "WorkspaceManagementViewConnections",
	"getChromeProfileMappings":            "WorkspaceManagementViewConnections",
	"getDesktopConnectionsOfOrganization": "WorkspaceManagementViewConnections",

	"getEvents": "EventsManagementViewEvents",

	"getUser":                   "AccountManagementViewProfile",
	"getOrgs":                   "AccountManagementViewProfile",
	"getFeaturesByOrganization": "AccountManagementViewPlans",

	"getProfiles":                  "WorkspaceManagementViewProfiles",
	"getProfileById":               "WorkspaceManagementViewProfiles",
	"getProfileConnectionMappings": "WorkspaceManagementViewProfiles",
	"getProfileConnections":        "WorkspaceManagementViewProfiles",
	"getProfilesOfWorkspace":       "WorkspaceManagementViewProfiles",
	"getWorkspaces":                "WorkspaceManagementViewWorkspace",
	"getWorkspaceById":             "WorkspaceManagementViewWorkspace",

	"listRequests": "WorkflowManagementViewRequests",
	"getRequest":   "WorkflowManagementViewRequests",

	"listFollowerHistory":      "WorkflowManagementViewLedgerEntries",
	"listActivityMetrics":      "WorkflowManagementViewLedgerEntries",
	"listFollowerMetrics":      "WorkflowManagementViewLedgerEntries",
	"listContentMetrics":       "WorkflowManagementViewLedgerEntries",
	"listFollowerDemographics": "WorkflowManagementViewLedgerEntries",
	"getActivityResult":        "WorkflowManagementViewLedgerEntries",
	"listMetricSubjects":       "WorkflowManagementViewLedgerEntries",
	"listMetricDefinitions":    "WorkflowManagementViewLedgerEntries",
	"listActivities":           "WorkflowManagementViewLedgerEntries",
	"listMetricRollups":        "WorkflowManagementViewLedgerEntries",
	"listMetricTotals":         "WorkflowManagementViewLedgerEntries",
	"listRuns":                 "EventsManagementViewEvents",
	"getRunSummary":            "EventsManagementViewEvents",
	"listRunKinds":             "EventsManagementViewEvents",
	"getEntitlementSummary":    "AccountManagementViewPlans",
}

// hostedMcpExtraRouteKeys is a key a route checks besides its own for one
// kind of change: updateSchedule also checks Cancel schedule when the write
// moves a schedule into `cancelled` (docs/schedule-contract.md).
var hostedMcpExtraRouteKeys = map[string][]string{
	"updateSchedule": {"WorkflowManagementCancelSchedule"},
}

// Every tool names the key its route checks, the key exists, and the
// keychain of the tool's scope carries it, and every extra key it may check.
func TestHostedMcpScopesCarryTheRouteKey(t *testing.T) {
	root := repoRootDir(t)
	sf := readScopeFile(t, root)
	keys, _ := readPermissionsCSV(t, root)
	tools := hostedMcpTools()
	for id, scope := range tools {
		key, ok := hostedMcpRouteKeys[id]
		if !ok {
			t.Errorf("%s names no route key in hostedMcpRouteKeys; add the key its route checks", id)
			continue
		}
		if _, defined := keys[key]; !defined {
			t.Errorf("%s: route key %s is not defined in build/permissions.csv", id, key)
		}
		if !containsString(sf.Scopes[scope].Keys, key) {
			t.Errorf("%s: scope %s (keychain %q) does not carry %s, the key its route checks, so the tool could never succeed", id, scope, sf.Scopes[scope].Keychain, key)
		}
	}
	for id := range hostedMcpRouteKeys {
		if _, ok := tools[id]; !ok {
			t.Errorf("hostedMcpRouteKeys names %s, which carries no x-mcp", id)
		}
	}
	for id, extra := range hostedMcpExtraRouteKeys {
		scope, ok := tools[id]
		if !ok {
			t.Errorf("hostedMcpExtraRouteKeys names %s, which carries no x-mcp", id)
			continue
		}
		for _, key := range extra {
			if _, defined := keys[key]; !defined {
				t.Errorf("%s: extra route key %s is not defined in build/permissions.csv", id, key)
			}
			if !containsString(sf.Scopes[scope].Keys, key) {
				t.Errorf("%s: scope %s does not carry %s, which its route also checks", id, scope, key)
			}
		}
	}
}

// hostedMcpProjections pins, for each tool with an outputSchema, every
// property path the projection keeps ("[]" marks an array item). A model sees
// only these fields; changing one is a deliberate edit here.
var hostedMcpProjections = map[string][]string{
	"getUser": {
		"firstName", "id", "lastName",
		"organizations", "organizations.organizationsWithRoles", "organizations.organizationsWithRoles[].description",
		"organizations.organizationsWithRoles[].id", "organizations.organizationsWithRoles[].name",
		"organizations.organizationsWithRoles[].roleNames", "organizations.totalCount",
		"preferences", "preferences.selectedOrganizationId",
	},
	"getOrgs": {
		"organizations", "organizations[].description", "organizations[].id", "organizations[].name",
		"page", "pageSize", "totalCount",
	},
	"getWorkspaces": {
		"page", "pageSize", "totalCount", "workspaces", "workspaces[].createdAt", "workspaces[].description",
		"workspaces[].id", "workspaces[].name", "workspaces[].organizationId", "workspaces[].updatedAt",
	},
	"getWorkspaceById": {"createdAt", "description", "id", "name", "organizationId", "updatedAt"},
	"getProfileConnections": {
		"connections", "connections[].id", "connections[].kind", "connections[].name", "connections[].status",
		"connections[].subType", "connections[].type", "page", "pageSize", "totalCount",
	},
}

// hostedMcpNeverProjected are field names no projection may keep at any
// depth: personal data, an invitation that lets someone join, internal URLs,
// credential references and free-form metadata that can carry any of them.
var hostedMcpNeverProjected = []string{
	"email", "ownerEmail", "avatarUrl", "ownerAvatar", "socials", "bio", "firstLoginTime", "lastLoginTime",
	"acceptedTermsAt", "inviteId", "domain", "grafana", "prometheus", "url", "credentialId", "metadata", "owner",
}

// Each outputSchema keeps exactly its pinned fields, every projection is
// pinned, and none keeps a field that must never reach a model.
func TestHostedMcpProjectionsKeepPersonalFieldsOut(t *testing.T) {
	root := repoRootDir(t)
	seen := map[string]bool{}
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			t.Errorf("%s could not be loaded, so its projections went unchecked: %v", relPath, loadErr)
			return
		}
		for _, item := range doc.Paths.Map() {
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil {
					continue
				}
				value, _ := op.Extensions[mcpExtension].(map[string]any)
				ref, ok := value["outputSchema"].(string)
				if !ok {
					continue
				}
				seen[op.OperationID] = true
				want, pinned := hostedMcpProjections[op.OperationID]
				if !pinned {
					t.Errorf("%s projects onto %s, which hostedMcpProjections does not pin", op.OperationID, ref)
					continue
				}
				schema := doc.Components.Schemas[strings.TrimPrefix(ref, mcpOutputSchemaPrefix)]
				if schema == nil || schema.Value == nil {
					t.Errorf("%s: outputSchema %s does not resolve", op.OperationID, ref)
					continue
				}
				got := projectionPaths(schema.Value, "")
				sort.Strings(got)
				wantSorted := append([]string(nil), want...)
				sort.Strings(wantSorted)
				if !reflect.DeepEqual(got, wantSorted) {
					t.Errorf("%s projection keeps %v, pinned %v", op.OperationID, got, wantSorted)
				}
				for _, path := range got {
					leaf := path[strings.LastIndex(path, ".")+1:]
					leaf = strings.TrimSuffix(leaf, "[]")
					for _, banned := range hostedMcpNeverProjected {
						if leaf == banned {
							t.Errorf("%s projection keeps %s, which must never reach a model", op.OperationID, path)
						}
					}
				}
			}
		}
	})
	for id := range hostedMcpProjections {
		if !seen[id] {
			t.Errorf("hostedMcpProjections pins %s, which declares no outputSchema", id)
		}
	}
}

// projectionPaths lists every property path an object schema declares,
// following allOf and array items ("[]").
func projectionPaths(s *openapi3.Schema, at string) []string {
	if s == nil {
		return nil
	}
	if s.Items != nil && s.Items.Value != nil {
		return projectionPaths(s.Items.Value, at+"[]")
	}
	var out []string
	for name := range schemaPropertyNames(s) {
		path := name
		if at != "" {
			path = at + "." + name
		}
		out = append(out, path)
		out = append(out, projectionPaths(schemaProperty(s, name), path)...)
	}
	return out
}

// assertNonMemberAnswer404 checks every sentence of text that speaks of a
// caller who is not a live member: it must name 404 and must not name 403,
// the wrong answer these descriptions carried before Meshery Cloud's 404
// (requireActingOrganization) was documented.
func assertNonMemberAnswer404(t *testing.T, where, text string) {
	t.Helper()
	found := false
	for _, sentence := range strings.Split(text, ". ") {
		if !strings.Contains(sentence, "not a live member") {
			continue
		}
		found = true
		if !strings.Contains(sentence, "404") || strings.Contains(sentence, "403") {
			t.Errorf("%s must give a non-member of the named organization 404, not 403: %q", where, sentence)
		}
	}
	if !found {
		t.Errorf("%s must state what a caller who is not a live member of the named organization receives", where)
	}
}
