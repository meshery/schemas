package validation

import (
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"unicode"

	"github.com/meshery/schemas/models/v1beta3/metric_definition"
)

// The analytics history tables (docs/analytics-history-contract.md): the figure
// catalog a store seeds from, and the typed, cursor-paged routes over the
// tables.

const analyticsHistoryRoot = "schemas/constructs/v1beta3"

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
			want := append([]string{"cursor", "limit"}, r.params...)
			if r.construct != "metric_definition" {
				want = append(want, "currentOrgId")
			}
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
	for _, construct := range []string{"metric_subject", "metric_definition", "metric_daily", "activity", "activity_reading", "metric_rollup"} {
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
