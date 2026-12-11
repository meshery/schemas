package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// minimalOpenAPIDoc returns a valid OpenAPI 3.0 document as YAML bytes.
func minimalOpenAPIDoc(deprecated bool) string {
	doc := "openapi: \"3.0.0\"\ninfo:\n  title: Test Construct\n  version: \"1.0.0\"\n"
	if deprecated {
		doc += "  x-deprecated: true\n"
	}
	doc += "paths: {}\ncomponents:\n  schemas: {}\n"
	return doc
}

// writeTestAPIYML creates a construct directory with an api.yml under the
// given root, following the schemas/constructs/<version>/<construct>/ layout.
func writeTestAPIYML(t *testing.T, root, version, construct string, deprecated bool) string {
	t.Helper()
	dir := filepath.Join(root, "schemas", "constructs", version, construct)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("mkdir %s: %v", dir, err)
	}
	path := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(path, []byte(minimalOpenAPIDoc(deprecated)), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}
	return path
}

// TestWalkValidatedConstructSpecs_SkipsDeprecated verifies that deprecated
// constructs are skipped by walkValidatedConstructSpecs, keeping it the
// canonical non-deprecated walker for consumer-audit; deprecated-version
// selection lives in walkAuditConstructSpecs (issue #730).
func TestWalkValidatedConstructSpecs_SkipsDeprecated(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYML(t, root, "v1beta1", "deprecated-construct", true)
	writeTestAPIYML(t, root, "v1beta2", "active-construct", false)

	var visited []constructSpec
	err := walkValidatedConstructSpecs(root, func(spec constructSpec) error {
		visited = append(visited, spec)
		return nil
	})
	if err != nil {
		t.Fatalf("walkValidatedConstructSpecs: %v", err)
	}

	if len(visited) != 1 {
		t.Fatalf("expected 1 visited spec, got %d", len(visited))
	}
	if visited[0].Construct != "active-construct" {
		t.Fatalf("expected only active-construct to be visited, got %s", visited[0].Construct)
	}
	if visited[0].Deprecated {
		t.Errorf("active-construct should have Deprecated=false")
	}
}

// TestAuditEntitySchemas_DeprecatedOnlyBlockingRules verifies that when
// deprecated=true, auditEntitySchemas only runs blocking rules (Rule 1 and
// Rule 20) and skips advisory rules like Rule 6 (casing).
func TestAuditEntitySchemas_DeprecatedOnlyBlockingRules(t *testing.T) {
	dir := t.TempDir()

	// Entity missing additionalProperties: false -> Rule 1 violation (blocking).
	// Has Snake_Case property -> Rule 6 violation (advisory, should be skipped).
	content := "type: object\nproperties:\n  Snake_Case:\n    type: string\n"
	path := filepath.Join(dir, "entity.yaml")
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}

	result := &AuditResult{}
	auditEntitySchemas(dir, AuditOptions{}, make(map[string]bool), result, true)

	var rule1, rule20, rule6 bool
	for _, v := range result.Blocking {
		switch v.RuleNumber {
		case 1:
			rule1 = true
		case 20:
			rule20 = true
		}
	}
	for _, v := range result.Advisory {
		if v.RuleNumber == 6 {
			rule6 = true
		}
	}

	if !rule1 {
		t.Errorf("expected Rule 1 blocking violation for deprecated entity without additionalProperties: false")
	}
	if !rule20 {
		t.Errorf("expected Rule 20 blocking violation for deprecated entity without required")
	}
	if rule6 {
		t.Errorf("expected NO Rule 6 advisory violation for deprecated entity")
	}
}

// TestAuditAPISpec_DeprecatedOnlyBlockingRules verifies that when deprecated=true,
// auditAPISpec only runs blocking rules and skips advisory rules like Rule 6
// (casing) and Rule 28 (determinism).
func TestAuditAPISpec_DeprecatedOnlyBlockingRules(t *testing.T) {
	dir := t.TempDir()

	content := `openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
  x-deprecated: true
paths:
  /delete:
    delete:
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                value:
                  type: string
      responses:
        "200":
          description: ok
components:
  schemas:
    Example:
      type: object
      properties:
        snake_case:
          type: string
`
	apiPath := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}
	doc, err := loadAPISpec(apiPath)
	if err != nil {
		t.Fatalf("loadAPISpec %s: %v", apiPath, err)
	}

	result := &AuditResult{}
	auditAPISpec(apiPath, dir, AuditOptions{}, make(map[string]bool), result,
		make(map[string][]schemaLocation), "", doc, nil, false, true)

	var rule5, rule6 bool
	for _, v := range result.Blocking {
		if v.RuleNumber == 5 {
			rule5 = true
		}
	}
	for _, v := range result.Advisory {
		if v.RuleNumber == 6 {
			rule6 = true
		}
	}

	if !rule5 {
		t.Errorf("expected Rule 5 blocking violation for deprecated DELETE with a requestBody")
	}
	if rule6 {
		t.Errorf("expected NO Rule 6 advisory violation for deprecated api.yml")
	}
}

func TestAuditAPISpec_DeprecatedStrictExcludesRule52(t *testing.T) {
	dir := t.TempDir()
	content := `openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      $ref: "#/components/schemas/B"
    B:
      $ref: "#/components/schemas/A"
`
	apiPath := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}
	doc, err := loadAPISpec(apiPath)
	if err != nil {
		t.Fatalf("loadAPISpec %s: %v", apiPath, err)
	}

	result := &AuditResult{}
	auditAPISpec(apiPath, dir, AuditOptions{Strict: true}, make(map[string]bool), result,
		make(map[string][]schemaLocation), "", doc, nil, false, true)

	for _, v := range result.Blocking {
		if v.RuleNumber == 52 {
			t.Errorf("deprecated strict audit must not include Rule 52: %+v", v)
		}
	}
}

// TestAuditAPISpec_Rule2SeverityByDeprecation verifies deprecated APIs retain
// blocking Rule 2 findings while suppressing its advisory findings. Active APIs
// keep both existing Rule 2 severities.
func TestAuditAPISpec_Rule2SeverityByDeprecation(t *testing.T) {
	for _, tc := range []struct {
		name       string
		deprecated bool
	}{
		{name: "active"},
		{name: "deprecated", deprecated: true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			dir := t.TempDir()
			deprecatedExtension := ""
			if tc.deprecated {
				deprecatedExtension = "  x-deprecated: true\n"
			}
			content := `openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
` + deprecatedExtension + `paths:
  /legacy:
    post:
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/LegacyBody"
      responses:
        "200":
          description: ok
  /server-generated:
    put:
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [id]
              properties:
                id:
                  type: string
      responses:
        "200":
          description: ok
components:
  schemas:
    LegacyBody:
      type: object
      properties:
        name:
          type: string
`
			path := filepath.Join(dir, "api.yml")
			if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
				t.Fatalf("write %s: %v", path, err)
			}
			doc, err := loadAPISpec(path)
			if err != nil {
				t.Fatalf("loadAPISpec %s: %v", path, err)
			}

			result := &AuditResult{}
			auditAPISpec(path, dir, AuditOptions{}, make(map[string]bool), result,
				make(map[string][]schemaLocation), "", doc, nil, false, tc.deprecated)

			var blocking, advisory bool
			for _, v := range result.Blocking {
				if v.RuleNumber == 2 {
					blocking = true
				}
			}
			for _, v := range result.Advisory {
				if v.RuleNumber == 2 {
					advisory = true
				}
			}
			if !blocking {
				t.Error("expected blocking Rule 2 for required server-generated id")
			}
			if advisory != !tc.deprecated {
				t.Errorf("Rule 2 advisory present = %t, want %t", advisory, !tc.deprecated)
			}
		})
	}
}

// TestAuditAPISpec_DeprecatedLoadFailure verifies that a deprecated construct
// whose api.yml fails to load still reports a blocking Rule 12 violation.
func TestAuditAPISpec_DeprecatedLoadFailure(t *testing.T) {
	dir := t.TempDir()
	nonexistent := filepath.Join(dir, "does_not_exist.yml")

	result := &AuditResult{}
	auditAPISpec(nonexistent, dir, AuditOptions{}, make(map[string]bool), result,
		make(map[string][]schemaLocation), "", nil, nil, false, true)

	var rule12 bool
	for _, v := range result.Blocking {
		if v.RuleNumber == 12 {
			rule12 = true
		}
	}
	if !rule12 {
		t.Errorf("expected Rule 12 blocking violation for deprecated api.yml load failure")
	}
}

// TestAuditAPISpec_DeprecatedRule27Blocking verifies that when deprecated=true,
// auditAPISpec reports Rule 27 blocking violations (non-snake_case db tag)
// and suppresses Rule 27 advisory violations (manual yaml tags).
func TestAuditAPISpec_DeprecatedRule27Blocking(t *testing.T) {
	dir := t.TempDir()
	content := `openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
  x-deprecated: true
paths: {}
components:
  schemas:
    TestSchema:
      type: object
      properties:
        myProp:
          type: string
          x-oapi-codegen-extra-tags:
            db: CamelCase
            yaml: myProp
`
	path := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}

	doc, err := loadAPISpec(path)
	if err != nil {
		t.Fatalf("loadAPISpec %s: %v", path, err)
	}

	result := &AuditResult{}
	auditAPISpec(path, dir, AuditOptions{}, make(map[string]bool), result,
		make(map[string][]schemaLocation), "", doc, nil, false, true)

	var rule27Blocking, rule27Advisory bool
	for _, v := range result.Blocking {
		if v.RuleNumber == 27 {
			rule27Blocking = true
		}
	}
	for _, v := range result.Advisory {
		if v.RuleNumber == 27 {
			rule27Advisory = true
		}
	}

	if !rule27Blocking {
		t.Error("expected Rule 27 blocking violation for deprecated API with non-snake_case db tag")
	}
	if rule27Advisory {
		t.Error("expected no Rule 27 advisory violation for deprecated API")
	}
}

