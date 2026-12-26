package core

import (
	"testing"

	"github.com/gofrs/uuid"
	"github.com/stretchr/testify/assert"
)

func TestUUIDOrUUIDNil(t *testing.T) {
	t.Run("returns uuid.Nil when input is nil", func(t *testing.T) {
		result := UUIDOrUUIDNil(nil)
		assert.Equal(t, uuid.Nil, result)
	})

	t.Run("returns dereferenced UUID when input is not nil", func(t *testing.T) {
		testUUID, err := uuid.NewV4()
		assert.NoError(t, err)

		result := UUIDOrUUIDNil(&testUUID)
		assert.Equal(t, testUUID, result)
	})
}

func TestModelIdentityID(t *testing.T) {
	t.Run("is deterministic", func(t *testing.T) {
		assert.Equal(t,
			ModelIdentityID("kubernetes", "v1.31.0", "github"),
			ModelIdentityID("kubernetes", "v1.31.0", "github"))
	})

	// The value is a stored contract: every registered model row is keyed by
	// it. If this assertion fails, the change re-keys every model in every
	// Meshery database. Do not update the expected value to make it pass.
	t.Run("matches the published identity", func(t *testing.T) {
		assert.Equal(t,
			"9e3c3497-1524-dcf0-e832-92c5965a12f2",
			ModelIdentityID("kubernetes", "v1.31.0", "github").String())
	})

	t.Run("each input changes the identity", func(t *testing.T) {
		base := ModelIdentityID("kubernetes", "v1.31.0", "github")
		assert.NotEqual(t, base, ModelIdentityID("istio", "v1.31.0", "github"), "name")
		assert.NotEqual(t, base, ModelIdentityID("kubernetes", "v1.32.0", "github"), "model version")
		assert.NotEqual(t, base, ModelIdentityID("kubernetes", "v1.31.0", "artifacthub"), "registrant kind")
	})

	t.Run("field boundaries are not ambiguous", func(t *testing.T) {
		assert.NotEqual(t,
			ModelIdentityID("ab", "c", "github"),
			ModelIdentityID("a", "bc", "github"))
		assert.NotEqual(t,
			ModelIdentityID("kubernetes", "", "github"),
			ModelIdentityID("kubernetes", "github", ""))
	})

	t.Run("is a non-nil UUID", func(t *testing.T) {
		assert.NotEqual(t, uuid.Nil, ModelIdentityID("", "", ""))
	})
}

func TestModelRowID(t *testing.T) {
	identity := ModelIdentityID("kubernetes", "v1.31.0", "github")
	hostA := uuid.FromStringOrNil("00000000-0000-0000-0000-000000000001")
	hostB := uuid.FromStringOrNil("00000000-0000-0000-0000-000000000002")

	t.Run("is deterministic", func(t *testing.T) {
		assert.Equal(t, ModelRowID(identity, hostA), ModelRowID(identity, hostA))
	})

	// Computed independently:
	// printf 'model-row\0%s\0%s' 9e3c3497-1524-dcf0-e832-92c5965a12f2 00000000-0000-0000-0000-000000000001 | md5sum
	// The value is a stored contract. Do not update it to make the test pass.
	t.Run("matches the published row ID", func(t *testing.T) {
		assert.Equal(t,
			"c39f7c3e-7f67-9ce6-85ac-cb6fa0b0ebd3",
			ModelRowID(identity, hostA).String())
	})

	t.Run("differs per host", func(t *testing.T) {
		assert.NotEqual(t, ModelRowID(identity, hostA), ModelRowID(identity, hostB))
	})

	t.Run("differs per identity", func(t *testing.T) {
		other := ModelIdentityID("kubernetes", "v1.32.0", "github")
		assert.NotEqual(t, ModelRowID(identity, hostA), ModelRowID(other, hostA))
	})

	t.Run("is not the identity", func(t *testing.T) {
		assert.NotEqual(t, identity, ModelRowID(identity, hostA))
	})
}
