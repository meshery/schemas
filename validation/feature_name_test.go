package validation

import (
	"fmt"
	"path/filepath"
	"strings"
	"testing"

	"github.com/meshery/schemas/models/v1beta1/feature"
)

// FeatureName (schemas/constructs/v1beta1/feature/api.yml) is the closed set of
// entitlements a Layer5 Cloud plan can grant. Every consumer keys on the
// literal string: meshery-cloud mirrors it as the Postgres `feature_name` enum
// and seeds plan features from it, and the downstream entitlement client
// (leecalcote/blowhorn, outbox/entitlement.py) maps each Blowhorn* literal to a
// design flag and ignores names it does not know. A value that is renamed or
// dropped therefore fails silently downstream - the client reads an absent
// feature as "not granted", never as an error - and a reordered one would
// silently renumber any positional enum extension.
//
// These tests pin what that contract depends on: the published values in
// their published order, the posting-client set the client reads, the casing
// exemption that lets Rule 8 accept the PascalCase convention this enum was
// published with, and a description for every literal so the published
// OpenAPI documentation says how each quantity is read. See
// docs/feature-entitlement-contract.md.

const featureAPISpec = "schemas/constructs/v1beta1/feature/api.yml"

// publishedFeatureNames predate the posting-client set. Their order is part of the
// contract: new values are appended after them, never inserted between.
var publishedFeatureNames = []string{
	"ComponentsInDesign",
	"RelationshipsInDesign",
	"DesignsInWorkspace",
	"WorkspacesInOrganization",
	"ImageSizeInDesign",
	"SizePerDesign",
}

// blowhornFeatureNames is the set the downstream entitlement client reads, in the
// order the schema declares them.
var blowhornFeatureNames = []string{
	"BlowhornProfiles",
	"BlowhornBrowserAutomation",
	"BlowhornScheduler",
	"BlowhornDevicesPerSeat",
	"BlowhornPlatformLinkedIn",
	"BlowhornPlatformX",
	"BlowhornPlatformReddit",
	"BlowhornPlatformHackerNews",
	"BlowhornPlatformSlack",
	"BlowhornPlatformBluesky",
	"BlowhornPlatformGitHub",
	"BlowhornPlatformBlog",
}

// cloudEnforcedCapNames are features meshery-cloud enforces itself (a quantity
// limit is a plan entitlement, never a permission key), the analytics ones on
// reads and exports. The posting client reads none of them except
// BlowhornVoices and BlowhornPublishApproval, which it also takes from the plan.
var cloudEnforcedCapNames = []string{
	"SchedulesPerDay",
	"ContentItemsPerDay",
	"PendingMediaUploadsPerMember",
	"BlowhornAnalyticsHistoryDays",
	"BlowhornAnalyticsReports",
	"BlowhornAnalyticsRollup",
	"BlowhornVoices",
	"BlowhornPublishApproval",
	"HostedSending",
	"HostedSendsPerDay",
	"HostedRunsAtOnce",
	"HostedReadings",
}

func featureNameSchema(t *testing.T) any {
	t.Helper()

	doc := loadOpenAPIDocument(t, filepath.Join(repoRootDir(t), featureAPISpec))
	node, err := lookupPath(doc, "components", "schemas", "FeatureName")
	if err != nil {
		t.Fatalf("locating FeatureName: %v", err)
	}
	return node
}

func TestFeatureNameEnumKeepsPublishedValuesAndCarriesBlowhornSet(t *testing.T) {
	got := stringSliceOf(mustLookup(t, featureNameSchema(t), "enum"))

	want := make([]string, 0, len(publishedFeatureNames)+len(blowhornFeatureNames)+len(cloudEnforcedCapNames))
	want = append(want, publishedFeatureNames...)
	want = append(want, blowhornFeatureNames...)
	want = append(want, cloudEnforcedCapNames...)

	if strings.Join(got, ",") != strings.Join(want, ",") {
		t.Errorf("FeatureName enum = %v, want %v in that order. Published values keep "+
			"their position and spelling; new values are appended at the end.", got, want)
	}
}

