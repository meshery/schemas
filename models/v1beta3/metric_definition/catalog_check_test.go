package metric_definition

import (
	"errors"
	"reflect"
	"testing"

	platformv1beta3 "github.com/meshery/schemas/models/v1beta3/platform"
)

// Intent (meshery/schemas#1589, and the write operations' own words: "A key
// the catalog does not list for the subject's platform and kind ... answers
// 400, as does a topLists key that is not a topList figure or a values key
// that is not a number figure"): one check a server calls on every typed
// write. The catalog is the embedded one, so every key below is a real row or
// really absent.
func TestCheckKeysAgainstTheEmbeddedCatalog(t *testing.T) {
	catalog, err := EmbeddedCatalogIndex()
	if err != nil {
		t.Fatal(err)
	}
	const (
		account, activity = MetricDefinitionScopeAccount, MetricDefinitionScopeActivity
		page, profile     = MetricSubjectKindPage, MetricSubjectKindProfile
	)
	list := map[string]any{"windowStart": "2026-12-09", "windowEnd": "2026-12-22", "entries": []any{}}
	cases := []struct {
		name     string
		platform platformv1beta3.Platform
		kind     MetricSubjectKind
		scope    MetricDefinitionScope
		values   map[string]any
		topLists map[string]any
		want     []RefusedKey
	}{
		{"a repository's listed figures and top list pass", "github", page, account,
			map[string]any{"stars": 12664, "visits": 4360}, map[string]any{"referrers": list}, nil},
		{"a release's downloads pass at activity scope", "github", page, activity,
			map[string]any{"downloads": 308}, nil, nil},
		// Intent (the LinkedIn schemas goal): the four rows LinkedIn lacked sit at
		// the subject and scope the platform reports them at, and nowhere else.
		{"a LinkedIn page's new account figures pass", "linkedin", page, account,
			map[string]any{"pageViews": 143, "uniqueVisitors": 97, "premiumButtonClicks": 6}, nil, nil},
		{"a member's profile views from posts pass", "linkedin", profile, account,
			map[string]any{"profileViewsFromPosts": 12}, nil, nil},
		{"a post's unique impressions pass for a page's activity", "linkedin", page, activity,
			map[string]any{"uniqueImpressions": 1312}, nil, nil},
		{"page views are refused on a profile", "linkedin", profile, account,
			map[string]any{"pageViews": 1, "profileViewsFromPosts": 2}, nil,
			[]RefusedKey{{DocumentValues, "pageViews", KeyUnlisted}}},
		{"profile views from posts are refused on a page", "linkedin", page, account,
			map[string]any{"pageViews": 1, "profileViewsFromPosts": 2}, nil,
			[]RefusedKey{{DocumentValues, "profileViewsFromPosts", KeyUnlisted}}},
		{"a member's sends and link clicks pass", "linkedin", profile, account,
			map[string]any{"sends": 3, "clicks": 41}, nil, nil},
		{"sends are refused on a LinkedIn page", "linkedin", page, account,
			map[string]any{"sends": 3}, nil,
			[]RefusedKey{{DocumentValues, "sends", KeyUnlisted}}},
		{"page views are refused at activity scope", "linkedin", page, activity,
			map[string]any{"pageViews": 1}, nil,
			[]RefusedKey{{DocumentValues, "pageViews", KeyUnlisted}}},
		{"a key no row lists is refused and the listed key beside it is not", "github", page, account,
			map[string]any{"stars": 12664, "starz": 1}, nil,
			[]RefusedKey{{DocumentValues, "starz", KeyUnlisted}}},
		{"a key listed only for another platform is refused", "hn", profile, account,
			map[string]any{"karma": 1482, "stars": 5}, nil,
			[]RefusedKey{{DocumentValues, "stars", KeyUnlisted}}},
		{"a key listed only for the other subject kind is refused", "github", profile, account,
			map[string]any{"stars": 5}, nil,
			[]RefusedKey{{DocumentValues, "stars", KeyUnlisted}}},
		{"an activity key on an account write is refused", "github", page, account,
			map[string]any{"downloads": 308}, nil,
			[]RefusedKey{{DocumentValues, "downloads", KeyUnlisted}}},
		{"an account key on an activity write is refused", "github", page, activity,
			map[string]any{"stars": 12664}, nil,
			[]RefusedKey{{DocumentValues, "stars", KeyUnlisted}}},
		{"a top list key in values is refused", "github", page, account,
			map[string]any{"referrers": 3}, nil,
			[]RefusedKey{{DocumentValues, "referrers", KeyNotANumber}}},
		{"a number key in topLists is refused", "github", page, account,
			nil, map[string]any{"stars": list},
			[]RefusedKey{{DocumentTopLists, "stars", KeyNotATopList}}},
		{"every refused key is named, values first, then by key", "github", page, account,
			map[string]any{"zeta": 1, "alpha": 1, "stars": 1}, map[string]any{"topSites": list, "forks": list},
			[]RefusedKey{
				{DocumentValues, "alpha", KeyUnlisted},
				{DocumentValues, "zeta", KeyUnlisted},
				{DocumentTopLists, "forks", KeyNotATopList},
				{DocumentTopLists, "topSites", KeyUnlisted},
			}},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			err := catalog.CheckKeys(c.platform, c.kind, c.scope, c.values, c.topLists)
			if c.want == nil {
				if err != nil {
					t.Fatalf("refused: %v", err)
				}
				return
			}
			var refusal *KeysRefusedError
			if !errors.As(err, &refusal) {
				t.Fatalf("error = %v, want a *KeysRefusedError", err)
			}
			if !reflect.DeepEqual(refusal.Refused, c.want) {
				t.Errorf("refused = %v, want %v", refusal.Refused, c.want)
			}
			if refusal.Platform != c.platform || refusal.SubjectKind != c.kind || refusal.Scope != c.scope {
				t.Errorf("refusal is for %s %s %s, want %s %s %s", refusal.Platform, refusal.SubjectKind, refusal.Scope, c.platform, c.kind, c.scope)
			}
		})
	}
}