// TestAuditAPISpec_DeprecatedRule27NormalAndStrict verifies deprecated Rule 27
// blocking/advisory behavior in normal and Strict modes: a genuine blocking
// Rule 27 finding (non-snake_case db tag) is always reported, no advisory
// finding is emitted for deprecated constructs, and ordinary advisory Rule 27
// findings (manual yaml tag) are promoted to blocking under Strict just as
// they are for active constructs.
func TestAuditAPISpec_DeprecatedRule27NormalAndStrict(t *testing.T) {
	for _, strict := range []bool{false, true} {
		t.Run(map[bool]string{false: "normal", true: "strict"}[strict], func(t *testing.T) {
			dir := t.TempDir()
			content := `openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
  x-deprecated: true
paths: {}
components:
  schemas:
    TestSchema:
      type: object
      properties:
        myProp:
          type: string
          x-oapi-codegen-extra-tags:
            db: CamelCase
            yaml: myProp
`
			path := filepath.Join(dir, "api.yml")
			if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
				t.Fatalf("write %s: %v", path, err)
			}

			doc, err := loadAPISpec(path)
			if err != nil {
				t.Fatalf("loadAPISpec %s: %v", path, err)
			}

			result := &AuditResult{}
			auditAPISpec(path, dir, AuditOptions{Strict: strict}, make(map[string]bool), result,
				make(map[string][]schemaLocation), "", doc, nil, false, true)

			var rule27Blocking, rule27Advisory bool
			for _, v := range result.Blocking {
				if v.RuleNumber == 27 {
					rule27Blocking = true
				}
			}
			for _, v := range result.Advisory {
				if v.RuleNumber == 27 {
					rule27Advisory = true
				}
			}

			if !rule27Blocking {
				t.Errorf("strict=%t: expected blocking Rule 27 for non-snake_case db tag on deprecated API", strict)
			}
			if rule27Advisory {
				t.Errorf("strict=%t: expected no Rule 27 advisory for deprecated API", strict)
			}
		})
	}
}

// TestAuditAPISpec_DeprecatedRule27AdvisoryOnlySuppressed verifies that a
// deprecated construct with only ordinary advisory Rule 27 findings (manual
// yaml tag) emits no Rule 27 in normal mode, no advisory output in either
// mode, and in Strict mode the ordinary advisory finding is promoted to
// blocking exactly as for active constructs.
func TestAuditAPISpec_DeprecatedRule27AdvisoryOnlySuppressed(t *testing.T) {
	for _, strict := range []bool{false, true} {
		t.Run(map[bool]string{false: "normal", true: "strict"}[strict], func(t *testing.T) {
			dir := t.TempDir()
			content := `openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
  x-deprecated: true
paths: {}
components:
  schemas:
    TestSchema:
      type: object
      properties:
        myProp:
          type: string
          x-oapi-codegen-extra-tags:
            yaml: myProp
`
			path := filepath.Join(dir, "api.yml")
			if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
				t.Fatalf("write %s: %v", path, err)
			}

			doc, err := loadAPISpec(path)
			if err != nil {
				t.Fatalf("loadAPISpec %s: %v", path, err)
			}

			result := &AuditResult{}
			auditAPISpec(path, dir, AuditOptions{Strict: strict}, make(map[string]bool), result,
				make(map[string][]schemaLocation), "", doc, nil, false, true)

			var rule27Blocking bool
			for _, v := range result.Blocking {
				if v.RuleNumber == 27 {
					rule27Blocking = true
				}
			}
			if rule27Blocking != strict {
				t.Errorf("strict=%t: blocking Rule 27 for advisory-only manual yaml tag = %t, want %t; blocking=%+v", strict, rule27Blocking, strict, result.Blocking)
			}
			for _, v := range result.Advisory {
				if v.RuleNumber == 27 {
					t.Errorf("strict=%t: expected no advisory Rule 27 for deprecated API, got %+v", strict, v)
				}
			}
		})
	}
}

// TestAuditAPISpec_DeprecatedRule5Blocking verifies that when deprecated=true,
// auditAPISpec reports Rule 5 blocking violations (DELETE with requestBody).
func TestAuditAPISpec_DeprecatedRule5Blocking(t *testing.T) {
	dir := t.TempDir()
	content := `openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
  x-deprecated: true
paths:
  /test/{id}:
    delete:
      requestBody:
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/DeleteBody"
components:
  schemas:
    DeleteBody:
      type: object
      properties:
        id:
          type: string
`
	path := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}

	doc, err := loadAPISpec(path)
	if err != nil {
		t.Fatalf("loadAPISpec %s: %v", path, err)
	}

	result := &AuditResult{}
	auditAPISpec(path, dir, AuditOptions{}, make(map[string]bool), result,
		make(map[string][]schemaLocation), "", doc, nil, false, true)

	var rule5 bool
	for _, v := range result.Blocking {
		if v.RuleNumber == 5 {
			rule5 = true
		}
	}

	if !rule5 {
		t.Error("expected Rule 5 blocking violation for deprecated API with DELETE requestBody")
	}
}

// TestAuditRule22ValidatesDeprecatedVersionHelper verifies the global helper
// file audit still runs for model files associated with deprecated versions.
func TestAuditRule22ValidatesDeprecatedVersionHelper(t *testing.T) {
	root := t.TempDir()
	writeTestAPIYML(t, root, "v1beta1", "legacy-construct", true)
	helperPath := filepath.Join(root, "models", "v1beta1", "legacy_construct", "manual_helper.go")
	if err := os.MkdirAll(filepath.Dir(helperPath), 0o755); err != nil {
		t.Fatalf("mkdir helper directory: %v", err)
	}
	if err := os.WriteFile(helperPath, []byte("package legacy_construct\n\nfunc helper() {}\n"), 0o644); err != nil {
		t.Fatalf("write helper: %v", err)
	}

	result := Audit(AuditOptions{RootDir: root})
	wantFile := relativeToRoot(helperPath, root)
	for _, v := range result.Blocking {
		if v.File == wantFile && v.RuleNumber == 22 && v.Severity == SeverityBlocking {
			return
		}
	}
	t.Errorf("expected blocking Rule 22 for helper belonging to deprecated version %s", wantFile)
}

// TestWalkValidatedConstructSpecs_MixedDeprecation verifies that when multiple
// versions of the same construct exist with different deprecation states,
// walkValidatedConstructSpecs skips deprecated versions and visits only the
// latest non-deprecated version per construct for the consumer-audit indexer.
func TestWalkValidatedConstructSpecs_MixedDeprecation(t *testing.T) {
	root := t.TempDir()

	// v1beta1: active (lower version), valid api.yml
	v1beta1Dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "mixed-construct")
	if err := os.MkdirAll(v1beta1Dir, 0o755); err != nil {
		t.Fatalf("mkdir %s: %v", v1beta1Dir, err)
	}
	v1beta1Content := `openapi: "3.0.0"
info:
  title: Mixed Construct
  version: "1.0.0"
paths: {}
components:
  schemas:
    TestSchema:
      type: object
      properties:
        myProp:
          type: string
`
	if err := os.WriteFile(filepath.Join(v1beta1Dir, "api.yml"), []byte(v1beta1Content), 0o644); err != nil {
		t.Fatalf("write v1beta1 api.yml: %v", err)
	}

	// v1beta1 entity schema: missing additionalProperties: false -> Rule 1 blocking
	v1beta1EntityContent := `type: object
properties:
  myProp:
    type: string
`
	if err := os.WriteFile(filepath.Join(v1beta1Dir, "mixed-construct.yaml"), []byte(v1beta1EntityContent), 0o644); err != nil {
		t.Fatalf("write v1beta1 entity yaml: %v", err)
	}

	// v1beta2: deprecated (higher version, but skipped by the walker)
	v1beta2Dir := filepath.Join(root, "schemas", "constructs", "v1beta2", "mixed-construct")
	if err := os.MkdirAll(v1beta2Dir, 0o755); err != nil {
		t.Fatalf("mkdir %s: %v", v1beta2Dir, err)
	}
	v1beta2Content := `openapi: "3.0.0"
info:
  title: Mixed Construct
  version: "1.0.0"
  x-deprecated: true
paths: {}
components:
  schemas:
    TestSchema:
      type: object
      properties:
        snake_case_prop:
          type: string
        myProp:
          type: string
          x-oapi-codegen-extra-tags:
            db: CamelCase
`
	if err := os.WriteFile(filepath.Join(v1beta2Dir, "api.yml"), []byte(v1beta2Content), 0o644); err != nil {
		t.Fatalf("write v1beta2 api.yml: %v", err)
	}

	// Directly exercise walkValidatedConstructSpecs. It visits only the latest
	// non-deprecated version per construct; deprecated versions are skipped.
	var visited []constructSpec
	err := walkValidatedConstructSpecs(root, func(spec constructSpec) error {
		visited = append(visited, spec)
		return nil
	})
	if err != nil {
		t.Fatalf("walkValidatedConstructSpecs failed: %v", err)
	}

	// Only v1beta1 (latest non-deprecated version) should be visited.
	if len(visited) != 1 {
		t.Fatalf("expected 1 visited spec (latest non-deprecated version), got %d", len(visited))
	}
	if visited[0].Version != "v1beta1" {
		t.Fatalf("expected visited spec to be v1beta1 (latest non-deprecated), got %s", visited[0].Version)
	}
	if visited[0].Deprecated {
		t.Error("expected visited version v1beta1 to not be deprecated")
	}

	// v1beta2 should NOT be visited (it is deprecated).
	v1beta2Visited := false
	for _, spec := range visited {
		if spec.Version == "v1beta2" {
			v1beta2Visited = true
		}
	}
	if v1beta2Visited {
		t.Error("expected v1beta2 to NOT be visited (deprecated versions are skipped)")
	}
}

// TestAuditEntitySchemas_NonDeprecatedFullValidation verifies active entity
// schemas receive advisory validation, including Rule 6 (property casing).
func TestAuditEntitySchemas_NonDeprecatedFullValidation(t *testing.T) {
	dir := t.TempDir()

	// Entity with snake_case property -> Rule 6 violation (advisory, should be reported)
	content := "type: object\nproperties:\n  snake_case:\n    type: string\n"
	path := filepath.Join(dir, "entity.yaml")
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}

	result := &AuditResult{}
	auditEntitySchemas(dir, AuditOptions{}, make(map[string]bool), result, false)

	var rule6 bool
	for _, v := range result.Advisory {
		if v.RuleNumber == 6 {
			rule6 = true
		}
	}

	if !rule6 {
		t.Error("expected Rule 6 advisory violation for non-deprecated entity with snake_case property")
	}
}

