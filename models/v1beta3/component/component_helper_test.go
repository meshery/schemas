package component

import (
	"path/filepath"
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/meshkit/database"
	core "github.com/meshery/schemas/models/core"
	categoryv1beta1 "github.com/meshery/schemas/models/v1beta1/category"
	modelv1beta2 "github.com/meshery/schemas/models/v1beta2/model"
)

// testComponent returns a fresh component the way the server builds one when
// it reads a model package from disk, so every call is a new registration of
// the same definition.
func testComponent(modelName, kind, apiVersion string) ComponentDefinition {
	return ComponentDefinition{
		SchemaVersion: "components.meshery.io/v1beta1",
		Version:       "v1.0.0",
		DisplayName:   core.InputString(kind),
		Component: Component{
			Kind:    kind,
			Version: apiVersion,
			Schema:  `{"type":"object"}`,
		},
		Model: &modelv1beta2.ModelDefinition{
			SchemaVersion: "models.meshery.io/v1beta1",
			Version:       "v1.0.0",
			Name:          modelName,
			DisplayName:   modelName,
			Model:         modelv1beta2.Model{Version: "v1.2.3"},
		},
	}
}

func openTestDB(t *testing.T, filename string) database.Handler {
	t.Helper()
	handler, err := database.New(database.Options{
		Engine:   database.SQLITE,
		Filename: filename,
	})
	if err != nil {
		t.Fatalf("open sqlite: %v", err)
	}
	if err := handler.AutoMigrate(
		&categoryv1beta1.CategoryDefinition{},
		&modelv1beta2.ModelDefinition{},
		&ComponentDefinition{},
	); err != nil {
		t.Fatalf("automigrate: %v", err)
	}
	return handler
}

func countComponents(t *testing.T, handler *database.Handler) int64 {
	t.Helper()
	var count int64
	if err := handler.Model(&ComponentDefinition{}).Count(&count).Error; err != nil {
		t.Fatalf("count components: %v", err)
	}
	return count
}

func idFor(t *testing.T, c ComponentDefinition) uuid.UUID {
	t.Helper()
	id, err := c.GenerateID()
	if err != nil {
		t.Fatalf("GenerateID: %v", err)
	}
	return id
}

func TestGenerateIDIsStable(t *testing.T) {
	modelID := core.Uuid(uuid.Must(uuid.NewV4()))
	base := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	base.ModelID = &modelID

	same := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	same.ModelID = &modelID
	if idFor(t, base) != idFor(t, same) {
		t.Fatal("the same component got two different IDs")
	}

	// Display fields are not part of the identity.
	renamed := same
	renamed.DisplayName = "EC2 Instance"
	renamed.Description = "an instance"
	if idFor(t, renamed) != idFor(t, base) {
		t.Fatal("changing the display name or description changed the ID")
	}

	otherModelID := core.Uuid(uuid.Must(uuid.NewV4()))
	tests := []struct {
		name   string
		change func(c *ComponentDefinition)
	}{
		{"kind", func(c *ComponentDefinition) { c.Component.Kind = "VPC" }},
		{"apiVersion", func(c *ComponentDefinition) { c.Component.Version = "ec2.services.k8s.aws/v1beta1" }},
		{"model", func(c *ComponentDefinition) { c.ModelID = &otherModelID }},
		{"definition version", func(c *ComponentDefinition) { c.Version = "v1.1.0" }},
		{"schemaVersion", func(c *ComponentDefinition) { c.SchemaVersion = "components.meshery.io/v1beta2" }},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			other := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
			other.ModelID = &modelID
			tt.change(&other)
			if idFor(t, other) == idFor(t, base) {
				t.Fatalf("components with a different %s got the same ID", tt.name)
			}
		})
	}
}

// The ID has to be the same in every process and every release, otherwise
// a server that is upgraded would see all of its components as new. This
// pins the value for one component so a change to what GenerateID hashes
// does not go unnoticed.
func TestGenerateIDIsFixedForAKnownComponent(t *testing.T) {
	modelID := core.Uuid(uuid.Must(uuid.FromString("6f2c1a4e-0b6d-4c1e-9a53-2d7f0e1c8b9a")))
	c := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	c.ModelID = &modelID

	want := uuid.Must(uuid.FromString("d65a875c-4318-5e6b-dd09-a7fd8535c3bc"))
	if got := idFor(t, c); got != want {
		t.Fatalf("GenerateID = %s, want %s", got, want)
	}
}

// Without a model ID the same kind would get the same ID in every model, so
// GenerateID refuses to make one. A pointer to the nil UUID counts as no
// model ID.
func TestGenerateIDNeedsModelID(t *testing.T) {
	nilUUID := core.Uuid(uuid.Nil)
	tests := []struct {
		name    string
		modelID *core.Uuid
	}{
		{"nil pointer", nil},
		{"nil UUID", &nilUUID},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			c := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
			c.ModelID = tt.modelID
			if _, err := c.GenerateID(); err == nil {
				t.Fatal("expected an error for a component without a model ID")
			}
		})
	}
}

