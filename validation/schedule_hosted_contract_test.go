package validation

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"sort"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// The schedule is a hosted write (docs/schedule-contract.md): its action is
// one of the posting client's schedulable commands, its params have a typed
// layout, the row number is the server's, and each action's args, platforms
// and ad-hoc marks are data on ScheduleAction. These tests pin that contract
// with request examples, valid and invalid, and keep the per-action maps in
// step with the schemas they name.

const scheduleStopSpec = "schemas/constructs/v1beta3/schedule_stop/api.yml"

func loadScheduleSpec(t *testing.T) *openapi3.T {
	t.Helper()
	doc, err := loadAPISpec(filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	if err != nil {
		t.Fatalf("load %s: %v", scheduleV1beta3Spec, err)
	}
	return doc
}

// scheduleActionMaps reads the per-action maps on ScheduleAction from the raw
// document, where the vendor extensions keep their YAML shape.
type scheduleActionMaps struct {
	actions      []string
	argsSchema   map[string]string
	platforms    map[string][]string
	multiProfile []string
	adHoc        map[string][]string
}

func readScheduleActionMaps(t *testing.T) scheduleActionMaps {
	t.Helper()
	raw := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	action := mustLookup(t, raw, "components", "schemas", "ScheduleAction")
	m := scheduleActionMaps{
		actions:      anyStrings(mustValue(action, "enum")),
		argsSchema:   map[string]string{},
		platforms:    map[string][]string{},
		multiProfile: anyStrings(mustValue(action, "x-multi-profile")),
		adHoc:        map[string][]string{},
	}
	for k, v := range mustValue(action, "x-args-schema").(map[string]any) {
		m.argsSchema[k], _ = v.(string)
	}
	for k, v := range mustValue(action, "x-platforms").(map[string]any) {
		m.platforms[k] = anyStrings(v)
	}
	for k, v := range mustValue(action, "x-ad-hoc").(map[string]any) {
		m.adHoc[k] = anyStrings(v)
	}
	return m
}

// validateScheduleWrite applies the checks a server makes on a schedule
// write: the payload schema, then the action's own args schema and platform
// list, then the profile rules (required unless the action is report, and a
// list or all only for an action in x-multi-profile). It returns the first
// refusal, or nil.
func validateScheduleWrite(t *testing.T, doc *openapi3.T, maps scheduleActionMaps, body map[string]any) error {
	t.Helper()
	request := []openapi3.SchemaValidationOption{openapi3.VisitAsRequest()}
	// Round-trip through JSON so numbers are float64, as a decoded body is.
	var decoded map[string]any
	data, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(data, &decoded); err != nil {
		t.Fatal(err)
	}
	if err := doc.Components.Schemas["SchedulePayload"].Value.VisitJSON(decoded, request...); err != nil {
		return err
	}
	action, _ := decoded["action"].(string)
	params, _ := decoded["params"].(map[string]any)
	if args, ok := params["args"]; ok {
		name := maps.argsSchema[action]
		if err := doc.Components.Schemas[name].Value.VisitJSON(args, request...); err != nil {
			return err
		}
	} else if name := maps.argsSchema[action]; len(doc.Components.Schemas[name].Value.Required) > 0 {
		return fmt.Errorf("action %s requires args %v", action, doc.Components.Schemas[name].Value.Required)
	}
	if platform, ok := params["platform"].(string); ok && !slices.Contains(maps.platforms[action], platform) {
		return fmt.Errorf("platform %s is not one action %s runs on", platform, action)
	}
	profile, _ := params["profile"].(string)
	if action != "report" && profile == "" {
		return fmt.Errorf("action %s requires params.profile", action)
	}
	if (strings.Contains(profile, ",") || profile == "all") && !slices.Contains(maps.multiProfile, action) {
		return fmt.Errorf("action %s acts as one profile, not %q", action, profile)
	}
	return nil
}

func TestSchedulePayloadExamples(t *testing.T) {
	doc := loadScheduleSpec(t)
	maps := readScheduleActionMaps(t)
	base := func(action string, params map[string]any) map[string]any {
		body := map[string]any{"name": action + " now", "action": action, "runAt": "2026-12-06T12:00:00Z"}
		if params != nil {
			body["params"] = params
		}
		return body
	}
	with := func(body map[string]any, key string, value any) map[string]any {
		body[key] = value
		return body
	}
	cases := []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"run-now report", base("report", nil), false},
		{"recurring queue pass", with(with(base("post", map[string]any{"profile": "alice", "platform": "linkedin"}), "recurrence", "daily"), "timezone", "America/Chicago"), false},
		{"post to a slack thread", base("post", map[string]any{"profile": "alice", "platform": "slack", "args": map[string]any{"target": "#general"}}), false},
		{"follow with a target and a limit", base("follow", map[string]any{"profile": "alice", "platform": "x", "args": map[string]any{"target": "@someone", "limit": 0}}), false},
		{"reconcile with an export name", base("reconcile", map[string]any{"profile": "alice", "args": map[string]any{"connections": "Connections.csv", "apply": true}}), false},
		{"withdraw that applies", base("withdraw", map[string]any{"profile": "alice", "args": map[string]any{"olderThan": 30, "apply": true}}), false},
		{"dry-run comment with text", with(base("comment", map[string]any{"profile": "alice", "platform": "bluesky", "args": map[string]any{"target": "https://bsky.app/p/1", "message": "Nice"}}), "dryRun", true), false},
		{"multi-profile post", base("post", map[string]any{"profile": "alice,bob", "driverMode": "extension"}), false},
		{"re-arm with a precondition", with(with(with(base("report", nil), "status", "scheduled"), "retryCount", 0), "expectedUpdatedAt", "2026-12-06T11:59:00Z"), false},
		{"cancel", with(base("report", nil), "status", "cancelled"), false},
		// The YouTube subscribe (docs/schedule-contract.md, The YouTube subscribe):
		// scheduled on the API route only, one profile, channels named by ID or URL.
		{"subscribe a channel by ID", base("subscribe", map[string]any{"profile": "kate", "platform": "youtube", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA"}}), false},
		{"subscribe a channel by handle URL", base("subscribe", map[string]any{"profile": "kate", "args": map[string]any{"target": "https://www.youtube.com/@mkbhd", "verbose": true}}), false},
		{"dry-run subscribe on every platform", with(base("subscribe", map[string]any{"profile": "kate", "platform": "all", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA"}}), "dryRun", true), false},
		// Blowhorn's keyword watch (docs/schedule-contract.md, The keyword watch):
		// the writes its scheduler builds for a watch, on each platform it runs on.
		{"watch a subreddit with reddit consent", with(base("watch", map[string]any{"profile": "kate", "platform": "reddit", "driverMode": "default", "args": map[string]any{"query": "retry storm", "subreddit": "kubernetes", "sort": "top", "window": "week", "limit": 25, "redditConsent": true}}), "recurrence", "daily"), false},
		{"watch github with a query alone", base("watch", map[string]any{"profile": "kate", "platform": "github", "args": map[string]any{"query": "\"service mesh\" retries"}}), false},
		{"watch bluesky by latest", base("watch", map[string]any{"profile": "kate", "platform": "bluesky", "args": map[string]any{"query": "meshery", "sort": "latest", "headless": false, "verbose": true}}), false},
		{"watch every platform without reddit consent", base("watch", map[string]any{"profile": "kate", "platform": "all", "args": map[string]any{"query": "kanvas", "redditConsent": false}}), false},
		{"dry-run watch with platform omitted", with(base("watch", map[string]any{"profile": "kate", "args": map[string]any{"query": "kanvas"}}), "dryRun", true), false},
		// limit runs 1 to 100 on a watch: Blowhorn's watch reads 1-100 results per platform.
		{"watch reading one result per platform", base("watch", map[string]any{"profile": "kate", "platform": "github", "args": map[string]any{"query": "kanvas", "limit": 1}}), false},
		{"watch reading a hundred results per platform", base("watch", map[string]any{"profile": "kate", "platform": "bluesky", "args": map[string]any{"query": "kanvas", "limit": 100}}), false},
		// GitHub analytics reads each profile's follower and following counts through its token.
		{"analytics on github for every profile", with(base("analytics", map[string]any{"profile": "all", "platform": "github"}), "recurrence", "daily"), false},
		{"analytics on github for one named profile", with(base("analytics", map[string]any{"profile": "kate", "platform": "github"}), "recurrence", "daily"), false},
		// Blowhorn's check for waiting Instagram messages (docs/schedule-contract.md,
		// The waiting-messages count): the writes its scheduler builds for it.
		{"messages on instagram every hour", with(base("messages", map[string]any{"profile": "kate", "platform": "instagram"}), "recurrence", "hourly"), false},
		{"messages reading one thread", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"limit": 1}}), false},
		{"messages reading fifty threads with a run log", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"limit": 50, "verbose": true}}), false},
		{"messages on every platform it supports", base("messages", map[string]any{"profile": "kate", "platform": "all"}), false},
		{"dry-run messages with platform omitted", with(base("messages", map[string]any{"profile": "kate"}), "dryRun", true), false},

		{"disallowed action unfollow", base("unfollow", map[string]any{"profile": "alice"}), true},
		{"disallowed action find", base("find", map[string]any{"profile": "alice"}), true},
		{"duplicate rowNumber attempt", base("report", map[string]any{"rowNumber": 7}), true},
		{"rowNumber on a post", base("post", map[string]any{"profile": "alice", "rowNumber": 1}), true},
		{"dry_run is not an argument", base("post", map[string]any{"profile": "alice", "args": map[string]any{"dry_run": true}}), true},
		{"args as key=value text", base("post", map[string]any{"profile": "alice", "args": "target=#general"}), true},
		{"unknown params key", base("post", map[string]any{"profile": "alice", "posture": "brisk"}), true},
		{"unknown platform", base("post", map[string]any{"profile": "alice", "platform": "mastodon"}), true},
		{"unknown driver mode", base("post", map[string]any{"profile": "alice", "driverMode": "remote"}), true},
		{"limit as text", base("accept", map[string]any{"profile": "alice", "args": map[string]any{"limit": "20"}}), true},
		{"invite without its page", base("invite", map[string]any{"profile": "alice"}), true},
		{"follow without its target", base("follow", map[string]any{"profile": "alice", "args": map[string]any{"limit": 5}}), true},
		{"report takes no limit", base("report", map[string]any{"args": map[string]any{"limit": 5}}), true},
		{"risk profile as an argument", base("follow", map[string]any{"profile": "alice", "args": map[string]any{"target": "@a", "riskProfile": "brisk"}}), true},
		{"connections as a path", base("reconcile", map[string]any{"profile": "alice", "args": map[string]any{"connections": "/etc/passwd"}}), true},
		{"connections climbing out", base("reconcile", map[string]any{"profile": "alice", "args": map[string]any{"connections": "../secrets.csv"}}), true},
		{"connections as a windows path", base("connect", map[string]any{"profile": "alice", "args": map[string]any{"connections": "C:\\Users\\a.csv"}}), true},
		{"snake_case argument", base("withdraw", map[string]any{"profile": "alice", "args": map[string]any{"older_than": 30}}), true},
		{"visibility as an argument", base("post", map[string]any{"profile": "alice", "args": map[string]any{"visibility": "private"}}), true},
		{"risk profile in params", base("post", map[string]any{"profile": "alice", "riskProfile": "cautious"}), true},
		{"follow does not run on linkedin", base("follow", map[string]any{"profile": "alice", "platform": "linkedin", "args": map[string]any{"target": "x"}}), true},
		{"post without a profile", base("post", map[string]any{"platform": "x"}), true},
		{"status running is server-managed", with(base("report", nil), "status", "running"), true},
		{"createdByClient is server-managed", with(base("report", nil), "createdByClient", "app"), true},
		{"lastOutcome is server-managed", with(base("report", nil), "lastOutcome", "completed"), true},
		{"lastOutcomeEventId is server-managed", with(base("report", nil), "lastOutcomeEventId", "00000000-0000-0000-0000-000000000001"), true},
		{"subscribe without args", base("subscribe", map[string]any{"profile": "kate", "platform": "youtube"}), true},
		// Proof recording (docs/schedule-contract.md, Proof recording): the
		// writes Blowhorn's New order builds when a person picks Record proof.
		{"post that records proof on failure", base("post", map[string]any{"profile": "alice", "platform": "linkedin", "args": map[string]any{"recordProof": "on_failure"}}), false},
		{"invite that always records proof", base("invite", map[string]any{"profile": "alice", "platform": "linkedin", "args": map[string]any{"page": "https://www.linkedin.com/company/layer5/", "recordProof": "always"}}), false},
		{"connect that never records proof", base("connect", map[string]any{"profile": "alice", "args": map[string]any{"limit": 10, "recordProof": "never"}}), false},
		{"accept that records proof on failure", base("accept", map[string]any{"profile": "alice", "args": map[string]any{"recordProof": "on_failure"}}), false},
		{"withdraw that always records proof", base("withdraw", map[string]any{"profile": "alice", "args": map[string]any{"olderThan": 30, "apply": true, "recordProof": "always"}}), false},
		{"follow that records proof on failure", base("follow", map[string]any{"profile": "alice", "platform": "x", "args": map[string]any{"target": "@someone", "recordProof": "on_failure"}}), false},
		{"comment that always records proof", base("comment", map[string]any{"profile": "alice", "platform": "bluesky", "args": map[string]any{"target": "https://bsky.app/p/1", "message": "Nice", "recordProof": "always"}}), false},
		{"recordProof outside its values", base("post", map[string]any{"profile": "alice", "args": map[string]any{"recordProof": "sometimes"}}), true},
		{"recordProof as a boolean", base("post", map[string]any{"profile": "alice", "args": map[string]any{"recordProof": true}}), true},
		{"reconcile takes no recordProof", base("reconcile", map[string]any{"profile": "alice", "args": map[string]any{"recordProof": "always"}}), true},
		{"analytics takes no recordProof", base("analytics", map[string]any{"profile": "alice", "args": map[string]any{"recordProof": "always"}}), true},
		{"report takes no recordProof", base("report", map[string]any{"args": map[string]any{"recordProof": "always"}}), true},
		{"watch takes no recordProof", base("watch", map[string]any{"profile": "kate", "args": map[string]any{"query": "kanvas", "recordProof": "always"}}), true},
		{"subscribe takes no recordProof", base("subscribe", map[string]any{"profile": "kate", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA", "recordProof": "always"}}), true},
		{"subscribe with an empty target", base("subscribe", map[string]any{"profile": "kate", "args": map[string]any{"target": ""}}), true},
		{"subscribe with a whitespace-only target", base("subscribe", map[string]any{"profile": "kate", "args": map[string]any{"target": "   "}}), true},
		{"subscribe does not run on linkedin", base("subscribe", map[string]any{"profile": "kate", "platform": "linkedin", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA"}}), true},
		{"subscribe does not run on x", base("subscribe", map[string]any{"profile": "kate", "platform": "x", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA"}}), true},
		{"subscribe takes no browser argument", base("subscribe", map[string]any{"profile": "kate", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA", "headless": true}}), true},
		{"subscribe takes no limit", base("subscribe", map[string]any{"profile": "kate", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA", "limit": 3}}), true},
		{"subscribe for a profile list", base("subscribe", map[string]any{"profile": "kate,bob", "args": map[string]any{"target": "UCX6OQ3DkcsbYNE6H8uQQuVA"}}), true},
		{"watch without args", base("watch", map[string]any{"profile": "kate", "platform": "github"}), true},
		{"watch without its query", base("watch", map[string]any{"profile": "kate", "platform": "reddit", "args": map[string]any{"subreddit": "kubernetes", "redditConsent": true}}), true},
		{"watch with an empty query", base("watch", map[string]any{"profile": "kate", "args": map[string]any{"query": ""}}), true},
		{"analytics does not run on reddit", base("analytics", map[string]any{"profile": "alice", "platform": "reddit"}), true},
		{"watch does not run on linkedin", base("watch", map[string]any{"profile": "kate", "platform": "linkedin", "args": map[string]any{"query": "kanvas"}}), true},
		{"watch does not run on x", base("watch", map[string]any{"profile": "kate", "platform": "x", "args": map[string]any{"query": "kanvas"}}), true},
		{"watch takes no target", base("watch", map[string]any{"profile": "kate", "args": map[string]any{"query": "kanvas", "target": "#general"}}), true},
		{"watch takes no exclude", base("watch", map[string]any{"profile": "kate", "args": map[string]any{"query": "kanvas", "exclude": "bob"}}), true},
		{"watch consent in snake_case", base("watch", map[string]any{"profile": "kate", "platform": "reddit", "args": map[string]any{"query": "kanvas", "reddit_consent": true}}), true},
		{"watch consent as text", base("watch", map[string]any{"profile": "kate", "platform": "reddit", "args": map[string]any{"query": "kanvas", "redditConsent": "yes"}}), true},
		{"watch for a profile list", base("watch", map[string]any{"profile": "kate,bob", "args": map[string]any{"query": "kanvas"}}), true},
		{"watch for every profile", base("watch", map[string]any{"profile": "all", "args": map[string]any{"query": "kanvas"}}), true},
		// createSchedule: a schedule the posting client would skip as invalid is
		// never stored. Blowhorn refuses subreddit and window on a Bluesky or GitHub
		// leg before it searches, reads a Reddit window only with sort top, and
		// refuses sort and window values outside their lists.
		{"subreddit on a bluesky watch", base("watch", map[string]any{"profile": "kate", "platform": "bluesky", "args": map[string]any{"query": "kanvas", "subreddit": "kubernetes"}}), true},
		{"window on a github watch", base("watch", map[string]any{"profile": "kate", "platform": "github", "args": map[string]any{"query": "kanvas", "sort": "top", "window": "week"}}), true},
		{"subreddit on an every-platform watch", base("watch", map[string]any{"profile": "kate", "platform": "all", "args": map[string]any{"query": "kanvas", "subreddit": "kubernetes", "redditConsent": true}}), true},
		{"window with platform omitted", base("watch", map[string]any{"profile": "kate", "args": map[string]any{"query": "kanvas", "sort": "top", "window": "day"}}), true},
		{"window without a sort", base("watch", map[string]any{"profile": "kate", "platform": "reddit", "args": map[string]any{"query": "kanvas", "window": "week"}}), true},
		{"window with sort latest", base("watch", map[string]any{"profile": "kate", "platform": "reddit", "args": map[string]any{"query": "kanvas", "sort": "latest", "window": "week"}}), true},
		{"misspelled sort", base("watch", map[string]any{"profile": "kate", "platform": "github", "args": map[string]any{"query": "kanvas", "sort": "latset"}}), true},
		{"sort reddit does not read", base("watch", map[string]any{"profile": "kate", "platform": "reddit", "args": map[string]any{"query": "kanvas", "sort": "hot"}}), true},
		{"window reddit does not read", base("watch", map[string]any{"profile": "kate", "platform": "reddit", "args": map[string]any{"query": "kanvas", "sort": "top", "window": "decade"}}), true},
		{"watch reading no results", base("watch", map[string]any{"profile": "kate", "platform": "github", "args": map[string]any{"query": "kanvas", "limit": 0}}), true},
		{"watch reading past the posting client's cap", base("watch", map[string]any{"profile": "kate", "platform": "github", "args": map[string]any{"query": "kanvas", "limit": 101}}), true},
		// messages reads Instagram alone, as one profile, and only counts: a
		// schedule can name no thread and carry no reply text.
		{"messages does not run on linkedin", base("messages", map[string]any{"profile": "kate", "platform": "linkedin"}), true},
		{"messages for a profile list", base("messages", map[string]any{"profile": "kate,bob", "platform": "instagram"}), true},
		{"messages for every profile", base("messages", map[string]any{"profile": "all", "platform": "instagram"}), true},
		{"messages without a profile", base("messages", map[string]any{"platform": "instagram"}), true},
		{"messages reading a thread", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"thread": "17841400000000000"}}), true},
		{"messages sending a reply", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"text": "On my way"}}), true},
		{"messages takes no target", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"target": "17841400000000000"}}), true},
		{"messages takes no message", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"message": "On my way"}}), true},
		{"messages takes no headless", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"headless": true}}), true},
		{"messages reading no threads", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"limit": 0}}), true},
		{"messages reading past the posting client's cap", base("messages", map[string]any{"profile": "kate", "platform": "instagram", "args": map[string]any{"limit": 51}}), true},
		{"post does not run on instagram", base("post", map[string]any{"profile": "kate", "platform": "instagram"}), true},
		{"analytics does not run on instagram", base("analytics", map[string]any{"profile": "kate", "platform": "instagram"}), true},
		{"query is not a post argument", base("post", map[string]any{"profile": "alice", "args": map[string]any{"query": "kanvas"}}), true},
		{"reddit consent is not a comment argument", base("comment", map[string]any{"profile": "alice", "platform": "reddit", "args": map[string]any{"redditConsent": true}}), true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := validateScheduleWrite(t, doc, maps, tc.body)
			if (err != nil) != tc.wantErr {
				t.Errorf("validate(%v) error = %v, wantErr %v", tc.body, err, tc.wantErr)
			}
		})
	}
}

