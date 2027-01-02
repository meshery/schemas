package component

import (
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/meshkit/database"
	"github.com/stretchr/testify/require"

	"github.com/meshery/schemas/models/core"
	categoryv1beta1 "github.com/meshery/schemas/models/v1beta1/category"
	modelv1beta2 "github.com/meshery/schemas/models/v1beta2/model"
	connectionv1beta3 "github.com/meshery/schemas/models/v1beta3/connection"
)

// scaffoldComponent is the component an unedited `mesheryctl model init`
// scaffold carries: a kind and version, and no schema.
func scaffoldComponent(isAnnotation bool) ComponentDefinition {
	return ComponentDefinition{
		SchemaVersion: "components.meshery.io/v1beta3",
		Version:       "v1.0.0",
		DisplayName:   "Test Component",
		Metadata:      ComponentDefinition_Metadata{IsAnnotation: isAnnotation},
		Component:     Component{Kind: "TestComponent", Version: "v1"},
		Model: &modelv1beta2.ModelDefinition{
			SchemaVersion: "models.meshery.io/v1beta2",
			Version:       "v1.0.0",
			Name:          "test-model",
			DisplayName:   "Test Model",
			Status:        modelv1beta2.Enabled,
			Registrant: connectionv1beta3.Connection{
				Kind:           "github",
				ConnectionType: "registry",
				SchemaVersion:  "connections.meshery.io/v1beta3",
			},
			Category: categoryv1beta1.CategoryDefinition{Name: "Uncategorized"},
			Model:    modelv1beta2.Model{Version: "v1.0.0"},
		},
	}
}

func newComponentDB(t *testing.T) *database.Handler {
	t.Helper()
	db, err := database.New(database.Options{
		Engine:   database.SQLITE,
		Filename: "file:" + uuid.Must(uuid.NewV4()).String() + "?mode=memory&cache=shared",
	})
	require.NoError(t, err)
	require.NoError(t, db.AutoMigrate(&categoryv1beta1.CategoryDefinition{}, &modelv1beta2.ModelDefinition{}, &ComponentDefinition{}))
	t.Cleanup(func() { _ = db.DBClose() })
	return &db
}

func storedComponentIDs(t *testing.T, db *database.Handler) []uuid.UUID {
	t.Helper()
	var ids []uuid.UUID
	require.NoError(t, db.Model(&ComponentDefinition{}).Pluck("id", &ids).Error)
	return ids
}

// meshery/schemas#1359: Create returned (uuid.Nil, nil) for this component, so
// a caller counted it as registered although no row was stored.
func TestCreate_ReportsSkippedComponentWithEmptySchema(t *testing.T) {
	db := newComponentDB(t)
	c := scaffoldComponent(false)

	id, err := c.Create(db, uuid.Must(uuid.NewV4()))

	require.ErrorIs(t, err, core.ErrComponentSkipped)
	require.Equal(t, uuid.Nil, id)
	require.Empty(t, storedComponentIDs(t, db))
}

// meshery/schemas#1359 names non-annotation components only: an annotation
// carries no schema by design and is stored.
func TestCreate_StoresAnnotationWithEmptySchema(t *testing.T) {
	db := newComponentDB(t)
	c := scaffoldComponent(true)

	id, err := c.Create(db, uuid.Must(uuid.NewV4()))

	require.NoError(t, err)
	require.NotEqual(t, uuid.Nil, id)
	require.Equal(t, []uuid.UUID{id}, storedComponentIDs(t, db))
}

// meshery/schemas#1670 review: a skipped component is reported as skipped even
// when it has no model, so the skip error wins over the nil-model error.
func TestCreate_SkipWinsOverNilModel(t *testing.T) {
	db := newComponentDB(t)
	c := scaffoldComponent(false)
	c.Model = nil

	id, err := c.Create(db, uuid.Must(uuid.NewV4()))

	require.ErrorIs(t, err, core.ErrComponentSkipped)
	require.Equal(t, uuid.Nil, id)
}

// meshery/schemas#1670 review: a nil model is refused before an ID is generated,
// so the component is not left with an ID it never received in storage.
func TestCreate_NilModelLeavesIDUnset(t *testing.T) {
	db := newComponentDB(t)
	c := scaffoldComponent(false)
	c.Component.Schema = `{"type":"object"}`
	c.Model = nil

	id, err := c.Create(db, uuid.Must(uuid.NewV4()))

	require.Error(t, err)
	require.NotErrorIs(t, err, core.ErrComponentSkipped)
	require.Equal(t, uuid.Nil, id)
	require.Equal(t, uuid.Nil, c.ID)
	require.Empty(t, storedComponentIDs(t, db))
}
