package validation

import (
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"unicode"

	"github.com/getkin/kin-openapi/openapi3"

	"github.com/meshery/schemas/models/v1beta3/metric_definition"
)

// The analytics history tables (docs/analytics-history-contract.md): the figure
// catalog a store seeds from, and the typed, cursor-paged routes over the
// tables.

const analyticsHistoryRoot = "schemas/constructs/v1beta3"

var historyTables = []string{"metric_subject", "metric_definition", "metric_daily", "activity", "activity_reading", "metric_rollup"}

func historySpec(root, construct string) string {
	return filepath.Join(root, analyticsHistoryRoot, construct, "api.yml")
}

// Every figure the ledger constructs record today has a catalog row for the
// platform and kind that records it, so a move of their rows into the history
// tables loses none; a write is checked against the subject's own rows. The
// figures the tables were built to add have rows too.
func TestMetricCatalogCoversFigures(t *testing.T) {
	rows, err := metric_definition.Catalog()
	if err != nil {
		t.Fatal(err)
	}
	listed := map[string]bool{}
	keys := map[string]bool{}
	for _, r := range rows {
		listed[strings.Join([]string{string(r.Platform), string(r.SubjectKind), string(r.Scope), r.Key}, "/")] = true
		keys[r.Key] = true
	}

	root := repoRootDir(t)
	figures := func(construct string) []string {
		doc := loadOpenAPIDocument(t, filepath.Join(root, analyticsHistoryRoot, construct, construct+".yaml"))
		var names []string
		for name, prop := range mustLookup(t, doc, "properties").(map[string]any) {
			typ := mustValue(prop, "type")
			// contentRow numbers a row of the export; it measures nothing.
			if (typ == "integer" || typ == "number") && name != "contentRow" {
				names = append(names, name)
			}
		}
		if len(names) == 0 {
			t.Fatalf("%s declares no figures; this test is reading the wrong document", construct)
		}
		return names
	}
	requireRows := func(source, subject, scope string, names []string) {
		for _, name := range names {
			if id := subject + "/" + scope + "/" + name; !listed[id] {
				t.Errorf("%s records %s, which has no catalog row", source, id)
			}
		}
	}

	// The page exports are LinkedIn's.
	requireRows("follower_metrics", "linkedin/page", "account", figures("follower_metrics"))
	requireRows("content_metrics", "linkedin/page", "account", figures("content_metrics"))
	requireRows("activity_metrics", "linkedin/page", "activity", figures("activity_metrics"))

	// What each platform's collector puts in an analytics_history row. The
	// row's impressions and reactions are 30 day totals, which the catalog's
	// keys say.
	history := map[string][]string{
		"linkedin/page":    {"followers", "new30d", "impressions", "reactions"},
		"linkedin/profile": {"followers", "new30d", "impressions", "reactions"},
		"x/page":           {"followers", "following"},
		"x/profile":        {"followers", "following"},
		"bluesky/page":     {"followers", "following"},
		"bluesky/profile":  {"followers", "following"},
		"youtube/page":     {"followers", "new30d", "reactions"},
		"youtube/profile":  {"followers", "new30d", "reactions"},
	}
	renamed := map[string]string{"impressions": "impressions30d", "reactions": "reactions30d"}
	recorded := map[string]bool{}
	for subject, names := range history {
		for _, name := range names {
			recorded[name] = true
			if to, ok := renamed[name]; ok {
				name = to
			}
			requireRows("analytics_history", subject, "account", []string{name})
		}
	}
	for _, name := range figures("analytics_history") {
		if !recorded[name] {
			t.Errorf("analytics_history figure %s is listed for no platform here", name)
		}
	}

	for _, key := range []string{"views", "watchMinutes", "gainedTotal", "lostTotal", "reach", "replies", "quotes", "bookmarks", "shares"} {
		if !keys[key] {
			t.Errorf("the catalog has no %s row", key)
		}
	}
}

