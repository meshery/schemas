package validation

import (
	"path/filepath"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// Intent: the account-run contract (docs/hosted-runner-contract.md): a
// placement field, a reserved runner connection kind, internal take and
// token operations, and the hosted-run features.

const (
	runnerSpec   = "schemas/constructs/v1beta3/runner/api.yml"
	scheduleSpec = "schemas/constructs/v1beta3/schedule/api.yml"
	connSpec     = "schemas/constructs/v1beta3/connection/api.yml"
)

func loadRunnerContractSpec(t *testing.T, rel string) *openapi3.T {
	t.Helper()
	doc, err := loadAPISpec(filepath.Join(repoRootDir(t), rel))
	if err != nil {
		t.Fatalf("load %s: %v", rel, err)
	}
	return doc
}

func runnerEnumStrings(s *openapi3.Schema) []string {
	var out []string
	for _, v := range s.Enum {
		out = append(out, v.(string))
	}
	return out
}

// Placement has two values and defaults to the account; the wait
// defaults to 5 minutes. A platform list on the schedule would split the
// routes registry's authority, so none may be added.
func TestSchedulePlacementDefaultsAndValues(t *testing.T) {
	doc := loadRunnerContractSpec(t, scheduleSpec)
	placement := doc.Components.Schemas["SchedulePlacement"].Value
	if got := strings.Join(runnerEnumStrings(placement), ","); got != "computer,account" {
		t.Errorf("SchedulePlacement enum = %s, want computer,account", got)
	}
	wait := doc.Components.Schemas["ScheduleFallbackWaitMinutes"].Value
	if wait.Default != 5 && wait.Default != float64(5) {
		t.Errorf("ScheduleFallbackWaitMinutes default = %v, want 5", wait.Default)
	}
	for _, name := range []string{"Schedule", "SchedulePayload"} {
		props := doc.Components.Schemas[name].Value.Properties
		if _, ok := props["placement"]; !ok {
			t.Errorf("%s has no placement", name)
		}
		if _, ok := props["fallbackWaitMinutes"]; !ok {
			t.Errorf("%s has no fallbackWaitMinutes", name)
		}
		for key := range props {
			if strings.Contains(strings.ToLower(key), "platforms") {
				t.Errorf("%s carries %q: the routes registry is the one source of hosted platforms", name, key)
			}
		}
	}
	if got := placement.Default; got != "account" {
		t.Errorf("SchedulePlacement default = %v, want account", got)
	}
	// The wait is one way: a hosted runner never takes a computer schedule,
	// and a default resolves to computer where the registry does not allow the account.
	d := strings.Join(strings.Fields(doc.Components.Schemas["SchedulePlacement"].Value.Description), " ")
	if !strings.Contains(d, "never a `computer` one") {
		t.Errorf("SchedulePlacement must say a hosted runner never takes a computer schedule: %q", d)
	}
	if !strings.Contains(d, "resolves a default to `computer`") {
		t.Errorf("SchedulePlacement must say a default resolves to computer where the registry does not allow the account: %q", d)
	}
	// The off switches return a hosted schedule to computers at once, so the
	// 409 wait must say it applies only while a hosted runner could take it.
	if d := doc.Components.Schemas["SchedulePlacement"].Value.Description; !strings.Contains(d, "hostedRuns") {
		t.Errorf("SchedulePlacement must state the wait does not apply with the hostedRuns switch off: %q", d)
	}
	claim := loadRunnerContractSpec(t, "schemas/constructs/v1beta3/claim/api.yml")
	if d := claim.Paths.Find("/api/claims").Post.Description; !strings.Contains(strings.Join(strings.Fields(d), " "), "`hostedRuns` switch off") {
		t.Errorf("createClaim must state the hosted wait exception: %q", d)
	}
	// The stored schedule's schema defaults placement to account.
	entity := loadRunnerContractYAML(t, "schemas/constructs/v1beta3/schedule/schedule.yaml")
	props := entity["properties"].(map[string]any)
	if got := props["placement"].(map[string]any)["default"]; got != "account" {
		t.Errorf("Schedule.placement default = %v, want account", got)
	}
}

// A start-now call has a computer claiming at creation, so a body with no
// placement must not become an account schedule its own claim 409s on.
func TestCreateScheduleClaimStoresNoPlacementAsComputer(t *testing.T) {
	doc := loadRunnerContractSpec(t, scheduleSpec)
	d := strings.Join(strings.Fields(doc.Paths.Find("/api/schedules/claims").Post.Description), " ")
	if !strings.Contains(d, "with no `placement` is stored as `computer`") {
		t.Errorf("createScheduleClaim must say a schedule with no placement is stored as computer: %q", d)
	}
}

// A member who withdrew by deleting the runner connection stays withdrawn
// until they consent again with createRunnerConnection.
func TestServerNeverRemakesADeletedRunnerConnection(t *testing.T) {
	doc := loadRunnerContractSpec(t, runnerSpec)
	d := strings.Join(strings.Fields(doc.Paths.Find("/api/runner-connections").Post.Description), " ")
	if !strings.Contains(d, "never makes one for a member who deleted theirs") {
		t.Errorf("createRunnerConnection must say the server never remakes a deleted connection: %q", d)
	}
}

func loadRunnerContractYAML(t *testing.T, rel string) map[string]any {
	t.Helper()
	m, err := loadAPISpecRaw(filepath.Join(repoRootDir(t), rel))
	if err != nil {
		t.Fatalf("load %s: %v", rel, err)
	}
	return m
}

// The runner connection kind is reserved: registration, update and delete
// of the generic connection routes name it as refused, and the construct's
// own consent operations are the only way in or out.
func TestRunnerConnectionKindIsReserved(t *testing.T) {
	conn := loadRunnerContractSpec(t, connSpec)
	core := runnerEnumStrings(conn.Components.Schemas["CoreKind"].Value)
	found := false
	for _, k := range core {
		found = found || k == "runner"
	}
	if !found {
		t.Errorf("CoreKind = %v, want runner among them", core)
	}
	register := conn.Paths.Find("/api/integrations/connections").Post
	if !strings.Contains(register.Description, "`runner`") || register.Responses.Value("409") == nil {
		t.Error("registerConnection must refuse kind runner with 409")
	}
	byID := conn.Paths.Find("/api/integrations/connections/{connectionId}")
	if byID == nil {
		t.Fatal("connection by id path missing")
	}
	if byID.Delete.Responses.Value("409") == nil || !strings.Contains(byID.Delete.Description, "runner") {
		t.Error("deleteConnection must refuse a runner connection with 409")
	}
	if !strings.Contains(byID.Put.Description, "runner") {
		t.Error("updateConnection must say a runner connection cannot be edited")
	}

	runner := loadRunnerContractSpec(t, runnerSpec)
	kind := loadRunnerContractYAML(t, "schemas/constructs/v1beta3/runner/runner.yaml")["properties"].(map[string]any)["kind"].(map[string]any)
	if kind["default"] != "runner" {
		t.Errorf("RunnerConnection.kind default = %v", kind["default"])
	}
	create := runner.Paths.Find("/api/runner-connections").Post
	if create.RequestBody != nil {
		t.Error("createRunnerConnection must take no body: the server assigns every field")
	}
	if create.Responses.Value("200") == nil || create.Responses.Value("201") == nil {
		t.Error("createRunnerConnection must answer 201 first and 200 on a repeat so creating twice returns the one connection")
	}
	del := runner.Paths.Find("/api/runner-connections/{connectionId}").Delete
	if del.Responses.Value("204") == nil {
		t.Error("deleteRunnerConnection must answer 204 for the caller's own deleted connection so deleting twice changes nothing")
	}
	if del.Responses.Value("404") == nil {
		t.Error("deleteRunnerConnection must declare 404 for an unknown or foreign ID (Rule 23), the same answer for both")
	}
	if del.Responses.Value("409") != nil {
		t.Error("deleteRunnerConnection must not answer 409: it would reveal another member's connection")
	}
}

// Taking is internal to the cloud, authenticated by the deployment secret
// alone, repeatable, and the token's claims are bounded to 30 minutes.
func TestTakeRunnerRunsIsInternalIdempotentAndBoundsTheToken(t *testing.T) {
	doc := loadRunnerContractSpec(t, runnerSpec)
	for path, item := range doc.Paths.Map() {
		for method, op := range item.Operations() {
			internal, ok := op.Extensions["x-internal"].([]any)
			if !ok || len(internal) != 1 || internal[0] != "cloud" {
				t.Errorf("%s %s x-internal = %v, want [cloud]", method, path, op.Extensions["x-internal"])
			}
		}
	}
	take := doc.Paths.Find("/api/runner-runs/take").Post
	if take.OperationID != "takeRunnerRuns" {
		t.Errorf("operationId = %s", take.OperationID)
	}
	if take.Security == nil || len(*take.Security) != 1 {
		t.Fatal("takeRunnerRuns must name exactly one security requirement")
	}
	if _, ok := (*take.Security)[0]["runnerSecret"]; !ok {
		t.Errorf("takeRunnerRuns security = %v, want runnerSecret", *take.Security)
	}
	if !strings.Contains(take.Description, "same runs") || !strings.Contains(take.Description, "never a second run") {
		t.Error("takeRunnerRuns must state that repeating while the lease holds returns the same run")
	}
	if !strings.Contains(strings.Join(strings.Fields(take.Description), " "), "never extends the lease") {
		t.Error("takeRunnerRuns must state that taking again never extends the lease")
	}

	lease := doc.Components.Schemas["RunnerTakePayload"].Value.Properties["leaseSeconds"].Value
	if lease.Max == nil || *lease.Max != 1800 {
		t.Errorf("leaseSeconds max = %v, want 1800 (30 minutes)", lease.Max)
	}
	claims := doc.Components.Schemas["RunnerRunTokenClaims"].Value
	if got := len(claims.Required); got != 7 {
		t.Errorf("RunnerRunTokenClaims requires %d keys, want 7: %v", got, claims.Required)
	}
	for _, want := range []string{"memberId", "organizationId", "scheduleId", "runnerConnectionId", "expiresAt"} {
		if _, ok := claims.Properties[want]; !ok {
			t.Errorf("claims lack %s", want)
		}
	}
	life := claims.Properties["lifetimeSeconds"].Value
	if life.Max == nil || *life.Max != 1800 {
		t.Errorf("lifetimeSeconds max = %v, want 1800", life.Max)
	}
	if !strings.Contains(claims.Description, "`expiresAt` is the one") {
		t.Error("RunnerRunTokenClaims must say expiresAt decides when it and lifetimeSeconds could differ")
	}
	good := map[string]any{
		"memberId": "11111111-1111-1111-1111-111111111111", "organizationId": "22222222-2222-2222-2222-222222222222",
		"scheduleId": "33333333-3333-3333-3333-333333333333", "runnerConnectionId": "44444444-4444-4444-4444-444444444444",
		"issuedAt": "2026-12-23T10:00:00Z", "expiresAt": "2026-12-23T10:30:00Z", "lifetimeSeconds": 1800,
	}
	if err := claims.VisitJSON(good); err != nil {
		t.Errorf("30 minute claims refused: %v", err)
	}
	good["lifetimeSeconds"] = 1801
	if err := claims.VisitJSON(good); err == nil {
		t.Error("a 1801 second token lifetime must be refused")
	}
}

// Hosted features: sending and readings are plan grants, the daily amount
// and runs at once are caps, and readings are not counted against sending.
func TestHostedFeaturesAreDeclared(t *testing.T) {
	names := stringSliceOf(mustLookup(t, featureNameSchema(t), "enum"))
	desc := mustLookup(t, featureNameSchema(t), "x-enumDescriptions")
	for _, want := range []string{"HostedSending", "HostedSendsPerDay", "HostedRunsAtOnce", "HostedReadings"} {
		in := false
		for _, n := range names {
			in = in || n == want
		}
		if !in {
			t.Errorf("FeatureName lacks %s", want)
		}
	}
	text, _ := mappingValue(desc, "HostedSendsPerDay")
	if !strings.Contains(text.(string), "Hosted readings are never counted") {
		t.Error("HostedSendsPerDay must say readings are not counted")
	}
	for _, capName := range []string{"HostedSendsPerDay", "HostedRunsAtOnce"} {
		c, _ := mappingValue(desc, capName)
		if !strings.Contains(c.(string), "unlisted reads as 0") {
			t.Errorf("%s must read unlisted as 0, like every cap: %q", capName, c)
		}
	}
	text, _ = mappingValue(desc, "HostedReadings")
	if !strings.Contains(text.(string), "never counted against `HostedSendsPerDay`") {
		t.Error("HostedReadings must say it is not counted against the daily sending amount")
	}
}

// The organization preference that turns hosted runs off exists in the
// read, the full write and the patch, and defaults to enabled.
func TestOrganizationHostedRunsPreference(t *testing.T) {
	doc := loadRunnerContractSpec(t, organizationSpec)
	pref := doc.Components.Schemas["HostedRunsPreference"].Value
	if pref.Properties["enabled"].Value.Default != true {
		t.Errorf("enabled default = %v, want true", pref.Properties["enabled"].Value.Default)
	}
	for _, name := range []string{"Preferences", "PreferencesPayload", "PreferencesPatchPayload"} {
		if doc.Components.Schemas[name].Value.Properties["hostedRuns"] == nil {
			t.Errorf("%s lacks hostedRuns", name)
		}
	}
	if err := pref.VisitJSON(map[string]any{"enabled": false}, openapi3.VisitAsRequest()); err != nil {
		t.Errorf("turning hosted runs off refused: %v", err)
	}
	if err := pref.VisitJSON(map[string]any{"enabled": false, "x": 1}, openapi3.VisitAsRequest()); err == nil {
		t.Error("an unknown key must be refused")
	}
}

// run_record and activity_result say a hosted runner can be the source and host.
func TestRunRecordAndActivityResultNameHostedRunner(t *testing.T) {
	rr := loadRunnerContractSpec(t, "schemas/constructs/v1beta3/run_record/api.yml")
	if d := rr.Components.Schemas["RunRecord"].Value.Properties["source"].Value.Description; !strings.Contains(d, "`hosted`") {
		t.Errorf("RunRecord.source description lacks hosted: %q", d)
	}
	if d := rr.Components.Schemas["RunRecord"].Value.Properties["host"].Value.Description; !strings.Contains(d, "hosted runner") {
		t.Errorf("RunRecord.host description lacks hosted runner: %q", d)
	}
	ar := loadRunnerContractSpec(t, "schemas/constructs/v1beta3/activity_result/api.yml")
	if d := ar.Components.Schemas["ActivityDelivery"].Value.Properties["computer"].Value.Description; !strings.Contains(d, "hosted runner") {
		t.Errorf("activity_result delivery computer description lacks hosted runner: %q", d)
	}
}
