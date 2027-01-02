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
			[]string{"names the grants the connection named by `connectionId` holds", "the server requests `posting`, which the posting application issues", "a reconnect that names no grants never asks for figures first", "cannot request them", "`r_basicprofile`"},
		},
		"start refuses an unstorable figures request before the redirect": {
			[]string{"paths", "/api/integrations/linkedin/authorize", "get"},
			[]string{"names no connection, or names one that holds no credential that carries a `memberEmailDigest` (a posting sign-in records one, and a Community Management sign-in keeps it)", "is refused before any redirect to LinkedIn with `linkedinError=account-identity`"},
		},
		"callback revokes the replaced token and flags a lost grant": {
			[]string{"paths", "/api/integrations/linkedin/callback", "get"},
			[]string{"asks the replaced credential's LinkedIn application to revoke its access token", "a grant the connection held before is not among those the new credential holds", "`grant-missing`"},
		},
		"registration refuses bad grants and removes the placeholder": {
			[]string{"paths", "/api/integrations/connections", "post"},
			[]string{"names anything but a `LinkedInGrant` is refused with a `400`", "the placeholder is removed", "and that names no connection, or one holding no credential that carries a `memberEmailDigest`", "the grants the connection `metadata.connectionId` names holds", "when it holds none, `posting`, as `startLinkedInAuthorization` does"},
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
		"two rows of one `subjectId` that share a `platformRef` or an address in `platformRefAliases`, or one row's `platformRef` that is an address in another's `platformRefAliases`; a row naming `platformRef` A and another naming an alias B, where A and B are addresses of one stored row, also name that row twice;",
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
