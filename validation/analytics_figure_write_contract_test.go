package validation

import (
	"bytes"
	"encoding/json"
	"errors"
	"reflect"
	"regexp"
	"slices"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"

	"github.com/meshery/schemas/models/v1beta3/activity"
	"github.com/meshery/schemas/models/v1beta3/activity_reading"
	"github.com/meshery/schemas/models/v1beta3/metric_daily"
	"github.com/meshery/schemas/models/v1beta3/metric_definition"
	"github.com/meshery/schemas/models/v1beta3/metric_rollup"
	"github.com/meshery/schemas/models/v1beta3/metric_subject"
	platformv1beta3 "github.com/meshery/schemas/models/v1beta3/platform"
)

// The write path of the figures the catalog gained for a GitHub repository,
// profile, release and comment, a Hacker News user, a Slack channel, Bluesky
// post views and Instagram (meshery/schemas#1589;
// docs/analytics-history-contract.md, "Which write carries each figure"): the worked
// writes in write_examples.json are valid rows of the typed writes, carry
// every such key, and pass the catalog-key check the writes answer 400 from.

// strictDecode decodes a request row into its generated payload and refuses a
// property the payload does not have, as a server decoding the body does.
func strictDecode(t *testing.T, label string, raw json.RawMessage, into any) {
	t.Helper()
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.DisallowUnknownFields()
	if err := dec.Decode(into); err != nil {
		t.Fatalf("%s does not decode into %T: %v", label, into, err)
	}
}

func visitRow(t *testing.T, label string, schema *openapi3.Schema, raw json.RawMessage) {
	t.Helper()
	var doc any
	if err := json.Unmarshal(raw, &doc); err != nil {
		t.Fatalf("%s is not JSON: %v", label, err)
	}
	if err := schema.VisitJSON(doc); err != nil {
		t.Errorf("%s is not a valid row of its write: %v", label, err)
	}
}

func payloadSchema(t *testing.T, construct, name string) *openapi3.Schema {
	t.Helper()
	ref := mustLoadAPISpec(t, analyticsHistoryRoot+"/"+construct+"/api.yml").Components.Schemas[name]
	if ref == nil || ref.Value == nil {
		t.Fatalf("%s has no %s schema", construct, name)
	}
	return ref.Value
}

