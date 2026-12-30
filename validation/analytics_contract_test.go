package validation

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strings"
	"testing"
)

// The analytics reads (docs/analytics-contract.md): typed, cursor-paged reads
// over the organization's analytics ledgers and its run records, the activity
// result of one content item, and the entitlement summary. Each is a hosted
// MCP read; the scope, the route key and the organization selector are pinned
// with every other tool in mcp_operation_contract_test.go.

type analyticsRead struct {
	spec, path, operationID, scope, page, rows string
	// fresh is true for a ledger read, whose page carries latestReadingAt.
	fresh bool
}

var analyticsCursorReads = []analyticsRead{
	{"schemas/constructs/v1beta3/analytics_history/api.yml", "/api/analytics/follower-history", "listFollowerHistory", "analytics:read", "FollowerHistoryPage", "followerHistory", true},
	{"schemas/constructs/v1beta3/activity_metrics/api.yml", "/api/analytics/activity-metrics", "listActivityMetrics", "analytics:read", "ActivityMetricsPage", "activityMetrics", true},
	{"schemas/constructs/v1beta3/follower_metrics/api.yml", "/api/analytics/follower-metrics", "listFollowerMetrics", "analytics:read", "FollowerMetricsPage", "followerMetrics", true},
	{"schemas/constructs/v1beta3/content_metrics/api.yml", "/api/analytics/content-metrics", "listContentMetrics", "analytics:read", "ContentMetricsPage", "contentMetrics", true},
	{"schemas/constructs/v1beta3/follower_demographics/api.yml", "/api/analytics/follower-demographics", "listFollowerDemographics", "analytics:read", "FollowerDemographicsPage", "followerDemographics", true},
	{"schemas/constructs/v1beta3/run_record/api.yml", "/api/events/runs", "listRuns", "events:read", "RunRecordPage", "runs", false},
}

// paramRefs returns the $ref of every parameter an operation takes.
func paramRefs(t *testing.T, op any) []string {
	t.Helper()
	params, _ := mustValue(op, "parameters").([]any)
	refs := make([]string, 0, len(params))
	for _, p := range params {
		ref, ok := mappingValue(p, "$ref")
		if !ok {
			t.Fatalf("parameter %v is declared inline; analytics reads name every parameter in components", p)
		}
		refs = append(refs, fmt.Sprint(ref))
	}
	return refs
}

// Every cursor read is a GET hosted read in its scope, pages by cursor (never
// by page number), answers nextCursor and, over a ledger, latestReadingAt, and
// declares the shared responses.
func TestAnalyticsCursorReads(t *testing.T) {
	root := repoRootDir(t)
	for _, r := range analyticsCursorReads {
		t.Run(r.operationID, func(t *testing.T) {
			doc := loadOpenAPIDocument(t, filepath.Join(root, r.spec))
			op := mustLookup(t, doc, "paths", r.path, "get")
			if got := mustValue(op, "operationId"); got != r.operationID {
				t.Fatalf("GET %s operationId = %v, want %s", r.path, got, r.operationID)
			}
			mcp := mustLookup(t, op, "x-mcp")
			if got := mustValue(mcp, "scope"); got != r.scope {
				t.Errorf("scope = %v, want %s", got, r.scope)
			}
			if got := mustValue(mcp, "expose"); got != true {
				t.Errorf("expose = %v, want true", got)
			}
			refs := paramRefs(t, op)
			has := map[string]bool{}
			for _, ref := range refs {
				name := ref[strings.LastIndex(ref, "/")+1:]
				has[name] = true
				alias, _ := mappingValue(mustLookup(t, doc, "components", "parameters", name), "$ref")
				switch name {
				case "cursor", "limit", "currentOrgId":
					if want := "../../v1beta2/core/api.yml#/components/parameters/" + name; fmt.Sprint(alias) != want {
						t.Errorf("parameter %s aliases %s, want %s", name, alias, want)
					}
				}
			}
			for _, name := range []string{"cursor", "limit", "currentOrgId", "since", "until"} {
				if !has[name] {
					t.Errorf("%s must take %s", r.operationID, name)
				}
			}
			for _, name := range []string{"page", "pageSize", "pagesize"} {
				if has[name] {
					t.Errorf("%s pages by cursor and must not take %s", r.operationID, name)
				}
			}

			responses := mustLookup(t, op, "responses")
			for _, code := range []string{"200", "400", "401", "403", "404", "409", "429", "500"} {
				if _, ok := mappingValue(responses, code); !ok {
					t.Errorf("%s must declare %s", r.operationID, code)
				}
			}
			if ref := mustLookup(t, responses, "200", "content", "application/json", "schema", "$ref"); ref != "#/components/schemas/"+r.page {
				t.Errorf("200 schema = %v, want %s", ref, r.page)
			}
			page := mustLookup(t, doc, "components", "schemas", r.page)
			want := []string{r.rows, "nextCursor"}
			if r.fresh {
				want = append(want, "latestReadingAt")
			}
			if got := anyStrings(mustValue(page, "required")); !reflect.DeepEqual(got, want) {
				t.Errorf("%s required = %v, want %v", r.page, got, want)
			}
			if got := mustValue(page, "additionalProperties"); got != false {
				t.Errorf("%s must be closed", r.page)
			}
			next := mustLookup(t, page, "properties", "nextCursor")
			if mustValue(next, "nullable") != true || mustValue(next, "type") != "string" {
				t.Errorf("%s.nextCursor must be a nullable string", r.page)
			}
			if r.fresh {
				fresh := mustLookup(t, page, "properties", "latestReadingAt")
				if mustValue(fresh, "nullable") != true || mustValue(fresh, "format") != "date-time" {
					t.Errorf("%s.latestReadingAt must be a nullable date-time", r.page)
				}
			}
		})
	}
}

