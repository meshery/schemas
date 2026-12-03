package user

import (
	"testing"

	"github.com/gofrs/uuid"
)

func TestPreferenceScan_LegacyEmptySelectedOrganizationId(t *testing.T) {
	p := &Preference{}
	if err := p.Scan([]byte(`{"selectedOrganizationId":""}`)); err != nil {
		t.Fatalf("scan with empty selectedOrganizationId should not error, got: %v", err)
	}
	if p.SelectedOrganizationId != uuid.Nil {
		t.Fatalf("expected zero UUID, got %s", p.SelectedOrganizationId)
	}
}

func TestPreferenceScan_LegacyNonUUIDSelectedOrganizationId(t *testing.T) {
	p := &Preference{}
	if err := p.Scan([]byte(`{"selectedOrganizationId":"not-a-uuid"}`)); err != nil {
		t.Fatalf("scan with non-UUID selectedOrganizationId should not error, got: %v", err)
	}
	if p.SelectedOrganizationId != uuid.Nil {
		t.Fatalf("expected zero UUID, got %s", p.SelectedOrganizationId)
	}
}

func TestPreferenceScan_ValidSelectedOrganizationIdPreserved(t *testing.T) {
	id := uuid.Must(uuid.NewV4())
	p := &Preference{}
	if err := p.Scan([]byte(`{"selectedOrganizationId":"` + id.String() + `"}`)); err != nil {
		t.Fatalf("scan with valid UUID should not error, got: %v", err)
	}
	if p.SelectedOrganizationId != id {
		t.Fatalf("expected %s, got %s", id, p.SelectedOrganizationId)
	}
}

func TestPreferenceScan_ReusedReceiverDropsPreviousRow(t *testing.T) {
	id := uuid.Must(uuid.NewV4())
	p := &Preference{}
	first := `{"anonymousUsageStats":true,"selectedOrganizationId":"` + id.String() + `","dashboardPreferences":{"first":1}}`
	if err := p.Scan([]byte(first)); err != nil {
		t.Fatalf("scan first row: %v", err)
	}

	// The second row omits anonymousUsageStats, carries a legacy empty
	// selectedOrganizationId and a different dashboardPreferences key.
	if err := p.Scan([]byte(`{"selectedOrganizationId":"","dashboardPreferences":{"second":2}}`)); err != nil {
		t.Fatalf("scan second row: %v", err)
	}
	if p.AnonymousUsageStats {
		t.Fatalf("anonymousUsageStats kept the previous row's value")
	}
	if p.SelectedOrganizationId != uuid.Nil {
		t.Fatalf("expected zero UUID, got the previous row's %s", p.SelectedOrganizationId)
	}
	if _, ok := p.DashboardPreferences["first"]; ok || len(p.DashboardPreferences) != 1 {
		t.Fatalf("dashboardPreferences kept the previous row's keys: %v", p.DashboardPreferences)
	}
}

func TestPreferenceScan_FailedScanLeavesReceiverUnchanged(t *testing.T) {
	p := &Preference{}
	if err := p.Scan([]byte(`{"anonymousUsageStats":true,"dashboardPreferences":{"first":1}}`)); err != nil {
		t.Fatalf("scan first row: %v", err)
	}

	// anonymousUsageStats has the wrong type, so decoding fails. json.Unmarshal
	// still fills the other fields before returning the error, so decoding onto
	// p directly would have merged "second" into dashboardPreferences.
	if err := p.Scan([]byte(`{"anonymousUsageStats":"not-a-bool","dashboardPreferences":{"second":2}}`)); err == nil {
		t.Fatalf("expected an error for a malformed row")
	}
	if !p.AnonymousUsageStats {
		t.Fatalf("anonymousUsageStats changed after a failed scan")
	}
	if _, ok := p.DashboardPreferences["first"]; !ok || len(p.DashboardPreferences) != 1 {
		t.Fatalf("dashboardPreferences changed after a failed scan: %v", p.DashboardPreferences)
	}
}
