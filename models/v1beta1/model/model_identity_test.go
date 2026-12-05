package model

import (
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/meshkit/database"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm/clause"

	"github.com/meshery/schemas/models/core"
	categoryv1beta1 "github.com/meshery/schemas/models/v1beta1/category"
	connectionv1beta1 "github.com/meshery/schemas/models/v1beta1/connection"
)

func newV1beta1Model(name, modelVersion string) ModelDefinition {
	return ModelDefinition{
		SchemaVersion: "models.meshery.io/v1beta1",
		Name:          name,
		Registrant: connectionv1beta1.Connection{
			ID:   uuid.Must(uuid.NewV4()),
			Kind: "github",
		},
		Category: categoryv1beta1.CategoryDefinition{Name: "Orchestration & Management"},
		Model:    Model{Version: core.SemverString(modelVersion)},
	}
}

func newModelDB(t *testing.T) *database.Handler {
	t.Helper()
	db, err := database.New(database.Options{
		Engine:   database.SQLITE,
		Filename: "file:" + uuid.Must(uuid.NewV4()).String() + "?mode=memory&cache=shared",
	})
	require.NoError(t, err)
	require.NoError(t, db.AutoMigrate(&categoryv1beta1.CategoryDefinition{}, &ModelDefinition{}))
	t.Cleanup(func() { _ = db.DBClose() })
	return &db
}

func countModels(t *testing.T, db *database.Handler) int64 {
	t.Helper()
	var n int64
	require.NoError(t, db.Model(&ModelDefinition{}).Count(&n).Error)
	return n
}

func TestGenerateID_IgnoresRegistrantDetails(t *testing.T) {
	a := newV1beta1Model("kubernetes", "v1.31.0")
	b := newV1beta1Model("kubernetes", "v1.31.0") // different registrant ID
	b.Registrant.Name = "renamed"
	idA, err := a.GenerateID()
	require.NoError(t, err)
	idB, err := b.GenerateID()
	require.NoError(t, err)
	require.Equal(t, idA, idB)
}

func TestCreate_ReusesRowStoredUnderLegacyID(t *testing.T) {
	db := newModelDB(t)
	hostID := uuid.Must(uuid.NewV4())

	legacy := newV1beta1Model("kubernetes", "v1.31.0")
	legacy.ID = uuid.Must(uuid.NewV4())
	legacy.RegistrantId = hostID
	require.NoError(t, db.Omit(clause.Associations).Create(&legacy).Error)

	m := newV1beta1Model("kubernetes", "v1.31.0")
	got, err := m.Create(db, hostID)
	require.NoError(t, err)
	require.Equal(t, legacy.ID, got)
	require.EqualValues(t, 1, countModels(t, db))
}

func TestCreate_IsIdempotent(t *testing.T) {
	db := newModelDB(t)
	hostID := uuid.Must(uuid.NewV4())

	first := newV1beta1Model("kubernetes", "v1.31.0")
	id1, err := first.Create(db, hostID)
	require.NoError(t, err)
	identityID, err := first.GenerateID()
	require.NoError(t, err)
	require.Equal(t, core.ModelRowID(identityID, hostID), id1, "a new row is stored under the row ID")
	second := newV1beta1Model("kubernetes", "v1.31.0")
	id2, err := second.Create(db, hostID)
	require.NoError(t, err)

	require.Equal(t, id1, id2)
	require.EqualValues(t, 1, countModels(t, db))
}

// Two hosts of the same registrant kind share the model's identity but each
// gets its own row; before ModelRowID the second insert hit a primary-key error.
func TestCreate_SameModelFromTwoHostsInsertsTwoRows(t *testing.T) {
	db := newModelDB(t)

	a := newV1beta1Model("kubernetes", "v1.31.0")
	idA, err := a.Create(db, uuid.Must(uuid.NewV4()))
	require.NoError(t, err)

	b := newV1beta1Model("kubernetes", "v1.31.0")
	idB, err := b.Create(db, uuid.Must(uuid.NewV4()))
	require.NoError(t, err)

	require.NotEqual(t, idA, idB)
	require.EqualValues(t, 2, countModels(t, db))
}
