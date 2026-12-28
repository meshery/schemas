package validation

import (
	"strings"
	"testing"
)

// TestReportDuplicateSchemas_DeterministicOrder verifies that Rule 29 orders
// duplicate locations by (File, SchemaName) regardless of the order in which
// collectSchemaFingerprints appended them, so the file+message pair used by
// the advisory baseline stays stable across runs.
func TestReportDuplicateSchemas_DeterministicOrder(t *testing.T) {
	const (
		alpha = "schemas/constructs/v1beta1/alpha/api.yml"
		beta  = "schemas/constructs/v1beta1/beta/api.yml"
	)

	wantLocations := strings.Join([]string{
		"Apple (" + alpha + ")",
		"Zebra (" + alpha + ")",
		"Yak (" + beta + ")",
	}, ", ")

	// The same duplicate set appended in different orders: one file
	// contributes two schemas and another construct contributes a third.
	orders := [][]schemaLocation{
		{
			{File: beta, SchemaName: "Yak"},
			{File: alpha, SchemaName: "Zebra"},
			{File: alpha, SchemaName: "Apple"},
		},
		{
			{File: alpha, SchemaName: "Zebra"},
			{File: alpha, SchemaName: "Apple"},
			{File: beta, SchemaName: "Yak"},
		},
		{
			{File: alpha, SchemaName: "Apple"},
			{File: beta, SchemaName: "Yak"},
			{File: alpha, SchemaName: "Zebra"},
		},
	}

	for i, order := range orders {
		fingerprints := map[string][]schemaLocation{
			"shared-structure": append([]schemaLocation(nil), order...),
		}

		vs := reportDuplicateSchemas(fingerprints, AuditOptions{Warn: true})
		if len(vs) != 1 {
			t.Fatalf("order %d: expected 1 violation, got %d", i, len(vs))
		}
		if vs[0].File != alpha {
			t.Errorf("order %d: File = %q, want %q", i, vs[0].File, alpha)
		}
		if !strings.Contains(vs[0].Message, wantLocations) {
			t.Errorf("order %d: Message = %q, want locations in order %q", i, vs[0].Message, wantLocations)
		}
	}
}
