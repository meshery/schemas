package validation

import (
	"encoding/json"
	"path/filepath"
	"sort"
	"strings"
	"testing"

	"github.com/meshery/schemas/models/v1beta2/user"
	"github.com/meshery/schemas/models/v1beta3/activity"
	"github.com/meshery/schemas/models/v1beta3/activity_metrics"
	"github.com/meshery/schemas/models/v1beta3/activity_reading"
	"github.com/meshery/schemas/models/v1beta3/analytics_history"
	"github.com/meshery/schemas/models/v1beta3/analytics_takeout"
	"github.com/meshery/schemas/models/v1beta3/blowhorn_desktop"
	"github.com/meshery/schemas/models/v1beta3/connection"
	"github.com/meshery/schemas/models/v1beta3/content_item"
	"github.com/meshery/schemas/models/v1beta3/content_metrics"
	"github.com/meshery/schemas/models/v1beta3/event"
	"github.com/meshery/schemas/models/v1beta3/follower_demographics"
	"github.com/meshery/schemas/models/v1beta3/follower_metrics"
	"github.com/meshery/schemas/models/v1beta3/ledger"
	"github.com/meshery/schemas/models/v1beta3/metric_daily"
	"github.com/meshery/schemas/models/v1beta3/metric_definition"
	"github.com/meshery/schemas/models/v1beta3/metric_rollup"
	"github.com/meshery/schemas/models/v1beta3/metric_subject"
	"github.com/meshery/schemas/models/v1beta3/metric_total"
	"github.com/meshery/schemas/models/v1beta3/profile"
	"github.com/meshery/schemas/models/v1beta3/run_record"
	"github.com/meshery/schemas/models/v1beta3/schedule"
)

// encodedMembers encodes page as a server does and returns its JSON members.
func encodedMembers(t *testing.T, page any) map[string]json.RawMessage {
	t.Helper()
	body, err := json.Marshal(page)
	if err != nil {
		t.Fatalf("json.Marshal: %v", err)
	}
	var members map[string]json.RawMessage
	if err := json.Unmarshal(body, &members); err != nil {
		t.Fatalf("decode %s: %v", body, err)
	}
	return members
}

// TestOffsetPageOmitsNextCursor: the seven list routes that take optional
// keyset paging describe nextCursor as omitted in offset mode, so a server
// that encodes the generated page with no cursor must send no nextCursor
// member, and one that sets a cursor must send it (meshery/schemas#1583).
func TestOffsetPageOmitsNextCursor(t *testing.T) {
	cursor := "eyJrIjoiMjAyNi0wMS0wMlQwMzowNDowNVoifQ"
	cases := []struct {
		name       string
		offset     any
		withCursor any
	}{
		{"ConnectionPage", connection.ConnectionPage{}, connection.ConnectionPage{NextCursor: &cursor}},
		{"ContentItemPage", content_item.ContentItemPage{}, content_item.ContentItemPage{NextCursor: &cursor}},
		{"EventsPage", event.EventsPage{}, event.EventsPage{NextCursor: &cursor}},
		{"LedgerEntryPage", ledger.LedgerEntryPage{}, ledger.LedgerEntryPage{NextCursor: &cursor}},
		{"ProfilePage", profile.ProfilePage{}, profile.ProfilePage{NextCursor: &cursor}},
		{"SchedulePage", schedule.SchedulePage{}, schedule.SchedulePage{NextCursor: &cursor}},
		{"UsersPageForAdmin", user.UsersPageForAdmin{}, user.UsersPageForAdmin{NextCursor: &cursor}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got, sent := encodedMembers(t, tc.offset)["nextCursor"]; sent {
				t.Errorf("offset page sends nextCursor %s, want the member omitted", got)
			}
			want := `"` + cursor + `"`
			if got := string(encodedMembers(t, tc.withCursor)["nextCursor"]); got != want {
				t.Errorf("cursor page sends nextCursor %q, want %s", got, want)
			}
		})
	}
}

