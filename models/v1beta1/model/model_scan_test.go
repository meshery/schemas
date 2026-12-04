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

func TestModelReferenceScan_FailedScanLeavesReceiverUnchanged(t *testing.T) {
	var ref ModelReference
	if err := ref.Scan([]byte(`{"name":"kubernetes","displayName":"Kubernetes"}`)); err != nil {
		t.Fatalf("scan first row: %v", err)
	}

	// name has the wrong type, so decoding fails. json.Unmarshal still fills
	// displayName before returning the error.
	if err := ref.Scan([]byte(`{"name":5,"displayName":"Istio"}`)); err == nil {
		t.Fatalf("expected an error for a malformed row")
	}
	if ref.Name != "kubernetes" || ref.DisplayName != "Kubernetes" {
		t.Fatalf("receiver changed after a failed scan: name=%q displayName=%q", ref.Name, ref.DisplayName)
	}
}