// TestWalkAuditConstructSpecs_SingleActive verifies that when a construct
// has only one active version (no deprecated versions), it is visited
// with full validation rules.
func TestWalkAuditConstructSpecs_SingleActive(t *testing.T) {
	root := t.TempDir()

	// v1beta1: active construct (only version)
	v1beta1Dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "my-construct")
	if err := os.MkdirAll(v1beta1Dir, 0o755); err != nil {
		t.Fatalf("mkdir %s: %v", v1beta1Dir, err)
	}
	v1beta1Content := `openapi: "3.0.0"
info:
  title: My Construct
  version: "1.0.0"
paths: {}
components:
  schemas:
    MySchema:
      type: object
      properties:
        prop:
          type: string
`
	if err := os.WriteFile(filepath.Join(v1beta1Dir, "api.yml"), []byte(v1beta1Content), 0o644); err != nil {
		t.Fatalf("write v1beta1 api.yml: %v", err)
	}

	// Use the new walkAuditConstructSpecs walker
	var visited []constructSpec
	err := walkAuditConstructSpecs(root, func(spec constructSpec) error {
		visited = append(visited, spec)
		return nil
	})
	if err != nil {
		t.Fatalf("walkAuditConstructSpecs failed: %v", err)
	}

	// The single active version should be visited with full validation
	if len(visited) != 1 {
		t.Fatalf("expected 1 visited spec, got %d", len(visited))
	}
	if visited[0].Construct != "my-construct" {
		t.Fatalf("expected v1beta1 to be visited, got %s", visited[0].Construct)
	}
	if visited[0].Deprecated {
		t.Error("expected the single version to NOT be deprecated")
	}
}

// TestWalkAuditConstructSpecs_IntegrationActiveDeprecated verifies that
// active constructs receive full validation rules while deprecated constructs
// receive only blocking-only rules (Issue #730). Uses the same construct name
// "my-construct" across version directories to exercise version selection.
func TestWalkAuditConstructSpecs_IntegrationActiveDeprecated(t *testing.T) {
	root := t.TempDir()
	// Two active and two deprecated versions of the same construct exercise the
	// real walker and Audit orchestration. The latest active is v1beta2; v1beta1
	// must be skipped, while both deprecated versions must be audited.
	versions := []struct {
		version    string
		deprecated bool
	}{
		{version: "v1beta1"},
		{version: "v1beta2"},
		{version: "v1beta3", deprecated: true},
		{version: "v1beta4", deprecated: true},
	}

	for _, tc := range versions {
		deprecatedExtension := ""
		if tc.deprecated {
			deprecatedExtension = "  x-deprecated: true\n"
		}
		apiContent := `openapi: "3.0.0"
info:
  title: My Construct
  version: "1.0.0"
` + deprecatedExtension + `paths: {}
components:
  schemas:
    MySchema:
      type: object
      properties:
        snake_case:
          type: string
          x-oapi-codegen-extra-tags:
            db: "Not_Snake"
            yaml: "snake_case"
`
		apiPath := filepath.Join(root, "schemas", "constructs", tc.version, "my-construct", "api.yml")
		if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
			t.Fatalf("mkdir api directory for %s: %v", tc.version, err)
		}
		if err := os.WriteFile(apiPath, []byte(apiContent), 0o644); err != nil {
			t.Fatalf("write %s: %v", apiPath, err)
		}
		doc, err := loadAPISpec(apiPath)
		if err != nil {
			t.Fatalf("loadAPISpec(%s): fixture must be valid YAML/OpenAPI: %v", tc.version, err)
		}
		if got := isDeprecatedDoc(doc); got != tc.deprecated {
			t.Errorf("isDeprecatedDoc(%s) = %t, want %t", tc.version, got, tc.deprecated)
		}

		entity := `type: object
properties:
  snake_case:
    type: string
`
		entityPath := filepath.Join(filepath.Dir(apiPath), "my-construct.yaml")
		if err := os.WriteFile(entityPath, []byte(entity), 0o644); err != nil {
			t.Fatalf("write %s: %v", entityPath, err)
		}
	}

	// Audit the fixture root, exercising walkAuditConstructSpecs and the same
	// callback/rule dispatch used for a repository audit.
	result := Audit(AuditOptions{RootDir: root})
	violationsByFile := make(map[string][]Violation)
	for _, v := range append(result.Blocking, result.Advisory...) {
		violationsByFile[v.File] = append(violationsByFile[v.File], v)
	}

	for _, tc := range versions {
		entityFile := filepath.ToSlash(filepath.Join("schemas", "constructs", tc.version, "my-construct", "my-construct.yaml"))
		apiFile := filepath.ToSlash(filepath.Join("schemas", "constructs", tc.version, "my-construct", "api.yml"))
		entityViolations := violationsByFile[entityFile]
		apiViolations := violationsByFile[apiFile]
		if tc.version == "v1beta1" {
			if len(entityViolations) != 0 || len(apiViolations) != 0 {
				t.Errorf("older active version %s should be skipped, got entity violations: %+v, API violations: %+v", tc.version, entityViolations, apiViolations)
			}
			continue
		}

		if !hasRule(entityViolations, 1, SeverityBlocking) {
			t.Errorf("selected version %s should receive blocking Rule 1", tc.version)
		}
		if !hasRule(entityViolations, 20, SeverityBlocking) {
			t.Errorf("selected version %s should receive blocking Rule 20", tc.version)
		}

		if !hasRule(apiViolations, 27, SeverityBlocking) {
			t.Errorf("selected API spec %s should receive blocking Rule 27", tc.version)
		}
		if tc.version == "v1beta2" {
			if !hasRule(entityViolations, 6, SeverityAdvisory) {
				t.Error("latest active version v1beta2 should receive full entity validation, including advisory Rule 6")
			}
			if !hasRule(apiViolations, 6, SeverityAdvisory) || !hasRule(apiViolations, 27, SeverityAdvisory) {
				t.Error("latest active API spec v1beta2 should receive full validation, including advisory Rules 6 and 27")
			}
		} else {
			if hasRule(entityViolations, 6, SeverityAdvisory) {
				t.Errorf("deprecated version %s must not receive advisory entity Rule 6", tc.version)
			}
			if hasRule(apiViolations, 6, SeverityAdvisory) || hasRule(apiViolations, 27, SeverityAdvisory) {
				t.Errorf("deprecated API spec %s must suppress advisory Rules 6 and 27", tc.version)
			}
		}
	}
}

func hasRule(violations []Violation, rule int, severity Severity) bool {
	for _, v := range violations {
		if v.RuleNumber == rule && v.Severity == severity {
			return true
		}
	}
	return false
}

// TestAuditMalformedAPIReportsBlockingViolation verifies that an existing
// but malformed api.yml produces a blocking validation violation instead
// of silently disappearing from the audit.
func TestAuditMalformedAPIReportsBlockingViolation(t *testing.T) {
	root := t.TempDir()

	// Create a version directory with a malformed api.yml
	versionDir := filepath.Join(root, "schemas", "constructs", "v1beta1", "malformed-construct")
	if err := os.MkdirAll(versionDir, 0o755); err != nil {
		t.Fatalf("mkdir %s: %v", versionDir, err)
	}

	// Write a malformed api.yml (invalid YAML)
	malformedContent := `openapi: "3.0.0"
info:
  title: Malformed Construct
  version: "1.0.0"
paths: {}
components:
  schemas:
    BadSchema:
      type: object
      properties:
        prop:
          type: string
  # Invalid YAML: unclosed bracket
  schemas2: [
`
	if err := os.WriteFile(filepath.Join(versionDir, "api.yml"), []byte(malformedContent), 0o644); err != nil {
		t.Fatalf("write malformed api.yml: %v", err)
	}

	// Run Audit
	result := Audit(AuditOptions{
		RootDir: root,
	})

	// The Rule 12 diagnostic must carry the underlying load error, not just a
	// bare "Failed to load api.yml". Use the loader itself as the oracle so the
	// assertion does not hard-code parser wording.
	apiPath := filepath.Join(versionDir, "api.yml")
	_, loadErr := loadAPISpec(apiPath)
	if loadErr == nil {
		t.Fatal("expected loadAPISpec to fail for the malformed api.yml")
	}
	wantMessage := "Failed to load api.yml: " + loadErr.Error()
	wantFile := "schemas/constructs/v1beta1/malformed-construct/api.yml"

	// Verify exactly one blocking Rule 12 violation with the expected
	// attributes, and that Rule 48 is not reintroduced for the same file.
	var rule12Count int
	for _, v := range result.Blocking {
		if v.File != wantFile {
			continue
		}
		if v.RuleNumber == 48 {
			t.Errorf("unexpected Rule 48 finding for malformed api.yml: %+v", v)
		}
		if v.Severity == SeverityBlocking && v.RuleNumber == 12 {
			rule12Count++
			if v.Message != wantMessage {
				t.Errorf("Rule 12 message = %q, want %q", v.Message, wantMessage)
			}
		}
	}
	if rule12Count != 1 {
		t.Errorf("expected exactly one blocking Rule 12 violation for %s, got %d", wantFile, rule12Count)
	}
}