// The rows for a GitHub repository, Hacker News, Slack, Bluesky post views and
// Instagram each have the kind and the platform's own word the contract fixes,
// and a level never borrows the followers key.
func TestMetricCatalogNewPlatformFigures(t *testing.T) {
	rows, err := metric_definition.Catalog()
	if err != nil {
		t.Fatal(err)
	}
	type row struct {
		kind metric_definition.MetricDefinitionKind
		name string
	}
	got := map[string]row{}
	for _, r := range rows {
		got[strings.Join([]string{string(r.Platform), string(r.SubjectKind), string(r.Scope), r.Key}, "/")] = row{r.Kind, r.PlatformName}
	}
	const (
		flow, stock, cum, window = metric_definition.MetricKindFlow, metric_definition.MetricKindStock, metric_definition.MetricKindCumulative, metric_definition.MetricKindWindow
	)
	want := map[string]row{
		"github/page/account/stars":            {stock, "Stars"},
		"github/page/account/starsGained":      {flow, "Stars gained"},
		"github/page/account/visits":           {flow, "Views"},
		"github/page/account/clones":           {flow, "Clones"},
		"github/page/account/uniqueVisitors":   {window, "Unique visitors"},
		"github/page/account/uniqueCloners":    {window, "Unique cloners"},
		"github/page/account/releaseDownloads": {stock, "Downloads"},
		"github/page/activity/downloads":       {cum, "Downloads"},
		"hn/profile/account/karma":             {stock, "Karma"},
		"slack/page/account/members":           {stock, "Members"},
	}
	for _, sk := range []string{"page", "profile"} {
		want["bluesky/"+sk+"/activity/views"] = row{cum, "Views (approximate)"}
		want["instagram/"+sk+"/account/followers"] = row{stock, "Followers"}
		want["instagram/"+sk+"/account/views"] = row{flow, "Views"}
		want["instagram/"+sk+"/account/totalInteractions"] = row{flow, "Total interactions"}
		want["instagram/"+sk+"/account/reach"] = row{window, "Reach"}
		want["instagram/"+sk+"/account/accountsEngaged"] = row{window, "Accounts engaged"}
		want["instagram/"+sk+"/activity/reach"] = row{window, "Reach"}
		for key, name := range map[string]string{"views": "Views", "likes": "Likes", "comments": "Comments", "shares": "Shares", "bookmarks": "Saves", "totalInteractions": "Total interactions"} {
			want["instagram/"+sk+"/activity/"+key] = row{cum, name}
		}
	}
	for id, w := range want {
		if g, ok := got[id]; !ok {
			t.Errorf("the catalog has no %s row", id)
		} else if g != w {
			t.Errorf("%s = %v, want %v", id, g, w)
		}
	}
	for _, id := range []string{"hn/profile/account/followers", "slack/page/account/followers"} {
		if _, ok := got[id]; ok {
			t.Errorf("%s exists; karma and members have their own keys", id)
		}
	}
}

