package validation

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gopkg.in/yaml.v3"
)

func TestKubernetesResourceContract(t *testing.T) {
	root := filepath.Join("..", "schemas", "constructs", "v1beta3", "kubernetes_resource")

	apiBytes, err := os.ReadFile(filepath.Join(root, "api.yml"))
	require.NoError(t, err)

	var apiDoc map[string]any
	require.NoError(t, yaml.Unmarshal(apiBytes, &apiDoc))

	paths, ok := apiDoc["paths"].(map[string]any)
	require.True(t, ok, "api.yml must define paths map")
	assert.Empty(t, paths, "definition construct must keep paths empty")

	components := apiDoc["components"].(map[string]any)
	schemas := components["schemas"].(map[string]any)
	for _, name := range []string{
		"KubernetesResource",
		"KubernetesKeyValue",
		"KubernetesResourceObjectMeta",
		"KubernetesResourceSpec",
		"KubernetesResourceStatus",
	} {
		assert.Contains(t, schemas, name, "api.yml must declare %s", name)
	}

	krBytes, err := os.ReadFile(filepath.Join(root, "kubernetes_resource.yaml"))
	require.NoError(t, err)

	var krDoc map[string]any
	require.NoError(t, yaml.Unmarshal(krBytes, &krDoc))
	assert.Equal(t, false, krDoc["additionalProperties"])

	props := krDoc["properties"].(map[string]any)
	for _, field := range []string{
		"id",
		"apiVersion",
		"kind",
		"model",
		"metadata",
		"spec",
		"status",
		"clusterId",
		"patternResource",
		"componentMetadata",
		"additionalFields",
		"deletedAt",
	} {
		assert.Contains(t, props, field, "KubernetesResource must define %s", field)
	}

	// Verify explicit snake_case GORM column tags on recased wire fields
	expectedGORM := map[string]string{
		"clusterId":         "column:cluster_id",
		"patternResource":   "column:pattern_resource",
		"componentMetadata": "column:component_metadata;type:bytes;serializer:json",
		"deletedAt":         "index",
	}
	for field, wantTag := range expectedGORM {
		prop := props[field].(map[string]any)
		extra := prop["x-oapi-codegen-extra-tags"].(map[string]any)
		assert.Equal(t, wantTag, extra["gorm"], "unexpected gorm tag on %s", field)
	}

	// Ensure DeletedAt is omitted on wire JSON
	deletedAt := props["deletedAt"].(map[string]any)
	deletedAtExtra := deletedAt["x-oapi-codegen-extra-tags"].(map[string]any)
	assert.Equal(t, "-", deletedAtExtra["json"])

	// Verify UniqueID gorm tag on KubernetesKeyValue
	kv := schemas["KubernetesKeyValue"].(map[string]any)
	kvProps := kv["properties"].(map[string]any)
	kvUnique := kvProps["uniqueId"].(map[string]any)
	kvUniqueExtra := kvUnique["x-oapi-codegen-extra-tags"].(map[string]any)
	assert.Equal(t, "column:unique_id;index", kvUniqueExtra["gorm"])
	assert.Equal(t, "uniqueId", kvUniqueExtra["json"])
}