func TestFeatureNameEnumStaysCasingExempt(t *testing.T) {
	exempt, present := mappingValue(featureNameSchema(t), "x-enum-casing-exempt")
	if !present || exempt != true {
		t.Errorf("FeatureName must declare x-enum-casing-exempt: true (present=%v, value=%v). "+
			"Its values were published PascalCase and later additions follow that "+
			"convention within v1beta1; without the exemption Rule 8 rejects every one.",
			present, exempt)
	}
}

func TestFeatureNameEnumDescribesEveryValue(t *testing.T) {
	schema := featureNameSchema(t)
	values := stringSliceOf(mustLookup(t, schema, "enum"))
	descriptions := mustLookup(t, schema, "x-enumDescriptions")

	inEnum := make(map[string]bool, len(values))
	for _, value := range values {
		inEnum[value] = true
		t.Run(value, func(t *testing.T) {
			text, ok := mappingValue(descriptions, value)
			if !ok {
				t.Fatalf("x-enumDescriptions has no entry for %q; every feature must say "+
					"how its quantity is read", value)
			}
			if strings.TrimSpace(fmt.Sprint(text)) == "" {
				t.Errorf("x-enumDescriptions[%q] is empty", value)
			}
		})
	}

	for _, key := range mappingKeys(descriptions) {
		if !inEnum[key] {
			t.Errorf("x-enumDescriptions describes %q, which is not an enum value - "+
				"the map and the enum must stay in lockstep", key)
		}
	}
}

// TestFeatureNameEnumTitlesEveryValue pins `x-enumTitles`, the name in human
// terms a refusal shows a person (PlanRequirement.featureTitle), to the enum
// and to the Go helper FeatureName.Title, which reads the same map.
func TestFeatureNameEnumTitlesEveryValue(t *testing.T) {
	schema := featureNameSchema(t)
	values := stringSliceOf(mustLookup(t, schema, "enum"))
	titles := mustLookup(t, schema, "x-enumTitles")

	inEnum := make(map[string]bool, len(values))
	for _, value := range values {
		inEnum[value] = true
		t.Run(value, func(t *testing.T) {
			text, ok := mappingValue(titles, value)
			if !ok {
				t.Fatalf("x-enumTitles has no entry for %q; every feature needs a name a person reads", value)
			}
			title := strings.TrimSpace(fmt.Sprint(text))
			if title == "" {
				t.Fatalf("x-enumTitles[%q] is empty", value)
			}
			if title == value {
				t.Errorf("x-enumTitles[%q] repeats the enum literal; give it a name in human terms", value)
			}
			if got := feature.FeatureName(value).Title(); got != title {
				t.Errorf("FeatureName(%q).Title() = %q, x-enumTitles says %q; keep models/v1beta1/feature/feature_name_helper.go in step", value, got, title)
			}
		})
	}

	for _, key := range mappingKeys(titles) {
		if !inEnum[key] {
			t.Errorf("x-enumTitles names %q, which is not an enum value - "+
				"the map and the enum must stay in lockstep", key)
		}
	}

	if got := feature.FeatureName("NotAFeature").Title(); got != "NotAFeature" {
		t.Errorf("an unknown FeatureName's Title() = %q, want its own literal", got)
	}
}

// BlowhornAnalyticsHistoryDays is a cap that is not a count, and the enum carries
// no unit, so its description does, as ImageSizeInDesign's does for bytes.
func TestAnalyticsHistoryDaysDescriptionNamesItsUnit(t *testing.T) {
	text, ok := mappingValue(mustLookup(t, featureNameSchema(t), "x-enumDescriptions"), "BlowhornAnalyticsHistoryDays")
	if !ok || !strings.Contains(fmt.Sprint(text), "number of days") {
		t.Errorf("BlowhornAnalyticsHistoryDays description = %v, want it to name its unit, days", text)
	}
}