// The per-action maps cover exactly the actions of the enum, name schemas
// that exist, and agree with the union ScheduleArgs and SchedulePlatform.
func TestScheduleActionMapsAgreeWithTheSchemas(t *testing.T) {
	doc := loadScheduleSpec(t)
	maps := readScheduleActionMaps(t)
	sortedActions := append([]string(nil), maps.actions...)
	sort.Strings(sortedActions)

	if got := sortedKeys(maps.argsSchema); !reflect.DeepEqual(got, sortedActions) {
		t.Errorf("x-args-schema actions = %v, want every action %v", got, sortedActions)
	}
	platformsKeys := map[string]bool{}
	for k := range maps.platforms {
		platformsKeys[k] = true
	}
	if got := sortedBoolKeys(platformsKeys); !reflect.DeepEqual(got, sortedActions) {
		t.Errorf("x-platforms actions = %v, want every action %v", got, sortedActions)
	}
	platformEnum := map[string]bool{}
	for _, v := range doc.Components.Schemas["SchedulePlatform"].Value.Enum {
		platformEnum[v.(string)] = true
	}
	for action, platforms := range maps.platforms {
		if !slices.Contains(platforms, "all") {
			t.Errorf("x-platforms[%s] must include all", action)
		}
		for _, p := range platforms {
			if !platformEnum[p] {
				t.Errorf("x-platforms[%s] names %s, which SchedulePlatform does not define", action, p)
			}
		}
	}
	for _, a := range maps.multiProfile {
		if !slices.Contains(maps.actions, a) {
			t.Errorf("x-multi-profile names %s, which is not an action", a)
		}
	}

	union := doc.Components.Schemas["ScheduleArgs"].Value
	seen := map[string]bool{}
	for action, name := range maps.argsSchema {
		ref := doc.Components.Schemas[name]
		if ref == nil || ref.Value == nil {
			t.Errorf("x-args-schema[%s] names %s, which is not a schema", action, name)
			continue
		}
		perAction := ref.Value
		if perAction.AdditionalProperties.Has == nil || *perAction.AdditionalProperties.Has {
			t.Errorf("%s must be closed (additionalProperties false)", name)
		}
		for key, prop := range perAction.Properties {
			seen[key] = true
			u := union.Properties[key]
			if u == nil {
				t.Errorf("%s declares %s, which ScheduleArgs does not", name, key)
				continue
			}
			if !reflect.DeepEqual(prop.Value.Type, u.Value.Type) || !reflect.DeepEqual(prop.Value.Enum, u.Value.Enum) {
				t.Errorf("%s.%s type %v %v differs from ScheduleArgs.%s %v %v", name, key, prop.Value.Type, prop.Value.Enum, key, u.Value.Type, u.Value.Enum)
			}
		}
		for _, key := range []string{"visibility", "posture", "riskProfile"} {
			if _, ok := perAction.Properties[key]; ok {
				t.Errorf("%s declares %s, which is the schedule's own field, not an argument", name, key)
			}
		}
	}
	for key := range union.Properties {
		if strings.Contains(key, "_") {
			t.Errorf("ScheduleArgs.%s must be camelCase (docs/casing-rules.md)", key)
		}
		if !seen[key] {
			t.Errorf("ScheduleArgs declares %s, which no action accepts", key)
		}
	}
	for action, keys := range maps.adHoc {
		name, ok := maps.argsSchema[action]
		if !ok {
			t.Errorf("x-ad-hoc names %s, which is not an action", action)
			continue
		}
		for _, k := range keys {
			if _, ok := doc.Components.Schemas[name].Value.Properties[k]; !ok {
				t.Errorf("x-ad-hoc[%s] names %s, which %s does not accept", action, k, name)
			}
		}
	}
	for _, want := range []string{"follow", "invite", "connect", "accept", "post", "comment", "subscribe"} {
		if _, ok := maps.adHoc[want]; !ok {
			t.Errorf("x-ad-hoc must mark %s", want)
		}
	}
}

