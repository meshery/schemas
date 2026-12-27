package model

import (
	"testing"

	"github.com/gofrs/uuid"
	"github.com/meshery/meshkit/models/meshmodel/entity"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
)

func TestUpdateStatus(t *testing.T) {
	db := newModelDB(t)
	stored := ModelDefinition{ID: uuid.Must(uuid.NewV4()), Name: "kubernetes"}
	require.NoError(t, db.Omit("Category", "Registrant").Create(&stored).Error)

	require.NoError(t, stored.UpdateStatus(db, entity.Ignored))
	// Writing the status a row already has still matches that row.
	require.NoError(t, stored.UpdateStatus(db, entity.Ignored))

	missing := ModelDefinition{ID: uuid.Must(uuid.NewV4())}
	require.ErrorIs(t, missing.UpdateStatus(db, entity.Ignored), gorm.ErrRecordNotFound)
}
