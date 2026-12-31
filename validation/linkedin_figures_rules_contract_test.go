package validation

import (
	"path/filepath"
	"slices"
	"strings"
	"testing"
)

// Intent: the grants, callback, registration and activity-write rules the
// LinkedIn figures change adds are published contract that a server
// implements, so each stays pinned in the spec (docs/schema-review-checklist.md
// item 33 pins description contracts with strings.Contains).
func TestLinkedInFiguresRulesArePinned(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), connectionV1beta3GDriveSpec))
	for name, c := range map[string]struct {
		path   []string
		phrase []string
	}{
		"start defaults to held grants": {
			[]string{"paths", "/api/integrations/linkedin/authorize", "get"},
			[]string{"names the grants the connection named by `connectionId` holds", "uses the application the connection records (`metadata.app`)", "`ownFigures` for the Community Management application", "cannot request them", "`r_basicprofile`"},
		},
		"start refuses an unstorable figures request before the redirect": {
			[]string{"paths", "/api/integrations/linkedin/authorize", "get"},
			[]string{"names no connection, or names one that holds no posting credential with a `memberEmailDigest`", "is refused before any redirect to LinkedIn with `linkedinError=account-identity`"},
		},
		"callback revokes the replaced token and flags a lost grant": {
			[]string{"paths", "/api/integrations/linkedin/callback", "get"},
			[]string{"asks the replaced credential's LinkedIn application to revoke its access token", "a grant the connection held before is not among those the new credential holds", "`grant-missing`"},
		},
		"registration refuses bad grants and removes the placeholder": {
			[]string{"paths", "/api/integrations/connections", "post"},
			[]string{"names anything but a `LinkedInGrant` is refused with a `400`", "the placeholder is removed", "and that names no connection, or one holding no posting credential with a `memberEmailDigest`", "the grants the connection `metadata.connectionId` names holds", "the default grant of the application it records"},
		},
	} {
		got := flatDescription(mustLookup(t, doc, c.path...))
		for _, p := range c.phrase {
			if !strings.Contains(got, p) {
				t.Errorf("%s: description lacks %q", name, p)
			}
		}
	}
}

func TestUpsertActivitiesConflictIsDeclaredAndAliasesAccumulate(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), analyticsHistoryRoot, "activity/api.yml"))
	post := mustLookup(t, doc, "paths", "/api/analytics/activities", "post")
	if ref := mustLookup(t, post, "responses", "409", "$ref"); ref != "#/components/responses/ActivityWriteConflict" {
		t.Errorf("upsertActivities 409 = %v, want #/components/responses/ActivityWriteConflict", ref)
	}
	oneOf, _ := mustLookup(t, doc, "components", "responses", "ActivityWriteConflict", "content", "application/json", "schema", "oneOf").([]any)
	if len(oneOf) != 2 {
		t.Errorf("ActivityWriteConflict carries %d bodies, want the organization choice and a MeshKit error", len(oneOf))
	}
	if !strings.Contains(flatDescription(post), "when matched through an alias, its `platformRef`") {
		t.Error("upsertActivities must say a row matched through an alias gains the write's own platformRef")
	}
	// Intent (the captain chose joining over refusing): two matched rows join, so
	// the 409 is only the own-address case and the join rules are stated.
	flat := flatDescription(post)
	for _, p := range []string{
		"joins them in the same transaction",
		"joins the oldest by `createdAt`",
		"the newer `readAt` wins",
		"`latestValues` and `latestReadingDate` are recomputed",
		"A write answers `409` when it names a `platformRef` among its own `platformRefAliases`",
		"more than 8 aliases answers 400 and writes nothing",
		"two rows of one `subjectId` that share a `platformRef` or an address in `platformRefAliases`",
		"`title` without both `titleSource` and `titleReadAt`, or either of them without `title`, answers 400 and nothing is written",
		"keeps the stored `title`, `titleSource` and `titleReadAt`",
		"moves `title`, `titleSource` and `titleReadAt` together",
	} {
		if !strings.Contains(flat, p) {
			t.Errorf("upsertActivities description lacks %q", p)
		}
	}
	conflict := flatDescription(mustLookup(t, doc, "components", "responses", "ActivityWriteConflict"))
	if strings.Contains(conflict, "match two stored") {
		t.Error("ActivityWriteConflict must not name two matched rows: they are joined")
	}
}

func TestStorageLimitNamesTheComparedTimestamps(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), analyticsHistoryRoot, "metric_definition/api.yml"))
	got := flatDescription(mustLookup(t, doc, "components", "schemas", "StorageLimit"))
	for _, p := range []string{"compares a row's `readAt` with `Cutoff(now)`", "`titleReadAt`", "`titleSource`", "gone no later than one day after `Cutoff(now)` passes it"} {
		if !strings.Contains(got, p) {
			t.Errorf("StorageLimit description lacks %q", p)
		}
	}
}

