package core

import (
	"crypto/md5"

	"github.com/gofrs/uuid"
)

func UUIDOrUUIDNil(value *uuid.UUID) uuid.UUID {
	if value == nil {
		return uuid.Nil
	}

	return *value
}

// ModelIdentityID returns a model's identity: an MD5-derived UUID of its name,
// its model version and its registrant kind. It is independent of the schema
// version a model is represented in, so the same model has the same ID in
// v1beta1 and v1beta2. Fields are joined with NUL so no two different inputs
// produce the same bytes. Changing the inputs or the format changes every
// model ID: do not.
func ModelIdentityID(name, modelVersion, registrantKind string) uuid.UUID {
	h := md5.New()
	for i, part := range []string{"model", name, modelVersion, registrantKind} {
		if i > 0 {
			h.Write([]byte{0})
		}
		h.Write([]byte(part))
	}
	var id uuid.UUID
	copy(id[:], h.Sum(nil))
	return id
}

// ModelRowID returns the primary key a model is stored under: an MD5-derived
// UUID of the model's identity (ModelIdentityID) and the registrant host that
// registered it. There is one row per (model identity, registrant host), so
// two hosts of the same registrant kind never collide on the primary key.
// Changing the format changes every stored model key: do not.
func ModelRowID(identity, hostID uuid.UUID) uuid.UUID {
	h := md5.New()
	for i, part := range []string{"model-row", identity.String(), hostID.String()} {
		if i > 0 {
			h.Write([]byte{0})
		}
		h.Write([]byte(part))
	}
	var id uuid.UUID
	copy(id[:], h.Sum(nil))
	return id
}
