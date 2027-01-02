package validation

import (
	"encoding/json"
	"fmt"
	"os"
	"path"
	"path/filepath"
	"reflect"
	"sort"
	"strings"
	"testing"
)

// Record-value constructs name the shape of a value a generic store keeps as
// sent: a ledger entry's value or an event's metadata. The store owns the
// envelope (its id and timestamps), so the row itself has nothing
// server-generated, and the entity and its Payload must carry the same
// contract (docs/schema-authoring-reference.md, "Record-value constructs have
// no server-generated fields"). Both are restated by hand, so this pins them
// together. A construct in this class may declare typed reads over its store;
// writes stay with the store's own routes.
var recordValueConstructs = []struct{ dir, entity string }{
	{"schemas/constructs/v1beta3/activity_metrics", "ActivityMetrics"},
	{"schemas/constructs/v1beta3/analytics_history", "AnalyticsHistory"},
	{"schemas/constructs/v1beta3/content_metrics", "ContentMetrics"},
	{"schemas/constructs/v1beta3/follower_demographics", "FollowerDemographics"},
	{"schemas/constructs/v1beta3/follower_metrics", "FollowerMetrics"},
	{"schemas/constructs/v1beta3/run_record", "RunRecord"},
}

// eventMetadataSchema returns a component schema, following a ./file $ref
// relative to the construct directory.
func eventMetadataSchema(t *testing.T, dir, name string) map[string]any {
	t.Helper()
	schema, ok := mustLookup(t, loadYAMLMap(t, path.Join(dir, "api.yml")), "components", "schemas", name).(map[string]any)
	if !ok {
		t.Fatalf("%s/api.yml: %s is not a mapping", dir, name)
	}
	if ref, ok := schema["$ref"].(string); ok {
		if !strings.HasPrefix(ref, "./") {
			t.Fatalf("%s/api.yml: %s $ref %q is not a ./file reference", dir, name, ref)
		}
		return loadYAMLMap(t, path.Join(dir, strings.TrimPrefix(ref, "./")))
	}
	return schema
}

func eventMetadataProperties(t *testing.T, label string, schema map[string]any) map[string]any {
	t.Helper()
	props, ok := schema["properties"].(map[string]any)
	if !ok {
		t.Fatalf("%s has no properties mapping", label)
	}
	return props
}

func eventMetadataRequired(t *testing.T, label string, schema map[string]any) []string {
	t.Helper()
	raw, _ := schema["required"].([]any)
	out := make([]string, 0, len(raw))
	for _, item := range raw {
		name, ok := item.(string)
		if !ok {
			t.Fatalf("%s required holds %T, want strings", label, item)
		}
		out = append(out, name)
	}
	sort.Strings(out)
	return out
}

// TestRecordValuePayloadMatchesEntity pins each Payload to its entity:
// the same properties, the same required list, and the same Go field name
// per property, so a producer can always send what a reader decodes.
func TestRecordValuePayloadMatchesEntity(t *testing.T) {
	for _, c := range recordValueConstructs {
		t.Run(c.entity, func(t *testing.T) {
			entity := eventMetadataSchema(t, c.dir, c.entity)
			payload := eventMetadataSchema(t, c.dir, c.entity+"Payload")
			entityProps := eventMetadataProperties(t, c.entity, entity)
			payloadProps := eventMetadataProperties(t, c.entity+"Payload", payload)

			if got, want := sortedKeys(payloadProps), sortedKeys(entityProps); !reflect.DeepEqual(got, want) {
				t.Errorf("%sPayload properties = %v, want the entity's %v", c.entity, got, want)
			}
			if got, want := eventMetadataRequired(t, c.entity+"Payload", payload), eventMetadataRequired(t, c.entity, entity); !reflect.DeepEqual(got, want) {
				t.Errorf("%sPayload required = %v, want the entity's %v", c.entity, got, want)
			}
			for name, raw := range entityProps {
				entityProp, _ := raw.(map[string]any)
				payloadProp, _ := payloadProps[name].(map[string]any)
				if entityProp["x-go-name"] != payloadProp["x-go-name"] {
					t.Errorf("%s.%s x-go-name: entity %v, payload %v - the two Go structs would spell the field differently", c.entity, name, entityProp["x-go-name"], payloadProp["x-go-name"])
				}
				// A producer checks a row against the Payload and a reader checks the
				// stored row against the entity, so a bound that one carries and the other
				// lacks lets a row be written that can never be read back (or refuses
				// a row a reader would accept).
				for _, bound := range []string{"type", "nullable", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum"} {
					if !reflect.DeepEqual(entityProp[bound], payloadProp[bound]) {
						t.Errorf("%s.%s %s: entity %v, payload %v - a row one accepts the other refuses", c.entity, name, bound, entityProp[bound], payloadProp[bound])
					}
				}
			}
		})
	}
}

