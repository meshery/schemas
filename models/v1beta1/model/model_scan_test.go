package model

import "testing"

func TestModelReferenceScan_ReusedReceiverDropsPreviousRow(t *testing.T) {
	var ref ModelReference
	if err := ref.Scan([]byte(`{"name":"kubernetes","displayName":"Kubernetes"}`)); err != nil {
		t.Fatalf("scan first row: %v", err)
	}
	if err := ref.Scan(`{"name":"istio"}`); err != nil {
		t.Fatalf("scan second row: %v", err)
	}
	if ref.Name != "istio" {
		t.Fatalf("expected name istio, got %q", ref.Name)
	}
	if ref.DisplayName != "" {
		t.Fatalf("displayName kept the previous row's value %q", ref.DisplayName)
	}
}