// The GitHub repository, profile and comment figures the contract fixes: each
// has its kind, its unit and GitHub's own word in platformName.
func TestMetricCatalogGitHubFigures(t *testing.T) {
	rows, err := metric_definition.Catalog()
	if err != nil {
		t.Fatal(err)
	}
	type row struct {
		kind metric_definition.MetricDefinitionKind
		unit metric_definition.MetricDefinitionUnit
		name string
	}
	got := map[string]row{}
	for _, r := range rows {
		got[strings.Join([]string{string(r.Platform), string(r.SubjectKind), string(r.Scope), r.Key}, "/")] = row{r.Kind, r.Unit, r.PlatformName}
	}
	const (
		flow, stock, cum, window = metric_definition.MetricKindFlow, metric_definition.MetricKindStock, metric_definition.MetricKindCumulative, metric_definition.MetricKindWindow
		count, ratio             = metric_definition.MetricUnitCount, metric_definition.MetricUnitRatio
	)
	want := map[string]row{
		"github/page/account/forks":                       {stock, count, "Forks"},
		"github/page/account/forksGained":                 {flow, count, "Forks gained"},
		"github/page/account/watchers":                    {stock, count, "Watchers"},
		"github/page/account/openIssues":                  {stock, count, "Open issues"},
		"github/page/account/openPullRequests":            {stock, count, "Open pull requests"},
		"github/page/account/issuesOpened":                {flow, count, "Issues opened"},
		"github/page/account/issuesClosed":                {flow, count, "Issues closed"},
		"github/page/account/pullRequestsOpened":          {flow, count, "Pull requests opened"},
		"github/page/account/pullRequestsMerged":          {flow, count, "Pull requests merged"},
		"github/page/account/commits":                     {flow, count, "Commits"},
		"github/page/account/contributors":                {stock, count, "Contributors"},
		"github/page/account/communityHealth":             {stock, ratio, "Community health percentage"},
		"github/page/account/referrers":                   {window, count, "Referring sites"},
		"github/page/account/popularPaths":                {window, count, "Popular content"},
		"github/profile/account/publicRepos":              {stock, count, "Public repositories"},
		"github/profile/account/contributions":            {flow, count, "Contributions"},
		"github/profile/account/commitContributions":      {flow, count, "Commits"},
		"github/profile/account/pullRequestContributions": {flow, count, "Pull requests"},
		"github/profile/account/reviewContributions":      {flow, count, "Pull request reviews"},
		"github/profile/account/issueContributions":       {flow, count, "Issues"},
		"github/profile/account/sponsors":                 {stock, count, "Sponsors"},
		"github/page/activity/reactions":                  {cum, count, "Reactions"},
		"github/profile/activity/reactions":               {cum, count, "Reactions"},
	}
	for id, w := range want {
		if g, ok := got[id]; !ok {
			t.Errorf("the catalog has no %s row", id)
		} else if g != w {
			t.Errorf("%s = %v, want %v", id, g, w)
		}
	}
}

// A top list is a window figure kept in topLists: the catalog marks exactly the
// repository's referrers and popularPaths as topList, every other row is a
// number, and the shape caps a list at ten entries so a write cannot store an
// unbounded one.
func TestMetricCatalogTopLists(t *testing.T) {
	rows, err := metric_definition.Catalog()
	if err != nil {
		t.Fatal(err)
	}
	var lists []string
	for _, r := range rows {
		if r.Shape != nil && *r.Shape == metric_definition.MetricShapeTopList {
			if r.Kind != metric_definition.MetricKindWindow {
				t.Errorf("%s/%s is a top list but its kind is %s, not window", r.Platform, r.Key, r.Kind)
			}
			lists = append(lists, string(r.Platform)+"/"+string(r.SubjectKind)+"/"+string(r.Scope)+"/"+r.Key)
		}
	}
	slices.Sort(lists)
	want := []string{"github/page/account/popularPaths", "github/page/account/referrers"}
	if !slices.Equal(lists, want) {
		t.Errorf("top list rows = %v, want %v", lists, want)
	}

	spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/metric_definition/api.yml")
	list := spec.Components.Schemas["MetricTopList"].Value
	entry := func(n int) []any {
		var out []any
		for i := 0; i < n; i++ {
			out = append(out, map[string]any{"name": "github.com", "count": 120, "uniqueCount": 40})
		}
		return out
	}
	doc := func(n int) map[string]any {
		return map[string]any{"windowStart": "2026-12-09", "windowEnd": "2026-12-22", "entries": entry(n)}
	}
	if err := list.VisitJSON(doc(10)); err != nil {
		t.Errorf("a list of ten entries is refused: %v", err)
	}
	if err := list.VisitJSON(doc(11)); err == nil {
		t.Error("a list of eleven entries is accepted")
	}
	noEnd := doc(1)
	delete(noEnd, "windowEnd")
	if err := list.VisitJSON(noEnd); err == nil {
		t.Error("a list with no windowEnd is accepted")
	}
}