// The shared cursor parameters: an opaque, bounded string and a bounded limit.
func TestCursorPagingParameters(t *testing.T) {
	core := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta2/core/api.yml"))
	cursor := mustLookup(t, core, "components", "parameters", "cursor")
	if mustValue(cursor, "in") != "query" || mustValue(cursor, "required") != false {
		t.Error("cursor must be an optional query parameter")
	}
	if got := fmt.Sprint(mustLookup(t, cursor, "schema", "maxLength")); got != "512" {
		t.Errorf("cursor maxLength = %s, want 512", got)
	}
	limit := mustLookup(t, core, "components", "parameters", "limit", "schema")
	for key, want := range map[string]string{"minimum": "1", "maximum": "500", "default": "100"} {
		if got := fmt.Sprint(mustValue(limit, key)); got != want {
			t.Errorf("limit %s = %s, want %s", key, got, want)
		}
	}
}

// listRuns takes a scope selector that defaults to the caller's own runs.
func TestListRunsScopeParameter(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/run_record/api.yml"))
	scope := mustLookup(t, doc, "components", "parameters", "scope", "schema")
	if got := anyStrings(mustValue(scope, "enum")); !reflect.DeepEqual(got, []string{"user", "organization"}) {
		t.Errorf("scope enum = %v, want [user organization]", got)
	}
	if got := mustValue(scope, "default"); got != "user" {
		t.Errorf("scope default = %v, want user", got)
	}
}

// The summary's platforms are Platform values, spelled as a content item's
// data.platform, and every platform a plan feature can grant is one of them.
func TestEntitlementPlatformsCoverThePlatformFeatures(t *testing.T) {
	root := repoRootDir(t)
	features := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta1/feature/api.yml"))
	spelling := map[string]string{"HackerNews": "hn"}
	shared := map[string]bool{}
	for _, v := range enumStrings(t, loadYAMLMap(t, "schemas/constructs/v1beta3/platform/platform.yaml"), "Platform") {
		shared[v] = true
	}
	for _, name := range anyStrings(mustLookup(t, features, "components", "schemas", "FeatureName", "enum")) {
		const prefix = "BlowhornPlatform"
		rest, ok := strings.CutPrefix(name, prefix)
		if !ok {
			continue
		}
		platform, ok := spelling[rest]
		if !ok {
			platform = strings.ToLower(rest)
		}
		if !shared[platform] {
			t.Errorf("feature %s grants platform %q, which is not a Platform value", name, platform)
		}
	}
	plan := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/plan/api.yml"))
	items := mustLookup(t, plan, "components", "schemas", "EntitlementSummary", "properties", "platforms", "items", "$ref")
	if items != platformComponentRef {
		t.Errorf("EntitlementSummary.platforms items $ref = %v, want %s", items, platformComponentRef)
	}
}