func eventMetadataTemplate(t *testing.T, dir string) map[string]any {
	t.Helper()
	raw, err := os.ReadFile(filepath.Join(repoRootDir(t), dir, "templates", path.Base(dir)+"_template.json"))
	if err != nil {
		t.Fatalf("read template: %v", err)
	}
	var tmpl map[string]any
	if err := json.Unmarshal(raw, &tmpl); err != nil {
		t.Fatalf("parse template: %v", err)
	}
	return tmpl
}

// TestRecordValueNetFiguresAcceptNegatives validates rows against each
// entity and Payload. LinkedIn nets reversals into the organic figures, and so
// into the totals and rates built from them; sponsored and auto-invited
// figures, impressions and clicks are never negative.
func TestRecordValueNetFiguresAcceptNegatives(t *testing.T) {
	cases := []struct {
		dir, entity      string
		net, nonNegative []string
	}{
		{
			dir:         "schemas/constructs/v1beta3/analytics_history",
			entity:      "AnalyticsHistory",
			net:         []string{"new30d"},
			nonNegative: []string{"followers", "following", "impressions", "reactions"},
		},
		{
			dir:         "schemas/constructs/v1beta3/follower_metrics",
			entity:      "FollowerMetrics",
			net:         []string{"newOrganic", "newTotal"},
			nonNegative: []string{"newSponsored", "newAutoInvited"},
		},
		{
			dir:    "schemas/constructs/v1beta3/content_metrics",
			entity: "ContentMetrics",
			net: []string{
				"reactionsOrganic", "reactions", "commentsOrganic", "comments",
				"repostsOrganic", "reposts", "engagementRateOrganic", "engagementRate",
			},
			nonNegative: []string{
				"impressionsOrganic", "impressionsSponsored", "impressions", "uniqueImpressions",
				"clicksOrganic", "clicksSponsored", "clicks",
				"reactionsSponsored", "commentsSponsored", "repostsSponsored", "engagementRateSponsored",
			},
		},
	}
	for _, c := range cases {
		doc := loadSpec(t, path.Join(c.dir, "api.yml"))
		for _, name := range []string{c.entity, c.entity + "Payload"} {
			t.Run(name, func(t *testing.T) {
				schema := schemaOf(t, doc, name)
				row := eventMetadataTemplate(t, c.dir)
				if err := schema.VisitJSON(row); err != nil {
					t.Fatalf("template row does not validate: %v", err)
				}
				check := func(field string, value float64, wantErr bool) {
					row[field] = value
					if err := schema.VisitJSON(row); (err != nil) != wantErr {
						t.Errorf("%s = %v: error = %v, wantErr %v", field, value, err, wantErr)
					}
					row[field] = nil
				}
				for _, field := range c.net {
					check(field, -1, false)
				}
				for _, field := range c.nonNegative {
					check(field, 1, false)
					check(field, -1, true)
				}
			})
		}
	}
}

