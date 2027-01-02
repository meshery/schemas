package validation

import (
	"bytes"
	"encoding/csv"
	"encoding/json"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"

	"github.com/meshery/schemas"
)

// The analytics report, snapshot, report schedule and snapshot share
// (docs/analytics-reports-contract.md). They read generated-free: the specs
// and the catalog file are parsed as written, so a change here fails without
// the generated models.

func reportsSpec(t *testing.T, construct string) *openapi3.T {
	t.Helper()
	return mustLoadAPISpec(t, analyticsHistoryRoot+"/"+construct+"/api.yml")
}

func reportSchema(t *testing.T, spec *openapi3.T, name string) *openapi3.Schema {
	t.Helper()
	ref := spec.Components.Schemas[name]
	if ref == nil || ref.Value == nil {
		t.Fatalf("schema %s is not declared", name)
	}
	return ref.Value
}

func hasReportOperation(spec *openapi3.T, path, method, operationID string) bool {
	item := spec.Paths.Value(path)
	if item == nil {
		return false
	}
	op := item.GetOperation(method)
	return op != nil && op.OperationID == operationID
}

// The routes of the goal sit under /api/analytics/, each with the operationId
// a generated client names its call by.
func TestAnalyticsReportRoutes(t *testing.T) {
	for _, r := range []struct{ construct, path, method, operationID string }{
		{"analytics_report", "/api/analytics/reports", "GET", "getAnalyticsReport"},
		{"analytics_snapshot", "/api/analytics/snapshots", "GET", "listAnalyticsSnapshots"},
		{"analytics_snapshot", "/api/analytics/snapshots/{snapshotId}", "GET", "getAnalyticsSnapshot"},
		{"report_schedule", "/api/analytics/report-schedules", "GET", "listReportSchedules"},
		{"report_schedule", "/api/analytics/report-schedules", "POST", "createReportSchedule"},
		{"report_schedule", "/api/analytics/report-schedules/{reportScheduleId}", "GET", "getReportSchedule"},
		{"report_schedule", "/api/analytics/report-schedules/{reportScheduleId}", "PUT", "updateReportSchedule"},
		{"report_schedule", "/api/analytics/report-schedules/{reportScheduleId}", "DELETE", "deleteReportSchedule"},
		{"report_schedule", "/api/analytics/report-schedules/{reportScheduleId}/unsubscribe", "POST", "unsubscribeReportSchedule"},
		{"snapshot_share", "/api/analytics/snapshot-shares", "GET", "listSnapshotShares"},
		{"snapshot_share", "/api/analytics/snapshot-shares", "POST", "createSnapshotShare"},
		{"snapshot_share", "/api/analytics/snapshot-shares/{snapshotShareId}", "PUT", "revokeSnapshotShare"},
		{"snapshot_share", "/api/analytics/shared-snapshots/{snapshotShareId}", "GET", "openSharedSnapshot"},
	} {
		if !hasReportOperation(reportsSpec(t, r.construct), r.path, r.method, r.operationID) {
			t.Errorf("%s %s must be %s in %s", r.method, r.path, r.operationID, r.construct)
		}
	}
}

// None of the four is an MCP tool: a tool could email or share figures
// without the person. The report and the snapshot only read.
func TestAnalyticsReportConstructsAreOffMCPAndReportAndSnapshotOnlyRead(t *testing.T) {
	for _, construct := range []string{"analytics_report", "analytics_snapshot", "report_schedule", "snapshot_share"} {
		spec := reportsSpec(t, construct)
		for path, item := range spec.Paths.Map() {
			for method, op := range item.Operations() {
				if _, ok := op.Extensions["x-mcp"]; ok {
					t.Errorf("%s %s %s must not be an MCP tool", construct, method, path)
				}
				if (construct == "analytics_report" || construct == "analytics_snapshot") && method != "GET" {
					t.Errorf("%s %s: %s must only read", construct, path, method)
				}
			}
		}
	}
}

