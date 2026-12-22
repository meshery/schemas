package core

import (
	"encoding/json"
	"testing"
	"time"
)

// Intent: the analytics history tables key on calendar days (design note 4937-08,
// Answer 1), so a DATE column must round-trip as the same day.
func TestDateRoundTripsACalendarDay(t *testing.T) {
	// A driver may hand a DATE back as midnight in the session's zone.
	eastOfUTC := time.FixedZone("east", 14*60*60)
	for name, src := range map[string]any{
		"time": time.Date(2026, 3, 1, 0, 0, 0, 0, eastOfUTC),
		"text": "2026-03-01",
		"raw":  []byte("2026-03-01"),
	} {
		var d Date
		if err := d.Scan(src); err != nil {
			t.Fatalf("%s: %v", name, err)
		}
		bound, err := d.Value()
		if err != nil || bound != "2026-03-01" {
			t.Errorf("%s: bound %v, %v; want 2026-03-01", name, bound, err)
		}
		wire, err := json.Marshal(d)
		if err != nil || string(wire) != `"2026-03-01"` {
			t.Errorf("%s: wire %s, %v; want \"2026-03-01\"", name, wire, err)
		}
	}
}

func TestDateRefusesWhatIsNotADay(t *testing.T) {
	for _, src := range []any{nil, "", "01/03/2026", 20260301} {
		var d Date
		if err := d.Scan(src); err == nil {
			t.Errorf("Scan(%v) succeeded as %s", src, d)
		}
	}
}