// The waiting-messages count only reads, so it is not ad-hoc engagement and
// the approval rule never holds it (docs/schedule-contract.md, The
// waiting-messages count).
func TestScheduleMessagesIsNotAdHoc(t *testing.T) {
	maps := readScheduleActionMaps(t)
	if !slices.Contains(maps.actions, "messages") {
		t.Fatalf("ScheduleAction does not list messages: %v", maps.actions)
	}
	if keys, ok := maps.adHoc["messages"]; ok {
		t.Errorf("x-ad-hoc marks messages (%v), which reads only and needs no approval", keys)
	}
}

// The row number is the server's: the stored params require it, the payload
// params cannot carry it, and otherwise the two agree. Server-managed fields are
// kept off writes by their absence from the payload, never by readOnly
// (docs/schema-authoring-reference.md).
func TestScheduleRowNumberIsServerAssigned(t *testing.T) {
	doc := loadScheduleSpec(t)
	stored := doc.Components.Schemas["ScheduleParams"].Value
	payload := doc.Components.Schemas["ScheduleParamsPayload"].Value

	row := stored.Properties["rowNumber"]
	if row == nil || row.Value.Min == nil || *row.Value.Min != 1 {
		t.Fatalf("ScheduleParams.rowNumber must have minimum 1, got %+v", row)
	}
	if !slices.Contains(stored.Required, "rowNumber") {
		t.Error("ScheduleParams must require rowNumber")
	}
	if _, ok := payload.Properties["rowNumber"]; ok {
		t.Error("ScheduleParamsPayload must not declare rowNumber")
	}
	if payload.AdditionalProperties.Has == nil || *payload.AdditionalProperties.Has {
		t.Error("ScheduleParamsPayload must be closed, so a sent rowNumber is refused")
	}
	for key := range payload.Properties {
		if stored.Properties[key] == nil {
			t.Errorf("ScheduleParams lacks %s, which the payload writes", key)
		}
	}
	for key := range stored.Properties {
		if key != "rowNumber" && payload.Properties[key] == nil {
			t.Errorf("ScheduleParams declares %s, which no write can set", key)
		}
	}
	response := []openapi3.SchemaValidationOption{openapi3.VisitAsResponse()}
	if err := stored.VisitJSON(map[string]any{"rowNumber": float64(3), "profile": "alice", "platform": "x"}, response...); err != nil {
		t.Errorf("a stored params with its row number must validate as a response: %v", err)
	}
}