// TestRecordValueTemplateUsesNullForNullable pins each template to its
// entity: exactly the entity's properties, and null for every nullable one,
// because the constructs define a blank source cell as null, never 0 or "".
func TestRecordValueTemplateUsesNullForNullable(t *testing.T) {
	for _, c := range recordValueConstructs {
		t.Run(c.entity, func(t *testing.T) {
			props := eventMetadataProperties(t, c.entity, eventMetadataSchema(t, c.dir, c.entity))
			tmpl := eventMetadataTemplate(t, c.dir)
			if got, want := sortedKeys(tmpl), sortedKeys(props); !reflect.DeepEqual(got, want) {
				t.Errorf("template keys = %v, want the entity's %v", got, want)
			}
			for key, value := range tmpl {
				prop, _ := props[key].(map[string]any)
				if prop["nullable"] == true && value != nil {
					t.Errorf("template %s = %v, want null: the property is nullable and its zero value would read as a measurement", key, value)
				}
			}
		})
	}
}

// TestActivityMetricsFiguresMatchActivityResult pins the per-activity figure
// set: ActivityResult.reception.metrics (activity_result's ActivityMetrics)
// is built from activity_metrics rows, so every figure declared there must be
// a row field, and vice versa.
func TestActivityMetricsFiguresMatchActivityResult(t *testing.T) {
	figures, ok := mustLookup(t, loadYAMLMap(t, "schemas/constructs/v1beta3/activity_result/api.yml"),
		"components", "schemas", "ActivityMetrics", "properties").(map[string]any)
	if !ok {
		t.Fatal("activity_result ActivityMetrics has no properties mapping")
	}
	row := eventMetadataProperties(t, "ActivityMetrics", eventMetadataSchema(t, "schemas/constructs/v1beta3/activity_metrics", "ActivityMetrics"))
	// A row's figures are its numeric fields; contentRow is a reference, not a figure.
	var rowFigures []string
	for name, raw := range row {
		prop, _ := raw.(map[string]any)
		if (prop["type"] == "integer" || prop["type"] == "number") && name != "contentRow" {
			rowFigures = append(rowFigures, name)
		}
	}
	sort.Strings(rowFigures)
	if got, want := rowFigures, sortedKeys(figures); !reflect.DeepEqual(got, want) {
		t.Errorf("activity_metrics figures = %v, want activity_result's ActivityMetrics figures %v", got, want)
	}
}

// TestActivityResultNewFiguresHaveLowerBound pins minimum: 0 on the four
// engagement figures added to activity_result's ActivityMetrics, so the
// advisory schema gate (rule 39, numeric bounds) stays clean.
func TestActivityResultNewFiguresHaveLowerBound(t *testing.T) {
	figures, ok := mustLookup(t, loadYAMLMap(t, "schemas/constructs/v1beta3/activity_result/api.yml"),
		"components", "schemas", "ActivityMetrics", "properties").(map[string]any)
	if !ok {
		t.Fatal("activity_result ActivityMetrics has no properties mapping")
	}
	for _, fig := range []string{"replies", "quotes", "bookmarks", "shares"} {
		prop, ok := figures[fig].(map[string]any)
		if !ok {
			t.Fatalf("activity_result ActivityMetrics missing figure %q", fig)
		}
		if fmt.Sprint(prop["minimum"]) != "0" {
			t.Errorf("activity_result ActivityMetrics.%s minimum = %v, want 0", fig, prop["minimum"])
		}
	}
}

