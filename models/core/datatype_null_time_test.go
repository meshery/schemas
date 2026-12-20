package core

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"gopkg.in/yaml.v3"
)

func TestNullTime(t *testing.T) {
	t.Run("NewTime", func(t *testing.T) {
		now := time.Now()
		nt := NewTime(now)

		assert.True(t, nt.Valid)
		assert.Equal(t, now, nt.Time)
	})

	t.Run("Scan", func(t *testing.T) {
		nt := &NullTime{}

		// Valid scan
		now := time.Now()
		err := nt.Scan(now)
		assert.NoError(t, err)
		assert.True(t, nt.Valid)
		assert.Equal(t, now, nt.Time)

		// Invalid scan
		err = nt.Scan("not a time")
		assert.NoError(t, err) // unparseable string, but no error
		assert.False(t, nt.Valid)
	})

	t.Run("ScanString", func(t *testing.T) {
		// Drivers such as SQLite return computed timestamp columns (e.g.
		// DATETIME(MAX(...))) as strings/[]byte rather than time.Time. These
		// must scan to a Valid time, not silently NULL.
		want := time.Date(2026, 6, 3, 17, 27, 54, 0, time.UTC)

		cases := []struct {
			name  string
			value any
		}{
			{"sqlite datetime string", "2026-06-03 17:27:54"},
			{"sqlite datetime bytes", []byte("2026-06-03 17:27:54")},
			{"rfc3339 string", "2026-06-03T17:27:54Z"},
		}
		for _, tc := range cases {
			t.Run(tc.name, func(t *testing.T) {
				nt := &NullTime{}
				err := nt.Scan(tc.value)
				assert.NoError(t, err)
				assert.True(t, nt.Valid)
				assert.True(t, want.Equal(nt.Time))
			})
		}

		// Empty string is NULL, not an error.
		nt := &NullTime{}
		assert.NoError(t, nt.Scan(""))
		assert.False(t, nt.Valid)
	})

	t.Run("Value", func(t *testing.T) {
		now := time.Now()
		nt := NewTime(now)

		val, err := nt.Value()
		assert.NoError(t, err)
		assert.Equal(t, now, val)

		nt.Valid = false
		val, err = nt.Value()
		assert.NoError(t, err)
		assert.Nil(t, val)
	})

	t.Run("MarshalJSON", func(t *testing.T) {
		// Valid time
		now := time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC)
		nt := NewTime(now)
		data, err := json.Marshal(nt)
		assert.NoError(t, err)

		expected, _ := json.Marshal(now)
		assert.JSONEq(t, string(expected), string(data))

		// Null case
		nt.Valid = false
		data, err = json.Marshal(nt)
		assert.NoError(t, err)
		assert.JSONEq(t, "null", string(data))
	})

	t.Run("UnmarshalJSON", func(t *testing.T) {
		var nt NullTime

		// Valid input
		input := `"2023-01-01T10:00:00Z"`
		err := json.Unmarshal([]byte(input), &nt)
		assert.NoError(t, err)
		assert.True(t, nt.Valid)
		assert.Equal(t, time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC), nt.Time)

		// Null input
		err = json.Unmarshal([]byte("null"), &nt)
		assert.NoError(t, err)
		assert.False(t, nt.Valid)

		// Invalid input
		err = json.Unmarshal([]byte(`"bad-time"`), &nt)
		assert.Error(t, err)
		assert.False(t, nt.Valid)

		// JSON object with Time and Valid fields
		objJSON := `{"Time":"2023-01-01T10:00:00Z","Valid":true}`
		err = json.Unmarshal([]byte(objJSON), &nt)
		assert.NoError(t, err)
		assert.True(t, nt.Valid)
		assert.Equal(t, time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC), nt.Time)

		// JSON object with Time and Valid=false
		objNullJSON := `{"Time":"0001-01-01T00:00:00Z","Valid":false}`
		err = json.Unmarshal([]byte(objNullJSON), &nt)
		assert.NoError(t, err)
		assert.False(t, nt.Valid)
		assert.Equal(t, time.Time{}, nt.Time)
	})

	t.Run("RoundTripJSON", func(t *testing.T) {
		original := NewTime(time.Date(2025, 6, 30, 12, 0, 0, 0, time.UTC))

		data, err := json.Marshal(original)
		assert.NoError(t, err)

		var decoded NullTime
		err = json.Unmarshal(data, &decoded)
		assert.NoError(t, err)
		assert.True(t, decoded.Valid)
		assert.Equal(t, original.Time, decoded.Time)
	})

	t.Run("MarshalYAML", func(t *testing.T) {
		tests := []struct {
			name     string
			nullTime NullTime
			wantYAML string
		}{
			{
				name:     "Valid time",
				nullTime: NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC)),
				wantYAML: "\"2023-01-01T10:00:00Z\"\n",
			},
			{
				name:     "Invalid time",
				nullTime: NullTime{Valid: false},
				wantYAML: "null\n",
			},
		}

		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				data, err := yaml.Marshal(tt.nullTime)
				assert.NoError(t, err)
				assert.Equal(t, tt.wantYAML, string(data))
			})
		}
	})

	t.Run("UnmarshalYAML", func(t *testing.T) {
		tests := []struct {
			name      string
			yamlInput string
			wantTime  time.Time
			wantValid bool
			wantErr   bool
		}{
			{
				name:      "Valid time string",
				yamlInput: "2023-01-01T10:00:00Z",
				wantTime:  time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC),
				wantValid: true,
				wantErr:   false,
			},
			{
				name:      "Empty string",
				yamlInput: `""`,
				wantValid: false,
				wantErr:   false,
			},
			{
				name:      "Null value",
				yamlInput: `null`,
				wantValid: false,
				wantErr:   false,
			},
			{
				name:      "Invalid time string",
				yamlInput: "not-a-time",
				wantValid: false,
				wantErr:   true,
			},
			{
				name:      "Zero time",
				yamlInput: "0001-01-01T00:00:00Z",
				wantValid: true,
				wantErr:   false,
			},
		}

		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				var nt NullTime
				err := yaml.Unmarshal([]byte(tt.yamlInput), &nt)

				if tt.wantErr {
					assert.Error(t, err)
					return
				}

				assert.NoError(t, err)
				assert.Equal(t, tt.wantValid, nt.Valid)

				if tt.wantValid {
					assert.Equal(t, tt.wantTime, nt.Time)
				}
			})
		}

		t.Run("Nil node does not panic and clears receiver", func(t *testing.T) {
			nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
			err := nt.UnmarshalYAML(nil)
			assert.NoError(t, err)
			assert.False(t, nt.Valid)
			assert.True(t, nt.Time.IsZero())
		})

		t.Run("Null and empty YAML clear stale Time on reused receiver", func(t *testing.T) {
			t.Run("!!null scalar node", func(t *testing.T) {
				nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
				err := nt.UnmarshalYAML(&yaml.Node{Kind: yaml.ScalarNode, Tag: "!!null", Value: "null"})
				assert.NoError(t, err)
				assert.False(t, nt.Valid)
				assert.True(t, nt.Time.IsZero())
			})

			t.Run("empty string", func(t *testing.T) {
				nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
				err := yaml.Unmarshal([]byte(`""`), &nt)
				assert.NoError(t, err)
				assert.False(t, nt.Valid)
				assert.True(t, nt.Time.IsZero())
			})

			t.Run("pointer field cleared on YAML null and tilde", func(t *testing.T) {
				type doc struct {
					DeletedAt *NullTime `yaml:"deletedAt"`
				}
				for _, input := range []string{"deletedAt: null\n", "deletedAt: ~\n"} {
					nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
					d := doc{DeletedAt: &nt}
					err := yaml.Unmarshal([]byte(input), &d)
					assert.NoError(t, err)
					assert.Nil(t, d.DeletedAt)
				}
			})

			t.Run("invalid and non-scalar YAML clear stale Time on reused receiver", func(t *testing.T) {
				for _, tc := range []struct {
					name  string
					input string
				}{
					{name: "invalid time string", input: "not-a-time"},
					{name: "non-scalar mapping", input: "{a: 1}"},
				} {
					t.Run(tc.name, func(t *testing.T) {
						nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
						err := yaml.Unmarshal([]byte(tc.input), &nt)
						assert.Error(t, err)
						assert.False(t, nt.Valid)
						assert.True(t, nt.Time.IsZero())
					})
				}
			})
		})
	})

	t.Run("Null and empty JSON clear stale Time on reused receiver", func(t *testing.T) {
		t.Run("json.Unmarshal null", func(t *testing.T) {
			nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
			err := json.Unmarshal([]byte("null"), &nt)
			assert.NoError(t, err)
			assert.False(t, nt.Valid)
			assert.True(t, nt.Time.IsZero())
		})

		t.Run("empty bytes", func(t *testing.T) {
			nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
			err := nt.UnmarshalJSON([]byte{})
			assert.NoError(t, err)
			assert.False(t, nt.Valid)
			assert.True(t, nt.Time.IsZero())
		})

		t.Run("invalid JSON clears stale Time on reused receiver", func(t *testing.T) {
			nt := NewTime(time.Date(2023, 1, 1, 10, 0, 0, 0, time.UTC))
			err := nt.UnmarshalJSON([]byte(`"bad-time"`))
			assert.Error(t, err)
			assert.False(t, nt.Valid)
			assert.True(t, nt.Time.IsZero())
		})
	})

	t.Run("Special case unmarshal zero timestamp", func(t *testing.T) {
		data := []byte(`"0001-01-01T00:00:00Z"`)

		unmarshalers := []func(data []byte, v any) error{
			json.Unmarshal,
			yaml.Unmarshal,
		}

		for _, unmarshal := range unmarshalers {
			var decoded NullTime
			err := unmarshal(data, &decoded)
			assert.NoError(t, err)
			assert.True(t, decoded.Valid)
			assert.True(t, decoded.Time.IsZero())
		}
	})

}