// A release is an activity kind: the entity and both request and response specs
// list it, so a release write is not refused.
func TestActivityKindsIncludeRelease(t *testing.T) {
	root := repoRootDir(t)
	check := func(label string, enum any) {
		list, _ := enum.([]any)
		if !slices.Contains(list, any("release")) {
			t.Errorf("%s does not list release: %v", label, list)
		}
	}
	entity := loadOpenAPIDocument(t, filepath.Join(root, analyticsHistoryRoot, "activity", "activity.yaml"))
	check("activity.yaml kind", mustLookup(t, entity, "properties", "kind", "enum"))
	spec := loadOpenAPIDocument(t, historySpec(root, "activity"))
	check("api.yml kind filter", mustLookup(t, spec, "components", "parameters", "kind", "schema", "enum"))
	check("api.yml ActivityPayload kind", mustLookup(t, spec, "components", "schemas", "ActivityPayload", "properties", "kind", "enum"))
}

// The catalog's key is (platform, subjectKind, scope, key), and every row is a
// valid MetricDefinition.
func TestMetricCatalogRowsAreValidAndUnique(t *testing.T) {
	spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/metric_definition/api.yml")
	schema := spec.Components.Schemas["MetricDefinition"].Value
	rows, err := metric_definition.Catalog()
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) == 0 {
		t.Fatal("the catalog is empty")
	}
	seen := map[string]bool{}
	for _, r := range rows {
		id := strings.Join([]string{string(r.Platform), string(r.SubjectKind), string(r.Scope), r.Key}, "/")
		if seen[id] {
			t.Errorf("%s has two rows", id)
		}
		seen[id] = true
		if err := schema.VisitJSON(encodeWithEachLibrary(t, r)); err != nil {
			t.Errorf("%s: %v", id, err)
		}
	}
}

// Intent (review of the LinkedIn schemas change): a storage limit is data, so
// each row must be a valid StorageLimit and the key must be unique, or an
// unknown platform, source or unit decodes silently.
func TestStorageLimitRowsAreValidAndUnique(t *testing.T) {
	spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/metric_definition/api.yml")
	schema := spec.Components.Schemas["StorageLimit"].Value
	rows, err := metric_definition.StorageLimits()
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) == 0 {
		t.Fatal("there are no storage limits")
	}
	seen := map[string]bool{}
	for _, r := range rows {
		id := strings.Join([]string{string(r.Platform), string(r.SubjectKind), string(r.Source), string(r.Data)}, "/")
		if seen[id] {
			t.Errorf("%s has two rows", id)
		}
		seen[id] = true
		if err := schema.VisitJSON(encodeWithEachLibrary(t, r)); err != nil {
			t.Errorf("%s: %v", id, err)
		}
	}
	for name, bad := range map[string]map[string]any{
		"an unknown source":  {"platform": "linkedin", "subjectKind": "page", "source": "scrape", "data": "figures", "amount": 1, "unit": "years", "exportable": true, "basis": "x"},
		"an amount below 1":  {"platform": "linkedin", "subjectKind": "page", "source": "api", "data": "figures", "amount": 0, "unit": "years", "exportable": true, "basis": "x"},
		"an unknown unit":    {"platform": "linkedin", "subjectKind": "page", "source": "api", "data": "figures", "amount": 1, "unit": "weeks", "exportable": true, "basis": "x"},
		"no exportable mark": {"platform": "linkedin", "subjectKind": "page", "source": "api", "data": "figures", "amount": 1, "unit": "years", "basis": "x"},
	} {
		if err := schema.VisitJSON(bad); err == nil {
			t.Errorf("the schema accepts a row with %s", name)
		}
	}
}

func snakeCase(name string) string {
	var b strings.Builder
	prev := rune(0)
	for _, r := range name {
		// A digit run starts its own word: new30d is new_30d.
		if unicode.IsUpper(r) || (unicode.IsDigit(r) && unicode.IsLower(prev)) {
			b.WriteByte('_')
		}
		b.WriteRune(unicode.ToLower(r))
		prev = r
	}
	return b.String()
}

