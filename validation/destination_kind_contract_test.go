package validation

import (
	"path/filepath"
	"testing"
)

// Consumers (Layer5 Cloud, Blowhorn) refuse to store a destination credential
// whose connection kind is not a Platform value, so every platform a
// publishing client targets must be a Platform value, and no separate
// DestinationKind enum may exist beside it.
func TestDestinationKindContract(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/connection/api.yml"))
	schemas := mustLookup(t, doc, "components", "schemas")
	if _, ok := mustValue(schemas, "DestinationKind").(map[string]any); ok {
		t.Error("DestinationKind must not be declared beside Platform")
	}

	shared := map[string]bool{}
	for _, v := range enumStrings(t, loadYAMLMap(t, "schemas/constructs/v1beta3/platform/platform.yaml"), "Platform") {
		shared[v] = true
	}
	for _, value := range []string{
		"linkedin", "x", "reddit", "hn", "slack", "bluesky", "github", "blog",
		// Session-capture platforms whose credentials (YT_*, TIKTOK_*, IG_*, FB_*)
		// are stored on a destination connection.
		"youtube", "tiktok", "instagram", "facebook",
	} {
		if !shared[value] {
			t.Errorf("Platform must include the destination %q", value)
		}
	}
}