// Each example row is a valid request row of the write that carries it, in the
// reference forms the contract fixes, and the rows of one example name the
// subject and activities they belong to.
func TestFigureWriteExamplesAreRowsOfTheTypedWrites(t *testing.T) {
	examples, err := metric_definition.WriteExamples()
	if err != nil {
		t.Fatal(err)
	}
	subjectSchema := payloadSchema(t, "metric_subject", "MetricSubjectPayload")
	dailySchema := payloadSchema(t, "metric_daily", "MetricDailyPayload")
	activitySchema := payloadSchema(t, "activity", "ActivityPayload")
	readingSchema := payloadSchema(t, "activity_reading", "ActivityReadingPayload")

	// The forms of "Subject references" and of the `platformRef` table.
	subjectRef := map[string]*regexp.Regexp{
		"githubRepository": regexp.MustCompile(`^github:repo:[0-9]+$`),
		"slackChannel":     regexp.MustCompile(`^slack:channel:[A-Z0-9]+:[A-Z0-9]+$`),
	}
	platformRef := map[string]*regexp.Regexp{
		"github/release": regexp.MustCompile(`^github:release:[0-9]+:[0-9]+$`),
		"github/comment": regexp.MustCompile(`^github:comment:[0-9]+:[0-9]+$`),
		"instagram/post": regexp.MustCompile(`^instagram:media:[0-9]+$`),
		"bluesky/post":   regexp.MustCompile(`^at://did:[a-z0-9:]+/app\.bsky\.feed\.post/[a-z0-9]+$`),
		"linkedin/post":  regexp.MustCompile(`^urn:li:(activity|share|ugcPost):[0-9]+$`),
	}

	for _, ex := range examples {
		t.Run(ex.Name, func(t *testing.T) {
			visitRow(t, "subject", subjectSchema, ex.Subject)
			var subject metric_subject.MetricSubjectPayload
			strictDecode(t, "subject", ex.Subject, &subject)
			if re := subjectRef[ex.Name]; re != nil && !re.MatchString(subject.ExternalRef) {
				t.Errorf("externalRef %q is not in the form %s", subject.ExternalRef, re)
			}
			for i, raw := range ex.MetricDaily {
				visitRow(t, "daily row", dailySchema, raw)
				var row metric_daily.MetricDailyPayload
				strictDecode(t, "daily row", raw, &row)
				if row.SubjectID.String() != ex.SubjectID {
					t.Errorf("daily row %d names subject %s, want %s", i, row.SubjectID, ex.SubjectID)
				}
			}
			for _, a := range ex.Activities {
				visitRow(t, "activity", activitySchema, a.Activity)
				var act activity.ActivityPayload
				strictDecode(t, "activity", a.Activity, &act)
				if act.SubjectID.String() != ex.SubjectID {
					t.Errorf("activity %s names subject %s, want %s", act.PlatformRef, act.SubjectID, ex.SubjectID)
				}
				// Intent (upsertActivities): a title is written with its source and read time, else 400.
				if hasTitle, hasSource, hasReadAt := act.Title != nil, act.TitleSource != nil, act.TitleReadAt != nil; hasTitle != hasSource || hasTitle != hasReadAt {
					t.Errorf("activity %s carries title=%v titleSource=%v titleReadAt=%v: all three or none", act.PlatformRef, hasTitle, hasSource, hasReadAt)
				}
				form := string(subject.Platform) + "/" + string(act.Kind)
				if re := platformRef[form]; re == nil {
					t.Errorf("activity %s is a %s, a form this test does not know", act.PlatformRef, form)
				} else if !re.MatchString(act.PlatformRef) {
					t.Errorf("platformRef %q is not in the form %s", act.PlatformRef, re)
				}
				// Intent (the LinkedIn schemas goal: a post holds its activity
				// address and its share or ugcPost address in one row): an alias
				// is in the form of a platformRef and never repeats it.
				var aliases []string
				if act.PlatformRefAliases != nil {
					aliases = *act.PlatformRefAliases
				}
				for _, alias := range aliases {
					if alias == act.PlatformRef {
						t.Errorf("alias %q repeats the platformRef", alias)
					}
					if re := platformRef[form]; re != nil && !re.MatchString(alias) {
						t.Errorf("alias %q is not in the form %s", alias, re)
					}
				}
				for i, raw := range a.Readings {
					visitRow(t, "reading", readingSchema, raw)
					var reading activity_reading.ActivityReadingPayload
					strictDecode(t, "reading", raw, &reading)
					if reading.ActivityID.String() != a.ActivityID {
						t.Errorf("reading %d of %s names activity %s, want %s", i, act.PlatformRef, reading.ActivityID, a.ActivityID)
					}
				}
			}
		})
	}
}

// figureKeys is the keys one example writes, sorted.
type figureKeys struct {
	daily, topLists, readings []string
}