// Every field of a history table names its column and its place, and every table
// but the shared catalog is keyed under an organization.
func TestAnalyticsHistoryTables(t *testing.T) {
	root := repoRootDir(t)
	for _, construct := range []string{"metric_subject", "metric_definition", "metric_daily", "activity", "activity_reading", "metric_rollup"} {
		t.Run(construct, func(t *testing.T) {
			doc := loadOpenAPIDocument(t, filepath.Join(root, analyticsHistoryRoot, construct, construct+".yaml"))
			orders := map[any]string{}
			for name, prop := range mustLookup(t, doc, "properties").(map[string]any) {
				db, _ := mappingValue(mustLookup(t, prop, "x-oapi-codegen-extra-tags"), "db")
				if db != snakeCase(name) {
					t.Errorf("%s db tag = %v, want %s", name, db, snakeCase(name))
				}
				order, ok := mappingValue(prop, "x-order")
				if !ok {
					t.Errorf("%s has no x-order", name)
				} else if other, dup := orders[order]; dup {
					t.Errorf("%s and %s share x-order %v", name, other, order)
				}
				orders[order] = name
			}
			scoped := slices.Contains(requiredList(t, doc), "organizationId")
			if want := construct != "metric_definition"; scoped != want {
				t.Errorf("requires organizationId = %v, want %v", scoped, want)
			}
		})
	}
}

// Every read pages by cursor, ranges where its rows are dated, and filters only
// on columns: the parameters are listed whole so that none can reach into a
// values document.
func TestAnalyticsHistoryReads(t *testing.T) {
	root := repoRootDir(t)
	for _, r := range []struct {
		construct, path, operationID string
		params                       []string
	}{
		{"metric_subject", "/api/analytics/metric-subjects", "listMetricSubjects",
			[]string{"platform", "kind", "profileId"}},
		{"metric_definition", "/api/analytics/metric-definitions", "listMetricDefinitions",
			[]string{"platform", "subjectKind", "scope"}},
		{"metric_daily", "/api/analytics/metric-daily", "listMetricDaily",
			[]string{"subjectId", "platform", "since", "until"}},
		{"activity", "/api/analytics/activities", "listActivities",
			[]string{"subjectId", "platform", "kind", "contentItemId", "platformRef", "since", "until", "rankBy"}},
		{"activity_reading", "/api/analytics/activity-readings", "listActivityReadings",
			[]string{"activityId", "since", "until"}},
		{"metric_rollup", "/api/analytics/metric-rollups", "listMetricRollups",
			[]string{"grain", "subjectId", "platform", "origin", "since", "until", "allRevisions"}},
		{"analytics_takeout", "/api/analytics/take-out", "listAnalyticsTakeOut",
			[]string{"table", "since", "until"}},
		{"metric_total", "/api/analytics/metric-totals", "listMetricTotals",
			[]string{"grain", "subjectId", "platform", "since", "until"}},
	} {
		t.Run(r.operationID, func(t *testing.T) {
			doc := loadOpenAPIDocument(t, historySpec(root, r.construct))
			op := mustLookup(t, doc, "paths", r.path, "get")
			if got := mustValue(op, "operationId"); got != r.operationID {
				t.Fatalf("operationId = %v, want %s", got, r.operationID)
			}
			var got []string
			for _, ref := range paramRefs(t, op) {
				got = append(got, ref[strings.LastIndex(ref, "/")+1:])
			}
			// The catalog read takes the header too, so that a hosted tool can name the
			// organization whose token is checked.
			want := append([]string{"cursor", "limit", "currentOrgId"}, r.params...)
			slices.Sort(got)
			slices.Sort(want)
			if !slices.Equal(got, want) {
				t.Errorf("parameters = %v, want %v", got, want)
			}
			// Every read can be refused: a missing View Ledger Entries key, or on the
			// catalog a keychain-scoped token. The client has to decode the 403.
			if _, ok := mappingValue(mustLookup(t, op, "responses"), "403"); !ok {
				t.Errorf("%s must declare 403", r.operationID)
			}
		})
	}
}

