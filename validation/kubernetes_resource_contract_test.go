package validation

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gopkg.in/yaml.v3"
)

func requireMap(t *testing.T, v any, label string) map[string]any {
	t.Helper()
	m, ok := v.(map[string]any)
	require.True(t, ok, "%s must be a map", label)
	return m
}

func TestKubernetesResourceContract(t *testing.T) {
	root := filepath.Join("..", "schemas", "constructs", "v1beta3", "kubernetes_resource")

	apiBytes, err := os.ReadFile(filepath.Join(root, "api.yml"))
	require.NoError(t, err)

	var apiDoc map[string]any
	require.NoError(t, yaml.Unmarshal(apiBytes, &apiDoc))

	paths := requireMap(t, apiDoc["paths"], "api.yml paths")
	assert.Empty(t, paths, "definition construct must keep paths empty")

	components := requireMap(t, apiDoc["components"], "api.yml components")
	schemas := requireMap(t, components["schemas"], "api.yml components.schemas")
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

	reqSlice, ok := krDoc["required"].([]any)
	require.True(t, ok, "KubernetesResource required must be a list")
	assert.ElementsMatch(t, []any{"id", "apiVersion", "kind", "model"}, reqSlice)

	props := requireMap(t, krDoc["properties"], "KubernetesResource properties")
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
		prop := requireMap(t, props[field], "KubernetesResource."+field)
		extra := requireMap(t, prop["x-oapi-codegen-extra-tags"], "KubernetesResource."+field+".x-oapi-codegen-extra-tags")
		assert.Equal(t, wantTag, extra["gorm"], "unexpected gorm tag on %s", field)
	}

	// Verify omitempty on non-nullable optional object/map fields
	metadataExtra := requireMap(t, requireMap(t, props["metadata"], "metadata")["x-oapi-codegen-extra-tags"], "metadata.extra")
	assert.Equal(t, "metadata,omitempty", metadataExtra["json"])
	compMetaExtra := requireMap(t, requireMap(t, props["componentMetadata"], "componentMetadata")["x-oapi-codegen-extra-tags"], "componentMetadata.extra")
	assert.Equal(t, "componentMetadata,omitempty", compMetaExtra["json"])

	// Ensure DeletedAt generates non-pointer gorm.DeletedAt and is omitted on wire JSON
	deletedAt := requireMap(t, props["deletedAt"], "KubernetesResource.deletedAt")
	assert.Equal(t, "gorm.DeletedAt", deletedAt["x-go-type"])
	assert.Equal(t, true, deletedAt["x-go-type-skip-optional-pointer"])
	deletedAtExtra := requireMap(t, deletedAt["x-oapi-codegen-extra-tags"], "deletedAt.x-oapi-codegen-extra-tags")
	assert.Equal(t, "-", deletedAtExtra["json"])

	// Verify UniqueID gorm tag on KubernetesKeyValue
	kv := requireMap(t, schemas["KubernetesKeyValue"], "KubernetesKeyValue")
	kvProps := requireMap(t, kv["properties"], "KubernetesKeyValue.properties")
	kvUnique := requireMap(t, kvProps["uniqueId"], "KubernetesKeyValue.uniqueId")
	kvUniqueExtra := requireMap(t, kvUnique["x-oapi-codegen-extra-tags"], "KubernetesKeyValue.uniqueId.extra")
	assert.Equal(t, "column:unique_id;index", kvUniqueExtra["gorm"])
	assert.Equal(t, "uniqueId", kvUniqueExtra["json"])

	// Verify KubernetesResourceObjectMeta matches MeshSync model (name index, deletionGracePeriodSeconds *int64, stored ownerReferences, gorm:"-" exclusions)
	meta := requireMap(t, schemas["KubernetesResourceObjectMeta"], "KubernetesResourceObjectMeta")
	metaProps := requireMap(t, meta["properties"], "KubernetesResourceObjectMeta.properties")

	nameProp := requireMap(t, metaProps["name"], "KubernetesResourceObjectMeta.name")
	nameExtra := requireMap(t, nameProp["x-oapi-codegen-extra-tags"], "KubernetesResourceObjectMeta.name.extra")
	assert.Equal(t, "index", nameExtra["gorm"])

	dgp := requireMap(t, metaProps["deletionGracePeriodSeconds"], "KubernetesResourceObjectMeta.deletionGracePeriodSeconds")
	assert.Equal(t, "integer", dgp["type"])
	assert.Equal(t, "int64", dgp["format"])
	assert.Equal(t, true, dgp["nullable"])
	assert.Nil(t, dgp["x-go-type-skip-optional-pointer"])

	// ownerReferences is stored, and stays a pointer in Go so that a reader can
	// tell null (ownership not known yet) from "" (no owner).
	owners := requireMap(t, metaProps["ownerReferences"], "KubernetesResourceObjectMeta.ownerReferences")
	assert.Equal(t, "string", owners["type"])
	assert.Equal(t, true, owners["nullable"])
	assert.Nil(t, owners["x-go-type-skip-optional-pointer"])
	assert.NotContains(t, meta["required"], "ownerReferences")
	ownersExtra := requireMap(t, owners["x-oapi-codegen-extra-tags"], "KubernetesResourceObjectMeta.ownerReferences.extra")
	assert.Equal(t, "column:owner_references", ownersExtra["gorm"])

	for _, excluded := range []string{"finalizers", "managedFields"} {
		prop := requireMap(t, metaProps[excluded], "KubernetesResourceObjectMeta."+excluded)
		extra := requireMap(t, prop["x-oapi-codegen-extra-tags"], "KubernetesResourceObjectMeta."+excluded+".extra")
		assert.Equal(t, "-", extra["gorm"], "%s must carry gorm:\"-\"", excluded)
	}
}
