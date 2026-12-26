package component

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/meshery/schemas/models/core"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestReplaceSVGData_NilStyles(t *testing.T) {
	c := &ComponentDefinition{}

	require.NotPanics(t, func() {
		assert.NoError(t, c.ReplaceSVGData(t.TempDir()+"/"))
	})
	assert.Nil(t, c.Styles)
}

func TestReplaceSVGData_ReadsSVGFiles(t *testing.T) {
	dir := t.TempDir()
	require.NoError(t, os.WriteFile(filepath.Join(dir, "color.svg"), []byte("<svg>color</svg>"), 0o600))
	require.NoError(t, os.WriteFile(filepath.Join(dir, "white.svg"), []byte("<svg>white</svg>"), 0o600))
	require.NoError(t, os.WriteFile(filepath.Join(dir, "complete.svg"), []byte("<svg>complete</svg>"), 0o600))

	c := &ComponentDefinition{Styles: &core.ComponentStyles{SvgColor: "color.svg", SvgWhite: "white.svg", SvgComplete: "complete.svg"}}

	require.NoError(t, c.ReplaceSVGData(dir+"/"))
	assert.Equal(t, "<svg>color</svg>", c.Styles.SvgColor)
	assert.Equal(t, "<svg>white</svg>", c.Styles.SvgWhite)
	assert.Equal(t, "<svg>complete</svg>", c.Styles.SvgComplete)
}
