package connection

import (
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/meshkit/database"
	"github.com/stretchr/testify/require"

	"github.com/meshery/schemas/models/core"
	modelv1beta1 "github.com/meshery/schemas/models/v1beta1/model"
)

func newDefinitionDB(t *testing.T) *database.Handler {
	t.Helper()
	db, err := database.New(database.Options{
		Engine:   database.SQLITE,
		Filename: "file:" + uuid.Must(uuid.NewV4()).String() + "?mode=memory&cache=shared",
	})
	require.NoError(t, err)
	require.NoError(t, db.AutoMigrate(&ConnectionDefinition{}))
	t.Cleanup(func() { _ = db.DBClose() })
	return &db
}

func newDefinition(kind, modelName, modelVersion string) ConnectionDefinition {
	return ConnectionDefinition{
		Kind: kind,
		Name: kind + " connection",
		ModelReference: &modelv1beta1.ModelReference{
			Name:    modelName,
			Version: "v1.0.0",
			Model:   modelv1beta1.Model{Version: core.SemverString(modelVersion)},
		},
	}
}

func countDefinitions(t *testing.T, db *database.Handler) int64 {
	t.Helper()
	var n int64
	require.NoError(t, db.Model(&ConnectionDefinition{}).Count(&n).Error)
	return n
}

// TestCreate_RepeatedRegistrationKeepsOneRow covers meshery/meshery#25134:
// registering the same definition again (as every Meshery Server boot does)
// must reuse the existing row instead of inserting a duplicate.
func TestCreate_RepeatedRegistrationKeepsOneRow(t *testing.T) {
	db := newDefinitionDB(t)
	hostID := uuid.Must(uuid.NewV4())

	var firstID uuid.UUID
	for i := 0; i < 3; i++ {
		def := newDefinition("github", "github", "v1.0.0")
		id, err := def.Create(db, hostID)
		require.NoError(t, err)
		if i == 0 {
			firstID = id
		}
		require.Equal(t, firstID, id, "pass %d returned a different ID", i+1)
		require.EqualValues(t, 1, countDefinitions(t, db), "pass %d", i+1)
	}
}

func TestCreate_DistinctDefinitionsGetDistinctRows(t *testing.T) {
	db := newDefinitionDB(t)
	hostA := uuid.Must(uuid.NewV4())
	hostB := uuid.Must(uuid.NewV4())

	github := newDefinition("github", "github", "v1.0.0")
	idGithub, err := github.Create(db, hostA)
	require.NoError(t, err)

	artifactHub := newDefinition("artifacthub", "artifacthub", "v1.0.0")
	idArtifactHub, err := artifactHub.Create(db, hostA)
	require.NoError(t, err)

	otherHost := newDefinition("github", "github", "v1.0.0")
	idOtherHost, err := otherHost.Create(db, hostB)
	require.NoError(t, err)

	require.NotEqual(t, idGithub, idArtifactHub)
	require.NotEqual(t, idGithub, idOtherHost)
	require.EqualValues(t, 3, countDefinitions(t, db))
}

func TestGenerateID_ChangesWithModelVersion(t *testing.T) {
	a := newDefinition("github", "github", "v1.0.0")
	b := newDefinition("github", "github", "v2.0.0")
	idA, err := a.GenerateID()
	require.NoError(t, err)
	idB, err := b.GenerateID()
	require.NoError(t, err)
	require.NotEqual(t, idA, idB)
}

func TestGenerateID_IsStable(t *testing.T) {
	a := newDefinition("github", "github", "v1.0.0")
	b := newDefinition("github", "github", "v1.0.0")
	b.Name = "renamed"
	idA, err := a.GenerateID()
	require.NoError(t, err)
	idB, err := b.GenerateID()
	require.NoError(t, err)
	require.Equal(t, idA, idB)

	noModel := ConnectionDefinition{Kind: "github"}
	_, err = noModel.GenerateID()
	require.NoError(t, err)
}

// TestGenerateID_PinnedFormat pins the identity and row-ID formats. Changing
// either changes every stored key, so a change here must be deliberate.
func TestGenerateID_PinnedFormat(t *testing.T) {
	def := newDefinition("github", "github", "v1.0.0")
	identity, err := def.GenerateID()
	require.NoError(t, err)
	require.Equal(t, "ed272576-7ed8-b356-c626-2f2d7121ef06", identity.String())

	hostID := uuid.FromStringOrNil("00000000-0000-0000-0000-000000000001")
	require.Equal(t, "5ccf5456-6b52-2d7c-cb3d-d38e720cacd2", connectionDefinitionRowID(identity, hostID).String())
}

func TestGenerateID_EachInputChangesIdentity(t *testing.T) {
	base := newDefinition("github", "github", "v1.0.0")
	baseID, err := base.GenerateID()
	require.NoError(t, err)

	cases := map[string]ConnectionDefinition{
		"kind only":          newDefinition("artifacthub", "github", "v1.0.0"),
		"model name only":    newDefinition("github", "meshery-core", "v1.0.0"),
		"model version only": newDefinition("github", "github", "v2.0.0"),
	}
	for name, def := range cases {
		id, err := def.GenerateID()
		require.NoError(t, err)
		require.NotEqual(t, baseID, id, name)
	}
}

func TestCreate_RejectsEmptyKind(t *testing.T) {
	db := newDefinitionDB(t)
	def := newDefinition("", "github", "v1.0.0")
	id, err := def.Create(db, uuid.Must(uuid.NewV4()))
	require.Error(t, err)
	require.Equal(t, uuid.Nil, id)
	require.EqualValues(t, 0, countDefinitions(t, db))
}

// TestCreate_ChangedContentKeepsStoredRow pins what re-registration does when
// a non-identity field changed: the first stored row is kept. Changing a
// definition's content requires a model version bump.
func TestCreate_ChangedContentKeepsStoredRow(t *testing.T) {
	db := newDefinitionDB(t)
	hostID := uuid.Must(uuid.NewV4())

	first := newDefinition("github", "github", "v1.0.0")
	first.Name = "GitHub"
	id, err := first.Create(db, hostID)
	require.NoError(t, err)

	changed := newDefinition("github", "github", "v1.0.0")
	changed.Name = "GitHub (renamed)"
	changedID, err := changed.Create(db, hostID)
	require.NoError(t, err)
	require.Equal(t, id, changedID)

	var stored ConnectionDefinition
	require.NoError(t, db.First(&stored, "id = ?", id).Error)
	require.Equal(t, "GitHub", stored.Name)
	require.EqualValues(t, 1, countDefinitions(t, db))

	bumped := newDefinition("github", "github", "v2.0.0")
	bumped.Name = "GitHub (renamed)"
	bumpedID, err := bumped.Create(db, hostID)
	require.NoError(t, err)
	require.NotEqual(t, id, bumpedID)
	require.EqualValues(t, 2, countDefinitions(t, db))
}
