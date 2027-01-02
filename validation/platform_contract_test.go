package validation

import (
	"strings"
	"testing"

	platformv1beta3 "github.com/meshery/schemas/models/v1beta3/platform"
)

// platformComponentRef is the reference a field that is Platform itself uses.
const platformComponentRef = "../platform/api.yml#/components/schemas/Platform"

// platformEnumSource names one enum that carries platform names, where to
// read it, and the values it may hold beyond the shared Platform value.
type platformEnumSource struct {
	name   string
	spec   string
	path   []string
	extras []string // legacy spellings and non-platform members the enum documents
}

var platformEnumSources = []platformEnumSource{
	{"ContentItemPlatform", "schemas/constructs/v1beta3/content_item/api.yml", []string{"components", "schemas", "ContentItemPlatform"}, []string{"twitter"}},
	{"SchedulePlatform", "schemas/constructs/v1beta3/schedule/api.yml", []string{"components", "schemas", "SchedulePlatform"}, []string{"all"}},
	{"SocialSite", "schemas/constructs/v1beta3/user/api.yml", []string{"components", "schemas", "SocialSite"}, []string{"company", "personal"}},
	{"EventFeedItem.platform", "schemas/constructs/v1beta3/event/api.yml", []string{"components", "schemas", "EventFeedItem", "properties", "platform"}, []string{"hacker-news"}},
	{"PublicActivityFeedItem.platform", "schemas/constructs/v1beta3/schedule/api.yml", []string{"components", "schemas", "PublicActivityFeedItem", "properties", "platform"}, []string{"hacker-news"}},
	{"ScheduleCompletedEventMetadata.platform", "schemas/constructs/v1beta3/event/api.yml", []string{"components", "schemas", "ScheduleCompletedEventMetadata", "properties", "platform"}, []string{"hacker-news"}},
}

func enumStrings(t *testing.T, node any, where string) []string {
	t.Helper()
	raw, ok := mustValue(node, "enum").([]any)
	if !ok || len(raw) == 0 {
		t.Fatalf("%s has no enum", where)
	}
	out := make([]string, 0, len(raw))
	for _, v := range raw {
		s, ok := v.(string)
		if !ok {
			t.Fatalf("%s enum value %v is not a string", where, v)
		}
		out = append(out, s)
	}
	return out
}

// The shared Platform value is the one place a platform name is added: every
// platform enum holds only Platform values plus the extras it documents.
func TestPlatformEnumsAreCheckedAgainstSharedPlatform(t *testing.T) {
	root := repoRootDir(t)
	platform := loadYAMLMap(t, "schemas/constructs/v1beta3/platform/platform.yaml")
	shared := map[string]bool{}
	for _, v := range enumStrings(t, platform, "Platform") {
		shared[v] = true
	}
	names, _ := platform["x-enum-varnames"].([]any)
	if len(names) != len(shared) {
		t.Errorf("Platform has %d values but %d x-enum-varnames", len(shared), len(names))
	}

	for _, src := range platformEnumSources {
		doc := loadOpenAPIDocument(t, root+"/"+src.spec)
		extra := map[string]bool{}
		for _, e := range src.extras {
			extra[e] = true
			if shared[e] {
				t.Errorf("%s lists extra %q, which is already a Platform value", src.name, e)
			}
		}
		for _, v := range enumStrings(t, mustLookup(t, doc, src.path...), src.name) {
			if !shared[v] && !extra[v] {
				t.Errorf("%s value %q is neither a Platform value nor a documented extra; add it to v1beta3/platform first", src.name, v)
			}
		}
	}
}

// Intent (docs/platform-contract.md, "Titles"): a reader is shown a platform
// by its `x-enumTitles` entry (SharedSnapshotSubject.platformDisplayName), so
// no consumer keeps a name table. Every Platform value has one title, the map
// names nothing else, and the Go Title() says the same.
func TestPlatformTitlesEveryValue(t *testing.T) {
	platform := loadYAMLMap(t, "schemas/constructs/v1beta3/platform/platform.yaml")
	titles, _ := platform["x-enumTitles"].(map[string]any)
	shared := map[string]bool{}
	for _, v := range enumStrings(t, platform, "Platform") {
		shared[v] = true
		title, _ := titles[v].(string)
		if strings.TrimSpace(title) == "" {
			t.Errorf("x-enumTitles has no entry for %q; every platform needs a name a person reads", v)
			continue
		}
		if got := platformv1beta3.Platform(v).Title(); got != title {
			t.Errorf("Platform(%q).Title() = %q, x-enumTitles says %q; keep models/v1beta3/platform/platform_helper.go in step", v, got, title)
		}
	}
	for v := range titles {
		if !shared[v] {
			t.Errorf("x-enumTitles names %q, which is not a Platform value", v)
		}
	}
	// One title a reader would notice if the raw value were shown in its place.
	if titles["hn"] != "Hacker News" {
		t.Errorf("hn is written %v, want Hacker News", titles["hn"])
	}
}

// Organization risk defaults key a posture by platform; each key is a Platform value.
func TestRiskDefaultsKeysArePlatforms(t *testing.T) {
	shared := map[string]bool{}
	for _, v := range enumStrings(t, loadYAMLMap(t, "schemas/constructs/v1beta3/platform/platform.yaml"), "Platform") {
		shared[v] = true
	}
	doc := loadOpenAPIDocument(t, repoRootDir(t)+"/"+organizationV1beta2Spec)
	for _, comp := range []string{"RiskDefaults", "RiskDefaultsPayload"} {
		if ref := mustLookup(t, doc, "components", "schemas", comp, "properties", "platforms", "$ref"); ref != "#/components/schemas/RiskDefaultsPlatforms" {
			t.Errorf("%s.platforms.$ref = %v, want RiskDefaultsPlatforms", comp, ref)
		}
	}
	props := mustLookup(t, doc, "components", "schemas", "RiskDefaultsPlatforms", "properties").(map[string]any)
	for k := range props {
		if !shared[k] {
			t.Errorf("RiskDefaultsPlatforms key %q is not a Platform value", k)
		}
	}
}
