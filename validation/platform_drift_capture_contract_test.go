package validation

import (
	"encoding/json"
	"maps"
	"reflect"
	"slices"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"

	"github.com/meshery/schemas/models/v1beta1/support"
)

// PlatformDriftCapture is the drift.json member of a platform-drift support
// package. The Blowhorn engine writes it and Cloud is to check it against this
// schema, so this schema must match the engine's own schema (Blowhorn's
// schemas/components/schemas/files/PlatformDriftCapture.yaml) field for field.
// Cloud's hand-written check reads actionStage, outcome, client.version and
// page.httpStatus instead, and refuses every package the engine sends.
// The expected lists below are typed from the engine's schema.
// Two limits go beyond the engine's schema, asked for in review of
// meshery/schemas#1713: capturedAt is format date-time, and seven counts have
// a maximum so that a count the schema accepts fits the generated Go int.

// engineCapture is drift.json as the engine's capture_page writes it for a
// Reddit post whose Post button's first rung missed (the engine's own
// capture_page_validates_against_dist_schema fixture).
const engineCapture = `{
  "schema": "blowhorn.platform-drift/v1",
  "fingerprint": "3b1f0c6e9a2d4f8b7c5e1a0d9f3b2c4e6a8d0f1b3c5e7a9d2f4b6c8e0a1d3f5b",
  "capturedAt": "2026-12-30T17:42:08.311Z",
  "platform": "reddit",
  "command": "post",
  "action": "post_submit",
  "cause": "clicked_unread",
  "selectorFileSha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  "engineVersion": "3.0.6",
  "extensionVersion": "3.0.6",
  "browserMajor": 131,
  "driver": "extension",
  "os": "linux",
  "page": {
    "urlBefore": "https://www.reddit.com/r/rust/submit/",
    "urlAfter": "https://www.reddit.com/r/rust/s/AbCd12345678",
    "urlAfterPath": "/r/<sub>/s/<id>",
    "title": "Reddit",
    "navigationStatus": 200,
    "redirectChain": [
      "https://www.reddit.com/r/rust/submit/",
      "https://www.reddit.com/r/rust/s/AbCd12345678"
    ]
  },
  "ladderTrace": [
    {
      "elementId": "reddit.submit.post_button",
      "elementName": "Post button",
      "totalRungs": 3,
      "fellBack": false,
      "misses": [
        {
          "position": 1,
          "strategyKind": "role",
          "description": "role=button[name='Post']",
          "missKind": "absent",
          "failedGuards": []
        },
        {
          "position": 2,
          "strategyKind": "testid",
          "description": "[data-testid='submit-post']",
          "missKind": "guarded",
          "matched": 2,
          "checked": 2,
          "failedGuards": ["2 not visible"]
        }
      ]
    }
  ],
  "domSnapshot": {
    "file": "dom-snapshot.html",
    "bytes": 18244,
    "rawBytes": 402113,
    "htmlSha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "truncated": false,
    "scrubRules": "strict-drift/v1",
    "replacedCount": 14
  }
}`

// driftCountMax is the maximum typed from the review's ask for a bound every
// decoder's integer holds: the largest 32-bit signed value.
const driftCountMax = 2147483647

// driftCounts names the seven bounded counts and where each sits in a capture.
var driftCounts = []struct {
	name string
	set  func(v map[string]any, n float64)
}{
	{"domSnapshot.rawBytes", func(v map[string]any, n float64) { v["domSnapshot"].(map[string]any)["rawBytes"] = n }},
	{"domSnapshot.replacedCount", func(v map[string]any, n float64) { v["domSnapshot"].(map[string]any)["replacedCount"] = n }},
	{"ladderTrace.matchedRung", func(v map[string]any, n float64) { driftTrace(v)["matchedRung"] = n }},
	{"ladderTrace.totalRungs", func(v map[string]any, n float64) { driftTrace(v)["totalRungs"] = n }},
	{"misses.position", func(v map[string]any, n float64) { driftMiss(v)["position"] = n }},
	{"misses.matched", func(v map[string]any, n float64) { driftMiss(v)["matched"] = n }},
	{"misses.checked", func(v map[string]any, n float64) { driftMiss(v)["checked"] = n }},
}

func driftTrace(v map[string]any) map[string]any {
	return v["ladderTrace"].([]any)[0].(map[string]any)
}

func driftMiss(v map[string]any) map[string]any {
	return driftTrace(v)["misses"].([]any)[0].(map[string]any)
}

func driftSchema(t *testing.T) *openapi3.Schema {
	t.Helper()
	return schemaOf(t, loadSpec(t, supportSpecPath), "PlatformDriftCapture")
}

