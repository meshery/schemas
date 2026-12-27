package validation

import (
	"path/filepath"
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
			[]string{"names the grants the connection named by `connectionId` holds", "`posting` when it holds none"},
		},
		"callback revokes the replaced token and flags a lost grant": {
			[]string{"paths", "/api/integrations/linkedin/callback", "get"},
			[]string{"asks the replaced credential's LinkedIn application to revoke its access token", "a grant the connection held before is not among those the new credential holds", "`grant-missing`"},
		},
		"registration refuses bad grants and removes the placeholder": {
			[]string{"paths", "/api/integrations/connections", "post"},
			[]string{"names anything but a `LinkedInGrant` is refused with a `400`", "the placeholder is removed", "the grants the connection `metadata.connectionId` names holds"},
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
}

func TestStorageLimitNamesTheComparedTimestamps(t *testing.T) {
	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), analyticsHistoryRoot, "metric_definition/api.yml"))
	got := flatDescription(mustLookup(t, doc, "components", "schemas", "StorageLimit"))
	for _, p := range []string{"compares a row's `readAt` with `Cutoff(now)`", "`updatedAt`", "at least once per `unit`"} {
		if !strings.Contains(got, p) {
			t.Errorf("StorageLimit description lacks %q", p)
		}
	}
}
