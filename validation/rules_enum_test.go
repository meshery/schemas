package validation

import (
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

func staticBaseline(m map[string]map[string]bool) func() map[string]map[string]bool {
	return func() map[string]map[string]bool { return m }
}

// --- visitEnumsInSchema tests ---

func TestVisitEnumsInSchema_AllLowercaseNoViolation(t *testing.T) {
	schema := &openapi3.Schema{
		Enum: []any{"alpha", "beta", "gamma"},
	}
	var violations []Violation
	called := false
	visitEnumsInSchema(schema, `Schema "Status"`, func() map[string]map[string]bool {
		called = true
		return map[string]map[string]bool{}
	}, SeverityAdvisory, "test.yaml", &violations, map[*openapi3.Schema]bool{})
	if len(violations) != 0 {
		t.Errorf("expected 0 violations for all-lowercase enum, got %d", len(violations))
	}
	if called {
		t.Errorf("expected baseline loader not to be called for all-lowercase enum")
	}
}

func TestVisitEnumsInSchema_NonLowercaseNewValue(t *testing.T) {
	schema := &openapi3.Schema{
		Enum: []any{"Active", "inactive"},
	}
	var violations []Violation
	visitEnumsInSchema(schema, `Schema "Status"`, staticBaseline(map[string]map[string]bool{}),
		SeverityAdvisory, "test.yaml", &violations, map[*openapi3.Schema]bool{})
	if len(violations) != 1 {
		t.Errorf("expected 1 violation for non-lowercase new value, got %d", len(violations))
	}
	if len(violations) > 0 && violations[0].File != "test.yaml" {
		t.Errorf("expected violation file to be repo-relative path, got %q", violations[0].File)
	}
}

func TestVisitEnumsInSchema_BaselinedValueExempted(t *testing.T) {
	schema := &openapi3.Schema{
		Enum: []any{"Active", "inactive"},
	}
	// "Active" is already in the baseline → should not produce a violation.
	baselineEnums := map[string]map[string]bool{
		`Schema "Status"`: {"Active": true},
	}
	var violations []Violation
	visitEnumsInSchema(schema, `Schema "Status"`, staticBaseline(baselineEnums),
		SeverityAdvisory, "test.yaml", &violations, map[*openapi3.Schema]bool{})
	if len(violations) != 0 {
		t.Errorf("expected 0 violations when non-lowercase value is in baseline, got %d", len(violations))
	}
}

func TestVisitEnumsInSchema_EnumCasingExempt(t *testing.T) {
	schema := &openapi3.Schema{
		Enum: []any{"FooBar", "BazQux"},
		Extensions: map[string]any{
			"x-enum-casing-exempt": true,
		},
	}
	var violations []Violation
	called := false
	visitEnumsInSchema(schema, `Schema "Name"`, func() map[string]map[string]bool {
		called = true
		return map[string]map[string]bool{}
	}, SeverityAdvisory, "test.yaml", &violations, map[*openapi3.Schema]bool{})
	if len(violations) != 0 {
		t.Errorf("expected 0 violations for x-enum-casing-exempt schema, got %d", len(violations))
	}
	if called {
		t.Errorf("expected baseline loader not to be called for exempt enum")
	}
}

func TestVisitEnumsInSchema_CombinerPaths(t *testing.T) {
	schema := &openapi3.Schema{
		AllOf: openapi3.SchemaRefs{
			{Value: &openapi3.Schema{Enum: []any{"NewAllOf"}}},
		},
		OneOf: openapi3.SchemaRefs{
			{Value: &openapi3.Schema{Enum: []any{"NewOneOf"}}},
		},
		AnyOf: openapi3.SchemaRefs{
			{Value: &openapi3.Schema{Enum: []any{"NewAnyOf"}}},
		},
	}
	var violations []Violation
	visitEnumsInSchema(schema, `Schema "T"`, staticBaseline(map[string]map[string]bool{}),
		SeverityAdvisory, "test.yaml", &violations, map[*openapi3.Schema]bool{})
	if len(violations) != 3 {
		t.Errorf("expected 3 violations (one per combiner), got %d", len(violations))
	}

	// Verify that each combiner path appears in a violation message.
	wantPaths := map[string]bool{
		`Schema "T".allOf[0]`: false,
		`Schema "T".oneOf[0]`: false,
		`Schema "T".anyOf[0]`: false,
	}
	for _, v := range violations {
		for path := range wantPaths {
			if strings.Contains(v.Message, path) {
				wantPaths[path] = true
			}
		}
	}
	for path, found := range wantPaths {
		if !found {
			t.Errorf("expected combiner path %q to appear in a violation message", path)
		}
	}
}

func TestVisitEnumsInSchema_PropertyRecurse(t *testing.T) {
	schema := &openapi3.Schema{
		Properties: openapi3.Schemas{
			"status": &openapi3.SchemaRef{
				Value: &openapi3.Schema{Enum: []any{"Active"}},
			},
		},
	}
	var violations []Violation
	visitEnumsInSchema(schema, `Schema "T"`, staticBaseline(map[string]map[string]bool{}),
		SeverityAdvisory, "test.yaml", &violations, map[*openapi3.Schema]bool{})
	if len(violations) != 1 {
		t.Errorf("expected 1 violation from nested property enum, got %d", len(violations))
	}
}

// --- collectEnumValuesByPath tests ---

func TestCollectEnumValuesByPath_BasicSchema(t *testing.T) {
	doc := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"Status": map[string]any{
					"enum": []any{"Active", "inactive"},
				},
			},
		},
	}
	result := collectEnumValuesByPath(doc)
	path := `Schema "Status"`
	vals, ok := result[path]
	if !ok {
		t.Fatalf("expected path %q in result", path)
	}
	if !vals["Active"] {
		t.Errorf("expected 'Active' in collected values")
	}
	if !vals["inactive"] {
		t.Errorf("expected 'inactive' in collected values")
	}
}