// A route that takes X-Current-Orgid can answer 409 with the organizations to
// choose from, so each declares that body in a form a client can decode, also
// where its 409 has a second meaning.
func TestAnalyticsHistoryConflictsCarryTheChoices(t *testing.T) {
	for _, construct := range append([]string{"analytics_takeout", "metric_total"}, historyTables...) {
		spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/"+construct+"/api.yml")
		for path, item := range spec.Paths.Map() {
			for method, op := range item.Operations() {
				if op.Parameters.GetByInAndName("header", "X-Current-Orgid") == nil {
					continue
				}
				conflict := op.Responses.Status(409)
				if conflict == nil || conflict.Value.Content.Get("application/json") == nil {
					t.Errorf("%s %s must declare a JSON 409", method, path)
				}
			}
		}
	}
}

// The goal of the plan window (docs/analytics-history-contract.md, "The plan
// window"): every history read answers what the plan let it show, and nothing
// that writes or takes out does.
func TestAnalyticsHistoryWindow(t *testing.T) {
	window := mustLoadAPISpec(t, analyticsHistoryRoot+"/metric_definition/api.yml").
		Components.Schemas["HistoryWindow"].Value
	if window == nil {
		t.Fatal("metric_definition declares no HistoryWindow")
	}
	got := []string{}
	for name := range window.Properties {
		got = append(got, name)
	}
	slices.Sort(got)
	wantFields := []string{"days", "earliestKept", "earliestShown", "followersAtStart", "narrowed"}
	if !slices.Equal(got, wantFields) {
		t.Errorf("HistoryWindow properties = %v, want %v", got, wantFields)
	}
	if !window.Properties["earliestKept"].Value.Nullable || !window.Properties["followersAtStart"].Value.Nullable {
		t.Error("earliestKept and followersAtStart are null when nothing is kept, so both are nullable")
	}
	// The unlimited sentinel is 999999999999 days back, a date no calendar holds.
	if !strings.Contains(window.Properties["earliestShown"].Value.Description, "1970-01-01") {
		t.Error("earliestShown must say what it is when days is unlimited")
	}
	if window.Properties["days"].Value.Format != "int64" {
		t.Error("days must be int64: the unlimited sentinel 999999999999 overflows int32")
	}

	pageOf := func(construct, path string) *openapi3.SchemaRef {
		spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/"+construct+"/api.yml")
		return spec.Paths.Find(path).Get.Responses.Status(200).Value.Content.Get("application/json").Schema
	}
	windowed := map[string]string{
		"metric_daily":     "/api/analytics/metric-daily",
		"activity":         "/api/analytics/activities",
		"activity_reading": "/api/analytics/activity-readings",
		"metric_rollup":    "/api/analytics/metric-rollups",
		"metric_total":     "/api/analytics/metric-totals",
	}
	for construct, path := range windowed {
		t.Run(construct, func(t *testing.T) {
			page := pageOf(construct, path).Value
			prop := page.Properties["historyWindow"]
			if prop == nil || !strings.HasSuffix(prop.Ref, "metric_definition/api.yml#/components/schemas/HistoryWindow") {
				t.Fatalf("the page does not carry historyWindow as the shared HistoryWindow: %+v", prop)
			}
			if !slices.Contains(page.Required, "historyWindow") {
				t.Error("historyWindow must be required: a read always says what its window was")
			}
		})
	}

	// Writes are never windowed, and the take-out and the catalog are not.
	for _, c := range []struct{ construct, path, method string }{
		{"metric_daily", "/api/analytics/metric-daily", "POST"},
		{"activity", "/api/analytics/activities", "POST"},
		{"activity_reading", "/api/analytics/activity-readings", "POST"},
		{"metric_rollup", "/api/analytics/metric-rollups", "POST"},
		{"metric_subject", "/api/analytics/metric-subjects", "POST"},
	} {
		spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/"+c.construct+"/api.yml")
		op := spec.Paths.Find(c.path).GetOperation(c.method)
		if strings.Contains(op.Description, "historyWindow") {
			t.Errorf("%s %s: a write is never windowed", c.method, c.path)
		}
		if schema := op.Responses.Status(200).Value.Content.Get("application/json").Schema; schema.Value.Properties["historyWindow"] != nil {
			t.Errorf("%s %s answers a historyWindow", c.method, c.path)
		}
	}
	for construct, path := range map[string]string{
		"analytics_takeout": "/api/analytics/take-out",
		"metric_subject":    "/api/analytics/metric-subjects",
		"metric_definition": "/api/analytics/metric-definitions",
	} {
		if pageOf(construct, path).Value.Properties["historyWindow"] != nil {
			t.Errorf("%s is not windowed and must carry no historyWindow", path)
		}
	}
}

