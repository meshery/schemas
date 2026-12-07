package validation

import (
	"encoding/json"
	"fmt"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

// The analytics reads (docs/analytics-contract.md): typed, cursor-paged reads
// over the organization's analytics ledgers and its run records, the activity
// result of one content item, and the entitlement summary. Each is a hosted
// MCP read; the scope, the route key and the organization selector are pinned
// with every other tool in mcp_operation_contract_test.go.

type analyticsRead struct {
	spec, path, operationID, scope, page, rows, ledger string
	// fresh is true for a ledger read, whose page carries latestReadingAt.
	fresh bool
}

var analyticsCursorReads = []analyticsRead{
	{"schemas/constructs/v1beta3/analytics_history/api.yml", "/api/analytics/follower-history", "listFollowerHistory", "analytics:read", "FollowerHistoryPage", "followerHistory", "analytics-history", true},
	{"schemas/constructs/v1beta3/activity_metrics/api.yml", "/api/analytics/activity-metrics", "listActivityMetrics", "analytics:read", "ActivityMetricsPage", "activityMetrics", "activity-metrics", true},
	{"schemas/constructs/v1beta3/follower_metrics/api.yml", "/api/analytics/follower-metrics", "listFollowerMetrics", "analytics:read", "FollowerMetricsPage", "followerMetrics", "follower-metrics", true},
	{"schemas/constructs/v1beta3/content_metrics/api.yml", "/api/analytics/content-metrics", "listContentMetrics", "analytics:read", "ContentMetricsPage", "contentMetrics", "content-metrics", true},
	{"schemas/constructs/v1beta3/follower_demographics/api.yml", "/api/analytics/follower-demographics", "listFollowerDemographics", "analytics:read", "FollowerDemographicsPage", "followerDemographics", "follower-demographics", true},
	{"schemas/constructs/v1beta3/run_record/api.yml", "/api/events/runs", "listRuns", "events:read", "RunRecordPage", "runs", "", false},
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
			desc := fmt.Sprint(mustValue(mcp, "description"))
			for _, phrase := range []string{"nextCursor", "`cursor`", "answers 400"} {
				if !strings.Contains(desc, phrase) {
					t.Errorf("x-mcp description must tell a model about %s, got %q", phrase, desc)
				}
			}
			if r.fresh && !strings.Contains(desc, "latestReadingAt") {
				t.Errorf("x-mcp description must explain latestReadingAt, got %q", desc)
			}
			if r.ledger != "" && !strings.Contains(fmt.Sprint(mustValue(op, "description")), "`"+r.ledger+"`") {
				t.Errorf("description must name the %s ledger it reads", r.ledger)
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

// The four metric constructs and analytics history are ledger values, not
// event metadata: their text says so and never says the rows travel as events.
func TestMetricConstructsAreLedgerValues(t *testing.T) {
	for _, c := range []struct{ dir, entity, ledger string }{
		{"activity_metrics", "ActivityMetrics", "activity-metrics"},
		{"content_metrics", "ContentMetrics", "content-metrics"},
		{"follower_metrics", "FollowerMetrics", "follower-metrics"},
		{"follower_demographics", "FollowerDemographics", "follower-demographics"},
		{"analytics_history", "AnalyticsHistory", "analytics-history"},
	} {
		dir, ledger := c.dir, c.ledger
		base := filepath.Join("schemas/constructs/v1beta3", dir)
		entity := loadYAMLMap(t, filepath.Join(base, dir+".yaml"))
		api := loadYAMLMap(t, filepath.Join(base, "api.yml"))
		texts := map[string]string{
			dir + ".yaml description":    fmt.Sprint(entity["description"]),
			dir + "/api.yml info":        fmt.Sprint(mustLookup(t, api, "info", "description")),
			dir + " Payload description": fmt.Sprint(eventMetadataSchema(t, base, c.entity+"Payload")["description"]),
		}
		for where, text := range texts {
			if strings.Contains(text, "events service") || strings.Contains(text, "create-event") {
				t.Errorf("%s still says the rows travel as event metadata", where)
			}
			if !strings.Contains(text, "ledger") {
				t.Errorf("%s must say the rows are stored as %s ledger entries", where, ledger)
			}
		}
		if !strings.Contains(texts[dir+"/api.yml info"], "`"+ledger+"`") {
			t.Errorf("%s/api.yml must name the %s ledger", dir, ledger)
		}
	}
}

// listRuns states the organization-scope admin rule, so a model does not
// expect organization-wide runs through an AI app.
func TestListRunsStatesTheOrganizationScopeRule(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), "schemas/constructs/v1beta3/run_record/api.yml"))
	op := mustLookup(t, doc, "paths", "/api/events/runs", "get")
	for where, text := range map[string]string{
		"x-mcp description": fmt.Sprint(mustLookup(t, op, "x-mcp", "description")),
		"description":       fmt.Sprint(mustValue(op, "description")),
	} {
		for _, phrase := range []string{"Edit Organization", "403"} {
			if !strings.Contains(text, phrase) {
				t.Errorf("listRuns %s must state the organization-scope rule (%s)", where, phrase)
			}
		}
	}
	scope := mustLookup(t, doc, "components", "parameters", "scope", "schema")
	if got := anyStrings(mustValue(scope, "enum")); !reflect.DeepEqual(got, []string{"user", "organization"}) {
		t.Errorf("scope enum = %v, want [user organization]", got)
	}
	if got := mustValue(scope, "default"); got != "user" {
		t.Errorf("scope default = %v, want user", got)
	}
}