// Intent (review of the post text limit): a title's age is the instant it was
// read and its source is recorded with it, so an upsert never keeps a title past
// the limit and an export title is never deleted by an API limit.
func TestActivityTitleRecordsItsSourceAndReadTime(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), analyticsHistoryRoot, "activity/api.yml"))
	payload := mustLookup(t, doc, "components", "schemas", "ActivityPayload", "properties")
	for _, name := range []string{"titleSource", "titleReadAt"} {
		if _, ok := mappingValue(payload, name); !ok {
			t.Errorf("ActivityPayload lacks %s", name)
		}
	}
	if ref := mustLookup(t, payload, "titleSource", "$ref"); ref != "../metric_definition/api.yml#/components/schemas/MetricSource" {
		t.Errorf("titleSource $ref = %v, want the shared MetricSource", ref)
	}
	for _, name := range []string{"titleSource", "titleReadAt"} {
		if d := flatDescription(mustLookup(t, payload, name)); !strings.Contains(d, "Required with `title`") || !strings.Contains(d, "without") {
			t.Errorf("%s must say it is required with title and refused without it", name)
		}
	}
	entity := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), analyticsHistoryRoot, "activity/activity.yaml"))
	props := mustLookup(t, entity, "properties")
	for _, name := range []string{"titleSource", "titleReadAt"} {
		if _, ok := mappingValue(props, name); !ok {
			t.Errorf("Activity lacks %s", name)
		}
	}
	if required := sortedStrings(sequenceStrings(mustValue(entity, "required"))); slices.Contains(required, "titleSource") {
		t.Error("titleSource must stay optional: a stored title may predate it")
	}
}

// Intent (review of the storage limits): a limit and the take-out exclusion pick
// rows by source, so a day an API read set keeps that source when an export later
// extends it; a limit is counted in months or years and deleted at least daily;
// a report or snapshot carries none of what an exportable-false limit covers, and
// the deletion leaves a stored snapshot frozen.
func TestStorageLimitsReachMergedDaysAndReports(t *testing.T) {
	root := filepath.Join(repoRootDir(t), analyticsHistoryRoot)
	for _, file := range []string{"metric_daily/metric_daily.yaml", "activity_reading/activity_reading.yaml"} {
		doc := loadOpenAPIDocument(t, filepath.Join(root, file))
		got := flatDescription(doc)
		for _, want := range []string{
			"keeps that source (the one with the shortest limit when several have one)",
			"only adds the keys the row lacks and moves none of `collector`, `readAt` or `runId`",
		} {
			if !strings.Contains(got, want) {
				t.Errorf("%s description lacks %q", file, want)
			}
		}
	}
	metric := loadOpenAPIDocument(t, filepath.Join(root, "metric_definition/api.yml"))
	unit := mustLookup(t, metric, "components", "schemas", "StorageLimitUnit", "enum")
	if got := sortedStrings(sequenceStrings(unit)); !slices.Equal(got, []string{"months", "years"}) {
		t.Errorf("StorageLimitUnit = %v, want months and years: no limit uses hours or days", got)
	}
	if got := flatDescription(mustLookup(t, metric, "components", "schemas", "StorageLimit")); !strings.Contains(got, "at least once a day") {
		t.Error("StorageLimit must state the daily deletion interval")
	}
	for _, c := range []string{"analytics_report", "analytics_snapshot"} {
		doc := loadOpenAPIDocument(t, filepath.Join(root, c, "api.yml"))
		if got := flatDescription(mustLookup(t, doc, "info")); !strings.Contains(got, "`exportable`") {
			t.Errorf("%s must say it carries nothing a limit with exportable false covers", c)
		}
	}
	// The captain kept frozen report snapshots unchanged: no storage limit edits them.
	for name, desc := range map[string]string{
		"StorageLimit":       flatDescription(mustLookup(t, metric, "components", "schemas", "StorageLimit")),
		"analytics_snapshot": flatDescription(mustLookup(t, loadOpenAPIDocument(t, filepath.Join(root, "analytics_snapshot/api.yml")), "info")),
	} {
		if !strings.Contains(desc, "does not edit a stored") {
			t.Errorf("%s must say the storage limit deletion does not edit a stored snapshot", name)
		}
	}
	activity := loadOpenAPIDocument(t, filepath.Join(root, "activity/api.yml"))
	if _, nullable := mappingValue(mustLookup(t, activity, "components", "schemas", "ActivityPayload", "properties", "titleReadAt"), "nullable"); nullable {
		t.Error("ActivityPayload.titleReadAt is required with a title and must not be nullable")
	}
}