func TestCollectEnumValuesByPath_NestedProperty(t *testing.T) {
	doc := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"Connection": map[string]any{
					"properties": map[string]any{
						"kind": map[string]any{
							"enum": []any{"Published", "draft"},
						},
					},
				},
			},
		},
	}
	result := collectEnumValuesByPath(doc)
	path := `Schema "Connection".kind`
	vals, ok := result[path]
	if !ok {
		t.Fatalf("expected path %q in result", path)
	}
	if !vals["Published"] {
		t.Errorf("expected 'Published' in collected values")
	}
}

func TestCollectEnumValuesByPath_AllOfCombiner(t *testing.T) {
	doc := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"MySchema": map[string]any{
					"allOf": []any{
						map[string]any{
							"enum": []any{"Foo", "bar"},
						},
					},
				},
			},
		},
	}
	result := collectEnumValuesByPath(doc)
	path := `Schema "MySchema".allOf[0]`
	vals, ok := result[path]
	if !ok {
		t.Fatalf("expected path %q in result", path)
	}
	if !vals["Foo"] {
		t.Errorf("expected 'Foo' in collected values for allOf path")
	}
}

func TestCollectEnumValuesByPath_EmptyDoc(t *testing.T) {
	result := collectEnumValuesByPath(nil)
	if len(result) != 0 {
		t.Errorf("expected empty result for nil doc, got %d entries", len(result))
	}
}

// --- Baseline-driven exemption integration ---

func TestCheckRule8_BaselineExemptsExistingValues(t *testing.T) {
	// Build a minimal openapi3.T with a non-lowercase enum value that was
	// pre-existing in the baseline.
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
	}
	schema := &openapi3.SchemaRef{
		Value: &openapi3.Schema{
			Enum: []any{"PlanName"},
		},
	}
	doc.Components = &openapi3.Components{
		Schemas: openapi3.Schemas{
			"PlanEnum": schema,
		},
	}

	opts := AuditOptions{}

	// Pass a non-existent baseline ref so loadBaselineDoc returns nil (no git).
	violations := checkRule8("/abs/path/api.yml", "rel/api.yml", doc, opts, "")
	if len(violations) != 1 {
		t.Fatalf("expected 1 violation when no baseline loaded, got %d", len(violations))
	}
	// Violation.File must be the repo-relative path, not the absolute one.
	if violations[0].File != "rel/api.yml" {
		t.Errorf("expected violation file to be repo-relative %q, got %q",
			"rel/api.yml", violations[0].File)
	}
}