// The summary's platforms are exactly the platforms a plan feature can grant
// (FeatureName's platform capabilities), spelled as a content item's
// data.platform, so a model can compare the two directly.
func TestEntitlementPlatformsMatchThePlatformFeatures(t *testing.T) {
	root := repoRootDir(t)
	features := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta1/feature/api.yml"))
	spelling := map[string]string{"HackerNews": "hn"}
	var want []string
	for _, name := range anyStrings(mustLookup(t, features, "components", "schemas", "FeatureName", "enum")) {
		const prefix = "BlowhornPlatform"
		if rest, ok := strings.CutPrefix(name, prefix); ok {
			if s, ok := spelling[rest]; ok {
				want = append(want, s)
			} else {
				want = append(want, strings.ToLower(rest))
			}
		}
	}
	plan := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/plan/api.yml"))
	if got := anyStrings(mustLookup(t, plan, "components", "schemas", "EntitlementPlatform", "enum")); !reflect.DeepEqual(got, want) {
		t.Errorf("EntitlementPlatform enum = %v, want the platform features %v", got, want)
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
		valid: `{"runs":[{"organizationId":"11111111-1111-4111-8111-111111111111","version":1,"ts":"2026-12-01T09:30:00Z","kind":"run","runId":"r-20261201-093000-1234","command":"post","profile":"alice","platform":"linkedin","source":"scheduler","scheduleRow":7,"dryRun":false,"status":"failed","exitCode":1,"durationS":12.5,"counts":{"attempted":1,"confirmed":0,"skipped":0,"failed":1,"unconfirmed":0},"error":"composer did not open","logPath":null,"host":"studio-mac"}],"nextCursor":null}`,
		breaks: map[string]func(map[string]any){
			"unknown status":  func(b map[string]any) { firstRow(b, "runs")["status"] = "partial" },
			"unknown kind":    func(b map[string]any) { firstRow(b, "runs")["kind"] = "job" },
			"negative count":  func(b map[string]any) { firstRow(b, "runs")["counts"].(map[string]any)["failed"] = -1 },
			"unknown count":   func(b map[string]any) { firstRow(b, "runs")["counts"].(map[string]any)["queued"] = 1 },
			"missing run id":  func(b map[string]any) { delete(firstRow(b, "runs"), "runId") },
			"snake_case key":  func(b map[string]any) { firstRow(b, "runs")["run_id"] = "r" },
			"freshness field": func(b map[string]any) { b["latestReadingAt"] = nil },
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
		spec: "schemas/constructs/v1beta3/plan/api.yml", schema: "EntitlementSummary",
		valid: `{"organizationId":"11111111-1111-4111-8111-111111111111","plan":{"id":"22222222-2222-4222-8222-222222222222","name":"Solo","status":"trialing"},"platforms":["linkedin","x","bluesky"],"browserAutomation":true,"scheduler":true,"publishApprovalRequired":false,"profiles":{"limit":5,"used":2},"devicesPerSeat":2,"aiAppDailyItems":{"limit":100,"used":7,"resetsAt":"2026-12-02T00:00:00Z"},"mediaPendingPerPerson":{"limit":25,"used":0},"mediaPendingPerClient":{"limit":10,"used":1}}`,
		breaks: map[string]func(map[string]any){
			"unknown platform":      func(b map[string]any) { b["platforms"] = []any{"myspace"} },
			"negative usage":        func(b map[string]any) { b["profiles"].(map[string]any)["used"] = -1 },
			"canceled subscription": func(b map[string]any) { b["plan"].(map[string]any)["status"] = "canceled" },
			"missing approval":      func(b map[string]any) { delete(b, "publishApprovalRequired") },
			"missing reset":         func(b map[string]any) { delete(b["aiAppDailyItems"].(map[string]any), "resetsAt") },
			"unknown field":         func(b map[string]any) { b["seats"] = 3 },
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

	// Edge cases a server answers: no entitling subscription, no cap, a call
	// that is not from an AI app.
	summary := schemaOf(t, loadSpec(t, "schemas/constructs/v1beta3/plan/api.yml"), "EntitlementSummary")
	none := decodeExample(t, `{"organizationId":"11111111-1111-4111-8111-111111111111","plan":null,"platforms":[],"browserAutomation":false,"scheduler":false,"publishApprovalRequired":false,"profiles":{"limit":0,"used":1},"devicesPerSeat":null,"aiAppDailyItems":{"limit":null,"used":0,"resetsAt":"2026-12-02T00:00:00Z"},"mediaPendingPerPerson":{"limit":null,"used":0},"mediaPendingPerClient":null}`)
	if err := summary.VisitJSON(none); err != nil {
		t.Errorf("summary with no subscription refused: %v", err)
	}
	// An empty last page.
	page := schemaOf(t, loadSpec(t, "schemas/constructs/v1beta3/analytics_history/api.yml"), "FollowerHistoryPage")
	if err := page.VisitJSON(decodeExample(t, `{"followerHistory":[],"nextCursor":null,"latestReadingAt":null}`)); err != nil {
		t.Errorf("empty last page refused: %v", err)
	}
}
