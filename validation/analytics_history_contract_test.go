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
// catalogue a store seeds from, and the typed, cursor-paged routes over the
// tables.

const analyticsHistoryRoot = "schemas/constructs/v1beta3"

func historySpec(root, construct string) string {
	return filepath.Join(root, analyticsHistoryRoot, construct, "api.yml")
}

// Every figure the ledger constructs record today has a catalogue row, so a move
// of their rows into the history tables loses none, as do the figures the tables
// were built to add.
func TestMetricCatalogueCoversFigures(t *testing.T) {
	rows, err := metric_definition.Catalogue()
	if err != nil {
		t.Fatal(err)
	}
	keys := map[string]bool{}
	for _, r := range rows {
		keys[string(r.Scope)+"/"+r.Key] = true
	}

	// The ledger's history row names three 30 day window figures without saying
	// so; the catalogue's keys carry the window.
	renamed := map[string]string{"impressions": "impressions30d", "reactions": "reactions30d"}
	root := repoRootDir(t)
	for _, c := range []struct {
		construct, scope string
		rename           map[string]string
	}{
		{"analytics_history", "account", renamed},
		{"follower_metrics", "account", nil},
		{"content_metrics", "account", nil},
		{"activity_metrics", "activity", nil},
	} {
		doc := loadOpenAPIDocument(t, filepath.Join(root, analyticsHistoryRoot, c.construct, c.construct+".yaml"))
		figures := 0
		for name, prop := range mustLookup(t, doc, "properties").(map[string]any) {
			typ := mustValue(prop, "type")
			// contentRow numbers a row of the export; it measures nothing.
			if (typ != "integer" && typ != "number") || name == "contentRow" {
				continue
			}
			figures++
			if to, ok := c.rename[name]; ok {
				name = to
			}
			if !keys[c.scope+"/"+name] {
				t.Errorf("%s figure %s has no %s row in the catalogue", c.construct, name, c.scope)
			}
		}
		if figures == 0 {
			t.Errorf("%s declares no figures; this test is reading the wrong document", c.construct)
		}
	}

	for _, key := range []string{"views", "watchMinutes", "gainedTotal", "lostTotal", "reach", "replies", "quotes", "bookmarks", "shares"} {
		if !keys["account/"+key] && !keys["activity/"+key] {
			t.Errorf("the catalogue has no %s row", key)
		}
	}
}

// The catalogue's key is (platform, subjectKind, scope, key), and every row is a
// valid MetricDefinition.
func TestMetricCatalogueRowsAreValidAndUnique(t *testing.T) {
	spec := mustLoadAPISpec(t, analyticsHistoryRoot+"/metric_definition/api.yml")
	schema := spec.Components.Schemas["MetricDefinition"].Value
	rows, err := metric_definition.Catalogue()
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) == 0 {
		t.Fatal("the catalogue is empty")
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
// but the shared catalogue is keyed under an organization.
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
		})
	}
}