// TestAuditMalformedAPIAppliesOnlyScopedBlockingRules verifies malformed
// constructs retain Rule 12 and independently loadable entity Rules 1/20,
// while advisory entity rules and out-of-scope template/MCP rules are omitted.
func TestAuditMalformedAPIAppliesOnlyScopedBlockingRules(t *testing.T) {
	for _, tc := range []struct {
		name             string
		withTemplate     bool
		templateContents string
		forbiddenRule    int
	}{
		{name: "template absence does not run Rule 18", forbiddenRule: 18},
		{name: "template mismatch does not run Rule 34", withTemplate: true, templateContents: `{"name": {}}`, forbiddenRule: 34},
	} {
		t.Run(tc.name, func(t *testing.T) {
			root := t.TempDir()
			construct := "malformed-construct"
			constructDir := filepath.Join(root, "schemas", "constructs", "v1beta1", construct)
			if err := os.MkdirAll(constructDir, 0o755); err != nil {
				t.Fatalf("mkdir construct directory: %v", err)
			}
			apiPath := filepath.Join(constructDir, "api.yml")
			if err := os.WriteFile(apiPath, []byte("openapi: [invalid\n"), 0o644); err != nil {
				t.Fatalf("write malformed api.yml: %v", err)
			}

			// This entity independently loads, has blocking Rule 1/20 defects,
			// and would produce style/design advisories in the active profile.
			entityPath := filepath.Join(constructDir, construct+".yaml")
			entity := "type: object\nproperties:\n  name:\n    type: string\n  snake_case:\n    type: string\n"
			if err := os.WriteFile(entityPath, []byte(entity), 0o644); err != nil {
				t.Fatalf("write entity schema: %v", err)
			}

			if tc.withTemplate {
				templatesDir := filepath.Join(constructDir, "templates")
				if err := os.MkdirAll(templatesDir, 0o755); err != nil {
					t.Fatalf("mkdir templates directory: %v", err)
				}
				templatePath := filepath.Join(templatesDir, construct+"_template.json")
				if err := os.WriteFile(templatePath, []byte(tc.templateContents), 0o644); err != nil {
					t.Fatalf("write template: %v", err)
				}
			}

			result := Audit(AuditOptions{RootDir: root})
			apiFile := relativeToRoot(apiPath, root)
			entityFile := relativeToRoot(entityPath, root)
			var rule12, rule1, rule20 bool
			for _, v := range result.Blocking {
				if v.File == apiFile && v.RuleNumber == 12 && strings.HasPrefix(v.Message, "Failed to load api.yml") {
					rule12 = true
				}
				if v.File == entityFile && v.RuleNumber == 1 {
					rule1 = true
				}
				if v.File == entityFile && v.RuleNumber == 20 {
					rule20 = true
				}
				if v.RuleNumber == tc.forbiddenRule || v.RuleNumber == 35 || v.RuleNumber == 48 {
					t.Errorf("unexpected out-of-scope blocking Rule %d for %s: %+v", v.RuleNumber, v.File, v)
				}
			}
			if !rule12 || !rule1 || !rule20 {
				t.Errorf("want blocking Rules 12, 1, and 20; got blocking violations: %+v", result.Blocking)
			}
			for _, v := range result.Advisory {
				if v.File == entityFile || v.File == apiFile {
					t.Errorf("unexpected advisory finding for malformed construct: %+v", v)
				}
			}
		})
	}
}

// TestAuditMalformedNewerAPIDoesNotHideOlderActive verifies a malformed newer
// api.yml still reports blocking Rule 12 without displacing the latest valid
// active version or suppressing valid deprecated versions.
func TestAuditMalformedNewerAPIDoesNotHideOlderActive(t *testing.T) {
	root := t.TempDir()

	writeEntity := func(version string) string {
		t.Helper()
		apiPath := writeTestAPIYML(t, root, version, "selection-construct", version == "v1beta4")
		entityPath := filepath.Join(filepath.Dir(apiPath), "selection-construct.yaml")
		entity := "type: object\nproperties:\n  name:\n    type: string\n"
		if err := os.WriteFile(entityPath, []byte(entity), 0o644); err != nil {
			t.Fatalf("write %s: %v", entityPath, err)
		}
		return entityPath
	}

	activeEntity := writeEntity("v1beta1")
	deprecatedEntity := writeEntity("v1beta4")

	malformedDir := filepath.Join(root, "schemas", "constructs", "v1beta3", "selection-construct")
	if err := os.MkdirAll(malformedDir, 0o755); err != nil {
		t.Fatalf("mkdir %s: %v", malformedDir, err)
	}
	malformedPath := filepath.Join(malformedDir, "api.yml")
	if err := os.WriteFile(malformedPath, []byte("openapi: [invalid\n"), 0o644); err != nil {
		t.Fatalf("write malformed api.yml: %v", err)
	}

	result := Audit(AuditOptions{RootDir: root})

	var malformedRule12, activeRule1, activeRule20, deprecatedRule1, deprecatedRule20 bool
	for _, v := range result.Blocking {
		if v.File == relativeToRoot(malformedPath, root) && v.RuleNumber == 12 && strings.HasPrefix(v.Message, "Failed to load api.yml") {
			malformedRule12 = true
		}
		if v.File == relativeToRoot(activeEntity, root) && v.RuleNumber == 1 {
			activeRule1 = true
		}
		if v.File == relativeToRoot(activeEntity, root) && v.RuleNumber == 20 {
			activeRule20 = true
		}
		if v.File == relativeToRoot(deprecatedEntity, root) && v.RuleNumber == 1 {
			deprecatedRule1 = true
		}
		if v.File == relativeToRoot(deprecatedEntity, root) && v.RuleNumber == 20 {
			deprecatedRule20 = true
		}
	}

	if !malformedRule12 {
		t.Error("expected malformed newer api.yml to produce blocking Rule 12")
	}
	if !activeRule1 || !activeRule20 {
		t.Error("expected older valid active version to remain audited for Rules 1 and 20")
	}
	if !deprecatedRule1 || !deprecatedRule20 {
		t.Error("expected valid deprecated version to remain audited for Rules 1 and 20")
	}
}

// ---------------------------------------------------------------------------
// Rule 49: Broken OpenAPI $ref detection
// ---------------------------------------------------------------------------

// minAPI returns a minimal valid OpenAPI 3.0 document with the given
// components section inserted.
func minAPI(components string) string {
	return `openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
paths: {}
components:
  schemas:` + components
}

func assertAuditSpecLoaded(t *testing.T, result AuditResult, file string) {
	t.Helper()
	for _, violations := range [][]Violation{result.Blocking, result.Advisory} {
		for _, violation := range violations {
			if violation.File == file && (violation.RuleNumber == 12 || violation.RuleNumber == 49) {
				t.Fatalf("fixture did not load cleanly: %+v", violation)
			}
		}
	}
}

