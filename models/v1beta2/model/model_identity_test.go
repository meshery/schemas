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
	modelv1beta1 "github.com/meshery/schemas/models/v1beta1/model"
	connectionv1beta3 "github.com/meshery/schemas/models/v1beta3/connection"
)

func newV1beta2Model(name, modelVersion, registrantKind string) ModelDefinition {
	return ModelDefinition{
		SchemaVersion: "models.meshery.io/v1beta2",
		Version:       "v1.0.0",
		Name:          name,
		DisplayName:   "Kubernetes",
		Status:        Enabled,
		Registrant: connectionv1beta3.Connection{
			ID:             uuid.Must(uuid.NewV4()),
			Name:           "GitHub",
			Kind:           registrantKind,
			ConnectionType: "registry",
			SchemaVersion:  "connections.meshery.io/v1beta3",
		},
		Category: categoryv1beta1.CategoryDefinition{Name: "Orchestration & Management"},
		Model:    Model{Version: modelVersion},
	}
}

// The bug in #1449: the same model got a different ID in v1beta1 and v1beta2
// because the ID hashed each version's JSON representation.
func TestGenerateID_SameAcrossRepresentationVersions(t *testing.T) {
	v2 := newV1beta2Model("kubernetes", "v1.31.0", "github")

	v1 := modelv1beta1.ModelDefinition{
		SchemaVersion: "models.meshery.io/v1beta1",
		Version:       "v0.7.0",
		Name:          "kubernetes",
		DisplayName:   "Kubernetes (old)",
		Status:        modelv1beta1.Ignored,
		Registrant: connectionv1beta1.Connection{
			ID:            uuid.Must(uuid.NewV4()),
			Name:          "GitHub registrant",
			Kind:          "github",
			Type:          "registry",
			SchemaVersion: "connections.meshery.io/v1beta1",
		},
		Model: modelv1beta1.Model{Version: "v1.31.0"},
	}

	idV1, err := v1.GenerateID()
	require.NoError(t, err)
	idV2, err := v2.GenerateID()
	require.NoError(t, err)
	require.Equal(t, idV1, idV2)
}

func TestGenerateID_IgnoresNonIdentityFields(t *testing.T) {
	m := newV1beta2Model("kubernetes", "v1.31.0", "github")
	want, err := m.GenerateID()
	require.NoError(t, err)

	changed := m
	changed.SchemaVersion = "models.meshery.io/v1beta9"
	changed.Version = "v9.9.9"
	changed.DisplayName = "Renamed"
	changed.Status = Ignored
	changed.ID = uuid.Must(uuid.NewV4())
	changed.Registrant.ID = uuid.Must(uuid.NewV4())
	changed.Registrant.Name = "another name"
	changed.Registrant.Status = "deleted"

	got, err := changed.GenerateID()
	require.NoError(t, err)
	require.Equal(t, want, got)
}