// Without a kind, two different components of one model with the same
// apiVersion would get the same ID, and Create would keep the first and
// silently drop the second. GenerateID refuses, so Create returns an error
// instead of a row that belongs to another component.
func TestGenerateIDNeedsKind(t *testing.T) {
	modelID := core.Uuid(uuid.Must(uuid.NewV4()))
	c := testComponent("aws-ec2-controller", "", "ec2.services.k8s.aws/v1alpha1")
	c.ModelID = &modelID
	if _, err := c.GenerateID(); err == nil {
		t.Fatal("expected an error for a component without a kind")
	}

	handler := openTestDB(t, ":memory:")
	hostID := uuid.Must(uuid.NewV4())
	first := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	if _, err := first.Create(&handler, hostID); err != nil {
		t.Fatalf("create component with a kind: %v", err)
	}
	noKind := testComponent("aws-ec2-controller", "", "ec2.services.k8s.aws/v1alpha1")
	if _, err := noKind.Create(&handler, hostID); err == nil {
		t.Fatal("expected Create to fail for a component without a kind")
	}
	if got := countComponents(t, &handler); got != 1 {
		t.Fatalf("expected 1 component row, found %d", got)
	}
}

// Registering the same component twice, as the server does on every start,
// must leave a single row.
func TestCreateTwiceKeepsOneRow(t *testing.T) {
	handler := openTestDB(t, ":memory:")
	hostID := uuid.Must(uuid.NewV4())

	first := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	firstID, err := first.Create(&handler, hostID)
	if err != nil {
		t.Fatalf("first create: %v", err)
	}

	second := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	secondID, err := second.Create(&handler, hostID)
	if err != nil {
		t.Fatalf("second create: %v", err)
	}

	if firstID == uuid.Nil {
		t.Fatal("create returned a nil ID")
	}
	if secondID != firstID {
		t.Fatalf("second create returned %s, want %s", secondID, firstID)
	}
	if got := countComponents(t, &handler); got != 1 {
		t.Fatalf("expected 1 component row, found %d", got)
	}
}

// Different components, and the same kind in a different model, still get
// their own rows.
func TestCreateKeepsDifferentComponentsApart(t *testing.T) {
	handler := openTestDB(t, ":memory:")
	hostID := uuid.Must(uuid.NewV4())

	components := []ComponentDefinition{
		testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1"),
		testComponent("aws-ec2-controller", "VPC", "ec2.services.k8s.aws/v1alpha1"),
		testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1beta1"),
		testComponent("some-other-model", "Instance", "ec2.services.k8s.aws/v1alpha1"),
	}
	seen := map[uuid.UUID]bool{}
	for i := range components {
		id, err := components[i].Create(&handler, hostID)
		if err != nil {
			t.Fatalf("create %d: %v", i, err)
		}
		if seen[id] {
			t.Fatalf("component %d reused an ID that belongs to another component", i)
		}
		seen[id] = true
	}
	if got := countComponents(t, &handler); got != int64(len(components)) {
		t.Fatalf("expected %d component rows, found %d", len(components), got)
	}
}

// A second server sharing the database, with its own connection and lock,
// must find the row the first one wrote instead of adding another. The case
// where both miss the row and race on the insert is covered by
// TestInsertIgnoringConflictIsNoOpOnDuplicate.
func TestCreateAcrossConnectionsKeepsOneRow(t *testing.T) {
	dbFile := filepath.Join(t.TempDir(), "registry.db")
	first := openTestDB(t, dbFile)
	second := openTestDB(t, dbFile)
	hostID := uuid.Must(uuid.NewV4())

	a := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	aID, err := a.Create(&first, hostID)
	if err != nil {
		t.Fatalf("create on first connection: %v", err)
	}
	b := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	bID, err := b.Create(&second, hostID)
	if err != nil {
		t.Fatalf("create on second connection: %v", err)
	}
	if aID != bID {
		t.Fatalf("connections got different IDs: %s and %s", aID, bID)
	}
	if got := countComponents(t, &first); got != 1 {
		t.Fatalf("expected 1 component row, found %d", got)
	}
}

// insertIgnoringConflict is what covers the case where another process
// inserted the row between the check and the insert.
func TestInsertIgnoringConflictIsNoOpOnDuplicate(t *testing.T) {
	handler := openTestDB(t, ":memory:")
	modelID := core.Uuid(uuid.Must(uuid.NewV4()))

	c := testComponent("aws-ec2-controller", "Instance", "ec2.services.k8s.aws/v1alpha1")
	c.Model = nil
	c.ModelID = &modelID
	c.ID = idFor(t, c)

	if err := c.insertIgnoringConflict(&handler); err != nil {
		t.Fatalf("first insert: %v", err)
	}
	if err := c.insertIgnoringConflict(&handler); err != nil {
		t.Fatalf("duplicate insert returned an error: %v", err)
	}
	if got := countComponents(t, &handler); got != 1 {
		t.Fatalf("expected 1 component row, found %d", got)
	}
}