func engineCaptureMap(t *testing.T) map[string]any {
	t.Helper()
	var v map[string]any
	if err := json.Unmarshal([]byte(engineCapture), &v); err != nil {
		t.Fatalf("engineCapture is not JSON: %v", err)
	}
	return v
}

func TestPlatformDriftCaptureMatchesEngineSchema(t *testing.T) {
	root := driftSchema(t)
	page := property(t, root, "page")
	trace := property(t, root, "ladderTrace").Items.Value
	miss := property(t, trace, "misses").Items.Value
	snap := property(t, root, "domSnapshot")

	objects := []struct {
		name     string
		schema   *openapi3.Schema
		props    []string
		required []string
	}{
		{"PlatformDriftCapture", root,
			[]string{"schema", "fingerprint", "capturedAt", "platform", "command", "action", "cause",
				"selectorFileSha256", "engineVersion", "extensionVersion", "browserMajor", "driver",
				"os", "page", "ladderTrace", "domSnapshot"},
			[]string{"schema", "fingerprint", "capturedAt", "platform", "action", "cause",
				"selectorFileSha256", "engineVersion", "page", "ladderTrace"}},
		{"page", page,
			[]string{"urlBefore", "urlAfter", "urlAfterPath", "title", "navigationStatus", "redirectChain"},
			[]string{"redirectChain"}},
		{"ladderTrace[]", trace,
			[]string{"elementId", "elementName", "matchedRung", "totalRungs", "fellBack", "misses"},
			[]string{"elementId", "fellBack", "misses"}},
		{"misses[]", miss,
			[]string{"position", "strategyKind", "description", "missKind", "matched", "checked", "failedGuards", "reason"},
			[]string{"position", "strategyKind", "description", "missKind", "failedGuards"}},
		{"domSnapshot", snap,
			[]string{"file", "bytes", "rawBytes", "htmlSha256", "truncated", "scrubRules", "replacedCount"},
			[]string{"file", "bytes", "truncated", "scrubRules"}},
	}
	for _, o := range objects {
		if got, want := slices.Sorted(maps.Keys(o.schema.Properties)), sortedStrings(o.props); strings.Join(got, ",") != strings.Join(want, ",") {
			t.Errorf("%s properties = %v, want %v", o.name, got, want)
		}
		if got, want := sortedStrings(o.schema.Required), sortedStrings(o.required); strings.Join(got, ",") != strings.Join(want, ",") {
			t.Errorf("%s required = %v, want %v", o.name, got, want)
		}
		if o.schema.AdditionalProperties.Has == nil || *o.schema.AdditionalProperties.Has {
			t.Errorf("%s must be closed (additionalProperties: false)", o.name)
		}
	}

	enums := []struct {
		name   string
		schema *openapi3.Schema
		want   []string
	}{
		{"schema", property(t, root, "schema"), []string{"blowhorn.platform-drift/v1"}},
		{"action", property(t, root, "action"), []string{"login_check", "navigate", "compose", "submit", "post_submit", "read_back", "read", "other"}},
		{"cause", property(t, root, "cause"), []string{"clicked_unread", "locator_miss", "ambiguous_locator", "unexpected_url", "read_back_miss", "login_wall", "other"}},
		{"driver", property(t, root, "driver"), []string{"extension", "cdp", "unknown"}},
		{"missKind", property(t, miss, "missKind"), []string{"absent", "guarded", "unreadable"}},
		{"domSnapshot.file", property(t, snap, "file"), []string{"dom-snapshot.html"}},
	}
	for _, e := range enums {
		if got := runnerEnumStrings(e.schema); strings.Join(got, ",") != strings.Join(e.want, ",") {
			t.Errorf("%s enum = %v, want %v", e.name, got, e.want)
		}
	}
}