// The report document names its period, grain and scope, and each per-subject
// period cites the stored revision and whether it was closed.
func TestAnalyticsReportDocumentShape(t *testing.T) {
	spec := reportsSpec(t, "analytics_report")
	report := reportSchema(t, spec, "AnalyticsReport")
	for _, name := range []string{"grain", "periodStart", "periodEnd", "scope", "subjects", "coverage", "totals"} {
		if report.Properties[name] == nil || !slices.Contains(report.Required, name) {
			t.Errorf("a report must always carry %s", name)
		}
	}
	if got, want := report.Properties["grain"].Value.Enum, []any{"month", "quarter", "year"}; !slices.Equal(got, want) {
		t.Errorf("report grains = %v, want %v", got, want)
	}
	if got, want := reportSchema(t, spec, "AnalyticsReportScope").Properties["kind"].Value.Enum, []any{"profile", "workspace"}; !slices.Equal(got, want) {
		t.Errorf("scope kinds = %v, want %v", got, want)
	}
	period := reportSchema(t, spec, "AnalyticsReportPeriod")
	for _, name := range []string{"periodStart", "revision", "closed", "daysCovered", "daysExpected", "values"} {
		if period.Properties[name] == nil || !slices.Contains(period.Required, name) {
			t.Errorf("a cited period must always carry %s", name)
		}
	}
	coverage := reportSchema(t, spec, "AnalyticsReportCoverage")
	for _, name := range []string{"subjects", "periods", "periodsClosed", "periodsOpen", "daysCovered", "daysExpected"} {
		if coverage.Properties[name] == nil || !slices.Contains(coverage.Required, name) {
			t.Errorf("coverage must always carry %s", name)
		}
	}
	if top := reportSchema(t, spec, "AnalyticsReportSubject").Properties["topActivities"].Value; top.MaxItems == nil || *top.MaxItems != 10 {
		t.Error("top posts are at most 10 a subject")
	}
	content := spec.Paths.Value("/api/analytics/reports").Get.Responses.Status(200).Value.Content
	for _, mediaType := range []string{"application/json", "text/csv", "application/pdf"} {
		if content.Get(mediaType) == nil {
			t.Errorf("the report must answer %s", mediaType)
		}
	}
}

// A snapshot freezes one closed month or quarter and cites the revisions it
// read, and carries no payload because nothing writes it.
func TestAnalyticsSnapshotShape(t *testing.T) {
	spec := reportsSpec(t, "analytics_snapshot")
	snap := reportSchema(t, spec, "AnalyticsSnapshot")
	for _, name := range []string{"id", "organizationId", "grain", "periodStart", "periodEnd", "scope", "report", "revisions", "takenAt", "createdAt", "updatedAt"} {
		if snap.Properties[name] == nil || !slices.Contains(snap.Required, name) {
			t.Errorf("a snapshot must always carry %s", name)
		}
	}
	if got, want := snap.Properties["grain"].Value.Enum, []any{"month", "quarter"}; !slices.Equal(got, want) {
		t.Errorf("snapshot grains = %v, want %v", got, want)
	}
	summary := reportSchema(t, spec, "AnalyticsSnapshotSummary")
	if summary.Properties["report"] != nil || summary.Properties["revisions"] != nil {
		t.Error("a list row must not carry the report document or revisions: a page of whole documents is unbounded")
	}
	page := reportSchema(t, spec, "AnalyticsSnapshotPage").Properties["analyticsSnapshots"].Value.Items.Ref
	if page != "#/components/schemas/AnalyticsSnapshotSummary" {
		t.Errorf("the snapshot list returns %s, want summaries", page)
	}
	if _, ok := spec.Components.Schemas["AnalyticsSnapshotPayload"]; ok {
		t.Error("nothing writes a snapshot, so it has no payload")
	}
	revision := reportSchema(t, spec, "AnalyticsSnapshotRevision")
	for _, name := range []string{"subjectId", "periodStart", "revision"} {
		if !slices.Contains(revision.Required, name) {
			t.Errorf("a cited revision must always carry %s", name)
		}
	}
}