// analyticsExample is a response body each new read answers, valid as given;
// each break turns it into a body the schema must refuse.
type analyticsExample struct {
	spec, schema, valid string
	breaks              map[string]func(map[string]any)
}

func firstRow(body map[string]any, key string) map[string]any {
	return body[key].([]any)[0].(map[string]any)
}

var analyticsExamples = []analyticsExample{
	{
		spec: "schemas/constructs/v1beta3/analytics_history/api.yml", schema: "FollowerHistoryPage",
		valid: `{"followerHistory":[{"organizationId":"11111111-1111-4111-8111-111111111111","subject":"Acme","kind":"page","platform":"linkedin","readingDate":"2026-11-30","username":"","followers":1200,"following":null,"new30d":-3,"impressions":null,"reactions":null}],"nextCursor":"opaque","latestReadingAt":"2026-12-01T08:00:00Z"}`,
		breaks: map[string]func(map[string]any){
			"negative followers":    func(b map[string]any) { firstRow(b, "followerHistory")["followers"] = -1 },
			"unknown kind":          func(b map[string]any) { firstRow(b, "followerHistory")["kind"] = "group" },
			"missing nextCursor":    func(b map[string]any) { delete(b, "nextCursor") },
			"missing freshness":     func(b map[string]any) { delete(b, "latestReadingAt") },
			"snake_case field":      func(b map[string]any) { firstRow(b, "followerHistory")["reading_date"] = "2026-11-30" },
			"unknown page property": func(b map[string]any) { b["page"] = 0 },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/activity_metrics/api.yml", schema: "ActivityMetricsPage",
		valid: `{"activityMetrics":[{"organizationId":"11111111-1111-4111-8111-111111111111","platform":"linkedin","activityRef":"urn:li:activity:7100000000000000000","readingDate":"2026-11-30","subject":"Acme","link":"https://www.linkedin.com/feed/update/urn:li:activity:7100000000000000000","title":null,"postType":null,"postedBy":null,"createdDate":null,"audience":null,"contentType":null,"impressions":900,"views":null,"offsiteViews":null,"clicks":12,"clickThroughRate":0.013,"likes":40,"comments":3,"reposts":2,"follows":1,"engagementRate":0.06,"matched":true,"contentRow":42,"contentProfile":null,"sourceFile":"export.xlsx"}],"nextCursor":null,"latestReadingAt":null}`,
		breaks: map[string]func(map[string]any){
			"missing matched":      func(b map[string]any) { delete(firstRow(b, "activityMetrics"), "matched") },
			"negative impressions": func(b map[string]any) { firstRow(b, "activityMetrics")["impressions"] = -5 },
			"missing rows":         func(b map[string]any) { delete(b, "activityMetrics") },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/follower_metrics/api.yml", schema: "FollowerMetricsPage",
		valid: `{"followerMetrics":[{"organizationId":"11111111-1111-4111-8111-111111111111","platform":"linkedin","subject":"Acme","readingDate":"2026-11-30","newSponsored":0,"newOrganic":-2,"newAutoInvited":null,"newTotal":-2,"sourceFile":""}],"nextCursor":null,"latestReadingAt":"2026-12-01T08:00:00Z"}`,
		breaks: map[string]func(map[string]any){
			"negative sponsored": func(b map[string]any) { firstRow(b, "followerMetrics")["newSponsored"] = -1 },
			"missing subject":    func(b map[string]any) { delete(firstRow(b, "followerMetrics"), "subject") },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/content_metrics/api.yml", schema: "ContentMetricsPage",
		valid: `{"contentMetrics":[{"organizationId":"11111111-1111-4111-8111-111111111111","platform":"linkedin","subject":"Acme","readingDate":"2026-11-30","impressions":500,"reactions":-1,"engagementRate":-0.002,"sourceFile":"export.xlsx"}],"nextCursor":"opaque","latestReadingAt":"2026-12-01T08:00:00Z"}`,
		breaks: map[string]func(map[string]any){
			"negative impressions": func(b map[string]any) { firstRow(b, "contentMetrics")["impressions"] = -1 },
			"unknown figure":       func(b map[string]any) { firstRow(b, "contentMetrics")["saves"] = 1 },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/follower_demographics/api.yml", schema: "FollowerDemographicsPage",
		valid: `{"followerDemographics":[{"organizationId":"11111111-1111-4111-8111-111111111111","platform":"linkedin","subject":"Acme","readingDate":"2026-11-30","dimension":"industry","category":"Software Development","followers":310,"sourceFile":"export.xlsx"}],"nextCursor":null,"latestReadingAt":"2026-12-01T08:00:00Z"}`,
		breaks: map[string]func(map[string]any){
			"unknown dimension": func(b map[string]any) { firstRow(b, "followerDemographics")["dimension"] = "age" },
			"missing category":  func(b map[string]any) { delete(firstRow(b, "followerDemographics"), "category") },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/run_record/api.yml", schema: "RunRecordPage",
		valid: `{"runs":[{"organizationId":"11111111-1111-4111-8111-111111111111","version":1,"ts":"2026-12-01T09:30:00Z","kind":"run","runId":"r-20261201-093000-1234","command":"post","profile":"alice","platform":"linkedin","source":"scheduler","scheduleRow":7,"dryRun":false,"status":"ok","exitCode":0,"durationS":12.5,"counts":{"attempted":1,"confirmed":0,"skipped":1,"failed":0,"unconfirmed":0},"error":null,"logPath":null,"host":"studio-mac","note":"Sent 0: Kanvas has no invite credits right now (LinkedIn refills December 1, 2026)."}],"nextCursor":null}`,
		breaks: map[string]func(map[string]any){
			"unknown status":  func(b map[string]any) { firstRow(b, "runs")["status"] = "partial" },
			"unknown kind":    func(b map[string]any) { firstRow(b, "runs")["kind"] = "job" },
			"negative count":  func(b map[string]any) { firstRow(b, "runs")["counts"].(map[string]any)["failed"] = -1 },
			"unknown count":   func(b map[string]any) { firstRow(b, "runs")["counts"].(map[string]any)["queued"] = 1 },
			"missing run id":  func(b map[string]any) { delete(firstRow(b, "runs"), "runId") },
			"snake_case key":  func(b map[string]any) { firstRow(b, "runs")["run_id"] = "r" },
			"freshness field": func(b map[string]any) { b["latestReadingAt"] = nil },
			"note not text":   func(b map[string]any) { firstRow(b, "runs")["note"] = 7 },
			"note too long":   func(b map[string]any) { firstRow(b, "runs")["note"] = strings.Repeat("n", 4097) },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/run_record/api.yml", schema: "RunSummary",
		valid: `{"totals":{"records":9,"dryRuns":2,"outcomes":{"ok":6,"failed":1,"error":0,"cancelled":0,"noop":0,"none":0},"counts":{"attempted":7,"confirmed":6,"skipped":0,"failed":1,"unconfirmed":0},"earliestTs":"2026-11-24T08:00:00Z","latestTs":"2026-12-01T09:30:00Z"},"groupBy":["profile","command"],"groups":[{"key":{"profile":"alice","command":"post"},"totals":{"records":8,"dryRuns":1,"outcomes":{"ok":6,"failed":1,"error":0,"cancelled":0,"noop":0,"none":0},"counts":{"attempted":7,"confirmed":6,"skipped":0,"failed":1,"unconfirmed":0},"earliestTs":"2026-11-24T08:00:00Z","latestTs":"2026-12-01T09:30:00Z"}},{"key":{"profile":"","command":"analytics"},"totals":{"records":1,"dryRuns":1,"outcomes":{"ok":0,"failed":0,"error":0,"cancelled":0,"noop":0,"none":0},"counts":{},"earliestTs":null,"latestTs":null}}],"groupsTruncated":false}`,
		breaks: map[string]func(map[string]any){
			"missing outcome key":   func(b map[string]any) { delete(b["totals"].(map[string]any)["outcomes"].(map[string]any), "none") },
			"unknown outcome":       func(b map[string]any) { b["totals"].(map[string]any)["outcomes"].(map[string]any)["partial"] = 1 },
			"negative records":      func(b map[string]any) { b["totals"].(map[string]any)["records"] = -1 },
			"unknown count":         func(b map[string]any) { b["totals"].(map[string]any)["counts"].(map[string]any)["queued"] = 1 },
			"missing truncation":    func(b map[string]any) { delete(b, "groupsTruncated") },
			"unknown dimension":     func(b map[string]any) { b["groupBy"] = []any{"day"} },
			"three dimensions":      func(b map[string]any) { b["groupBy"] = []any{"profile", "command", "host"} },
			"repeated dimension":    func(b map[string]any) { b["groupBy"] = []any{"profile", "profile"} },
			"unknown key dimension": func(b map[string]any) { firstRow(b, "groups")["key"].(map[string]any)["day"] = "2026-12-01" },
			"run payload in group":  func(b map[string]any) { firstRow(b, "groups")["runs"] = []any{} },
			"cursor field":          func(b map[string]any) { b["nextCursor"] = nil },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/run_record/api.yml", schema: "RunKindList",
		valid: `{"runKinds":[{"kind":"run","command":"analytics","platform":"","records":3,"latestTs":"2026-12-01T06:00:00Z"},{"kind":"run","command":"post","platform":"linkedin","records":40,"latestTs":"2026-12-01T09:30:00Z"}],"truncated":false}`,
		breaks: map[string]func(map[string]any){
			"blank command":      func(b map[string]any) { firstRow(b, "runKinds")["command"] = "" },
			"zero records":       func(b map[string]any) { firstRow(b, "runKinds")["records"] = 0 },
			"unknown kind":       func(b map[string]any) { firstRow(b, "runKinds")["kind"] = "job" },
			"missing latest":     func(b map[string]any) { delete(firstRow(b, "runKinds"), "latestTs") },
			"missing truncation": func(b map[string]any) { delete(b, "truncated") },
			"run field":          func(b map[string]any) { firstRow(b, "runKinds")["runId"] = "r" },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/activity_result/api.yml", schema: "ActivityResult",
		valid: `{"activityId":"42","contentItemId":"22222222-2222-4222-8222-222222222222","kind":"post","platform":"linkedin","title":"Launch week","state":"done","generatedAt":"2026-12-01T10:00:00Z","entries":[{"profile":"alice","platform":"linkedin","delivery":{"status":"delivered","evidence":"recorded","deliveredAt":"2026-11-28T15:00:00Z","link":"https://www.linkedin.com/feed/update/urn:li:activity:7100000000000000000"},"reception":{"collected":true,"measured":true,"subject":"Acme","source":"linkedin page export","asOf":"2026-11-30","metrics":{"impressions":900,"likes":40},"comparison":null},"followerChange":{"collected":false,"derived":true,"reason":"noreadings","message":"No follower reading a week after the post yet."}}]}`,
		breaks: map[string]func(map[string]any){
			"unknown delivery status": func(b map[string]any) {
				firstRow(b, "entries")["delivery"].(map[string]any)["status"] = "sent"
			},
			"missing reception": func(b map[string]any) { delete(firstRow(b, "entries"), "reception") },
			"unknown reason": func(b map[string]any) {
				firstRow(b, "entries")["followerChange"].(map[string]any)["reason"] = "later"
			},
		},
	},
	{
		spec: "schemas/constructs/v1beta3/activity/api.yml", schema: "Activity",
		valid: `{"id":"33333333-3333-4333-8333-333333333333","organizationId":"11111111-1111-4111-8111-111111111111","subjectId":"44444444-4444-4444-8444-444444444444","platformRef":"urn:li:activity:7100000000000000000","kind":"post","publishedAt":"2026-11-30T09:00:00Z","title":"Launch week","link":"https://www.linkedin.com/feed/update/urn:li:activity:7100000000000000000","postType":"Organic","postedBy":"Acme","audience":"All followers","contentType":"Image","contentRow":42,"contentProfile":null,"sourceFile":"export.xlsx","latestValues":{"impressions":900},"latestReadingDate":"2026-11-30","createdAt":"2026-11-30T10:00:00Z","updatedAt":"2026-11-30T10:00:00Z"}`,
		breaks: map[string]func(map[string]any){
			"negative content row":  func(b map[string]any) { b["contentRow"] = -1 },
			"post type too long":    func(b map[string]any) { b["postType"] = strings.Repeat("a", 65) },
			"source file too long":  func(b map[string]any) { b["sourceFile"] = strings.Repeat("a", 1025) },
			"source file null":      func(b map[string]any) { b["sourceFile"] = nil },
			"snake_case post type":  func(b map[string]any) { b["post_type"] = "Organic" },
			"content row as string": func(b map[string]any) { b["contentRow"] = "42" },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/activity/api.yml", schema: "ActivityPayload",
		valid: `{"subjectId":"44444444-4444-4444-8444-444444444444","platformRef":"urn:li:activity:7100000000000000000","kind":"post","postType":"Organic","postedBy":"Acme","audience":null,"contentType":"Image","contentRow":42,"contentProfile":"alice","sourceFile":"export.xlsx"}`,
		breaks: map[string]func(map[string]any){
			"negative content row": func(b map[string]any) { b["contentRow"] = -1 },
			"profile too long":     func(b map[string]any) { b["contentProfile"] = strings.Repeat("a", 256) },
			"source file null":     func(b map[string]any) { b["sourceFile"] = nil },
			"unknown detail field": func(b map[string]any) { b["postKind"] = "Organic" },
		},
	},
	{
		spec: "schemas/constructs/v1beta3/plan/api.yml", schema: "EntitlementSummary",
		valid: `{"organizationId":"11111111-1111-4111-8111-111111111111","plan":{"id":"22222222-2222-4222-8222-222222222222","name":"Solo","status":"trialing"},"platforms":["linkedin","x","bluesky"],"browserAutomation":true,"scheduler":true,"publishApprovalRequired":false,"profiles":{"limit":5,"used":2},"devicesPerSeat":2,"contentItemsPerDay":{"limit":100,"used":7,"resetsAt":"2026-12-02T00:00:00Z"},"mediaPendingPerMember":{"limit":25,"used":1},"voices":{"included":2,"counted":3,"sittingOutProfileIds":["33333333-3333-4333-8333-333333333333"]}}`,
		breaks: map[string]func(map[string]any){
			"unknown platform":      func(b map[string]any) { b["platforms"] = []any{"myspace"} },
			"negative usage":        func(b map[string]any) { b["profiles"].(map[string]any)["used"] = -1 },
			"canceled subscription": func(b map[string]any) { b["plan"].(map[string]any)["status"] = "canceled" },
			"missing approval":      func(b map[string]any) { delete(b, "publishApprovalRequired") },
			"missing reset":         func(b map[string]any) { delete(b["contentItemsPerDay"].(map[string]any), "resetsAt") },
			"unknown field":         func(b map[string]any) { b["seats"] = 3 },
			"missing voices":        func(b map[string]any) { delete(b, "voices") },
			"negative voices count": func(b map[string]any) { b["voices"].(map[string]any)["counted"] = -1 },
			"sitting out not a uuid": func(b map[string]any) {
				b["voices"].(map[string]any)["sittingOutProfileIds"] = []any{"profile-3"}
			},
		},
	},
}

func decodeExample(t *testing.T, raw string) map[string]any {
	t.Helper()
	var body map[string]any
	if err := json.Unmarshal([]byte(raw), &body); err != nil {
		t.Fatalf("example is not JSON: %v", err)
	}
	return body
}

// Each new response has a valid example that validates and invalid examples
// that the schema refuses.
func TestAnalyticsExamplePayloads(t *testing.T) {
	for _, ex := range analyticsExamples {
		t.Run(ex.schema, func(t *testing.T) {
			schema := schemaOf(t, loadSpec(t, ex.spec), ex.schema)
			if err := schema.VisitJSON(decodeExample(t, ex.valid)); err != nil {
				t.Fatalf("valid example refused: %v", err)
			}
			for name, br := range ex.breaks {
				body := decodeExample(t, ex.valid)
				br(body)
				if err := schema.VisitJSON(body); err == nil {
					t.Errorf("%s: invalid example accepted", name)
				}
			}
		})
	}

	// Edge case a server answers: no entitling subscription, so every limit is 0.
	summary := schemaOf(t, loadSpec(t, "schemas/constructs/v1beta3/plan/api.yml"), "EntitlementSummary")
	none := decodeExample(t, `{"organizationId":"11111111-1111-4111-8111-111111111111","plan":null,"platforms":[],"browserAutomation":false,"scheduler":false,"publishApprovalRequired":false,"profiles":{"limit":0,"used":1},"devicesPerSeat":0,"contentItemsPerDay":{"limit":0,"used":0,"resetsAt":"2026-12-02T00:00:00Z"},"mediaPendingPerMember":{"limit":0,"used":0},"voices":{"included":0,"counted":1,"sittingOutProfileIds":["33333333-3333-4333-8333-333333333333"]}}`)
	if err := summary.VisitJSON(none); err != nil {
		t.Errorf("summary with no subscription refused: %v", err)
	}
	// An empty last page.
	page := schemaOf(t, loadSpec(t, "schemas/constructs/v1beta3/analytics_history/api.yml"), "FollowerHistoryPage")
	if err := page.VisitJSON(decodeExample(t, `{"followerHistory":[],"nextCursor":null,"latestReadingAt":null}`)); err != nil {
		t.Errorf("empty last page refused: %v", err)
	}
}

// The run aggregate reads (getRunSummary, listRunKinds): GET hosted reads in
// listRuns' scope over the same records, taking listRuns' own filter
// components (so a filter means the same on all three) and never paging.
func TestRunAggregateReads(t *testing.T) {
	const spec = "schemas/constructs/v1beta3/run_record/api.yml"
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), spec))
	listRuns := paramRefs(t, mustLookup(t, doc, "paths", "/api/events/runs", "get"))
	reads := []struct {
		path, operationID, schema string
		params                    []string
	}{
		{"/api/analytics/runs/summary", "getRunSummary", "RunSummary", []string{"profile", "platform", "status", "kind", "command", "since", "until", "scope", "groupBy", "currentOrgId"}},
		{"/api/analytics/run-kinds", "listRunKinds", "RunKindList", []string{"kind", "since", "until", "scope", "currentOrgId"}},
	}
	for _, r := range reads {
		t.Run(r.operationID, func(t *testing.T) {
			op := mustLookup(t, doc, "paths", r.path, "get")
			if got := mustValue(op, "operationId"); got != r.operationID {
				t.Fatalf("GET %s operationId = %v, want %s", r.path, got, r.operationID)
			}
			if got := anyStrings(mustValue(op, "x-internal")); !reflect.DeepEqual(got, []string{"cloud"}) {
				t.Errorf("x-internal = %v, want [cloud]", got)
			}
			mcp := mustLookup(t, op, "x-mcp")
			if mustValue(mcp, "scope") != "events:read" || mustValue(mcp, "expose") != true {
				t.Errorf("x-mcp = %v, want an exposed events:read read like listRuns", mcp)
			}
			var got []string
			for _, ref := range paramRefs(t, op) {
				got = append(got, ref[strings.LastIndex(ref, "/")+1:])
				if name := ref[strings.LastIndex(ref, "/")+1:]; name != "groupBy" && !slices.Contains(listRuns, ref) {
					t.Errorf("%s takes %s, which listRuns does not take", r.operationID, ref)
				}
			}
			if !reflect.DeepEqual(got, r.params) {
				t.Errorf("%s parameters = %v, want %v", r.operationID, got, r.params)
			}
			responses := mustLookup(t, op, "responses")
			for _, code := range []string{"200", "400", "401", "403", "404", "409", "429", "500"} {
				if _, ok := mappingValue(responses, code); !ok {
					t.Errorf("%s must declare %s", r.operationID, code)
				}
			}
			if ref := mustLookup(t, responses, "200", "content", "application/json", "schema", "$ref"); ref != "#/components/schemas/"+r.schema {
				t.Errorf("200 schema = %v, want %s", ref, r.schema)
			}
		})
	}

	groupBy := mustLookup(t, doc, "components", "parameters", "groupBy")
	// One comma-separated value (explode false): what the generated RTK
	// client's default serializer sends for an array.
	if mustValue(groupBy, "in") != "query" || mustValue(groupBy, "required") != false || mustValue(groupBy, "style") != "form" || mustValue(groupBy, "explode") != false {
		t.Error("groupBy must be an optional, comma-separated (form, explode false) query parameter")
	}
	schema := mustLookup(t, groupBy, "schema")
	for key, want := range map[string]string{"minItems": "1", "maxItems": "2", "uniqueItems": "true", "default": "[command]"} {
		if got := fmt.Sprint(mustValue(schema, key)); got != want {
			t.Errorf("groupBy %s = %s, want %s", key, got, want)
		}
	}
	dims := anyStrings(mustLookup(t, doc, "components", "schemas", "RunSummaryDimension", "enum"))
	if !reflect.DeepEqual(dims, []string{"command", "profile", "platform", "host", "source", "kind"}) {
		t.Errorf("RunSummaryDimension = %v", dims)
	}
	// Every dimension is a key a group can carry, and nothing else is.
	keys := mustLookup(t, doc, "components", "schemas", "RunSummaryGroupKey", "properties").(map[string]any)
	if len(keys) != len(dims) {
		t.Errorf("RunSummaryGroupKey has %d keys, want one per dimension %v", len(keys), dims)
	}
	for _, d := range dims {
		if _, ok := keys[d]; !ok {
			t.Errorf("RunSummaryGroupKey lacks %s", d)
		}
	}
	// The summed counts are the run record's own counts shape.
	if ref := mustLookup(t, doc, "components", "schemas", "RunSummaryFigures", "properties", "counts", "$ref"); ref != "#/components/schemas/RunRecordCounts" {
		t.Errorf("RunSummaryFigures.counts = %v, want the RunRecordCounts shape", ref)
	}
	for name, max := range map[string][]string{"RunSummary": {"groups", "500"}, "RunKindList": {"runKinds", "500"}} {
		if got := fmt.Sprint(mustLookup(t, doc, "components", "schemas", name, "properties", max[0], "maxItems")); got != max[1] {
			t.Errorf("%s.%s maxItems = %s, want %s", name, max[0], got, max[1])
		}
	}
}

// The run aggregate templates are valid responses.
func TestRunAggregateTemplates(t *testing.T) {
	spec := loadSpec(t, "schemas/constructs/v1beta3/run_record/api.yml")
	for file, schema := range map[string]string{"run_summary_template.json": "RunSummary", "run_kind_list_template.json": "RunKindList"} {
		raw, err := os.ReadFile(filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/run_record/templates", file))
		if err != nil {
			t.Fatal(err)
		}
		var body any
		if err := json.Unmarshal(raw, &body); err != nil {
			t.Fatalf("%s: %v", file, err)
		}
		if err := schemaOf(t, spec, schema).VisitJSON(body); err != nil {
			t.Errorf("%s is not a valid %s: %v", file, schema, err)
		}
	}
}

// getActivityResult's bounds (limit, since, until) are optional, additive and
// change nothing when absent: no default, the existing parameters and the
// response untouched.
func TestActivityResultBounds(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/activity_result/api.yml"))
	op := mustLookup(t, doc, "paths", "/api/analytics/activity-results/{contentItemId}", "get")
	want := []string{
		"#/components/parameters/contentItemId", "#/components/parameters/profile", "#/components/parameters/platform",
		"#/components/parameters/limit", "#/components/parameters/since", "#/components/parameters/until",
		"#/components/parameters/currentOrgId",
	}
	if got := paramRefs(t, op); !reflect.DeepEqual(got, want) {
		t.Errorf("parameters = %v, want %v", got, want)
	}
	params := mustLookup(t, doc, "components", "parameters")
	for _, name := range []string{"limit", "since", "until"} {
		p := mustLookup(t, params, name)
		if mustValue(p, "in") != "query" || mustValue(p, "required") != false {
			t.Errorf("%s must be an optional query parameter", name)
		}
		if _, has := mappingValue(mustLookup(t, p, "schema"), "default"); has {
			t.Errorf("%s must have no default: absent means the result before it existed", name)
		}
	}
	limit := mustLookup(t, params, "limit", "schema")
	if mustValue(limit, "type") != "integer" || fmt.Sprint(mustValue(limit, "minimum")) != "1" || fmt.Sprint(mustValue(limit, "maximum")) != "500" {
		t.Errorf("limit schema = %v, want an integer from 1 to 500", limit)
	}
	for _, name := range []string{"since", "until"} {
		if got := mustLookup(t, params, name, "schema", "format"); got != "date-time" {
			t.Errorf("%s format = %v, want date-time", name, got)
		}
	}
	if ref := mustLookup(t, op, "responses", "200", "content", "application/json", "schema", "$ref"); ref != "#/components/schemas/ActivityResult" {
		t.Errorf("200 schema = %v, want ActivityResult unchanged", ref)
	}
}