func TestLoadSpecWithRefCheck_ReferenceClassificationCases(t *testing.T) {
	tests := []struct {
		name       string
		root       string
		files      map[string]string
		wantRefErr bool
	}{
		{
			name: "missing local parameter",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths: {}
components:
  parameters:
    P:
      $ref: "#/components/parameters/Missing"
`,
			wantRefErr: true,
		},
		{
			name: "missing local response",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths:
  /items:
    get:
      responses:
        "200":
          $ref: "#/components/responses/Missing"
`,
			wantRefErr: true,
		},
		{
			name: "missing external parameter",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths:
  /items:
    get:
      parameters:
        - $ref: "./external.yml#/components/parameters/Missing"
`,
			files: map[string]string{
				"external.yml": `openapi: "3.0.0"
info: {title: External, version: "1.0.0"}
paths: {}
components:
  parameters: {}
`,
			},
			wantRefErr: true,
		},
		{
			name: "missing external parameter fragment in component wrapper",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths:
  /items:
    get:
      parameters:
        - $ref: "./external.yml#/components/parameters/Missing"
`,
			files: map[string]string{
				"external.yml": `components:
  parameters:
    Existing:
      name: id
      in: query
      schema:
        type: string
`,
			},
			wantRefErr: true,
		},
		{
			name: "malformed external parameter fragment in component wrapper",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths:
  /items:
    get:
      parameters:
        - $ref: "./external.yml#/components/parameters/Broken"
`,
			files: map[string]string{
				"external.yml": `components:
  parameters:
    Broken:
      name: id
      in: query
      explode: invalid
`,
			},
			wantRefErr: false,
		},
		{
			name: "missing external response",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths:
  /items:
    get:
      responses:
        "200":
          $ref: "./external.yml#/components/responses/Missing"
`,
			files: map[string]string{
				"external.yml": `openapi: "3.0.0"
info: {title: External, version: "1.0.0"}
paths: {}
components:
  responses: {}
`,
			},
			wantRefErr: true,
		},
		{
			name: "malformed external parameter",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths:
  /items:
    get:
      parameters:
        - $ref: "./parameter.yml"
components:
  schemas:
    Broken:
      $ref: "#/components/schemas/Missing"
`,
			files: map[string]string{
				"parameter.yml": "name: id\nin: query\nexplode: invalid\n",
			},
		},
		{
			name: "boolean schema in OpenAPI 3.1",
			root: `openapi: "3.1.0"
info: {title: Test, version: "1.0.0"}
paths: {}
components:
  schemas:
    External:
      $ref: "./schema.yml"
    Broken:
      $ref: "#/components/schemas/Missing"
`,
			files:      map[string]string{"schema.yml": "true\n"},
			wantRefErr: true,
		},
		{
			name: "local ref in standalone external schema",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths: {}
components:
  schemas:
    External:
      $ref: "./schema.yml"
`,
			files: map[string]string{
				"schema.yml": `type: object
properties:
  child:
    $ref: "#/definitions/Missing"
`,
			},
			wantRefErr: true,
		},
		{
			name: "example payload ref is data",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths: {}
components:
  schemas:
    Example:
      type: object
      example:
        $ref: "./example.yml"
    Broken:
      $ref: "#/components/schemas/Missing"
`,
			files:      map[string]string{"example.yml": "malformed: [\n"},
			wantRefErr: true,
		},
		{
			name: "x-prefixed schema property is traversed",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths: {}
components:
  schemas:
    WithProperty:
      type: object
      properties:
        x-rate:
          $ref: "./schema.yml"
    Broken:
      $ref: "#/components/schemas/Missing"
`,
			files: map[string]string{"schema.yml": "description: 123\n"},
		},
		{
			name: "extension non-string key uses kin-openapi YAML normalization",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths: {}
x-data: {1: value}
components:
  schemas:
    Broken:
      $ref: "#/components/schemas/Missing"
`,
			wantRefErr: true,
		},
		{
			name: "every fragment checked in a cached external document",
			root: `openapi: "3.0.0"
info: {title: Test, version: "1.0.0"}
paths: {}
components:
  schemas:
    Existing:
      $ref: "./external.yml#/components/schemas/Existing"
    Missing:
      $ref: "./external.yml#/components/schemas/Missing"
`,
			files: map[string]string{
				"external.yml": `openapi: "3.0.0"
info: {title: External, version: "1.0.0"}
paths: {}
components:
  schemas:
    Existing: {type: object}
`,
			},
			wantRefErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			dir := t.TempDir()
			rootPath := filepath.Join(dir, "root.yml")
			if err := os.WriteFile(rootPath, []byte(tt.root), 0o644); err != nil {
				t.Fatalf("write root spec: %v", err)
			}
			for name, content := range tt.files {
				if err := os.WriteFile(filepath.Join(dir, name), []byte(content), 0o644); err != nil {
					t.Fatalf("write %s: %v", name, err)
				}
			}
			_, err, isRefErr := loadSpecWithRefCheck(rootPath)
			if err == nil {
				t.Fatal("expected the fixture to fail loading")
			}
			if isRefErr != tt.wantRefErr {
				t.Fatalf("isRefErr = %v, want %v; load error: %v", isRefErr, tt.wantRefErr, err)
			}
		})
	}
}

func TestLoadSpecWithRefCheck_StandaloneSchemaTypeArray(t *testing.T) {
	for _, version := range []string{"3.0.0", "3.1.0"} {
		t.Run(version, func(t *testing.T) {
			dir := t.TempDir()
			rootPath := filepath.Join(dir, "root.yml")
			root := fmt.Sprintf(`openapi: %q
info: {title: Test, version: "1.0.0"}
paths: {}
components:
  schemas:
    External:
      $ref: "./schema.yml"
`, version)
			if err := os.WriteFile(rootPath, []byte(root), 0o644); err != nil {
				t.Fatalf("write root spec: %v", err)
			}
			if err := os.WriteFile(filepath.Join(dir, "schema.yml"), []byte("type: [string, 'null']\n"), 0o644); err != nil {
				t.Fatalf("write standalone schema: %v", err)
			}

			doc, err, isRefErr := loadSpecWithRefCheck(rootPath)
			if err != nil {
				t.Fatalf("standalone type array should be typed as a schema, got err=%v isRefErr=%v", err, isRefErr)
			}
			if doc == nil {
				t.Fatal("expected standalone type-array schema fixture to load")
			}
			if isRefErr {
				t.Fatal("standalone type array should not be classified as a broken $ref")
			}
		})
	}
}

// TestAuditRule49_BrokenLocalRef verifies a $ref to a missing local component
// schema produces a blocking Rule 49 violation.
func TestAuditRule49_BrokenLocalRef(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "broken-ref", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := minAPI(`
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`)
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 49 && v.Severity == SeverityBlocking {
			rule49 = true
		}
		if v.File == relPath && v.RuleNumber == 12 {
			t.Errorf("unexpected Rule 12 for broken $ref; expected Rule 49: %+v", v)
		}
	}
	if !rule49 {
		t.Errorf("expected blocking Rule 49 for broken local $ref, got violations: %+v", result.Blocking)
	}
}

// TestAuditRule49_ValidLocalRef verifies a $ref to an existing local component
// schema produces no Rule 49 violation.
func TestAuditRule49_ValidLocalRef(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "valid-ref", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := minAPI(`
    Existing:
      type: object
    MySchema:
      $ref: "#/components/schemas/Existing"
`)
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)
	assertAuditSpecLoaded(t, result, relPath)
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 49 {
			t.Errorf("unexpected Rule 49 for valid local $ref: %+v", v)
		}
	}
}

// TestAuditRule49_MissingExternalFile verifies a $ref to a missing external
// file produces a blocking Rule 49 violation.
func TestAuditRule49_MissingExternalFile(t *testing.T) {
	root := t.TempDir()
	dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "ext-ref")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	apiPath := filepath.Join(dir, "api.yml")
	content := minAPI(`
    MySchema:
      $ref: "./nonexistent.yaml#/components/schemas/Foo"
`)
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 49 && v.Severity == SeverityBlocking {
			rule49 = true
		}
		if v.File == relPath && v.RuleNumber == 12 {
			t.Errorf("unexpected Rule 12 for missing external file; expected Rule 49: %+v", v)
		}
	}
	if !rule49 {
		t.Errorf("expected blocking Rule 49 for missing external file, got violations: %+v", result.Blocking)
	}
}

// TestAuditRule49_MissingExternalFragment verifies a $ref to an external file
// whose target fragment does not exist produces a blocking Rule 49 violation.
func TestAuditRule49_MissingExternalFragment(t *testing.T) {
	root := t.TempDir()
	dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "ext-fragment")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	apiPath := filepath.Join(dir, "api.yml")
	apiContent := minAPI(`
    MySchema:
      $ref: "./external.yaml#/components/schemas/Nonexistent"
`)
	if err := os.WriteFile(apiPath, []byte(apiContent), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}
	extPath := filepath.Join(dir, "external.yaml")
	extContent := `openapi: "3.0.0"
info:
  title: External
  version: "1.0.0"
components:
  schemas:
    ExternalSchema:
      type: object
`
	if err := os.WriteFile(extPath, []byte(extContent), 0o644); err != nil {
		t.Fatalf("write %s: %v", extPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 49 && v.Severity == SeverityBlocking {
			rule49 = true
		}
		if v.File == relPath && v.RuleNumber == 12 {
			t.Errorf("unexpected Rule 12 for missing external fragment; expected Rule 49: %+v", v)
		}
	}
	if !rule49 {
		t.Errorf("expected blocking Rule 49 for missing external fragment, got violations: %+v", result.Blocking)
	}
}

func TestAuditRule49_MissingExternalParameter(t *testing.T) {
	root := t.TempDir()
	dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "ext-parameter")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}

	apiPath := filepath.Join(dir, "api.yml")
	apiContent := minAPI(`
    MySchema:
      $ref: "./external.yaml#/components/parameters/Missing"
`)
	if err := os.WriteFile(apiPath, []byte(apiContent), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	extPath := filepath.Join(dir, "external.yaml")
	extContent := `openapi: "3.0.0"
info:
  title: External
  version: "1.0.0"
paths: {}
components:
  parameters:
    Existing:
      name: id
      in: query
      schema:
        type: string
`
	if err := os.WriteFile(extPath, []byte(extContent), 0o644); err != nil {
		t.Fatalf("write %s: %v", extPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule49 bool
	for _, v := range result.Blocking {
		if v.File != relPath {
			continue
		}
		if v.RuleNumber == 49 && v.Severity == SeverityBlocking {
			rule49 = true
		}
		if v.RuleNumber == 12 {
			t.Errorf("unexpected Rule 12 for missing external parameter; expected Rule 49: %+v", v)
		}
	}
	if !rule49 {
		t.Errorf("expected blocking Rule 49 for missing external parameter, got violations: %+v", result.Blocking)
	}
}

// TestAuditRule49_MalformedYAML verifies malformed YAML produces Rule 12,
// not Rule 49.
func TestAuditRule49_MalformedYAML(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "malformed-yaml", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := "openapi: [invalid\n"
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule12, rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath {
			switch v.RuleNumber {
			case 12:
				rule12 = true
			case 49:
				rule49 = true
			}
		}
	}
	if !rule12 {
		t.Error("expected blocking Rule 12 for malformed YAML")
	}
	if rule49 {
		t.Error("unexpected Rule 49 for malformed YAML; expected Rule 12")
	}
}

// TestAuditRule49_DeprecatedConstruct verifies a deprecated construct with a
// broken $ref produces a blocking Rule 49 violation.
func TestAuditRule49_DeprecatedConstruct(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "deprecated-broken-ref", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Deprecated Broken Ref
  version: "1.0.0"
  x-deprecated: true
paths: {}
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 49 && v.Severity == SeverityBlocking {
			rule49 = true
		}
	}
	if !rule49 {
		t.Errorf("expected blocking Rule 49 for deprecated construct with broken $ref, got violations: %+v", result.Blocking)
	}
}

// TestLoadSpecWithRefCheck verifies the error classification of
// loadSpecWithRefCheck: broken $ref ⇒ isRefErr=true, YAML parse error ⇒
// isRefErr=false, missing file ⇒ isRefErr=false.
func TestLoadSpecWithRefCheck(t *testing.T) {
	dir := t.TempDir()

	// Valid spec: loads successfully, isRefErr=false.
	validPath := filepath.Join(dir, "valid.yml")
	if err := os.WriteFile(validPath, []byte(minAPI(`
    Existing:
      type: object
`)), 0o644); err != nil {
		t.Fatalf("write %s: %v", validPath, err)
	}
	doc, err, isRefErr := loadSpecWithRefCheck(validPath)
	if err != nil {
		t.Fatalf("valid spec should load: %v", err)
	}
	if doc == nil {
		t.Fatal("expected non-nil doc for valid spec")
	}
	if isRefErr {
		t.Error("expected isRefErr=false for valid spec")
	}

	// Broken $ref: loads fail with isRefErr=true.
	brokenPath := filepath.Join(dir, "broken.yml")
	if err := os.WriteFile(brokenPath, []byte(minAPI(`
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`)), 0o644); err != nil {
		t.Fatalf("write %s: %v", brokenPath, err)
	}
	_, err, isRefErr = loadSpecWithRefCheck(brokenPath)
	if err == nil {
		t.Fatal("expected load error for broken $ref")
	}
	if !isRefErr {
		t.Error("expected isRefErr=true for broken $ref")
	}

	validMetadataPath := filepath.Join(dir, "valid-path-item-metadata.yml")
	validMetadata := `openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths:
  /items:
    $ref: "#/components/pathItems/Items"
    summary: Item operations
    description: Operations for items
    servers:
      - url: https://example.com
    x-custom: true
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`
	if err := os.WriteFile(validMetadataPath, []byte(validMetadata), 0o644); err != nil {
		t.Fatalf("write %s: %v", validMetadataPath, err)
	}
	_, err, isRefErr = loadSpecWithRefCheck(validMetadataPath)
	if err == nil || !isRefErr {
		t.Errorf("valid path-item metadata with a broken component ref should classify as Rule 49, got err=%v isRefErr=%v", err, isRefErr)
	}

	pathItemCases := map[string]string{
		"$ref":        "$ref: 123",
		"summary":     "summary: [invalid]",
		"description": "description: 123",
		"servers":     "servers: invalid",
		"parameters":  "parameters: invalid",
	}
	for name, metadata := range pathItemCases {
		t.Run("path-item-"+name, func(t *testing.T) {
			pathItemPath := filepath.Join(dir, "path-item-"+name+".yml")
			content := fmt.Sprintf(`openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths:
  /items:
    %s
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`, metadata)
			if err := os.WriteFile(pathItemPath, []byte(content), 0o644); err != nil {
				t.Fatalf("write %s: %v", pathItemPath, err)
			}
			_, err, isRefErr := loadSpecWithRefCheck(pathItemPath)
			if err == nil {
				t.Fatal("expected load error for invalid path-item metadata")
			}
			if isRefErr {
				t.Errorf("expected isRefErr=false for invalid path-item %s; got Rule 49 classification", name)
			}
		})
	}

	// Malformed YAML: loads fail with isRefErr=false.
	malformedPath := filepath.Join(dir, "malformed.yml")
	if err := os.WriteFile(malformedPath, []byte("openapi: [invalid\n"), 0o644); err != nil {
		t.Fatalf("write %s: %v", malformedPath, err)
	}
	_, err, isRefErr = loadSpecWithRefCheck(malformedPath)
	if err == nil {
		t.Fatal("expected load error for malformed YAML")
	}
	if isRefErr {
		t.Error("expected isRefErr=false for malformed YAML")
	}

	// Missing file: loads fail with isRefErr=false.
	missingPath := filepath.Join(dir, "does_not_exist.yml")
	_, err, isRefErr = loadSpecWithRefCheck(missingPath)
	if err == nil {
		t.Fatal("expected load error for missing file")
	}
	if isRefErr {
		t.Error("expected isRefErr=false for missing file")
	}

	// Typed OpenAPI decode failure: valid YAML, invalid field type
	// (openapi version is a number instead of a string) ⇒ Rule 12, not 49.
	typedDecodePath := filepath.Join(dir, "typed-decode.yml")
	if err := os.WriteFile(typedDecodePath, []byte(`
openapi: 123
info:
  title: Test
  version: "1.0.0"
paths: {}
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`), 0o644); err != nil {
		t.Fatalf("write %s: %v", typedDecodePath, err)
	}
	_, err, isRefErr = loadSpecWithRefCheck(typedDecodePath)
	if err == nil {
		t.Fatal("expected load error for typed decode failure")
	}
	if isRefErr {
		t.Error("expected isRefErr=false for typed OpenAPI decode failure; got Rule 49 classification")
	}

	for name, invalidField := range map[string]string{
		"operation summary": `get:
      summary: 123`,
		"parameter description": `get:
      parameters:
        - name: id
          in: query
          description: 123`,
	} {
		t.Run("typed-"+name, func(t *testing.T) {
			path := filepath.Join(dir, "typed-"+strings.ReplaceAll(name, " ", "-")+".yml")
			content := fmt.Sprintf(`openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths:
  /items:
    %s
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`, invalidField)
			if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
				t.Fatalf("write %s: %v", path, err)
			}
			_, err, isRefErr := loadSpecWithRefCheck(path)
			if err == nil || isRefErr {
				t.Errorf("invalid %s should classify as Rule 12, got err=%v isRefErr=%v", name, err, isRefErr)
			}
		})
	}
}

func TestLoadSpecWithRefCheck_ParameterSchemaAndContentNoRef(t *testing.T) {
	dir := t.TempDir()

	// Parameter with both schema and content but no $ref. kin-openapi may
	// reject this (schema and content are mutually exclusive per OpenAPI 3.0),
	// but the failure is NOT a broken $ref ⇒ Rule 12, not Rule 49.
	path := filepath.Join(dir, "param-schema-and-content.yml")
	content := `openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths:
  /items:
    get:
      parameters:
        - name: id
          in: query
          schema:
            type: string
          content:
            application/json:
              schema:
                type: string
components:
  schemas: {}
`
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}

	_, err, isRefErr := loadSpecWithRefCheck(path)
	if err == nil {
		// If kin-openapi loads it successfully, there's no error to classify.
		return
	}
	if isRefErr {
		t.Errorf("Parameter with schema+content but no $ref should classify as Rule 12, got Rule 49 classification")
	}
}

func TestLoadSpecWithRefCheck_ExternalTypedDecodeFailure(t *testing.T) {
	dir := t.TempDir()
	rootPath := filepath.Join(dir, "root.yml")
	root := minAPI(`
    MySchema:
      $ref: "./external.yml#/components/schemas/Foo"
`)
	if err := os.WriteFile(rootPath, []byte(root), 0o644); err != nil {
		t.Fatalf("write %s: %v", rootPath, err)
	}

	externalPath := filepath.Join(dir, "external.yml")
	external := `openapi: "3.0.0"
info:
  title: External
  version: "1.0.0"
paths:
  /items:
    get:
      summary: [invalid]
components:
  schemas:
    Foo:
      type: object
`
	if err := os.WriteFile(externalPath, []byte(external), 0o644); err != nil {
		t.Fatalf("write %s: %v", externalPath, err)
	}

	_, err, isRefErr := loadSpecWithRefCheck(rootPath)
	if err == nil {
		t.Fatal("expected external typed decode failure")
	}
	if isRefErr {
		t.Fatal("expected external typed decode failure to classify as Rule 12, not Rule 49")
	}
}

func TestLoadSpecWithRefCheck_ExternalStandaloneSchemaTypedDecodeFailure(t *testing.T) {
	dir := t.TempDir()
	rootPath := filepath.Join(dir, "root.yml")
	root := minAPI(`
    MySchema:
      $ref: "./schema.yaml"
    Broken:
      $ref: "#/components/schemas/Nonexistent"
`)
	if err := os.WriteFile(rootPath, []byte(root), 0o644); err != nil {
		t.Fatalf("write %s: %v", rootPath, err)
	}

	schemaPath := filepath.Join(dir, "schema.yaml")
	if err := os.WriteFile(schemaPath, []byte("type: [123]\n"), 0o644); err != nil {
		t.Fatalf("write %s: %v", schemaPath, err)
	}

	_, err, isRefErr := loadSpecWithRefCheck(rootPath)
	if err == nil {
		t.Fatal("expected external standalone schema typed decode failure")
	}
	if isRefErr {
		t.Fatal("expected external standalone schema typed decode failure to classify as Rule 12, not Rule 49")
	}
}

// TestAuditRule49_TypedDecodeFailure verifies that a document which is
// syntactically valid YAML but fails kin-openapi typed OpenAPI decoding
// (e.g. invalid field type) produces Rule 12, not Rule 49.
func TestAuditRule49_TypedDecodeFailure(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "typed-decode", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: 123
info:
  title: Test Construct
  version: "1.0.0"
paths: {}
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule12, rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath {
			switch v.RuleNumber {
			case 12:
				rule12 = true
			case 49:
				rule49 = true
			}
		}
	}
	if !rule12 {
		t.Error("expected blocking Rule 12 for typed OpenAPI decode failure")
	}
	if rule49 {
		t.Error("unexpected Rule 49 for typed OpenAPI decode failure; expected Rule 12")
	}
}

// TestAuditRule49_AdditionalPropertiesBoolWithBrokenRef verifies a valid
// boolean additionalProperties together with an unrelated broken $ref
// produces Rule 49 (not Rule 12). A boolean additionalProperties decodes fine
// into kin-openapi's BoolSchema, so the only failure is $ref resolution.
func TestAuditRule49_AdditionalPropertiesBoolWithBrokenRef(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "addlprops-broken-ref", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := minAPI(`
    Existing:
      type: object
    MySchema:
      type: object
      additionalProperties: true
    Broken:
      $ref: "#/components/schemas/Nonexistent"
`)
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 49 && v.Severity == SeverityBlocking {
			rule49 = true
		}
		if v.File == relPath && v.RuleNumber == 12 {
			t.Errorf("unexpected Rule 12 for valid additionalProperties + broken ref; expected Rule 49: %+v", v)
		}
	}
	if !rule49 {
		t.Errorf("expected blocking Rule 49 for additionalProperties + broken ref, got violations: %+v", result.Blocking)
	}
}

// TestAuditRule49_MalformedOperation verifies a malformed operation such as
// `get: invalid` produces Rule 12 (typed decode failure), not Rule 49,
// even when an unrelated broken $ref is present.
func TestAuditRule49_MalformedOperation(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "malformed-op", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
paths:
  /x:
    get: invalid
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule12, rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath {
			switch v.RuleNumber {
			case 12:
				rule12 = true
			case 49:
				rule49 = true
			}
		}
	}
	if !rule12 {
		t.Error("expected blocking Rule 12 for malformed operation get: invalid")
	}
	if rule49 {
		t.Error("unexpected Rule 49 for malformed operation; expected Rule 12")
	}
}

// TestAuditRule49_InfoVersionIntWithBrokenRef verifies an invalid numeric
// info.version together with an unrelated broken $ref produces Rule 12, not
// Rule 49. yaml.v3 coerces int → string for the string field, so without the
// raw-map type check this would be misclassified as Rule 49.
func TestAuditRule49_InfoVersionIntWithBrokenRef(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "version-int-broken-ref", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Test Construct
  version: 123
paths: {}
components:
  schemas:
    MySchema:
      $ref: "#/components/schemas/Nonexistent"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	var rule12, rule49 bool
	for _, v := range result.Blocking {
		if v.File == relPath {
			switch v.RuleNumber {
			case 12:
				rule12 = true
			case 49:
				rule49 = true
			}
		}
	}
	if !rule12 {
		t.Error("expected blocking Rule 12 for info.version: 123 (typed decode failure)")
	}
	if rule49 {
		t.Error("unexpected Rule 49 for info.version: 123; expected Rule 12")
	}
}

// TestIsValidOpenAPIParse verifies the typed OpenAPI decode check: valid
// documents parse, invalid field types do not.
func TestIsValidOpenAPIParse(t *testing.T) {
	// Valid OpenAPI document.
	valid := []byte(`openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths: {}
`)
	if !isValidOpenAPIParse(valid) {
		t.Error("expected valid OpenAPI document to pass typed decode check")
	}

	pathItemMetadata := []byte(`openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths:
  /items:
    $ref: "#/components/pathItems/Items"
    summary: Item operations
    description: Operations for items
    servers:
      - url: https://example.com
    x-custom: true
`)
	if !isValidOpenAPIParse(pathItemMetadata) {
		t.Error("expected path-item metadata and extensions to pass typed decode check")
	}

	// Invalid field type: openapi version is a number, not a string.
	invalidType := []byte(`openapi: 123
info:
  title: Test
  version: "1.0.0"
paths: {}
`)
	if isValidOpenAPIParse(invalidType) {
		t.Error("expected invalid openapi version type to fail typed decode check")
	}

	// info is a scalar, not an object.
	invalidInfo := []byte(`openapi: "3.0.0"
info: not an object
paths: {}
`)
	if isValidOpenAPIParse(invalidInfo) {
		t.Error("expected invalid info type to fail typed decode check")
	}

	invalidOperationSummary := []byte(`openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths:
  /items:
    get:
      summary: 123
`)
	if isValidOpenAPIParse(invalidOperationSummary) {
		t.Error("expected numeric operation summary to fail typed decode check")
	}

	invalidParameterDescription := []byte(`openapi: "3.0.0"
info:
  title: Test
  version: "1.0.0"
paths:
  /items:
    get:
      parameters:
        - name: id
          in: query
          description: 123
`)
	if isValidOpenAPIParse(invalidParameterDescription) {
		t.Error("expected numeric parameter description to fail typed decode check")
	}

	// Malformed YAML.
	if isValidOpenAPIParse([]byte("openapi: [invalid\n")) {
		t.Error("expected malformed YAML to fail typed decode check")
	}
}

// ---------------------------------------------------------------------------
// Rule 52: Circular $ref detection (audit integration tests)
// ---------------------------------------------------------------------------

// TestRule52_DirectSelfReferenceNotFlagged verifies that direct self-reference
// (A -> A, valid recursion) is not flagged as a Rule 52 violation.
// TestRule52_TwoNodeCycle verifies that A -> B -> A produces a Rule 52 violation.
func TestRule52_TwoNodeCycle(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "two-node-cycle", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Two Node Cycle
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      $ref: "#/components/schemas/B"
    B:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/A"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	// Default: advisory (circular refs are valid OpenAPI, accepted by tooling).
	var rule52Advisory bool
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 && v.Severity == SeverityAdvisory {
			rule52Advisory = true
			if !strings.Contains(v.Message, "A") || !strings.Contains(v.Message, "B") {
				t.Errorf("Rule 52 advisory message should reference both A and B: %q", v.Message)
			}
		}
	}
	if !rule52Advisory {
		t.Errorf("expected advisory Rule 52 for two-node cycle, got advisory violations: %+v", result.Advisory)
	}

	// Strict mode: blocking.
	strictResult := Audit(AuditOptions{RootDir: root, NoBaseline: true, Strict: true})
	var rule52Blocking bool
	for _, v := range strictResult.Blocking {
		if v.File == relPath && v.RuleNumber == 52 && v.Severity == SeverityBlocking {
			rule52Blocking = true
		}
	}
	if !rule52Blocking {
		t.Errorf("expected blocking Rule 52 for two-node cycle in strict mode, got blocking violations: %+v", strictResult.Blocking)
	}
}

// TestRule52_MultiNodeCycle verifies that A -> B -> C -> A produces a Rule 52 violation.
func TestRule52_MultiNodeCycle(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "multi-node-cycle", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Multi Node Cycle
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      $ref: "#/components/schemas/B"
    B:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/C"
    C:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/A"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	// Default: advisory.
	var rule52Advisory bool
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 && v.Severity == SeverityAdvisory {
			rule52Advisory = true
			if !strings.Contains(v.Message, "A") || !strings.Contains(v.Message, "B") || !strings.Contains(v.Message, "C") {
				t.Errorf("Rule 52 advisory message should reference A, B, and C: %q", v.Message)
			}
		}
	}
	if !rule52Advisory {
		t.Errorf("expected advisory Rule 52 for multi-node cycle, got advisory violations: %+v", result.Advisory)
	}

	// Strict mode: blocking.
	strictResult := Audit(AuditOptions{RootDir: root, NoBaseline: true, Strict: true})
	var rule52Blocking bool
	for _, v := range strictResult.Blocking {
		if v.File == relPath && v.RuleNumber == 52 && v.Severity == SeverityBlocking {
			rule52Blocking = true
		}
	}
	if !rule52Blocking {
		t.Errorf("expected blocking Rule 52 for multi-node cycle in strict mode, got blocking violations: %+v", strictResult.Blocking)
	}
}

// TestRule52_NoCycleDAG verifies that a DAG (no cycles) produces no Rule 52 violation.
func TestRule52_NoCycleDAG(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "dag", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: DAG
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/B"
    B:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/C"
    C:
      type: object
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)
	assertAuditSpecLoaded(t, result, relPath)
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("expected no Rule 52 for DAG, got: %+v", v)
		}
	}
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("expected no Rule 52 for DAG, got: %+v", v)
		}
	}
}

// TestRule52_ExternalRef verifies external $ref targets are noted but not
// flagged as cycles (external cycle detection requires loading external files).
func TestRule52_ExternalRef(t *testing.T) {
	root := t.TempDir()
	dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "external-ref")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	apiPath := filepath.Join(dir, "api.yml")
	content := `openapi: "3.0.0"
info:
  title: External Ref
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      type: object
      properties:
        child:
          $ref: "./external.yaml#/components/schemas/Foo"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}
	extPath := filepath.Join(dir, "external.yaml")
	extContent := `openapi: "3.0.0"
info:
  title: External
  version: "1.0.0"
components:
  schemas:
    Foo:
      type: object
`
	if err := os.WriteFile(extPath, []byte(extContent), 0o644); err != nil {
		t.Fatalf("write %s: %v", extPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)
	assertAuditSpecLoaded(t, result, relPath)
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("external ref should not produce blocking Rule 52 cycle violation, got: %+v", v)
		}
	}
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("external ref should not produce advisory Rule 52 cycle violation, got: %+v", v)
		}
	}
}

