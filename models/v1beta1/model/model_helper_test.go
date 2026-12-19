package model

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestReplaceSVGData_NilMetadata(t *testing.T) {
	m := &ModelDefinition{Name: "aws-api-gateway-operator"}

	require.NotPanics(t, func() {
		assert.NoError(t, m.ReplaceSVGData(t.TempDir()+"/"))
	})
	assert.Nil(t, m.Metadata)
}

func TestReplaceSVGData_ReadsSVGFiles(t *testing.T) {
	dir := t.TempDir()
	require.NoError(t, os.WriteFile(filepath.Join(dir, "color.svg"), []byte("<svg>color</svg>"), 0o600))
	require.NoError(t, os.WriteFile(filepath.Join(dir, "white.svg"), []byte("<svg>white</svg>"), 0o600))

	m := &ModelDefinition{Metadata: &ModelDefinition_Metadata{SvgColor: "color.svg", SvgWhite: "white.svg"}}

	require.NoError(t, m.ReplaceSVGData(dir+"/"))
	assert.Equal(t, "<svg>color</svg>", m.Metadata.SvgColor)
	assert.Equal(t, "<svg>white</svg>", m.Metadata.SvgWhite)
}