// The schedule records how its last run went, linkably, and says whether runs
// are rehearsals; the outcome values are the claim release's.
func TestScheduleOutcomeAndDryRunFields(t *testing.T) {
	root := repoRootDir(t)
	entity := loadYAMLMap(t, scheduleV1beta3Ent)
	props := entity["properties"].(map[string]any)
	payload := loadScheduleSpec(t).Components.Schemas["SchedulePayload"].Value
	for _, name := range []string{"createdByClient", "lastOutcome", "lastOutcomeEventId"} {
		if _, ok := props[name].(map[string]any); !ok {
			t.Errorf("Schedule must carry %s", name)
		}
		if _, ok := payload.Properties[name]; ok {
			t.Errorf("SchedulePayload must not declare the server-managed %s", name)
		}
	}
	if _, ok := props["dryRun"]; !ok {
		t.Error("Schedule must carry dryRun")
	}
	claim := loadOpenAPIDocument(t, filepath.Join(root, claimV1beta3Spec))
	release := anyStrings(mustLookup(t, claim, "components", "schemas", "ClaimReleasePayload", "properties", "outcome", "enum"))
	if got := anyStrings(props["lastOutcome"].(map[string]any)["enum"]); !reflect.DeepEqual(got, release) {
		t.Errorf("Schedule.lastOutcome enum = %v, want the release outcomes %v", got, release)
	}
	if _, ok := mappingValue(mustLookup(t, claim, "components", "schemas", "ClaimReleasePayload", "properties"), "outcomeEventId"); !ok {
		t.Error("ClaimReleasePayload must carry outcomeEventId, which the schedule records")
	}
	data, err := os.ReadFile(filepath.Join(root, "schemas/constructs/v1beta3/schedule/templates/schedule_template.json"))
	if err != nil {
		t.Fatal(err)
	}
	var template map[string]any
	if err := json.Unmarshal(data, &template); err != nil {
		t.Fatalf("schedule template: %v", err)
	}
	if template["dryRun"] != false {
		t.Errorf("schedule template dryRun = %v, want false", template["dryRun"])
	}
}