// TestCursorOnlyPageKeepsNullNextCursor: a cursor-only page requires
// nextCursor and describes it as null on the last page, so the member must
// stay on the wire when there is no next page (meshery/schemas#1583 changes
// only the optional cursors).
func TestCursorOnlyPageKeepsNullNextCursor(t *testing.T) {
	cases := []struct {
		name     string
		lastPage any
	}{
		{"ActivityPage", activity.ActivityPage{}},
		{"ActivityMetricsPage", activity_metrics.ActivityMetricsPage{}},
		{"ActivityReadingPage", activity_reading.ActivityReadingPage{}},
		{"AnalyticsTakeOut", analytics_takeout.AnalyticsTakeOut{}},
		{"BlowhornDesktopActivityPage", blowhorn_desktop.BlowhornDesktopActivityPage{}},
		{"ContentMetricsPage", content_metrics.ContentMetricsPage{}},
		{"FollowerDemographicsPage", follower_demographics.FollowerDemographicsPage{}},
		{"FollowerHistoryPage", analytics_history.FollowerHistoryPage{}},
		{"FollowerMetricsPage", follower_metrics.FollowerMetricsPage{}},
		{"MetricDailyPage", metric_daily.MetricDailyPage{}},
		{"MetricDefinitionPage", metric_definition.MetricDefinitionPage{}},
		{"MetricRollupPage", metric_rollup.MetricRollupPage{}},
		{"MetricSubjectPage", metric_subject.MetricSubjectPage{}},
		{"MetricTotalPage", metric_total.MetricTotalPage{}},
		{"RunRecordPage", run_record.RunRecordPage{}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got, sent := encodedMembers(t, tc.lastPage)["nextCursor"]
			if !sent {
				t.Fatal("last page omits nextCursor, want null")
			}
			if string(got) != "null" {
				t.Errorf("last page sends nextCursor %s, want null", got)
			}
		})
	}
}

// TestNextCursorOmitemptyFollowsRequired: oapi-codegen leaves omitempty off a
// nullable property unless it declares x-omitempty, so an optional nextCursor
// without the extension answers null where its page says omitted, and a
// required one with it drops a member clients are promised
// (meshery/schemas#1583). This reads every construct so a new page type
// cannot repeat either mistake.
func TestNextCursorOmitemptyFollowsRequired(t *testing.T) {
	root := repoRootDir(t)
	apiFiles, err := filepath.Glob(filepath.Join(root, "schemas", "constructs", "*", "*", "api.yml"))
	if err != nil {
		t.Fatalf("glob api.yml files: %v", err)
	}

	var violations []string
	cursors := 0
	for _, apiFile := range apiFiles {
		rel, _ := filepath.Rel(root, apiFile)
		doc, err := loadAPISpec(apiFile)
		if err != nil {
			t.Fatalf("load %s: %v", rel, err)
		}
		if doc.Components == nil {
			continue
		}
		for _, name := range sortedSchemaNames(doc.Components.Schemas) {
			page := doc.Components.Schemas[name].Value
			if page == nil {
				continue
			}
			nextCursor := page.Properties["nextCursor"]
			if nextCursor == nil || nextCursor.Value == nil {
				continue
			}
			cursors++
			required := false
			for _, property := range page.Required {
				if property == "nextCursor" {
					required = true
				}
			}
			omitEmpty, _ := nextCursor.Value.Extensions["x-omitempty"].(bool)
			switch {
			case !required && !omitEmpty:
				violations = append(violations, rel+" "+name+": optional nextCursor must declare x-omitempty: true")
			case required && omitEmpty:
				violations = append(violations, rel+" "+name+": required nextCursor must not declare x-omitempty: true")
			}
		}
	}

	if cursors == 0 {
		t.Fatal("found no page schema with a nextCursor property")
	}
	if len(violations) > 0 {
		sort.Strings(violations)
		t.Errorf("%d nextCursor declaration(s) disagree with their required list:\n  %s",
			len(violations), strings.Join(violations, "\n  "))
	}
}