// The refusal's message is what a server sends as the 400's text, so a
// caller reads which key to drop and where it sat.
func TestKeysRefusedErrorNamesEachKey(t *testing.T) {
	err := &KeysRefusedError{Platform: "github", SubjectKind: MetricSubjectKindPage, Scope: MetricDefinitionScopeAccount, Refused: []RefusedKey{
		{DocumentValues, "referrers", KeyNotANumber},
		{DocumentValues, "starz", KeyUnlisted},
		{DocumentTopLists, "stars", KeyNotATopList},
	}}
	const want = "figure keys refused for a github page at scope account: " +
		"values.referrers is a top list, not a number; " +
		"values.starz is not a catalog key; " +
		"topLists.stars is a number, not a top list"
	if got := err.Error(); got != want {
		t.Errorf("message = %q, want %q", got, want)
	}
}

// A store may index the rows it reads back from metric_definitions instead of
// the embedded catalog. A stored row with no shape is a number, as the
// contract says of a catalog row without `shape`.
func TestNewCatalogIndexTreatsARowWithoutShapeAsANumber(t *testing.T) {
	topList := MetricShapeTopList
	catalog := NewCatalogIndex([]MetricDefinition{
		{Platform: "github", SubjectKind: MetricSubjectKindPage, Scope: MetricDefinitionScopeAccount, Key: "stars"},
		{Platform: "github", SubjectKind: MetricSubjectKindPage, Scope: MetricDefinitionScopeAccount, Key: "referrers", Shape: &topList},
	})
	if err := catalog.CheckKeys("github", MetricSubjectKindPage, MetricDefinitionScopeAccount, map[string]any{"stars": 1}, map[string]any{"referrers": map[string]any{}}); err != nil {
		t.Errorf("the indexed rows are refused: %v", err)
	}
	var refusal *KeysRefusedError
	err := catalog.CheckKeys("github", MetricSubjectKindPage, MetricDefinitionScopeAccount, map[string]any{"visits": 1}, map[string]any{"stars": map[string]any{}})
	if !errors.As(err, &refusal) {
		t.Fatalf("error = %v, want a *KeysRefusedError", err)
	}
	want := []RefusedKey{{DocumentValues, "visits", KeyUnlisted}, {DocumentTopLists, "stars", KeyNotATopList}}
	if !reflect.DeepEqual(refusal.Refused, want) {
		t.Errorf("refused = %v, want %v", refusal.Refused, want)
	}
}
