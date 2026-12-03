package core

import (
	"encoding/json"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestMap(t *testing.T) {
	t.Run("Scan", func(t *testing.T) {
		tests := []struct {
			name     string
			input    interface{}
			expected Map
			wantErr  bool
		}{
			{
				name:     "nil input",
				input:    nil,
				expected: nil,
				wantErr:  false,
			},
			{
				name:     "valid JSON []byte",
				input:    []byte(`{"a":1,"b":"str"}`),
				expected: Map{"a": float64(1), "b": "str"},
				wantErr:  false,
			},
			{
				name:     "valid JSON string",
				input:    `{"x":true,"y":2}`,
				expected: Map{"x": true, "y": float64(2)},
				wantErr:  false,
			},
			{
				name:     "invalid input type",
				input:    42,
				expected: nil,
				wantErr:  true,
			},
			{
				name:     "invalid JSON",
				input:    `not-a-json`,
				expected: nil,
				wantErr:  true,
			},
		}

		for _, tc := range tests {
			t.Run(tc.name, func(t *testing.T) {
				m := Map{"stale": "value"}
				err := m.Scan(tc.input)
				if tc.wantErr {
					assert.Error(t, err)
				} else {
					assert.NoError(t, err)
					assert.Equal(t, tc.expected, m)
				}
			})
		}

		t.Run("nil after JSON scan clears receiver", func(t *testing.T) {
			var m Map
			assert.NoError(t, m.Scan([]byte(`{"env":"prod"}`)))
			assert.Equal(t, Map{"env": "prod"}, m)

			assert.NoError(t, m.Scan(nil))
			assert.Nil(t, m)
		})
	})

	t.Run("Value", func(t *testing.T) {
		m := Map{"foo": "bar", "n": 123}
		val, err := m.Value()
		assert.NoError(t, err)

		// Should be a valid JSON string
		str, ok := val.(string)
		assert.True(t, ok)

		var unmarshalled map[string]interface{}
		err = json.Unmarshal([]byte(str), &unmarshalled)
		assert.NoError(t, err)
		assert.Equal(t, map[string]interface{}{"foo": "bar", "n": float64(123)}, unmarshalled)
	})

	t.Run("UnmarshalJSON", func(t *testing.T) {
		var m Map
		data := []byte(`{"alpha": true, "beta": 42}`)

		err := m.UnmarshalJSON(data)
		assert.NoError(t, err)
		assert.Equal(t, Map{"alpha": true, "beta": float64(42)}, m)

		// Invalid JSON
		err = m.UnmarshalJSON([]byte(`{invalid}`))
		assert.Error(t, err)
	})

	t.Run("RoundTrip JSON + Value", func(t *testing.T) {
		original := Map{"a": 1, "b": []any{"x", 2}}

		val, err := original.Value()
		assert.NoError(t, err)

		// simulate DB roundtrip
		var scanned Map
		err = scanned.Scan(val)
		assert.NoError(t, err)

		assert.JSONEq(t, `{"a":1,"b":["x",2]}`, string(val.(string)))

	})
}

func TestMapObject(t *testing.T) {
	t.Run("Value", func(t *testing.T) {
		for _, tc := range []struct {
			name string
			in   MapObject
			want string
		}{
			{"nil", nil, "null"},
			{"empty", MapObject{}, "{}"},
			{"populated", MapObject{"env": "prod"}, `{"env":"prod"}`},
		} {
			t.Run(tc.name, func(t *testing.T) {
				got, err := tc.in.Value()
				assert.NoError(t, err)
				assert.Equal(t, tc.want, got)
			})
		}
	})

	t.Run("Scan", func(t *testing.T) {
		for _, tc := range []struct {
			name    string
			in      any
			want    MapObject
			wantErr bool
		}{
			{"nil", nil, nil, false},
			{"json null", `null`, nil, false},
			{"bytes", []byte(`{"a":"1"}`), MapObject{"a": "1"}, false},
			{"string", `{"x":"2"}`, MapObject{"x": "2"}, false},
			{"bad type", 42, nil, true},
			{"bad json", `not-json`, nil, true},
		} {
			t.Run(tc.name, func(t *testing.T) {
				m := MapObject{"stale": "value"}
				err := m.Scan(tc.in)
				if tc.wantErr {
					assert.Error(t, err)
					return
				}
				assert.NoError(t, err)
				assert.Equal(t, tc.want, m)
			})
		}
	})

	t.Run("RoundTrip", func(t *testing.T) {
		for _, original := range []MapObject{nil, {}, {"k": "v"}} {
			val, err := original.Value()
			assert.NoError(t, err)

			scanned := MapObject{"stale": "value"}
			assert.NoError(t, scanned.Scan(val))
			assert.Equal(t, original, scanned)
		}
	})
}