// A schedule is monthly or quarterly, sends in pdf, csv or both, and names at
// most 10 recipients; the payload leaves every server-owned field out.
func TestReportScheduleShape(t *testing.T) {
	spec := reportsSpec(t, "report_schedule")
	if got, want := reportSchema(t, spec, "ReportScheduleCadence").Enum, []any{"monthly", "quarterly"}; !slices.Equal(got, want) {
		t.Errorf("cadences = %v, want %v", got, want)
	}
	if got, want := reportSchema(t, spec, "ReportScheduleFormat").Enum, []any{"pdf", "csv", "both"}; !slices.Equal(got, want) {
		t.Errorf("formats = %v, want %v", got, want)
	}
	if day := reportSchema(t, spec, "ReportScheduleSendDay"); day.Min == nil || *day.Min != 1 || day.Max == nil || *day.Max != 28 {
		t.Error("a send day is 1 to 28, so every month has it")
	}
	recipients := reportSchema(t, spec, "ReportScheduleRecipients")
	if recipients.MaxItems == nil || *recipients.MaxItems != 10 {
		t.Error("a schedule has at most 10 recipients")
	}
	if recipients.MinItems != 1 {
		t.Error("a schedule needs a recipient")
	}
	payload := reportSchema(t, spec, "ReportSchedulePayload")
	for _, name := range []string{"id", "organizationId", "createdAt", "updatedAt", "unsubscribed", "lastSend", "nextSendAt"} {
		if payload.Properties[name] != nil {
			t.Errorf("the payload must not carry the server-owned %s", name)
		}
	}
	for _, name := range []string{"cadence", "sendDay", "format", "scope", "recipients"} {
		if !slices.Contains(payload.Required, name) {
			t.Errorf("a schedule needs %s", name)
		}
	}
	for _, id := range []string{"createReportSchedule", "updateReportSchedule"} {
		var found bool
		for _, item := range spec.Paths.Map() {
			for _, op := range item.Operations() {
				if op.OperationID == id {
					found = true
					ref := op.RequestBody.Value.Content.Get("application/json").Schema.Ref
					if ref != "#/components/schemas/ReportSchedulePayload" {
						t.Errorf("%s must take ReportSchedulePayload, takes %s", id, ref)
					}
				}
			}
		}
		if !found {
			t.Errorf("%s is not declared", id)
		}
	}
}

// A share names one address, expires, and can be revoked; opening it needs no
// session, takes its secret in a header and answers only what SharedSnapshot
// carries.
func TestSnapshotShareShape(t *testing.T) {
	spec := reportsSpec(t, "snapshot_share")
	share := reportSchema(t, spec, "SnapshotShare")
	for _, name := range []string{"snapshotId", "recipientEmail", "expiresAt", "revoked"} {
		if share.Properties[name] == nil || !slices.Contains(share.Required, name) {
			t.Errorf("a share must always carry %s", name)
		}
	}
	for name := range share.Properties {
		switch name {
		case "token", "secret", "link", "url", "tokenDigest":
			t.Errorf("a share read must never return %s", name)
		}
	}
	revoke := reportSchema(t, spec, "SnapshotShareRevokePayload")
	if revoked := revoke.Properties["revoked"].Value; !slices.Equal(revoked.Enum, []any{true}) {
		t.Error("revoking is a one-way change: the payload only accepts true")
	}
	open := spec.Paths.Value("/api/analytics/shared-snapshots/{snapshotShareId}").Get
	if open.Security == nil || len(*open.Security) != 0 {
		t.Error("opening a shared snapshot needs no session, so it declares security: []")
	}
	if open.Parameters.GetByInAndName("header", "X-Snapshot-Share-Token") == nil {
		t.Error("the share's secret travels in X-Snapshot-Share-Token")
	}
	for _, p := range open.Parameters {
		if p.Value.In == "query" {
			t.Errorf("opening a share takes no query parameter %s: a secret must stay out of logs", p.Value.Name)
		}
	}
	if payload := reportSchema(t, spec, "SnapshotSharePayload"); payload.Properties["expiresAt"] != nil {
		t.Error("a share always expires 30 days after it is created: the client does not choose the expiry")
	}
	// A shared snapshot is a closed shape of its own with no identifier anywhere in it.
	var walk func(path string, schema *openapi3.Schema)
	walk = func(path string, schema *openapi3.Schema) {
		if schema.AdditionalProperties.Has == nil || *schema.AdditionalProperties.Has {
			if len(schema.Properties) > 0 && schema.AdditionalProperties.Schema == nil {
				t.Errorf("%s must declare additionalProperties: false", path)
			}
		}
		for name, prop := range schema.Properties {
			switch {
			case name == "id", len(name) > 2 && name[len(name)-2:] == "Id", name == "revision", name == "organization", name == "recipientEmail":
				t.Errorf("a shared snapshot must not expose %s.%s", path, name)
			}
			walk(path+"."+name, prop.Value)
		}
		if schema.Items != nil {
			walk(path+"[]", schema.Items.Value)
		}
	}
	// A wrong, expired or revoked secret and an unknown id all answer 404, so no other
	// status may tell a caller which of them it was.
	for _, status := range []int{401, 403, 409, 410} {
		if open.Responses.Status(status) != nil {
			t.Errorf("opening a share declares %d, which would tell a caller why the link failed: it answers 404", status)
		}
	}
	if open.Responses.Status(404) == nil {
		t.Error("opening a share must declare the one uniform 404")
	}
	cache := open.Responses.Status(200).Value.Headers["Cache-Control"]
	if cache == nil || !cache.Value.Required || cache.Value.Schema == nil || !slices.Equal(cache.Value.Schema.Value.Enum, []any{"no-store"}) {
		t.Error("the shared snapshot answer must require Cache-Control: no-store as its only value so a cache cannot outlive a revoked share")
	}
	if ref := open.Responses.Status(200).Value.Content.Get("application/json").Schema.Ref; ref != "#/components/schemas/SharedSnapshot" {
		t.Errorf("opening a share must answer the id-free SharedSnapshot, got %s", ref)
	}
	walk("SharedSnapshot", reportSchema(t, spec, "SharedSnapshot"))
}