// TestRule52_DefsReference verifies $defs references are attributed to the
// parent schema and cycles involving $defs are detected.
func TestRule52_DefsReference(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "defs-cycle", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Defs Cycle
  version: "1.0.0"
paths: {}
components:
  schemas:
    Foo:
      type: object
      $defs:
        Bar:
          $ref: "#/components/schemas/Baz"
    Baz:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/Foo"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	// Foo -> Baz (via $defs.Bar) -> Foo is a cycle.
	var rule52Advisory bool
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 && v.Severity == SeverityAdvisory {
			rule52Advisory = true
			if !strings.Contains(v.Message, "Foo") || !strings.Contains(v.Message, "Baz") {
				t.Errorf("Rule 52 advisory message should reference Foo and Baz: %q", v.Message)
			}
		}
	}
	if !rule52Advisory {
		t.Errorf("expected advisory Rule 52 for $defs cycle, got advisory violations: %+v", result.Advisory)
	}
}

func TestRule52_CycleBetweenDefs(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "defs-mutual-cycle", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Mutually Referencing Definitions
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      type: object
      $defs:
        B:
          $ref: "#/components/schemas/A/$defs/C"
        C:
          $ref: "#/components/schemas/A/$defs/B"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 {
			if !strings.Contains(v.Message, "A/$defs/B") || !strings.Contains(v.Message, "A/$defs/C") {
				t.Errorf("cycle should identify both definitions: %q", v.Message)
			}
			return
		}
	}
	t.Errorf("expected advisory Rule 52 for mutually referencing $defs, got: %+v", result.Advisory)
}