// TestActivityMetricsExtensionContract verifies that v1beta3/activity_metrics
// supports intraday readAt timestamps, source enum values (export, api, page),
// nullable replies/quotes/bookmarks/shares figures, and remains backwards
// compatible with stored rows that omit the new fields.
func TestActivityMetricsExtensionContract(t *testing.T) {
	doc := loadSpec(t, "schemas/constructs/v1beta3/activity_metrics/api.yml")
	newOptional := []string{"readAt", "source", "replies", "quotes", "bookmarks", "shares"}
	newFigures := []string{"replies", "quotes", "bookmarks", "shares"}

	for _, name := range []string{"ActivityMetrics", "ActivityMetricsPayload"} {
		t.Run(name, func(t *testing.T) {
			raw := eventMetadataSchema(t, "schemas/constructs/v1beta3/activity_metrics", name)
			props := eventMetadataProperties(t, name, raw)
			req := eventMetadataRequired(t, name, raw)
			reqSet := make(map[string]bool, len(req))
			for _, r := range req {
				reqSet[r] = true
			}

			for _, field := range newOptional {
				if _, ok := props[field]; !ok {
					t.Fatalf("%s missing property %q", name, field)
				}
				if reqSet[field] {
					t.Errorf("%s.%s must be optional for backwards compatibility", name, field)
				}
			}

			readAtProp, _ := props["readAt"].(map[string]any)
			if readAtProp["type"] != "string" || readAtProp["format"] != "date-time" || readAtProp["nullable"] != true {
				t.Errorf("%s.readAt = %v, want type=string format=date-time nullable=true", name, readAtProp)
			}

			sourceProp, _ := props["source"].(map[string]any)
			if sourceProp["type"] != "string" || sourceProp["nullable"] != true {
				t.Errorf("%s.source = %v, want type=string nullable=true", name, sourceProp)
			}
			var gotEnum []string
			if rawEnum, ok := sourceProp["enum"].([]any); ok {
				for _, v := range rawEnum {
					if s, ok := v.(string); ok {
						gotEnum = append(gotEnum, s)
					}
				}
			}
			wantEnum := []string{"export", "api", "page"}
			if !reflect.DeepEqual(gotEnum, wantEnum) {
				t.Errorf("%s.source enum = %v, want %v", name, gotEnum, wantEnum)
			}

			actRefProp, _ := props["activityRef"].(map[string]any)
			actRefDesc, _ := actRefProp["description"].(string)
			if !strings.Contains(actRefDesc, "youtube:video:<id>") {
				t.Errorf("%s.activityRef description must document youtube:video:<id> normalization", name)
			}

			schema := schemaOf(t, doc, name)

			// Backwards-compatible legacy row omitting all new optional fields.
			legacy := map[string]any{
				"organizationId": "00000000-0000-0000-0000-000000000000",
				"platform":       "linkedin",
				"activityRef":    "urn:li:activity:12345",
				"readingDate":    "2026-12-21",
				"subject":        "Meshery",
				"link":           "https://www.linkedin.com/feed/update/urn:li:activity:12345",
				"matched":        true,
				"sourceFile":     "export.xls",
			}
			if err := schema.VisitJSON(legacy); err != nil {
				t.Errorf("legacy row without new optional fields failed validation: %v", err)
			}

			// Extended row with readAt, valid source enum values, and zero/null figures.
			row := eventMetadataTemplate(t, "schemas/constructs/v1beta3/activity_metrics")
			if err := schema.VisitJSON(row); err != nil {
				t.Fatalf("template row failed validation: %v", err)
			}
			row["readAt"] = "2026-12-21T14:30:00Z"
			for _, src := range wantEnum {
				row["source"] = src
				if err := schema.VisitJSON(row); err != nil {
					t.Errorf("source=%q failed validation: %v", src, err)
				}
			}
			row["source"] = "invalid-source"
			if err := schema.VisitJSON(row); err == nil {
				t.Errorf("invalid source accepted, want validation error")
			}
			row["source"] = nil

			for _, fig := range newFigures {
				row[fig] = 0
				if err := schema.VisitJSON(row); err != nil {
					t.Errorf("%s=0 failed validation: %v", fig, err)
				}
				row[fig] = -1
				if err := schema.VisitJSON(row); err == nil {
					t.Errorf("%s=-1 accepted, want validation error", fig)
				}
				row[fig] = nil
			}
		})
	}
}
