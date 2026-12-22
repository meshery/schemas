package connection

import (
	"encoding/json"
	"testing"

	"github.com/meshery/schemas/models/core"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestDiscoveryDepthFromString(t *testing.T) {
	tests := []struct {
		name     string
		input    string
		expected DiscoveryDepth
	}{
		{name: "shallow", input: "shallow", expected: DiscoveryDepthShallow},
		{name: "full", input: "full", expected: DiscoveryDepthFull},
		{name: "normalized uppercase with whitespace", input: " SHALLOW ", expected: DiscoveryDepthShallow},
		{name: "empty", input: "", expected: ""},
		{name: "unknown", input: "deep", expected: ""},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.Equal(t, tt.expected, DiscoveryDepthFromString(tt.input))
		})
	}
}

func TestDiscoveryModeFromString(t *testing.T) {
	tests := []struct {
		name     string
		input    string
		expected DiscoveryMode
	}{
		{name: "whitelist-blacklist", input: "whitelist-blacklist", expected: DiscoveryModeWhitelistBlacklist},
		{name: "tiered", input: "tiered", expected: DiscoveryModeTiered},
		{name: "normalized uppercase with whitespace", input: " TIERED ", expected: DiscoveryModeTiered},
		{name: "empty", input: "", expected: ""},
		{name: "unknown", input: "custom", expected: ""},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.Equal(t, tt.expected, DiscoveryModeFromString(tt.input))
		})
	}
}

func TestDiscoveryConfigFromMetadata(t *testing.T) {
	sample := DiscoveryTierConfig{
		Mode:          DiscoveryModeTiered,
		Depth:         DiscoveryDepthShallow,
		EnabledInfra:  []string{"istio", "prometheus-operator"},
		DisabledInfra: []string{"linkerd"},
	}

	tests := []struct {
		name     string
		metadata core.Map
		wantCfg  DiscoveryTierConfig
		wantOK   bool
	}{
		{
			name:     "nil metadata map",
			metadata: nil,
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "missing key",
			metadata: core.Map{},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "nil value",
			metadata: core.Map{DiscoveryConfigMetadataKey: nil},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "wrong type",
			metadata: core.Map{DiscoveryConfigMetadataKey: 42},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "empty string",
			metadata: core.Map{DiscoveryConfigMetadataKey: ""},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "json null string",
			metadata: core.Map{DiscoveryConfigMetadataKey: "null"},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "json null bytes",
			metadata: core.Map{DiscoveryConfigMetadataKey: []byte("null")},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "typed nil core.Map",
			metadata: core.Map{DiscoveryConfigMetadataKey: core.Map(nil)},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "malformed json string",
			metadata: core.Map{DiscoveryConfigMetadataKey: "{not-json"},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "map with invalid field type",
			metadata: core.Map{DiscoveryConfigMetadataKey: map[string]any{"enabledInfra": 42}},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "map with unmarshalable value",
			metadata: core.Map{DiscoveryConfigMetadataKey: map[string]any{"bad": func() {}}},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name:     "direct struct value",
			metadata: core.Map{DiscoveryConfigMetadataKey: sample},
			wantCfg:  sample,
			wantOK:   true,
		},
		{
			name:     "pointer struct value",
			metadata: core.Map{DiscoveryConfigMetadataKey: &sample},
			wantCfg:  sample,
			wantOK:   true,
		},
		{
			name:     "nil pointer struct value",
			metadata: core.Map{DiscoveryConfigMetadataKey: (*DiscoveryTierConfig)(nil)},
			wantCfg:  DiscoveryTierConfig{},
			wantOK:   false,
		},
		{
			name: "map decoded from json",
			metadata: core.Map{
				DiscoveryConfigMetadataKey: map[string]any{
					"mode":          "tiered",
					"depth":         "shallow",
					"enabledInfra":  []any{"istio", "prometheus-operator"},
					"disabledInfra": []any{"linkerd"},
				},
			},
			wantCfg: sample,
			wantOK:  true,
		},
		{
			name:     "json string value",
			metadata: core.Map{DiscoveryConfigMetadataKey: `{"mode":"tiered","depth":"shallow","enabledInfra":["istio","prometheus-operator"],"disabledInfra":["linkerd"]}`},
			wantCfg:  sample,
			wantOK:   true,
		},
		{
			name:     "json bytes value",
			metadata: core.Map{DiscoveryConfigMetadataKey: []byte(`{"mode":"whitelist-blacklist","depth":"full"}`)},
			wantCfg: DiscoveryTierConfig{
				Mode:  DiscoveryModeWhitelistBlacklist,
				Depth: DiscoveryDepthFull,
			},
			wantOK: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, ok := DiscoveryConfigFromMetadata(tt.metadata)
			assert.Equal(t, tt.wantOK, ok)
			assert.Equal(t, tt.wantCfg, got)
		})
	}
}

func TestSetDiscoveryConfigToMetadata(t *testing.T) {
	t.Run("nil metadata is a safe no-op", func(t *testing.T) {
		assert.NotPanics(t, func() {
			SetDiscoveryConfigToMetadata(nil, DiscoveryTierConfig{Mode: DiscoveryModeTiered})
		})
	})

	t.Run("sets and round-trips through JSON", func(t *testing.T) {
		metadata := core.Map{}
		want := DiscoveryTierConfig{
			Mode:          DiscoveryModeTiered,
			Depth:         DiscoveryDepthFull,
			EnabledInfra:  []string{"istio"},
			DisabledInfra: []string{"grafana-operator"},
		}
		SetDiscoveryConfigToMetadata(metadata, want)

		raw, err := json.Marshal(metadata)
		require.NoError(t, err)

		var decoded core.Map
		require.NoError(t, json.Unmarshal(raw, &decoded))

		got, ok := DiscoveryConfigFromMetadata(decoded)
		require.True(t, ok)
		assert.Equal(t, want, got)
	})

	t.Run("round-trips through pointer, JSON string, and JSON bytes representations", func(t *testing.T) {
		want := DiscoveryTierConfig{
			Mode:         DiscoveryModeTiered,
			Depth:        DiscoveryDepthShallow,
			EnabledInfra: []string{"istio"},
		}

		// Set via struct, read back via pointer representation
		mPtr := core.Map{}
		SetDiscoveryConfigToMetadata(mPtr, want)
		cfgVal, ok := DiscoveryConfigFromMetadata(mPtr)
		require.True(t, ok)
		mPtr[DiscoveryConfigMetadataKey] = &cfgVal
		gotPtr, ok := DiscoveryConfigFromMetadata(mPtr)
		require.True(t, ok)
		assert.Equal(t, want, gotPtr)

		// Serialize entry to JSON string & JSON bytes and read back
		rawEntry, err := json.Marshal(mPtr[DiscoveryConfigMetadataKey])
		require.NoError(t, err)

		gotStr, ok := DiscoveryConfigFromMetadata(core.Map{DiscoveryConfigMetadataKey: string(rawEntry)})
		require.True(t, ok)
		assert.Equal(t, want, gotStr)

		gotBytes, ok := DiscoveryConfigFromMetadata(core.Map{DiscoveryConfigMetadataKey: rawEntry})
		require.True(t, ok)
		assert.Equal(t, want, gotBytes)
	})
}