// TestRule52_JSONPointerEscaping verifies JSON Pointer escape sequences
// (~0 → ~, ~1 → /) are decoded in component names.
func TestRule52_JSONPointerEscaping(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "json-pointer", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	// Component name "A/B" is referenced via the escaped pointer "A~1B"
	// (~1 decodes to /), so the decoded target matches the YAML key.
	content := `openapi: "3.0.0"
info:
  title: JSON Pointer
  version: "1.0.0"
paths: {}
components:
  schemas:
    "A/B":
      type: object
      properties:
        child:
          $ref: "#/components/schemas/A~1B"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)
	assertAuditSpecLoaded(t, result, relPath)
	// Direct self-reference (A/B -> A/B, via escaped pointer A~1B) should NOT be flagged.
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("direct self-reference with escaped name should not be flagged: %+v", v)
		}
	}
}

// TestRule52_EscapedPointerTwoNodeCycle verifies a two-node cycle where one
// side uses an escaped JSON Pointer (component "A/B" referenced as "A~1B").
func TestRule52_EscapedPointerTwoNodeCycle(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "escaped-cycle", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	// Component "A/B" (YAML key "A/B") referenced via escaped pointer "A~1B".
	content := `openapi: "3.0.0"
info:
  title: Escaped Pointer Cycle
  version: "1.0.0"
paths: {}
components:
  schemas:
    "A/B":
      type: object
      properties:
        child:
          $ref: "#/components/schemas/C"
    C:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/A~1B"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	// A/B -> C -> A/B is a two-node cycle; both nodes must appear in the message.
	var rule52Advisory bool
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 && v.Severity == SeverityAdvisory {
			rule52Advisory = true
			if !strings.Contains(v.Message, "A~1B") || !strings.Contains(v.Message, "C") {
				t.Errorf("Rule 52 advisory message should preserve escaped A/B and reference C: %q", v.Message)
			}
		}
	}
	if !rule52Advisory {
		t.Errorf("expected advisory Rule 52 for escaped-pointer two-node cycle, got advisory violations: %+v", result.Advisory)
	}
}

// TestRule52_ParameterRef verifies $ref in components.parameters is traversed.
func TestRule52_ParameterRef(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "param-cycle", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Parameter Cycle
  version: "1.0.0"
paths: {}
components:
  parameters:
    ParamA:
      $ref: "#/components/parameters/ParamB"
    ParamB:
      $ref: "#/components/parameters/ParamA"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	// Parameters are not schema refs (they're parameter refs), so they should
	// not be flagged by Rule 52 which only follows schema $ref targets.
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("parameter $ref should not produce Rule 52 violation: %+v", v)
		}
	}
}

// TestRule52_ValidRecursion verifies that recursive schemas with a base case
// are not flagged as circular references.
func TestRule52_ValidRecursion(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "valid-recursion", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Valid Recursion
  version: "1.0.0"
paths: {}
components:
  schemas:
    TreeNode:
      type: object
      properties:
        value:
          type: string
        children:
          type: array
          items:
            $ref: "#/components/schemas/TreeNode"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)
	assertAuditSpecLoaded(t, result, relPath)
	// Direct self-reference (TreeNode -> TreeNode) is valid recursion, not flagged.
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("valid self-recursion should not be flagged: %+v", v)
		}
	}
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("valid self-recursion should not be blocking: %+v", v)
		}
	}
}