func TestCheckRule8_AdvisoryByDefault(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{
				"S": &openapi3.SchemaRef{
					Value: &openapi3.Schema{Enum: []any{"BadCasing"}},
				},
			},
		},
	}
	violations := checkRule8("/abs/path/api.yml", "rel/api.yml", doc, AuditOptions{}, "")
	if len(violations) != 1 {
		t.Fatalf("expected 1 advisory violation, got %d", len(violations))
	}
	if violations[0].Severity != SeverityAdvisory {
		t.Errorf("expected SeverityAdvisory, got %v", violations[0].Severity)
	}
}

func TestCheckRule8_LoadsGitBaselineLazily(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("POSIX shell stub for git")
	}

	tmpDir := t.TempDir()
	binDir := filepath.Join(tmpDir, "bin")
	if err := os.MkdirAll(binDir, 0o755); err != nil {
		t.Fatalf("mkdir bin: %v", err)
	}
	logFile := filepath.Join(tmpDir, "git-calls.log")
	stub := `#!/bin/sh
echo "$*" >> "` + logFile + `"
cat <<'EOF'
components:
  schemas:
    Status:
      enum:
        - LegacyValue
EOF
`
	gitPath := filepath.Join(binDir, "git")
	if err := os.WriteFile(gitPath, []byte(stub), 0o755); err != nil {
		t.Fatalf("write git stub: %v", err)
	}
	t.Setenv("PATH", binDir+string(os.PathListSeparator)+os.Getenv("PATH"))

	readCalls := func() int {
		data, err := os.ReadFile(logFile)
		if os.IsNotExist(err) {
			return 0
		}
		if err != nil {
			t.Fatalf("read log: %v", err)
		}
		trimmed := strings.TrimSpace(string(data))
		if trimmed == "" {
			return 0
		}
		return len(strings.Split(trimmed, "\n"))
	}

	opts := AuditOptions{RootDir: tmpDir}

	lowercaseDoc := &openapi3.T{
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{
				"Status": &openapi3.SchemaRef{
					Value: &openapi3.Schema{Enum: []any{"active", "inactive"}},
				},
				"Exempt": &openapi3.SchemaRef{
					Value: &openapi3.Schema{
						Enum:       []any{"UpperExempt"},
						Extensions: map[string]any{"x-enum-casing-exempt": true},
					},
				},
			},
		},
	}
	if vs := checkRule8("/abs/api.yml", "schemas/constructs/v1beta1/item/api.yml", lowercaseDoc, opts, "master"); len(vs) != 0 {
		t.Fatalf("expected 0 violations, got %d", len(vs))
	}
	if calls := readCalls(); calls != 0 {
		t.Fatalf("expected 0 git calls when no non-lowercase non-exempt enum exists, got %d", calls)
	}

	mixedDoc := &openapi3.T{
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{
				"Status": &openapi3.SchemaRef{
					Value: &openapi3.Schema{Enum: []any{"LegacyValue", "BrandNewValue"}},
				},
			},
		},
	}
	vs := checkRule8("/abs/api.yml", "schemas/constructs/v1beta1/item/api.yml", mixedDoc, opts, "master")
	if calls := readCalls(); calls != 1 {
		t.Fatalf("expected exactly 1 git call for multiple non-lowercase enums in one spec, got %d", calls)
	}
	if len(vs) != 1 || !strings.Contains(vs[0].Message, "BrandNewValue") {
		t.Fatalf("expected 1 violation for BrandNewValue (LegacyValue exempted by baseline), got %+v", vs)
	}
}