// Intent (docs/analytics-reports-contract.md, "Names and formats in a shared
// snapshot"): a shared snapshot names every platform and figure for display
// and says how each value is formatted, so the recipient's page shows no
// catalog key and keeps no name table. The worked answer is a LinkedIn page
// and a YouTube channel, which name `followers` differently.
func TestSharedSnapshotNamesEachFigure(t *testing.T) {
	spec := reportsSpec(t, "snapshot_share")
	shared := reportSchema(t, spec, "SharedSnapshot")
	raw, err := schemas.Schemas.ReadFile(analyticsHistoryRoot + "/snapshot_share/shared_snapshot_example.json")
	if err != nil {
		t.Fatal(err)
	}
	decode := func() map[string]any {
		var doc map[string]any
		if err := json.Unmarshal(raw, &doc); err != nil {
			t.Fatal(err)
		}
		return doc
	}
	example := decode()
	if err := shared.VisitJSON(example); err != nil {
		t.Fatalf("the worked shared snapshot must be a valid SharedSnapshot: %v", err)
	}

	firstSubject := func(doc map[string]any) map[string]any {
		return doc["subjects"].([]any)[0].(map[string]any)
	}
	firstFigure := func(doc map[string]any) map[string]any {
		return firstSubject(doc)["figures"].([]any)[0].(map[string]any)
	}
	for name, breakIt := range map[string]func(doc map[string]any){
		"a subject without platformDisplayName": func(doc map[string]any) { delete(firstSubject(doc), "platformDisplayName") },
		"a subject without figures":             func(doc map[string]any) { delete(firstSubject(doc), "figures") },
		"a snapshot without totalFigures":       func(doc map[string]any) { delete(doc, "totalFigures") },
		"a figure without displayName":          func(doc map[string]any) { delete(firstFigure(doc), "displayName") },
		"a figure without kind":                 func(doc map[string]any) { delete(firstFigure(doc), "kind") },
		"a figure of a unit the catalog lacks":  func(doc map[string]any) { firstFigure(doc)["unit"] = "text" },
		"a figure of a kind the catalog lacks":  func(doc map[string]any) { firstFigure(doc)["kind"] = "rate" },
		"a figure of an unknown scope":          func(doc map[string]any) { firstFigure(doc)["scope"] = "post" },
	} {
		doc := decode()
		breakIt(doc)
		if err := shared.VisitJSON(doc); err == nil {
			t.Errorf("%s must be refused", name)
		}
	}

	rawCatalog, err := schemas.Schemas.ReadFile(analyticsHistoryRoot + "/metric_definition/catalog.json")
	if err != nil {
		t.Fatal(err)
	}
	var rows []struct{ Platform, SubjectKind, Scope, Key, Kind, Unit, PlatformName string }
	if err := json.Unmarshal(rawCatalog, &rows); err != nil {
		t.Fatal(err)
	}
	type figure struct{ scope, key, displayName, kind, unit string }
	catalog := map[string]figure{}
	for _, r := range rows {
		catalog[r.Platform+"/"+r.SubjectKind+"/"+r.Scope+"/"+r.Key] = figure{r.Scope, r.Key, r.PlatformName, r.Kind, r.Unit}
	}
	figuresOf := func(list any) []figure {
		var out []figure
		for _, item := range list.([]any) {
			f := item.(map[string]any)
			out = append(out, figure{f["scope"].(string), f["key"].(string), f["displayName"].(string), f["kind"].(string), f["unit"].(string)})
		}
		return out
	}
	for _, item := range example["subjects"].([]any) {
		subject := item.(map[string]any)
		where := subject["platform"].(string) + "/" + subject["kind"].(string)
		// The legend the contract asks for: each key of values by key, then the
		// ranking key of the top posts, each as the catalog row of the subject reads.
		var want []figure
		var keys []string
		for key := range subject["values"].(map[string]any) {
			keys = append(keys, key)
		}
		slices.Sort(keys)
		for _, key := range keys {
			row, ok := catalog[where+"/account/"+key]
			if !ok {
				t.Fatalf("%s: the worked answer carries %s, which the catalog does not list", where, key)
			}
			want = append(want, row)
		}
		rankedBy := subject["topActivities"].([]any)[0].(map[string]any)["key"].(string)
		row, ok := catalog[where+"/activity/"+rankedBy]
		if !ok {
			t.Fatalf("%s: top posts are ranked by %s, which the catalog does not list", where, rankedBy)
		}
		want = append(want, row)
		if got := figuresOf(subject["figures"]); !slices.Equal(got, want) {
			t.Errorf("%s figures = %v, want the catalog's %v", where, got, want)
		}
	}
	// `followers` is Followers on LinkedIn and Subscribers on YouTube, so the
	// total shows both names in the order of subjects; a key that cannot add
	// (`engagementRate`) is still named.
	wantTotals := []figure{
		{"account", "engagementRate", "Engagement rate", "window", "ratio"},
		{"account", "followers", "Followers / Subscribers", "stock", "count"},
		{"account", "impressions", "Impressions", "flow", "count"},
		{"account", "views", "Views", "flow", "count"},
		{"account", "watchMinutes", "Watch time", "flow", "minutes"},
	}
	if got := figuresOf(example["totalFigures"]); !slices.Equal(got, wantTotals) {
		t.Errorf("totalFigures = %v, want %v", got, wantTotals)
	}
	platformNames, _ := loadYAMLMap(t, analyticsHistoryRoot+"/platform/platform.yaml")["x-enumTitles"].(map[string]any)
	for _, item := range example["subjects"].([]any) {
		subject := item.(map[string]any)
		if want := platformNames[subject["platform"].(string)]; want == nil || subject["platformDisplayName"] != want {
			t.Errorf("%s is written %v, want the Platform title %v", subject["platform"], subject["platformDisplayName"], want)
		}
	}
}

