package validation

import (
	"os"
	"path/filepath"
	"regexp"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gopkg.in/yaml.v3"
)

func TestRelationshipVersionConstraintContract(t *testing.T) {
	relAPIBytes, err := os.ReadFile(filepath.Join("..", "schemas", "constructs", "v1beta3", "relationship", "api.yml"))
	require.NoError(t, err)

	var apiDoc map[string]any
	require.NoError(t, yaml.Unmarshal(relAPIBytes, &apiDoc))

	components, ok := apiDoc["components"].(map[string]any)
	require.True(t, ok, "api.yml components must be a map")
	schemas, ok := components["schemas"].(map[string]any)
	require.True(t, ok, "api.yml components.schemas must be a map")

	vcs, ok := schemas["VersionConstraintString"].(map[string]any)
	require.True(t, ok, "VersionConstraintString must be defined in v1beta3/relationship/api.yml")
	patternStr, ok := vcs["pattern"].(string)
	require.True(t, ok, "VersionConstraintString must define a regex pattern")

	re, err := regexp.Compile(patternStr)
	require.NoError(t, err, "VersionConstraintString pattern must compile")

	validCases := []struct {
		name  string
		value string
	}{
		{name: "exact v-prefixed semver", value: "v1.25.2"},
		{name: "exact bare semver", value: "1.25.2"},
		{name: "wildcard", value: "*"},
		{name: "greater than v-prefixed", value: ">v1.25.2"},
		{name: "greater than or equal v-prefixed", value: ">=v1.25.2"},
		{name: "less than v-prefixed", value: "<v1.25.2"},
		{name: "less than or equal v-prefixed", value: "<=v1.25.2"},
		{name: "greater than bare", value: ">1.25.2"},
		{name: "greater than or equal bare", value: ">=1.25.2"},
		{name: "pre-release and build metadata", value: ">=v1.25.2-alpha.1+build.42"},
	}
	for _, tc := range validCases {
		t.Run("valid/"+tc.name, func(t *testing.T) {
			assert.True(t, re.MatchString(tc.value), "expected %q to match VersionConstraintString", tc.value)
		})
	}

	invalidCases := []struct {
		name  string
		value string
	}{
		{name: "empty", value: ""},
		{name: "bare operator", value: ">="},
		{name: "double operator", value: ">>v1.25.2"},
		{name: "unsupported equals operator", value: "==v1.25.2"},
		{name: "space after operator", value: ">= v1.25.2"},
		{name: "non-semver text", value: ">latest"},
		{name: "non-numeric major", value: ">=abc.2.3"},
		{name: "trailing letters in major", value: ">=v1x.2.3"},
		{name: "missing patch segment", value: ">=v1.25"},
	}
	for _, tc := range invalidCases {
		t.Run("invalid/"+tc.name, func(t *testing.T) {
			assert.False(t, re.MatchString(tc.value), "expected %q to be rejected by VersionConstraintString", tc.value)
		})
	}

	// Verify SelectorItem.version uses VersionConstraintString
	selectorItem, ok := schemas["SelectorItem"].(map[string]any)
	require.True(t, ok, "SelectorItem must exist")
	selProps, ok := selectorItem["properties"].(map[string]any)
	require.True(t, ok, "SelectorItem.properties must be a map")
	selVer, ok := selProps["version"].(map[string]any)
	require.True(t, ok, "SelectorItem.version must be defined")
	assert.Equal(t, "#/components/schemas/VersionConstraintString", selVer["$ref"])
	assert.Equal(t, "VersionConstraintString", selVer["x-go-type"])

	// Verify RelationshipDefinition.version remains exact SemverString
	relEntityBytes, err := os.ReadFile(filepath.Join("..", "schemas", "constructs", "v1beta3", "relationship", "relationship.yaml"))
	require.NoError(t, err)
	var relDoc map[string]any
	require.NoError(t, yaml.Unmarshal(relEntityBytes, &relDoc))
	relProps, ok := relDoc["properties"].(map[string]any)
	require.True(t, ok, "RelationshipDefinition properties must be a map")
	relVer, ok := relProps["version"].(map[string]any)
	require.True(t, ok, "RelationshipDefinition.version must exist")
	assert.Equal(t, "../../v1beta2/core/api.yml#/components/schemas/SemverString", relVer["$ref"])

	// Verify global semverString in v1alpha1/core/api.yml was not relaxed to allow operators
	coreBytes, err := os.ReadFile(filepath.Join("..", "schemas", "constructs", "v1alpha1", "core", "api.yml"))
	require.NoError(t, err)
	var coreDoc map[string]any
	require.NoError(t, yaml.Unmarshal(coreBytes, &coreDoc))
	coreComps, ok := coreDoc["components"].(map[string]any)
	require.True(t, ok, "v1alpha1/core components must be a map")
	coreSchemas, ok := coreComps["schemas"].(map[string]any)
	require.True(t, ok, "v1alpha1/core schemas must be a map")
	semverSchema, ok := coreSchemas["semverString"].(map[string]any)
	require.True(t, ok, "semverString must exist")
	semverPattern, ok := semverSchema["pattern"].(string)
	require.True(t, ok, "semverString must have pattern")
	semverRe, err := regexp.Compile(semverPattern)
	require.NoError(t, err)
	assert.False(t, semverRe.MatchString(">=v1.25.2"), "global semverString must continue rejecting operators")
}