// The two schedule writes are hosted tools under schedule:write: create is
// keyed by Idempotency-Key and refuses with 403 under the approval rule;
// update also cancels, so it is destructive, and it is conditional through a
// body precondition a tool can send.
func TestScheduleWritesAreHostedTools(t *testing.T) {
	raw := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), scheduleV1beta3Spec))
	create := mustLookup(t, raw, "paths", "/api/schedules", "post")
	update := mustLookup(t, raw, "paths", "/api/schedules/{scheduleId}", "put")
	for id, op := range map[string]any{"createSchedule": create, "updateSchedule": update} {
		if got := mustLookup(t, op, "x-mcp", "scope"); got != "schedule:write" {
			t.Errorf("%s scope = %v, want schedule:write", id, got)
		}
		for _, code := range []string{"400", "403", "409"} {
			if _, ok := mappingValue(mustLookup(t, op, "responses"), code); !ok {
				t.Errorf("%s must declare %s", id, code)
			}
		}
	}
	if got := mustLookup(t, update, "x-mcp", "destructive"); got != true {
		t.Errorf("updateSchedule must be destructive: it cancels, got %v", got)
	}
	if _, ok := mappingValue(mustLookup(t, update, "responses"), "412"); !ok {
		t.Error("updateSchedule must declare 412 for a stale precondition")
	}
	if _, ok := mappingValue(mustLookup(t, raw, "components", "schemas", "SchedulePayload", "properties"), "expectedUpdatedAt"); !ok {
		t.Error("SchedulePayload must carry expectedUpdatedAt, the precondition a tool can send")
	}
}