// The unsubscribe link of a report mail needs no session and carries its secret
// in a header.
func TestReportScheduleUnsubscribeNeedsNoSessionAndNoQuery(t *testing.T) {
	op := reportsSpec(t, "report_schedule").Paths.Value("/api/analytics/report-schedules/{reportScheduleId}/unsubscribe").Post
	if op.Security == nil || len(*op.Security) != 0 {
		t.Error("the unsubscribe link carries no session, so it declares security: []")
	}
	if op.Parameters.GetByInAndName("header", "X-Report-Unsubscribe-Token") == nil {
		t.Error("the unsubscribe secret travels in X-Report-Unsubscribe-Token")
	}
	for _, p := range op.Parameters {
		if p.Value.In == "query" {
			t.Errorf("unsubscribing takes no query parameter %s", p.Value.Name)
		}
	}
}

// The stored object and list fields are mapped to columns, so the account
// service needs no second schemas release for a hand-written column map.
func TestStoredReportFieldsCarryDBTags(t *testing.T) {
	for _, c := range []struct {
		construct, schema string
		fields            []string
	}{
		{"analytics_snapshot", "AnalyticsSnapshot", []string{"scope", "report"}},
		{"report_schedule", "ReportSchedule", []string{"scope", "recipients", "unsubscribed", "lastSend"}},
	} {
		schema := reportSchema(t, reportsSpec(t, c.construct), c.schema)
		for _, field := range c.fields {
			prop := schema.Properties[field]
			if prop == nil {
				t.Errorf("%s.%s is not declared", c.schema, field)
				continue
			}
			ext := prop.Extensions
			if ext == nil {
				ext = prop.Value.Extensions
			}
			tags, _ := ext["x-oapi-codegen-extra-tags"].(map[string]any)
			if _, ok := tags["db"]; !ok {
				t.Errorf("%s.%s has no db tag", c.schema, field)
			}
		}
	}
}