// The examples carry exactly the figures the contract's table lists for each
// subject (typed here from docs/analytics-history-contract.md, "The figure
// catalog"), and every row passes the catalog-key check for its subject, so a
// server that calls the check accepts each of these keys. Instagram's and
// Bluesky's rows, and a GitHub comment's reactions, are listed for both
// subject kinds, so the same rows pass for the other kind.
func TestFigureWriteExamplesCarryEveryFigureAndPassTheCatalogCheck(t *testing.T) {
	want := map[string]figureKeys{
		"githubRepository": {
			daily: []string{"clones", "commits", "communityHealth", "contributors", "forks", "forksGained",
				"issuesClosed", "issuesOpened", "openIssues", "openPullRequests", "pullRequestsMerged",
				"pullRequestsOpened", "releaseDownloads", "stars", "starsGained", "uniqueCloners",
				"uniqueVisitors", "visits", "watchers"},
			topLists: []string{"popularPaths", "referrers"},
			readings: []string{"downloads", "reactions"},
		},
		"githubProfile": {
			daily: []string{"commitContributions", "contributions", "issueContributions", "publicRepos",
				"pullRequestContributions", "reviewContributions", "sponsors"},
			readings: []string{"reactions"},
		},
		"hackerNewsUser": {daily: []string{"karma"}},
		"slackChannel":   {daily: []string{"members"}},
		"instagramAccount": {
			daily:    []string{"accountsEngaged", "followers", "reach", "totalInteractions", "views"},
			readings: []string{"bookmarks", "comments", "likes", "reach", "shares", "totalInteractions", "views"},
		},
		"blueskyPost": {readings: []string{"likes", "reposts", "views"}},
		"linkedinPage": {
			daily:    []string{"followers", "impressions", "pageViews", "premiumButtonClicks", "uniqueVisitors"},
			readings: []string{"clicks", "impressions", "likes", "uniqueImpressions"},
		},
		"linkedinProfile": {daily: []string{"clicks", "impressions", "profileViewsFromPosts", "reach", "sends"}},
	}
	bothKinds := map[string]bool{"instagramAccount": true, "blueskyPost": true}

	examples, err := metric_definition.WriteExamples()
	if err != nil {
		t.Fatal(err)
	}
	catalog, err := metric_definition.EmbeddedCatalogIndex()
	if err != nil {
		t.Fatal(err)
	}
	seen := map[string]bool{}
	for _, ex := range examples {
		seen[ex.Name] = true
		t.Run(ex.Name, func(t *testing.T) {
			var subject metric_subject.MetricSubjectPayload
			strictDecode(t, "subject", ex.Subject, &subject)
			kinds := []metric_definition.MetricSubjectKind{subject.Kind}
			if bothKinds[ex.Name] {
				kinds = []metric_definition.MetricSubjectKind{metric_definition.MetricSubjectKindPage, metric_definition.MetricSubjectKindProfile}
			}
			var got figureKeys
			add := func(into *[]string, doc map[string]any) {
				for k := range doc {
					if !slices.Contains(*into, k) {
						*into = append(*into, k)
					}
				}
			}
			for _, raw := range ex.MetricDaily {
				var row metric_daily.MetricDailyPayload
				strictDecode(t, "daily row", raw, &row)
				add(&got.daily, row.Values)
				add(&got.topLists, row.TopLists)
				for _, kind := range kinds {
					if err := row.CheckKeys(catalog, subject.Platform, kind); err != nil {
						t.Errorf("daily row of a %s %s: %v", subject.Platform, kind, err)
					}
				}
			}
			for _, a := range ex.Activities {
				for _, raw := range a.Readings {
					var reading activity_reading.ActivityReadingPayload
					strictDecode(t, "reading", raw, &reading)
					add(&got.readings, reading.Values)
					for _, kind := range kinds {
						if err := reading.CheckKeys(catalog, subject.Platform, kind); err != nil {
							t.Errorf("reading of a %s %s: %v", subject.Platform, kind, err)
						}
					}
				}
			}
			slices.Sort(got.daily)
			slices.Sort(got.topLists)
			slices.Sort(got.readings)
			if w := want[ex.Name]; !reflect.DeepEqual(got, w) {
				t.Errorf("the example writes %+v, want %+v", got, w)
			}
		})
	}
	for name := range want {
		if !seen[name] {
			t.Errorf("no example named %s", name)
		}
	}
}

