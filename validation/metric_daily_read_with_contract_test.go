package validation

import "testing"

// Intent: a daily figures row records which kind of credential read it, the
// platform's app or a personal access token, on the stored row and on the row
// of upsertMetricDaily. The field is optional, its enum is closed, and it never
// holds a token.
func TestMetricDailyReadWith(t *testing.T) {
	spec := loadSpec(t, "schemas/constructs/v1beta3/metric_daily/api.yml")
	// One day of a GitHub repository's figures, as a collector writes it.
	written := func(readWith ...any) map[string]any {
		row := map[string]any{
			"subjectId": sampleUUID,
			"day":       "2026-12-30",
			"values":    map[string]any{"stars": 1284.0, "forks": 97.0},
			"source":    "api",
			"collector": "service",
			"readAt":    "2026-12-31T06:00:00Z",
			"runId":     "run-2026-12-31-github",
		}
		if len(readWith) == 1 {
			row["readWith"] = readWith[0]
		}
		return row
	}
	stored := func(readWith ...any) map[string]any {
		row := written(readWith...)
		row["organizationId"] = sampleUUID2
		row["createdAt"] = "2026-12-31T06:00:01Z"
		row["updatedAt"] = "2026-12-31T06:00:01Z"
		return row
	}
	for _, shape := range []struct {
		schema string
		row    func(...any) map[string]any
	}{
		{"MetricDailyPayload", written},
		{"MetricDaily", stored},
	} {
		t.Run(shape.schema, func(t *testing.T) {
			checkCases(t, schemaOf(t, spec, shape.schema), nil, []struct {
				name    string
				body    map[string]any
				wantErr bool
			}{
				{"read with the platform's app", shape.row("app"), false},
				{"read with a personal access token", shape.row("personal_access_token"), false},
				{"a platform read with one kind of credential omits it", shape.row(), false},
				{"a kind the enum does not list", shape.row("oauth"), true},
				{"a string shaped like a GitHub personal access token", shape.row("github_pat_11ABCDEFG0aBcDeFgHiJkL_mNoPqRsTuVwXyZ"), true},
				{"the kind in another casing", shape.row("personalAccessToken"), true},
				{"an empty string", shape.row(""), true},
				{"null", shape.row(nil), true},
				{"a number", shape.row(1), true},
			})
		})
	}
}
