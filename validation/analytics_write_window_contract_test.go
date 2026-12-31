package validation

import "testing"

// Intent (blowhorn-ai/blowhorn#6364): the capabilities document advertises the
// first and last day the analytics history writes accept, and a provider that
// predates the field omits it, so a collector falls back to its own window.
func TestProviderCapabilityAnalyticsWriteWindow(t *testing.T) {
	spec := loadSpec(t, "schemas/constructs/v1beta3/provider_capability/api.yml")
	capability := schemaOf(t, spec, "ProviderCapability")
	document := func(window any) map[string]any {
		return map[string]any{"providerType": "remote", "contractVersion": "1.4", "analyticsWriteWindow": window}
	}
	cases := []struct {
		name    string
		body    map[string]any
		wantErr bool
	}{
		{"the window of 2026-12-31: the first of the month 24 months back through 31 days ahead", document(map[string]any{
			"firstDay": "2024-12-01",
			"lastDay":  "2027-01-31",
		}), false},
		{"a provider that predates contract 1.4 omits the window", map[string]any{"providerType": "remote", "contractVersion": "1.3"}, false},
		{"a window without lastDay", document(map[string]any{"firstDay": "2024-12-01"}), true},
		{"a window without firstDay", document(map[string]any{"lastDay": "2027-01-31"}), true},
		{"a day that is a timestamp, not a date", document(map[string]any{
			"firstDay": "2024-12-01T00:00:00Z",
			"lastDay":  "2027-01-31",
		}), true},
		{"a day that is a number", document(map[string]any{"firstDay": 20241201, "lastDay": "2027-01-31"}), true},
		{"the two numbers in place of the days", document(map[string]any{"monthsKept": 24, "daysAhead": 31}), true},
		{"a field the window does not declare", document(map[string]any{
			"firstDay":   "2024-12-01",
			"lastDay":    "2027-01-31",
			"monthsKept": 24,
		}), true},
		{"a null window", document(nil), true},
	}
	checkCases(t, capability, nil, cases)
}