func TestGenerateID_IdentityFieldsChangeID(t *testing.T) {
	base := newV1beta2Model("kubernetes", "v1.31.0", "github")
	baseID, err := base.GenerateID()
	require.NoError(t, err)

	for name, m := range map[string]ModelDefinition{
		"name":            newV1beta2Model("istio", "v1.31.0", "github"),
		"model version":   newV1beta2Model("kubernetes", "v1.32.0", "github"),
		"registrant kind": newV1beta2Model("kubernetes", "v1.31.0", "artifacthub"),
	} {
		id, err := m.GenerateID()
		require.NoError(t, err)
		require.NotEqual(t, baseID, id, name)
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

// insertLegacyRow stores a model under an ID that is not the new identity,
// the way rows registered before #1449 are stored.
func insertLegacyRow(t *testing.T, db *database.Handler, m ModelDefinition, hostID uuid.UUID) uuid.UUID {
	t.Helper()
	legacyID := uuid.Must(uuid.NewV4())
	m.ID = legacyID
	m.RegistrantId = hostID
	require.NoError(t, db.Omit(clause.Associations).Create(&m).Error)
	return legacyID
}

func TestCreate_ReusesRowStoredUnderLegacyID(t *testing.T) {
	db := newModelDB(t)
	hostID := uuid.Must(uuid.NewV4())
	legacyID := insertLegacyRow(t, db, newV1beta2Model("kubernetes", "v1.31.0", "github"), hostID)

	m := newV1beta2Model("kubernetes", "v1.31.0", "github")
	newID, err := m.GenerateID()
	require.NoError(t, err)
	require.NotEqual(t, legacyID, newID, "precondition: the legacy row is not under the new ID")

	got, err := m.Create(db, hostID)
	require.NoError(t, err)
	require.Equal(t, legacyID, got, "Create must return the existing row's ID")
	require.EqualValues(t, 1, countModels(t, db), "Create must not insert a duplicate")
}

func TestCreate_IsIdempotent(t *testing.T) {
	db := newModelDB(t)
	hostID := uuid.Must(uuid.NewV4())

	first := newV1beta2Model("kubernetes", "v1.31.0", "github")
	id1, err := first.Create(db, hostID)
	require.NoError(t, err)

	identityID, err := first.GenerateID()
	require.NoError(t, err)
	require.Equal(t, core.ModelRowID(identityID, hostID), id1, "a new row is stored under the row ID")

	second := newV1beta2Model("kubernetes", "v1.31.0", "github")
	id2, err := second.Create(db, hostID)
	require.NoError(t, err)
	require.Equal(t, id1, id2)
	require.EqualValues(t, 1, countModels(t, db))
}

func TestCreate_DifferentModelVersionInsertsNewRow(t *testing.T) {
	db := newModelDB(t)
	hostID := uuid.Must(uuid.NewV4())
	legacyID := insertLegacyRow(t, db, newV1beta2Model("kubernetes", "v1.31.0", "github"), hostID)

	m := newV1beta2Model("kubernetes", "v1.32.0", "github")
	got, err := m.Create(db, hostID)
	require.NoError(t, err)
	require.NotEqual(t, legacyID, got)
	require.EqualValues(t, 2, countModels(t, db))
}

func TestCreate_OtherRegistrantInsertsNewRow(t *testing.T) {
	db := newModelDB(t)
	legacyID := insertLegacyRow(t, db, newV1beta2Model("kubernetes", "v1.31.0", "github"), uuid.Must(uuid.NewV4()))

	m := newV1beta2Model("kubernetes", "v1.31.0", "github")
	got, err := m.Create(db, uuid.Must(uuid.NewV4()))
	require.NoError(t, err)
	require.NotEqual(t, legacyID, got, "a row from another registrant is not reused")
	require.EqualValues(t, 2, countModels(t, db))
}

// Two hosts of the same registrant kind share the model's identity but each
// gets its own row; before ModelRowID the second insert hit a primary-key error.
func TestCreate_SameModelFromTwoHostsInsertsTwoRows(t *testing.T) {
	db := newModelDB(t)
	hostA := uuid.Must(uuid.NewV4())
	hostB := uuid.Must(uuid.NewV4())

	a := newV1beta2Model("kubernetes", "v1.31.0", "github")
	idA, err := a.Create(db, hostA)
	require.NoError(t, err)

	b := newV1beta2Model("kubernetes", "v1.31.0", "github")
	idB, err := b.Create(db, hostB)
	require.NoError(t, err)

	require.NotEqual(t, idA, idB)
	require.EqualValues(t, 2, countModels(t, db))
}

func TestCreate_RejectsEmptyName(t *testing.T) {
	db := newModelDB(t)
	m := newV1beta2Model("", "v1.31.0", "github")
	_, err := m.Create(db, uuid.Must(uuid.NewV4()))
	require.Error(t, err)
	require.EqualValues(t, 0, countModels(t, db))
}

// v1beta1 and v1beta2 share the model_dbs table. A model registered through
// v1beta1 is the same model when it is registered again through v1beta2.
func TestCreate_ReusesRowCreatedThroughV1beta1(t *testing.T) {
	db := newModelDB(t)
	require.NoError(t, db.AutoMigrate(&modelv1beta1.ModelDefinition{}))
	hostID := uuid.Must(uuid.NewV4())

	old := modelv1beta1.ModelDefinition{
		SchemaVersion: "models.meshery.io/v1beta1",
		Name:          "kubernetes",
		Registrant:    connectionv1beta1.Connection{Kind: "github"},
		Category:      categoryv1beta1.CategoryDefinition{Name: "Orchestration & Management"},
		Model:         modelv1beta1.Model{Version: "v1.31.0"},
	}
	oldID, err := old.Create(db, hostID)
	require.NoError(t, err)

	m := newV1beta2Model("kubernetes", "v1.31.0", "github")
	got, err := m.Create(db, hostID)
	require.NoError(t, err)
	require.Equal(t, oldID, got)
	require.EqualValues(t, 1, countModels(t, db))
}
