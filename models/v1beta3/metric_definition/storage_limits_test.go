package metric_definition

import (
	"testing"
	"time"
)

// Intent (the LinkedIn schemas goal): storage limits are data by platform,
// subject kind and source - LinkedIn page figures read from the API one year,
// page post text six months, and people's own figures the 48 hours the owner
// approved. The values are typed here from that goal, not read from the file.
func TestLinkedInStorageLimits(t *testing.T) {
	limits, err := StorageLimits()
	if err != nil {
		t.Fatal(err)
	}
	type key struct {
		kind   MetricSubjectKind
		source MetricSource
		data   StorageLimitData
	}
	// A person's own LinkedIn figures may be shown only inside Blowhorn, so
	// only that row is left out of the take-out.
	want := map[key]struct {
		amount     int
		unit       StorageLimitUnit
		exportable bool
	}{
		{MetricSubjectKindPage, MetricSourceApi, StorageLimitDataFigures}:    {1, StorageLimitUnitYears, true},
		{MetricSubjectKindPage, MetricSourceApi, StorageLimitDataPostText}:   {6, StorageLimitUnitMonths, true},
		{MetricSubjectKindProfile, MetricSourceApi, StorageLimitDataFigures}: {48, StorageLimitUnitHours, false},
	}
	got := map[key]StorageLimit{}
	for _, l := range limits {
		if l.Platform != "linkedin" {
			continue
		}
		got[key{l.SubjectKind, l.Source, l.Data}] = l
	}
	if len(got) != len(want) {
		t.Errorf("LinkedIn has %d limits, want %d: %+v", len(got), len(want), got)
	}
	for k, w := range want {
		l, ok := got[k]
		if !ok {
			t.Errorf("no LinkedIn limit for %+v", k)
			continue
		}
		if l.Amount != w.amount || l.Unit != w.unit || l.Exportable != w.exportable {
			t.Errorf("LinkedIn %+v limit = %d %s exportable %v, want %d %s exportable %v", k, l.Amount, l.Unit, l.Exportable, w.amount, w.unit, w.exportable)
		}
	}
}

// A row is found by its key, so two rows of one key would make a deletion
// pick one by file order.
func TestStorageLimitKeysAreUnique(t *testing.T) {
	limits, err := StorageLimits()
	if err != nil {
		t.Fatal(err)
	}
	type key struct {
		platform, kind, source, data string
	}
	seen := map[key]bool{}
	for _, l := range limits {
		k := key{string(l.Platform), string(l.SubjectKind), string(l.Source), string(l.Data)}
		if seen[k] {
			t.Errorf("two storage limits for %+v", k)
		}
		seen[k] = true
		if l.Basis == "" {
			t.Errorf("storage limit %+v names no basis", k)
		}
	}
}

// Months and years count calendar units on the same day of the month, never a
// fixed number of days, and hours and days are exact.
func TestStorageLimitCutoff(t *testing.T) {
	now := time.Date(2026, time.December, 26, 12, 30, 0, 0, time.UTC)
	for _, c := range []struct {
		limit StorageLimit
		want  time.Time
	}{
		{StorageLimit{Amount: 48, Unit: StorageLimitUnitHours}, time.Date(2026, time.December, 24, 12, 30, 0, 0, time.UTC)},
		{StorageLimit{Amount: 6, Unit: StorageLimitUnitMonths}, time.Date(2026, time.June, 26, 12, 30, 0, 0, time.UTC)},
		{StorageLimit{Amount: 1, Unit: StorageLimitUnitYears}, time.Date(2025, time.December, 26, 12, 30, 0, 0, time.UTC)},
		{StorageLimit{Amount: 10, Unit: StorageLimitUnitDays}, time.Date(2026, time.December, 16, 12, 30, 0, 0, time.UTC)},
	} {
		got, err := c.limit.Cutoff(now)
		if err != nil {
			t.Fatalf("%d %s: %v", c.limit.Amount, c.limit.Unit, err)
		}
		if !got.Equal(c.want) {
			t.Errorf("%d %s cutoff = %s, want %s", c.limit.Amount, c.limit.Unit, got, c.want)
		}
	}
	if _, err := (StorageLimit{Amount: 1, Unit: "weeks"}).Cutoff(now); err == nil {
		t.Error("a unit outside the enum must be refused")
	}
}