// Each catalog row says how many days back its platform serves the figure.
func TestEveryCatalogRowCarriesLookbackDays(t *testing.T) {
	raw, err := os.ReadFile(filepath.Join(repoRootDir(t), analyticsHistoryRoot, "metric_definition", "catalog.json"))
	if err != nil {
		t.Fatal(err)
	}
	var rows []map[string]any
	if err := json.Unmarshal(raw, &rows); err != nil {
		t.Fatal(err)
	}
	traffic := []string{"visits", "clones", "uniqueVisitors", "uniqueCloners"}
	// A top list is only the platform's current window, so a missed day cannot be recovered.
	topLists := []string{"referrers", "popularPaths"}
	for _, row := range rows {
		id := row["platform"].(string) + "/" + row["subjectKind"].(string) + "/" + row["scope"].(string) + "/" + row["key"].(string)
		days, ok := row["lookbackDays"].(float64)
		if !ok || days != float64(int(days)) || days < 0 || days > 3650 {
			t.Errorf("%s: lookbackDays = %v, want a whole number of days from 0 to 3650", id, row["lookbackDays"])
			continue
		}
		// GitHub reports traffic for the last 14 days only (analytics-history-contract.md).
		if row["platform"] == "github" && row["scope"] == "account" && slices.Contains(traffic, row["key"].(string)) && days != 14 {
			t.Errorf("%s: GitHub traffic is served for 14 days, got %v", id, days)
		}
		if row["platform"] == "github" && row["scope"] == "account" && slices.Contains(topLists, row["key"].(string)) && days != 0 {
			t.Errorf("%s: a GitHub top list keeps no past value, want 0, got %v", id, days)
		}
	}
	definition := mustLoadAPISpec(t, analyticsHistoryRoot+"/metric_definition/api.yml")
	row := reportSchema(t, definition, "MetricDefinition")
	if row.Properties["lookbackDays"] == nil || !slices.Contains(row.Required, "lookbackDays") {
		t.Error("a catalog row must always carry lookbackDays")
	}
}

// The unread-profile email switch is optional in the preference and its
// payload: absent means on, so it cannot be a required field or have a default
// that hides absence.
func TestUnreadProfileEmailPreference(t *testing.T) {
	spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/user/api.yml")
	for _, name := range []string{"Preference", "PreferencePayload"} {
		schema := reportSchema(t, spec, name)
		prop := schema.Properties["unreadProfileEmail"]
		if prop == nil || !prop.Value.Type.Is("boolean") {
			t.Errorf("%s must carry a boolean unreadProfileEmail", name)
			continue
		}
		if slices.Contains(schema.Required, "unreadProfileEmail") || prop.Value.Default != nil {
			t.Errorf("%s: unreadProfileEmail must be optional with no default", name)
		}
	}
}

// The two address lists are text array columns, and a snapshot's cited
// revisions are derived from its report, not stored.
func TestReportScheduleListColumnsAreSQLTypedAndRevisionsAreNotAColumn(t *testing.T) {
	schedule := reportSchema(t, reportsSpec(t, "report_schedule"), "ReportSchedule")
	for _, field := range []string{"recipients", "unsubscribed"} {
		prop := schedule.Properties[field]
		ext := prop.Extensions
		if ext == nil {
			ext = prop.Value.Extensions
		}
		if got := ext["x-go-type"]; got != "pq.StringArray" {
			t.Errorf("ReportSchedule.%s Go type = %v, want pq.StringArray so a store can read the column", field, got)
		}
	}
	revisions := reportSchema(t, reportsSpec(t, "analytics_snapshot"), "AnalyticsSnapshot").Properties["revisions"]
	ext := revisions.Extensions
	if ext == nil {
		ext = revisions.Value.Extensions
	}
	tags, _ := ext["x-oapi-codegen-extra-tags"].(map[string]any)
	if tags["db"] != "-" {
		t.Errorf("AnalyticsSnapshot.revisions db = %v, want \"-\": it repeats report and is not a column", tags["db"])
	}
}