// Each write's payload checks at its own scope: the daily write and the
// rollup write take `account` keys, the readings write `activity` keys, and
// only the daily write takes a top list. The rows are the repository
// example's, with one key moved to where the catalog does not allow it.
func TestFigureWritePayloadsRefuseAKeyOfAnotherWrite(t *testing.T) {
	examples, err := metric_definition.WriteExamples()
	if err != nil {
		t.Fatal(err)
	}
	catalog, err := metric_definition.EmbeddedCatalogIndex()
	if err != nil {
		t.Fatal(err)
	}
	repo := examples[slices.IndexFunc(examples, func(e metric_definition.WriteExample) bool { return e.Name == "githubRepository" })]
	const platform, kind = platformv1beta3.Platform("github"), metric_definition.MetricSubjectKindPage

	refused := func(t *testing.T, err error) []metric_definition.RefusedKey {
		t.Helper()
		var refusal *metric_definition.KeysRefusedError
		if !errors.As(err, &refusal) {
			t.Fatalf("error = %v, want a *KeysRefusedError", err)
		}
		return refusal.Refused
	}

	t.Run("the daily write refuses a release's downloads", func(t *testing.T) {
		var row metric_daily.MetricDailyPayload
		strictDecode(t, "daily row", repo.MetricDaily[0], &row)
		row.Values["downloads"] = 308
		want := []metric_definition.RefusedKey{{Document: "values", Key: "downloads", Reason: metric_definition.KeyUnlisted}}
		if got := refused(t, row.CheckKeys(catalog, platform, kind)); !reflect.DeepEqual(got, want) {
			t.Errorf("refused = %v, want %v", got, want)
		}
	})
	t.Run("the readings write refuses the repository's stars", func(t *testing.T) {
		var reading activity_reading.ActivityReadingPayload
		strictDecode(t, "reading", repo.Activities[0].Readings[0], &reading)
		reading.Values["stars"] = 12664
		want := []metric_definition.RefusedKey{{Document: "values", Key: "stars", Reason: metric_definition.KeyUnlisted}}
		if got := refused(t, reading.CheckKeys(catalog, platform, kind)); !reflect.DeepEqual(got, want) {
			t.Errorf("refused = %v, want %v", got, want)
		}
	})
	t.Run("the rollup write takes the day's numbers and refuses a top list", func(t *testing.T) {
		var row metric_daily.MetricDailyPayload
		strictDecode(t, "daily row", repo.MetricDaily[0], &row)
		rollup := metric_rollup.MetricRollupPayload{Values: row.Values}
		if err := rollup.CheckKeys(catalog, platform, kind); err != nil {
			t.Fatalf("a rollup of the day's numbers is refused: %v", err)
		}
		rollup.Values["referrers"] = 9054
		want := []metric_definition.RefusedKey{{Document: "values", Key: "referrers", Reason: metric_definition.KeyNotANumber}}
		if got := refused(t, rollup.CheckKeys(catalog, platform, kind)); !reflect.DeepEqual(got, want) {
			t.Errorf("refused = %v, want %v", got, want)
		}
	})
}

// Intent (the LinkedIn schemas goal): one generic optional place on an
// activity for other addresses of the same post, found by either. It is on the
// stored row and on the write, never required, and names no platform.
func TestActivityPlatformRefAliases(t *testing.T) {
	for _, c := range []struct{ construct, schema string }{
		{"activity", "Activity"},
		{"activity", "ActivityPayload"},
	} {
		s := payloadSchema(t, c.construct, c.schema)
		prop := s.Properties["platformRefAliases"]
		if prop == nil || prop.Value == nil {
			t.Errorf("%s has no platformRefAliases", c.schema)
			continue
		}
		if !prop.Value.Type.Is("array") || !prop.Value.UniqueItems {
			t.Errorf("%s platformRefAliases must be an array with unique items", c.schema)
		}
		if slices.Contains(s.Required, "platformRefAliases") {
			t.Errorf("%s requires platformRefAliases; it is optional", c.schema)
		}
	}
	filter := mustLoadAPISpec(t, analyticsHistoryRoot+"/activity/api.yml").Components.Parameters["platformRef"]
	if filter == nil || !strings.Contains(filter.Value.Description, "`platformRefAliases`") {
		t.Error("the platformRef filter must say it matches an alias")
	}
}