// The take-out gives everything kept, so it is paged by key, bounded by a
// limit and a range, and names its table; it is never an MCP tool.
func TestAnalyticsTakeOutAndTotalsReads(t *testing.T) {
	spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/analytics_takeout/api.yml")
	op := spec.Paths.Find("/api/analytics/take-out").Get
	required := map[string]bool{}
	for _, p := range op.Parameters {
		required[p.Value.Name] = p.Value.Required
	}
	for _, name := range []string{"table", "limit", "since", "until", "cursor"} {
		if _, ok := required[name]; !ok {
			t.Errorf("take-out has no %s parameter", name)
		}
	}
	if !required["table"] {
		t.Error("take-out must name its table")
	}
	table := spec.Components.Parameters["table"].Value.Schema.Value
	wantTables := []any{"metricSubjects", "metricDaily", "activities", "activityReadings", "metricRollups"}
	if !slices.Equal(table.Enum, wantTables) {
		t.Errorf("take-out tables = %v, want %v", table.Enum, wantTables)
	}
	if _, ok := op.Extensions["x-mcp"]; ok {
		t.Error("take-out must not be an MCP tool")
	}

	totals := mustLoadAPISpec(t, analyticsHistoryRoot+"/metric_total/api.yml")
	if !totals.Components.Parameters["grain"].Value.Required {
		t.Error("totals read one grain at a time, so grain is required")
	}
	if grains := totals.Components.Parameters["grain"].Value.Schema.Value.Enum; slices.Contains(grains, any("window")) {
		t.Error("window rollups do not add, so totals offer no window grain")
	}
	row := totals.Components.Schemas["MetricTotal"].Value
	for _, name := range []string{"periodStart", "subjects", "values", "unaddable", "daysCovered", "daysExpected", "closed"} {
		if row.Properties[name] == nil || !slices.Contains(row.Required, name) {
			t.Errorf("a total row must always carry %s", name)
		}
	}
}

// The reads of subjects, figure definitions, ranked activities, rollups and
// totals are tools under analytics:read; nothing else in the family is, so the
// writes, the daily reads and the take-out stay off MCP.
func TestAnalyticsHistoryMCPTools(t *testing.T) {
	tools := map[string]bool{
		"listMetricSubjects": true, "listMetricDefinitions": true, "listActivities": true,
		"listMetricRollups": true, "listMetricTotals": true,
	}
	seen := map[string]bool{}
	for _, construct := range append([]string{"analytics_takeout", "metric_total"}, historyTables...) {
		spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/"+construct+"/api.yml")
		for path, item := range spec.Paths.Map() {
			for method, op := range item.Operations() {
				mcp, has := op.Extensions["x-mcp"]
				if has != tools[op.OperationID] {
					t.Errorf("%s %s (%s): x-mcp = %v, want %v", method, path, op.OperationID, has, tools[op.OperationID])
				}
				if !has {
					continue
				}
				seen[op.OperationID] = true
				fields, _ := mcp.(map[string]any)
				if fields["scope"] != "analytics:read" || fields["expose"] != true {
					t.Errorf("%s: x-mcp = %v, want an exposed analytics:read tool", op.OperationID, fields)
				}
				if method != "GET" {
					t.Errorf("%s is a %s and cannot be a tool here", op.OperationID, method)
				}
			}
		}
	}
	for name := range tools {
		if !seen[name] {
			t.Errorf("%s is not marked as an MCP tool", name)
		}
	}
}