// Sending figures outside the organization, and reading the outside addresses
// they go to, need keys of their own, not the read key the analytics:read
// scope grants.
func TestReportWritesNeedTheirOwnKeys(t *testing.T) {
	raw, err := os.ReadFile(filepath.Join(repoRootDir(t), "build", "permissions.csv"))
	if err != nil {
		t.Fatal(err)
	}
	rows, err := csv.NewReader(bytes.NewReader(raw)).ReadAll()
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) < 2 {
		t.Fatal("the permissions sheet has no header row")
	}
	const keychainCol = 27
	granted := map[string]bool{"Team Admin": true, "Workspace Admin": true, "Org Admin": true, "Provider Admin": true}
	roles := map[string]int{}
	for i, name := range rows[1] {
		if i > 16 && i < 24 && name != "" {
			roles[name] = i
		}
	}
	for name := range granted {
		if _, ok := roles[name]; !ok {
			t.Fatalf("the permissions sheet has no %q column", name)
		}
	}
	for _, key := range []string{"Manage report schedules", "Share analytics snapshots"} {
		var found bool
		for _, row := range rows {
			if len(row) <= keychainCol || row[2] != key {
				continue
			}
			found = true
			if row[keychainCol] == "Analytics View" {
				t.Errorf("%s must not sit in the Analytics View keychain: analytics:read would grant it", key)
			}
			for role, col := range roles {
				has := strings.TrimSpace(row[col]) != ""
				if has != granted[role] {
					t.Errorf("%s: role %s granted = %v, want %v", key, role, has, granted[role])
				}
			}
		}
		if !found {
			t.Errorf("the permissions sheet has no key %q", key)
		}
	}
}

// Every provider ranks a subject's top activities by the same figure
// (docs/analytics-reports-contract.md, Top activities), so the ranking file
// may list only cumulative post figures the catalog has for that platform and
// subject kind, reach before engagement, and every platform and kind with
// such figures needs an entry.
func TestTopActivityRankingFollowsTheCatalog(t *testing.T) {
	root := repoRootDir(t)
	rawCatalog, err := os.ReadFile(filepath.Join(root, analyticsHistoryRoot, "metric_definition", "catalog.json"))
	if err != nil {
		t.Fatal(err)
	}
	var catalog []struct {
		Platform    string `json:"platform"`
		SubjectKind string `json:"subjectKind"`
		Scope       string `json:"scope"`
		Key         string `json:"key"`
		Kind        string `json:"kind"`
	}
	if err := json.Unmarshal(rawCatalog, &catalog); err != nil {
		t.Fatal(err)
	}
	cumulative := map[string]map[string]bool{}
	for _, row := range catalog {
		if row.Scope != "activity" || row.Kind != "cumulative" {
			continue
		}
		id := row.Platform + "/" + row.SubjectKind
		if cumulative[id] == nil {
			cumulative[id] = map[string]bool{}
		}
		cumulative[id][row.Key] = true
	}

	// Providers read the file through the module's embedded schemas, so the
	// test reads it there too: a file the embed leaves out fails here.
	rawRanking, err := schemas.Schemas.ReadFile(analyticsHistoryRoot + "/analytics_report/top_activity_ranking.json")
	if err != nil {
		t.Fatal(err)
	}
	var ranking []struct {
		Platform    string   `json:"platform"`
		SubjectKind string   `json:"subjectKind"`
		Keys        []string `json:"keys"`
	}
	dec := json.NewDecoder(bytes.NewReader(rawRanking))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&ranking); err != nil {
		t.Fatal(err)
	}
	reach := map[string]bool{"views": true, "impressions": true, "downloads": true}
	seen := map[string]bool{}
	for _, entry := range ranking {
		id := entry.Platform + "/" + entry.SubjectKind
		if seen[id] {
			t.Errorf("%s: listed twice; one entry per platform and kind", id)
		}
		seen[id] = true
		if len(entry.Keys) == 0 {
			t.Errorf("%s: an entry lists at least one figure", id)
		}
		for i, key := range entry.Keys {
			// Order decides the ranking figure on a tie, and the contract puts
			// reach (views, impressions or downloads) before engagement.
			if i > 0 && reach[key] && !reach[entry.Keys[i-1]] {
				t.Errorf("%s: reach figure %q comes after engagement figure %q; reach is tried first", id, key, entry.Keys[i-1])
			}
			if !cumulative[id][key] {
				t.Errorf("%s: %q is not a cumulative activity figure the catalog lists for this platform and kind", id, key)
			}
			if slices.Contains(entry.Keys[:i], key) {
				t.Errorf("%s: %q is listed twice", id, key)
			}
		}
	}
	for id := range cumulative {
		if !seen[id] {
			t.Errorf("%s: the catalog lists cumulative post figures but the ranking has no entry", id)
		}
	}
}