// TestRule52_AcyclicNestedSubschemaRef verifies that a $ref to a terminal
// nested subschema (e.g. #/components/schemas/B/properties/leaf) is NOT
// collapsed to its enclosing component B, so it cannot produce a false
// positive cycle even when B references back to A.
func TestRule52_AcyclicNestedSubschemaRef(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "acyclic-nested", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	// A -> B/properties/leaf (terminal leaf in B). B -> A (via ref).
	// Leaf is terminal, so no real cycle: B -> A -> leaf(stop). The OLD code
	// collapsed A's ref to B and reported a false cycle A <-> B.
	content := `openapi: "3.0.0"
info:
  title: Acyclic Nested Subschema
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/B/properties/leaf"
    B:
      type: object
      properties:
        leaf:
          type: string
        ref:
          $ref: "#/components/schemas/A"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)
	assertAuditSpecLoaded(t, result, relPath)
	for _, v := range result.Blocking {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("expected no Rule 52 for acyclic nested-subschema ref, got: %+v", v)
		}
	}
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 {
			t.Errorf("expected no Rule 52 for acyclic nested-subschema ref, got: %+v", v)
		}
	}
}

// TestRule52_NestedSubschemaCycle checks cycles through nested schemas.
func TestRule52_NestedSubschemaCycle(t *testing.T) {
	root := t.TempDir()
	apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "nested-cycle", "api.yml")
	if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	content := `openapi: "3.0.0"
info:
  title: Nested Subschema Cycle
  version: "1.0.0"
paths: {}
components:
  schemas:
    A:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/B/properties/leaf"
    B:
      type: object
      properties:
        leaf:
          type: object
          properties:
            next:
              $ref: "#/components/schemas/C"
        other:
          type: string
    C:
      $ref: "#/components/schemas/A"
`
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", apiPath, err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	relPath := relativeToRoot(apiPath, root)

	// A -> B/properties/leaf -> C -> A is a genuine cycle.
	var rule52Advisory bool
	for _, v := range result.Advisory {
		if v.File == relPath && v.RuleNumber == 52 && v.Severity == SeverityAdvisory {
			rule52Advisory = true
			if !strings.Contains(v.Message, "A") ||
				!strings.Contains(v.Message, "B/properties/leaf") ||
				!strings.Contains(v.Message, "C") {
				t.Errorf("Rule 52 advisory message should reference A, B/properties/leaf, and C: %q", v.Message)
			}
		}
	}
	if !rule52Advisory {
		t.Errorf("expected advisory Rule 52 for nested-subschema cycle, got advisory violations: %+v", result.Advisory)
	}
}

// TestRule52_DeterministicCycleDiagnostics verifies that equivalent graphs
// produce stable cycle diagnostics regardless of insertion order. The graph
// roots and neighbors are sorted, so varying the YAML map order yields
// identical findings.
func TestRule52_DeterministicCycleDiagnostics(t *testing.T) {
	buildDoc := func(orderA, orderB string) string {
		return fmt.Sprintf(`openapi: "3.0.0"
info:
  title: Deterministic
  version: "1.0.0"
paths: {}
components:
  schemas:
    %s:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/%s"
    %s:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/%s"
`, orderA, orderB, orderB, orderA)
	}

	var findings []string
	for _, order := range [][2]string{{"A", "B"}, {"B", "A"}} {
		root := t.TempDir()
		apiPath := filepath.Join(root, "schemas", "constructs", "v1beta1", "deterministic", "api.yml")
		if err := os.MkdirAll(filepath.Dir(apiPath), 0o755); err != nil {
			t.Fatalf("mkdir: %v", err)
		}
		content := buildDoc(order[0], order[1])
		if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
			t.Fatalf("write %s: %v", apiPath, err)
		}

		result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
		relPath := relativeToRoot(apiPath, root)
		assertAuditSpecLoaded(t, result, relPath)
		var runFindings []string
		for _, v := range result.Advisory {
			if v.File == relPath && v.RuleNumber == 52 {
				runFindings = append(runFindings, v.Message)
			}
		}
		if len(runFindings) != 1 {
			t.Fatalf("expected one Rule 52 advisory per run, got %d: %v", len(runFindings), runFindings)
		}
		findings = append(findings, runFindings[0])
	}

	if len(findings) != 2 {
		t.Fatalf("expected 2 findings (one per run), got %d: %v", len(findings), findings)
	}
	if findings[0] != findings[1] {
		t.Fatalf("cycle diagnostic not deterministic across insertion orders:\n  %q\n  %q", findings[0], findings[1])
	}
}

func TestJSONPointerTargetExists(t *testing.T) {
	document := map[string]any{
		"components": map[string]any{
			"parameters": map[string]any{
				"Existing": map[string]any{"name": "id"},
			},
		},
		"properties": map[string]any{
			"nested": map[string]any{
				"name": "value",
			},
			"a/b": map[string]any{"type": "string"},
			"a~b": map[string]any{"type": "string"},
		},
		"items": []any{
			map[string]any{"type": "string"},
		},
	}

	tests := []struct {
		name    string
		pointer string
		want    bool
	}{
		{"existing parameter", "/components/parameters/Existing", true},
		{"missing parameter", "/components/parameters/Missing", false},
		{"nested property", "/properties/nested/name", true},
		{"missing nested property", "/properties/nested/missing", false},
		{"valid array index", "/items/0/type", true},
		{"out of range array index", "/items/1", false},
		{"escaped slash", "/properties/a~1b", true},
		{"escaped tilde", "/properties/a~0b", true},
		{"invalid escape", "/properties/a~2b", false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := jsonPointerTargetExists(document, tt.pointer); got != tt.want {
				t.Errorf("jsonPointerTargetExists(%q) = %v, want %v",
					tt.pointer, got, tt.want)
			}
		})
	}
}

func TestLoadSpecWithRefCheck_ExternalReadErrorIsNotRule49(t *testing.T) {
	dir := t.TempDir()

	rootPath := filepath.Join(dir, "root.yml")
	root := minAPI(`
    MySchema:
      $ref: "./external.yml#/components/schemas/Foo"
`)
	if err := os.WriteFile(rootPath, []byte(root), 0o644); err != nil {
		t.Fatalf("write root spec: %v", err)
	}

	externalPath := filepath.Join(dir, "external.yml")
	if err := os.Mkdir(externalPath, 0o755); err != nil {
		t.Fatalf("create external directory: %v", err)
	}

	_, err, isRefErr := loadSpecWithRefCheck(rootPath)
	if err == nil {
		t.Fatal("expected load error for external reference pointing to a directory")
	}
	if isRefErr {
		t.Fatal("expected non-missing external filesystem error to classify as Rule 12, not Rule 49")
	}
}

func TestLoadSpecWithRefCheck_ExternalDocumentMissingLocalRef(t *testing.T) {
	dir := t.TempDir()

	rootPath := filepath.Join(dir, "root.yml")
	root := minAPI(`
    MySchema:
      $ref: "./external.yml#/components/schemas/Foo"
`)
	if err := os.WriteFile(rootPath, []byte(root), 0o644); err != nil {
		t.Fatalf("write root spec: %v", err)
	}

	externalPath := filepath.Join(dir, "external.yml")
	external := `openapi: "3.0.0"
info:
  title: External
  version: "1.0.0"
paths: {}
components:
  schemas:
    Foo:
      type: object
      properties:
        child:
          $ref: "#/components/schemas/Missing"
`
	if err := os.WriteFile(externalPath, []byte(external), 0o644); err != nil {
		t.Fatalf("write external spec: %v", err)
	}

	_, err, isRefErr := loadSpecWithRefCheck(rootPath)
	if err == nil {
		t.Fatal("expected load error for missing local reference in external document")
	}
	if !isRefErr {
		t.Fatal("expected missing local reference in external document to classify as Rule 49")
	}
}

func TestAudit_StrictPromotesRule2AndRule33ToBlocking(t *testing.T) {
	root := t.TempDir()
	constructDir := filepath.Join(root, "schemas", "constructs", "v1beta1", "widget")
	if err := os.MkdirAll(filepath.Join(constructDir, "templates"), 0o755); err != nil {
		t.Fatalf("mkdir templates: %v", err)
	}
	apiContent := `openapi: "3.0.0"
info:
  title: Widget API
  version: "1.0.0"
paths:
  /api/widgets:
    post:
      operationId: createWidget
      x-internal: ["cloud"]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/Widget"
      responses:
        "201":
          description: Created
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/WidgetPage"
components:
  schemas:
    Widget:
      type: object
      properties:
        name:
          type: string
    WidgetPage:
      type: object
      properties:
        page:
          type: integer
        page_size:
          type: integer
        total_count:
          type: integer
`
	if err := os.WriteFile(filepath.Join(constructDir, "api.yml"), []byte(apiContent), 0o644); err != nil {
		t.Fatalf("write api.yml: %v", err)
	}
	if err := os.WriteFile(filepath.Join(constructDir, "templates", "widget_template.json"), []byte(`{"name":"demo"}`), 0o644); err != nil {
		t.Fatalf("write template: %v", err)
	}

	normal := Audit(AuditOptions{RootDir: root})
	if !hasRule(normal.Advisory, 2, SeverityAdvisory) {
		t.Errorf("expected Rule 2 in Advisory under normal mode; advisory=%+v", normal.Advisory)
	}
	if !hasRule(normal.Advisory, 33, SeverityAdvisory) {
		t.Errorf("expected Rule 33 in Advisory under normal mode; advisory=%+v", normal.Advisory)
	}
	if hasRule(normal.Blocking, 2, SeverityBlocking) || hasRule(normal.Blocking, 33, SeverityBlocking) {
		t.Errorf("did not expect Rule 2 or Rule 33 in Blocking under normal mode; blocking=%+v", normal.Blocking)
	}

	strict := Audit(AuditOptions{RootDir: root, Strict: true})
	if !hasRule(strict.Blocking, 2, SeverityBlocking) {
		t.Errorf("expected Rule 2 promoted to Blocking under strict mode; blocking=%+v", strict.Blocking)
	}
	if !hasRule(strict.Blocking, 33, SeverityBlocking) {
		t.Errorf("expected Rule 33 promoted to Blocking under strict mode; blocking=%+v", strict.Blocking)
	}
	if len(strict.Advisory) != 0 {
		t.Errorf("expected no remaining Advisory violations under strict mode; advisory=%+v", strict.Advisory)
	}
}