// The narrow stop write takes only stopped and reason: the server records the
// rest, including whether the stop raised the pause.
func TestOrgScheduleStopPayload(t *testing.T) {
	doc, err := loadAPISpec(filepath.Join(repoRootDir(t), scheduleStopSpec))
	if err != nil {
		t.Fatalf("load %s: %v", scheduleStopSpec, err)
	}
	payload := doc.Components.Schemas["ScheduleStopUpdatePayload"].Value
	request := []openapi3.SchemaValidationOption{openapi3.VisitAsRequest()}
	cases := []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"stop with a reason", map[string]any{"stopped": true, "reason": "incident"}, false},
		{"lift the stop", map[string]any{"stopped": false}, false},
		{"omits stopped", map[string]any{"reason": "incident"}, true},
		{"sets raisedPause", map[string]any{"stopped": true, "raisedPause": true}, true},
		{"forges stoppedBy", map[string]any{"stopped": true, "stoppedBy": "mallory"}, true},
		{"forges stoppedAt", map[string]any{"stopped": true, "stoppedAt": "2026-12-06T00:00:00Z"}, true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := payload.VisitJSON(tc.body, request...)
			if (err != nil) != tc.wantErr {
				t.Errorf("VisitJSON(%v) error = %v, wantErr %v", tc.body, err, tc.wantErr)
			}
		})
	}
}