func TestPlatformDriftCaptureAcceptsEngineCaptures(t *testing.T) {
	schema := driftSchema(t)
	// Each variant is a value the engine's schema allows and Cloud's old
	// hand-written check refused.
	cases := []struct {
		name   string
		mutate func(v map[string]any)
	}{
		{"as the engine writes it", func(map[string]any) {}},
		{"action other", func(v map[string]any) { v["action"] = "other" }},
		{"cause ambiguous_locator", func(v map[string]any) { v["cause"] = "ambiguous_locator" }},
		{"cause other", func(v map[string]any) { v["cause"] = "other" }},
		{"driver unknown", func(v map[string]any) { v["driver"] = "unknown" }},
		{"selector file unavailable", func(v map[string]any) { v["selectorFileSha256"] = "unavailable" }},
		{"title of 512 characters", func(v map[string]any) { v["page"].(map[string]any)["title"] = strings.Repeat("t", 512) }},
		{"no command and no page URLs", func(v map[string]any) {
			delete(v, "command")
			p := v["page"].(map[string]any)
			delete(p, "urlBefore")
			delete(p, "urlAfter")
		}},
		{"only the required fields", func(v map[string]any) {
			for _, k := range []string{"command", "extensionVersion", "browserMajor", "driver", "os", "domSnapshot"} {
				delete(v, k)
			}
			v["page"] = map[string]any{"redirectChain": []any{}}
			v["ladderTrace"] = []any{}
		}},
		{"capturedAt with an offset and no fraction", func(v map[string]any) { v["capturedAt"] = "2026-12-30T11:42:08-06:00" }},
	}
	for _, c := range driftCounts {
		cases = append(cases, struct {
			name   string
			mutate func(v map[string]any)
		}{c.name + " at its maximum", func(v map[string]any) { c.set(v, driftCountMax) }})
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			v := engineCaptureMap(t)
			tc.mutate(v)
			if err := schema.VisitJSON(any(v), openapi3.MultiErrors()); err != nil {
				t.Errorf("refused: %v", err)
			}
		})
	}
}

func TestPlatformDriftCaptureRefusesOtherShapes(t *testing.T) {
	schema := driftSchema(t)
	cases := []struct {
		name   string
		mutate func(v map[string]any)
	}{
		{"actionStage in place of action", func(v map[string]any) { v["actionStage"] = v["action"]; delete(v, "action") }},
		{"outcome in place of cause", func(v map[string]any) { v["outcome"] = v["cause"]; delete(v, "cause") }},
		{"client.version in place of engineVersion", func(v map[string]any) {
			v["client"] = map[string]any{"version": v["engineVersion"]}
			delete(v, "engineVersion")
		}},
		{"page.httpStatus in place of navigationStatus", func(v map[string]any) {
			p := v["page"].(map[string]any)
			p["httpStatus"] = p["navigationStatus"]
			delete(p, "navigationStatus")
		}},
		{"title of 513 characters", func(v map[string]any) { v["page"].(map[string]any)["title"] = strings.Repeat("t", 513) }},
		{"unknown cause", func(v map[string]any) { v["cause"] = "shadow_dom_miss" }},
		{"uppercase selector file digest", func(v map[string]any) {
			v["selectorFileSha256"] = strings.ToUpper(v["selectorFileSha256"].(string))
		}},
		{"another schema identifier", func(v map[string]any) { v["schema"] = "blowhorn.platform-drift/v2" }},
		{"no page", func(v map[string]any) { delete(v, "page") }},
		{"snapshot over 512 KiB", func(v map[string]any) { v["domSnapshot"].(map[string]any)["bytes"] = 524289 }},
		{"capturedAt that is not a timestamp", func(v map[string]any) { v["capturedAt"] = "not-a-timestamp" }},
		{"capturedAt that is a date alone", func(v map[string]any) { v["capturedAt"] = "2026-12-30" }},
	}
	for _, c := range driftCounts {
		cases = append(cases, struct {
			name   string
			mutate func(v map[string]any)
		}{c.name + " over its maximum", func(v map[string]any) { c.set(v, driftCountMax+1) }})
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			v := engineCaptureMap(t)
			tc.mutate(v)
			if err := schema.VisitJSON(any(v), openapi3.MultiErrors()); err == nil {
				t.Errorf("accepted, want refused")
			}
		})
	}
}

// A Go consumer that adopts this schema, as Cloud is to, decodes drift.json
// into the generated type; a field the type drops or renames would be lost
// from the engineer's copy.
func TestPlatformDriftCaptureGoTypeRoundTrips(t *testing.T) {
	var capture support.PlatformDriftCapture
	dec := json.NewDecoder(strings.NewReader(engineCapture))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&capture); err != nil {
		t.Fatalf("decode into support.PlatformDriftCapture: %v", err)
	}
	if capture.Action != support.PlatformDriftCaptureActionPostSubmit || capture.Cause != support.PlatformDriftCaptureCauseClickedUnread {
		t.Errorf("action, cause = %q, %q, want post_submit, clicked_unread", capture.Action, capture.Cause)
	}
	out, err := json.Marshal(capture)
	if err != nil {
		t.Fatalf("encode: %v", err)
	}
	var got any
	if err := json.Unmarshal(out, &got); err != nil {
		t.Fatalf("re-read encoded capture: %v", err)
	}
	if want := any(engineCaptureMap(t)); !reflect.DeepEqual(got, want) {
		t.Errorf("round trip changed the capture:\n got %s\nwant %s", out, engineCapture)
	}
}
