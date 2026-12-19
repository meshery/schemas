package validation

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// ---------------------------------------------------------------------------
// Rule 42: `format: file` is a Swagger 2.0 relic
// ---------------------------------------------------------------------------

func docWithTopLevelFormat(format string) *openapi3.T {
	schema := &openapi3.Schema{
		Type:   &openapi3.Types{"object"},
		Format: "",
		Properties: openapi3.Schemas{
			"attachment": &openapi3.SchemaRef{Value: &openapi3.Schema{
				Type:   &openapi3.Types{"string"},
				Format: format,
			}},
		},
	}
	return &openapi3.T{
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{"Payload": &openapi3.SchemaRef{Value: schema}},
		},
	}
}

func TestCheckRule42_FormatFileFlagged(t *testing.T) {
	doc := docWithTopLevelFormat("file")
	vs := checkRule42("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation, got %d", len(vs))
	}
	if vs[0].RuleNumber != 42 {
		t.Errorf("expected rule 42, got %d", vs[0].RuleNumber)
	}
	if vs[0].Severity != SeverityBlocking {
		t.Errorf("expected blocking severity in strict mode, got %v", vs[0].Severity)
	}
	if !strings.Contains(vs[0].Message, "Swagger 2.0") {
		t.Errorf("expected message to mention Swagger 2.0, got: %q", vs[0].Message)
	}
	if !strings.Contains(vs[0].Message, "format: byte") {
		t.Errorf("expected remediation to mention format: byte, got: %q", vs[0].Message)
	}
}

func TestCheckRule42_FormatByteAllowed(t *testing.T) {
	doc := docWithTopLevelFormat("byte")
	vs := checkRule42("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 0 {
		t.Errorf("expected no violation for format: byte, got %d", len(vs))
	}
}

func TestCheckRule42_FormatBinaryAllowed(t *testing.T) {
	doc := docWithTopLevelFormat("binary")
	vs := checkRule42("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 0 {
		t.Errorf("expected no violation for format: binary, got %d", len(vs))
	}
}

func TestCheckRule42_AdvisoryByDefault(t *testing.T) {
	doc := docWithTopLevelFormat("file")
	vs := checkRule42("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation, got %d", len(vs))
	}
	if vs[0].Severity != SeverityAdvisory {
		t.Errorf("expected advisory severity outside strict mode, got %v", vs[0].Severity)
	}
}

func TestCheckRule42_NestedInOneOf(t *testing.T) {
	nested := &openapi3.Schema{
		Type: &openapi3.Types{"object"},
		OneOf: openapi3.SchemaRefs{
			{Value: &openapi3.Schema{
				Type: &openapi3.Types{"object"},
				Properties: openapi3.Schemas{
					"modelFile": {Value: &openapi3.Schema{
						Type:   &openapi3.Types{"string"},
						Format: "file",
					}},
				},
			}},
		},
	}
	doc := &openapi3.T{Components: &openapi3.Components{
		Schemas: openapi3.Schemas{"ImportBody": &openapi3.SchemaRef{Value: nested}},
	}}
	vs := checkRule42("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for nested format:file, got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "ImportBody") {
		t.Errorf("expected breadcrumb to include schema name, got: %q", vs[0].Message)
	}
}

// ---------------------------------------------------------------------------
// Rule 43: `enum` on `type: object` with properties
// ---------------------------------------------------------------------------

func docWithEnumOnObject(enumValues []interface{}) *openapi3.T {
	schema := &openapi3.Schema{
		Type: &openapi3.Types{"object"},
		Properties: openapi3.Schemas{
			"file": {Value: &openapi3.Schema{Type: &openapi3.Types{"string"}}},
		},
		Enum: enumValues,
	}
	return &openapi3.T{Components: &openapi3.Components{
		Schemas: openapi3.Schemas{"Bad": &openapi3.SchemaRef{Value: schema}},
	}}
}

func TestCheckRule43_EnumOnObjectFlagged(t *testing.T) {
	doc := docWithEnumOnObject([]interface{}{"file", "url"})
	vs := checkRule43("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation, got %d", len(vs))
	}
	if vs[0].RuleNumber != 43 {
		t.Errorf("expected rule 43, got %d", vs[0].RuleNumber)
	}
	if !strings.Contains(vs[0].Message, "oneOf") {
		t.Errorf("expected remediation to mention oneOf, got: %q", vs[0].Message)
	}
}

func TestCheckRule43_EnumOnStringAllowed(t *testing.T) {
	schema := &openapi3.Schema{
		Type: &openapi3.Types{"string"},
		Enum: []interface{}{"foo", "bar"},
	}
	doc := &openapi3.T{Components: &openapi3.Components{
		Schemas: openapi3.Schemas{"Status": &openapi3.SchemaRef{Value: schema}},
	}}
	vs := checkRule43("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 0 {
		t.Errorf("expected no violation for enum on string, got %d", len(vs))
	}
}

func TestCheckRule43_ObjectWithoutEnumAllowed(t *testing.T) {
	schema := &openapi3.Schema{
		Type: &openapi3.Types{"object"},
		Properties: openapi3.Schemas{
			"name": {Value: &openapi3.Schema{Type: &openapi3.Types{"string"}}},
		},
	}
	doc := &openapi3.T{Components: &openapi3.Components{
		Schemas: openapi3.Schemas{"Obj": &openapi3.SchemaRef{Value: schema}},
	}}
	vs := checkRule43("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 0 {
		t.Errorf("expected no violation for enum-free object, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 44: multipart/form-data without a binary property
// ---------------------------------------------------------------------------

func docWithRequestBodyContent(contentType string, schema *openapi3.Schema) *openapi3.T {
	media := openapi3.NewMediaType().WithSchema(schema)
	op := &openapi3.Operation{
		RequestBody: &openapi3.RequestBodyRef{Value: &openapi3.RequestBody{
			Content: openapi3.Content{contentType: media},
		}},
		Responses: openapi3.NewResponses(),
	}
	item := &openapi3.PathItem{Post: op}
	paths := openapi3.NewPaths()
	paths.Set("/things", item)
	return &openapi3.T{Paths: paths}
}

func TestCheckRule44_MultipartWithoutBinaryFlagged(t *testing.T) {
	schema := &openapi3.Schema{
		Type: &openapi3.Types{"object"},
		Properties: openapi3.Schemas{
			"name": {Value: &openapi3.Schema{Type: &openapi3.Types{"string"}}},
			"url":  {Value: &openapi3.Schema{Type: &openapi3.Types{"string"}}},
		},
	}
	doc := docWithRequestBodyContent("multipart/form-data", schema)
	vs := checkRule44("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation, got %d", len(vs))
	}
	if vs[0].RuleNumber != 44 {
		t.Errorf("expected rule 44, got %d", vs[0].RuleNumber)
	}
}

func TestCheckRule44_MultipartWithBinaryAllowed(t *testing.T) {
	schema := &openapi3.Schema{
		Type: &openapi3.Types{"object"},
		Properties: openapi3.Schemas{
			"upload": {Value: &openapi3.Schema{
				Type:   &openapi3.Types{"string"},
				Format: "binary",
			}},
		},
	}
	doc := docWithRequestBodyContent("multipart/form-data", schema)
	vs := checkRule44("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 0 {
		t.Errorf("expected no violation when binary field is present, got %d", len(vs))
	}
}

func TestCheckRule44_ApplicationJSONIgnored(t *testing.T) {
	schema := &openapi3.Schema{
		Type: &openapi3.Types{"object"},
		Properties: openapi3.Schemas{
			"name": {Value: &openapi3.Schema{Type: &openapi3.Types{"string"}}},
		},
	}
	doc := docWithRequestBodyContent("application/json", schema)
	vs := checkRule44("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 0 {
		t.Errorf("expected no violation for JSON content-type, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 52: Circular $ref detection
// ---------------------------------------------------------------------------

// TestRule52_ExtractComponentSchemaRefs verifies extraction of $ref edges
// from raw YAML component schemas.
func TestRule52_ExtractComponentSchemaRefs(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"$ref": "#/components/schemas/B",
				},
				"B": map[string]any{
					"type": "object",
					"properties": map[string]any{
						"child": map[string]any{
							"$ref": "#/components/schemas/A",
						},
					},
				},
				"C": map[string]any{
					"type": "object",
					"properties": map[string]any{
						"items": map[string]any{
							"type": "array",
							"items": map[string]any{
								"$ref": "#/components/schemas/C",
							},
						},
					},
				},
				"D": map[string]any{
					"type": "object",
					"properties": map[string]any{
						"child": map[string]any{
							"$ref": "#/components/schemas/E",
						},
					},
				},
				"E": map[string]any{
					"type": "object",
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)

	// A -> B (A is a direct $ref to the bare component B).
	if !hasEdge(refs, "A", "B") {
		t.Error("expected edge A -> B")
	}
	// B/properties/child -> A (B's property ref is attributed to B, target is bare A).
	if !hasEdge(refs, "B", "A") {
		t.Error("expected edge B -> A")
	}
	// C/properties/items/items -> C (self-reference attributed to C).
	if !hasEdge(refs, "C", "C") {
		t.Error("expected edge C -> C (self-reference)")
	}
	// D/properties/child -> E attributed to D.
	if !hasEdge(refs, "D", "E") {
		t.Error("expected edge D -> E")
	}
	// E has no outgoing edges
	if _, ok := refs["E"]; ok {
		t.Error("expected E to have no outgoing edges")
	}
}

func TestRule52_ExtractComponentSchemaRefsIncludesRefSiblings(t *testing.T) {
	raw := map[string]any{
		"openapi": "3.1.0",
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"properties": map[string]any{
						"x": map[string]any{
							"$ref": "#/components/schemas/B",
							"allOf": []any{
								map[string]any{"$ref": "#/components/schemas/C"},
							},
						},
					},
				},
				"B": map[string]any{"type": "object"},
				"C": map[string]any{
					"properties": map[string]any{
						"back": map[string]any{"$ref": "#/components/schemas/A"},
					},
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)
	if !hasEdge(refs, "A", "B") {
		t.Error("expected $ref sibling edge A -> B")
	}
	if !hasEdge(refs, "A", "C") {
		t.Error("expected allOf sibling edge A -> C")
	}
	if cycles := findCycles(refs); len(cycles) == 0 {
		t.Error("expected $ref sibling cycle A -> C -> A")
	}
}

func TestRule52_ExtractComponentSchemaRefsIgnoresRefSiblingsInOpenAPI30(t *testing.T) {
	raw := map[string]any{
		"openapi": "3.0.3",
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"properties": map[string]any{
						"x": map[string]any{
							"$ref": "#/components/schemas/B",
							"allOf": []any{
								map[string]any{"$ref": "#/components/schemas/C"},
							},
						},
					},
				},
				"B": map[string]any{"type": "object"},
				"C": map[string]any{
					"properties": map[string]any{
						"back": map[string]any{"$ref": "#/components/schemas/A"},
					},
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)
	if !hasEdge(refs, "A", "B") {
		t.Error("expected effective $ref edge A -> B")
	}
	if hasEdge(refs, "A", "C") {
		t.Error("unexpected edge through ignored OpenAPI 3.0 $ref sibling")
	}
	if cycles := findCycles(refs); len(cycles) != 0 {
		t.Errorf("expected no cycle through ignored $ref sibling, got %v", cycles)
	}
}

// TestRule52_FindCycles verifies cycle detection in the ref graph.
func TestRule52_FindCycles(t *testing.T) {
	// Two-node cycle: A -> B -> A
	refs1 := map[string][]string{
		"A": {"B"},
		"B": {"A"},
	}
	cycles1 := findCycles(refs1)
	if len(cycles1) != 1 {
		t.Fatalf("expected 1 cycle for A<->B, got %d: %v", len(cycles1), cycles1)
	}
	if !cycleEquals(cycles1[0], []string{"A", "B", "A"}) && !cycleEquals(cycles1[0], []string{"B", "A", "B"}) {
		t.Errorf("unexpected cycle: %v", cycles1[0])
	}

	// Multi-node cycle: A -> B -> C -> A
	refs2 := map[string][]string{
		"A": {"B"},
		"B": {"C"},
		"C": {"A"},
	}
	cycles2 := findCycles(refs2)
	if len(cycles2) != 1 {
		t.Fatalf("expected 1 cycle for A->B->C->A, got %d: %v", len(cycles2), cycles2)
	}
	if !cycleContains(cycles2[0], "A") || !cycleContains(cycles2[0], "B") || !cycleContains(cycles2[0], "C") {
		t.Errorf("expected cycle containing A, B, C, got %v", cycles2[0])
	}

	// No cycle: D -> E (DAG)
	refs3 := map[string][]string{
		"D": {"E"},
		"E": {},
	}
	cycles3 := findCycles(refs3)
	if len(cycles3) != 0 {
		t.Errorf("expected 0 cycles for DAG, got %d: %v", len(cycles3), cycles3)
	}

	// Direct self-reference: C -> C (valid recursion)
	refs4 := map[string][]string{
		"C": {"C"},
	}
	cycles4 := findCycles(refs4)
	if len(cycles4) != 1 {
		t.Fatalf("expected 1 cycle for C->C, got %d: %v", len(cycles4), cycles4)
	}
	if !cycleEquals(cycles4[0], []string{"C", "C"}) {
		t.Errorf("expected [C, C], got %v", cycles4[0])
	}
}

// TestRule52_RefTargetFromRefString verifies parsing of $ref strings.
func TestRule52_RefTargetFromRefString(t *testing.T) {
	tests := []struct {
		ref    string
		want   string
		wantOK bool
	}{
		{"#/components/schemas/Foo", "Foo", true},
		{"#/components/schemas/Foo/properties/bar", "Foo/properties/bar", true},
		{"#/components/schemas/Foo~1Bar/$defs/B~1C", "Foo~1Bar/$defs/B~1C", true},
		{"#/components/schemas/A/properties/foo%20bar", "A/properties/foo bar", true},
		{"%23/components/schemas/Foo", "", false},
		{"#/components/schemas%2FA", "A", true},
		{"#%2Fcomponents%2Fschemas%2FFoo", "Foo", true},
		{"#/components/schemas/", "", false},
		{"#/components/responses/foo", "", false},
		{"#/components/parameters/foo", "", false},
		{"./external.yaml#/components/schemas/Foo", "", false},
		{"", "", false},
	}

	for _, tc := range tests {
		got, ok := refTargetFromRefString(tc.ref)
		if ok != tc.wantOK {
			t.Errorf("refTargetFromRefString(%q): ok=%v, want %v", tc.ref, ok, tc.wantOK)
		}
		if ok && got != tc.want {
			t.Errorf("refTargetFromRefString(%q): got %q, want %q", tc.ref, got, tc.want)
		}
	}
}

func TestRule52_FormatCyclePreservesPointerSegmentBoundaries(t *testing.T) {
	propertyKey := formatSchemaPathCycle([]string{"A", "properties", "a~1b", "A"})
	nestedPath := formatSchemaPathCycle([]string{"A", "properties", "a", "b", "A"})
	if propertyKey == nestedPath {
		t.Fatalf("distinct JSON Pointer paths collide in diagnostic identity: %q", propertyKey)
	}
}

func TestRule52_EncodedPointerSegmentsPreserveCycles(t *testing.T) {
	tests := []struct {
		name   string
		schema map[string]any
	}{
		{
			name: "component name",
			schema: map[string]any{
				"A/B":   map[string]any{"$ref": "#/components/schemas/Other"},
				"Other": map[string]any{"$ref": "#/components/schemas/A~1B"},
			},
		},
		{
			name: "property name",
			schema: map[string]any{
				"A": map[string]any{
					"properties": map[string]any{
						"B/C": map[string]any{"$ref": "#/components/schemas/A/properties/D"},
						"D":   map[string]any{"$ref": "#/components/schemas/A/properties/B~1C"},
					},
				},
			},
		},
		{
			name: "percent-encoded property name",
			schema: map[string]any{
				"A": map[string]any{
					"properties": map[string]any{
						"foo bar": map[string]any{"$ref": "#/components/schemas/A/properties/baz"},
						"baz":     map[string]any{"$ref": "#/components/schemas/A/properties/foo%20bar"},
					},
				},
			},
		},
		{
			name: "pattern property name",
			schema: map[string]any{
				"A": map[string]any{
					"patternProperties": map[string]any{
						"B/C": map[string]any{"$ref": "#/components/schemas/A/patternProperties/D"},
						"D":   map[string]any{"$ref": "#/components/schemas/A/patternProperties/B~1C"},
					},
				},
			},
		},
		{
			name: "dependent schema name",
			schema: map[string]any{
				"A": map[string]any{
					"dependentSchemas": map[string]any{
						"B/C": map[string]any{"$ref": "#/components/schemas/A/dependentSchemas/D"},
						"D":   map[string]any{"$ref": "#/components/schemas/A/dependentSchemas/B~1C"},
					},
				},
			},
		},
		{
			name: "definition name",
			schema: map[string]any{
				"A": map[string]any{
					"$defs": map[string]any{
						"B/C": map[string]any{"$ref": "#/components/schemas/A/$defs/D"},
						"D":   map[string]any{"$ref": "#/components/schemas/A/$defs/B~1C"},
					},
				},
			},
		},
		{
			name: "array index",
			schema: map[string]any{
				"A": map[string]any{
					"anyOf": []any{
						map[string]any{"$ref": "#/components/schemas/A/anyOf/1"},
						map[string]any{"$ref": "#/components/schemas/A/anyOf/0"},
					},
				},
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			raw := map[string]any{
				"components": map[string]any{"schemas": tc.schema},
			}
			violations := checkRule52("api.yml", raw, nil, AuditOptions{Strict: true})
			if len(violations) == 0 {
				t.Fatalf("expected encoded mutual references to form a cycle")
			}
		})
	}
}

// hasEdge checks if the refs map contains an edge from source to target.
func hasEdge(refs map[string][]string, source, target string) bool {
	for _, t := range refs[source] {
		if t == target {
			return true
		}
	}
	return false
}

// TestRule52_KeywordTraversal verifies refs nested in schema-valued keywords
// (additionalProperties, unevaluatedProperties, unevaluatedItems, not,
// contains, propertyNames, if, then, else) are traversed and attributed to
// the enclosing component. Boolean terminals (e.g. additionalProperties: true)
// are not traversed.
func TestRule52_KeywordTraversal(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"type": "object",
					"additionalProperties": map[string]any{
						"$ref": "#/components/schemas/B",
					},
					"unevaluatedProperties": map[string]any{
						"$ref": "#/components/schemas/C",
					},
					"unevaluatedItems": map[string]any{
						"$ref": "#/components/schemas/D",
					},
					"not": map[string]any{
						"$ref": "#/components/schemas/E",
					},
					"contains": map[string]any{
						"$ref": "#/components/schemas/F",
					},
					"propertyNames": map[string]any{
						"$ref": "#/components/schemas/G",
					},
					"if": map[string]any{
						"$ref": "#/components/schemas/H",
					},
					"then": map[string]any{
						"$ref": "#/components/schemas/I",
					},
					"else": map[string]any{
						"$ref": "#/components/schemas/J",
					},
					// Boolean terminal: not traversed, no edge.
					"additionalPropertiesBool": true,
				},
				"B": map[string]any{"type": "object"},
				"C": map[string]any{"type": "object"},
				"D": map[string]any{"type": "object"},
				"E": map[string]any{"type": "object"},
				"F": map[string]any{"type": "object"},
				"G": map[string]any{"type": "object"},
				"H": map[string]any{"type": "object"},
				"I": map[string]any{"type": "object"},
				"J": map[string]any{"type": "object"},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)

	for _, target := range []string{"B", "C", "D", "E", "F", "G", "H", "I", "J"} {
		if !hasEdge(refs, "A", target) {
			t.Errorf("expected edge A -> %s via schema-valued keyword, got %v", target, refs["A"])
		}
	}
}

// TestRule52_BooleanTerminalsNotTraversed verifies boolean schema-valued
// keywords do not produce ref edges (they are terminals, not schema objects).
func TestRule52_BooleanTerminalsNotTraversed(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"type":                  "object",
					"additionalProperties":  true,
					"unevaluatedProperties": true,
					"unevaluatedItems":      true,
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)
	if _, ok := refs["A"]; ok {
		t.Errorf("expected no edges for boolean terminals, got %v", refs["A"])
	}
}

// cycleEquals checks if a cycle chain equals the expected sequence.
func cycleEquals(cycle, expected []string) bool {
	if len(cycle) != len(expected) {
		return false
	}
	for i := range cycle {
		if cycle[i] != expected[i] {
			return false
		}
	}
	return true
}

// cycleContains checks if a cycle chain contains all expected nodes.
func cycleContains(cycle []string, nodes ...string) bool {
	for _, n := range nodes {
		found := false
		for _, c := range cycle {
			if c == n {
				found = true
				break
			}
		}
		if !found {
			return false
		}
	}
	return true
}

// TestRule52_AdditionalItemsTraversal verifies refs nested in additionalItems
// (schema object form) are traversed and attributed to the enclosing
// component, so a cycle through additionalItems is detected.
func TestRule52_AdditionalItemsTraversal(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"type": "object",
					"additionalItems": map[string]any{
						"$ref": "#/components/schemas/B",
					},
				},
				"B": map[string]any{
					"$ref": "#/components/schemas/A",
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)
	if !hasEdge(refs, "A", "B") {
		t.Errorf("expected edge A -> B via additionalItems, got %v", refs["A"])
	}
	if !hasEdge(refs, "B", "A") {
		t.Errorf("expected edge B -> A via $ref, got %v", refs["B"])
	}

	violations := checkRule52("api.yml", raw, nil, AuditOptions{Strict: true})
	if len(violations) == 0 {
		t.Fatalf("expected Rule 52 violation for cycle through additionalItems")
	}
}

// TestRule52_AdditionalItemsBooleanTerminal verifies additionalItems: true
// (boolean terminal) is not traversed and produces no ref edge.
func TestRule52_AdditionalItemsBooleanTerminal(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"type":            "object",
					"additionalItems": true,
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)
	if _, ok := refs["A"]; ok {
		t.Errorf("expected no edges for boolean additionalItems terminal, got %v", refs["A"])
	}
}

// TestRule52_PercentEncodedRefPrefixCycle verifies that a cycle through a
// percent-encoded component reference is detected. The fragment is decoded
// before checking the #/components/schemas/ prefix, so percent-encoded
// characters in the ref path are handled correctly.
func TestRule52_PercentEncodedRefPrefixCycle(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"$ref": "#%2Fcomponents%2Fschemas%2FB",
				},
				"B": map[string]any{
					"$ref": "#/components/schemas/A",
				},
			},
		},
	}

	violations := checkRule52("api.yml", raw, nil, AuditOptions{Strict: true})
	if len(violations) == 0 {
		t.Fatalf("expected Rule 52 violation for percent-encoded component cycle")
	}
}

// TestHasUnresolvableLocalRef verifies the helper that detects local $ref
// targets that don't exist in components.schemas.
func TestHasUnresolvableLocalRef(t *testing.T) {
	// No $ref at all → no unresolvable refs.
	rawNoRef := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{"type": "object"},
			},
		},
	}
	if hasUnresolvableLocalRef(rawNoRef) {
		t.Error("expected no unresolvable refs when no $ref exists")
	}

	// $ref to existing component → no unresolvable refs.
	rawExisting := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"$ref": "#/components/schemas/B",
				},
				"B": map[string]any{"type": "object"},
			},
		},
	}
	if hasUnresolvableLocalRef(rawExisting) {
		t.Error("expected no unresolvable refs when target exists")
	}

	// $ref to non-existent component → unresolvable ref found.
	rawMissing := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"$ref": "#/components/schemas/Nonexistent",
				},
			},
		},
	}
	if !hasUnresolvableLocalRef(rawMissing) {
		t.Error("expected unresolvable ref when target does not exist")
	}
}

// TestRule52_ParameterAndSchemaSameName verifies that a parameter component
// sharing a name with a schema component does not become a node in the
// component-schema graph and cannot create a false cycle.
func TestRule52_ParameterAndSchemaSameName(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"parameters": map[string]any{
				"Foo": map[string]any{
					"$ref": "#/components/schemas/Bar",
				},
			},
			"schemas": map[string]any{
				"Foo": map[string]any{
					"type": "object",
				},
				"Bar": map[string]any{
					"$ref": "#/components/schemas/Foo",
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)

	if _, ok := refs["Foo"]; ok {
		t.Errorf("expected parameter Foo to not be a graph node, got edges: %v", refs["Foo"])
	}
	if !hasEdge(refs, "Bar", "Foo") {
		t.Errorf("expected edge Bar -> Foo, got %v", refs["Bar"])
	}

	violations := checkRule52("api.yml", raw, nil, AuditOptions{Strict: true})
	if len(violations) != 0 {
		t.Errorf("expected no Rule 52 violation (Foo is a dead-end, no cycle), got %d: %v", len(violations), violations)
	}

	// Genuine schema-to-schema cycle must still be detected: Foo <-> Bar.
	rawCyclic := map[string]any{
		"components": map[string]any{
			"parameters": map[string]any{
				"Foo": map[string]any{
					"$ref": "#/components/schemas/Bar",
				},
			},
			"schemas": map[string]any{
				"Foo": map[string]any{
					"$ref": "#/components/schemas/Bar",
				},
				"Bar": map[string]any{
					"$ref": "#/components/schemas/Foo",
				},
			},
		},
	}

	violations = checkRule52("api.yml", rawCyclic, nil, AuditOptions{Strict: true})
	if len(violations) == 0 {
		t.Fatalf("expected Rule 52 violation for genuine schema cycle Foo <-> Bar")
	}
}

// TestRule52_AdditionalPropertiesCycle verifies a genuine cycle through
// schema-valued additionalProperties is detected by Rule 52.
func TestRule52_AdditionalPropertiesCycle(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"type": "object",
					"additionalProperties": map[string]any{
						"$ref": "#/components/schemas/B",
					},
				},
				"B": map[string]any{
					"type": "object",
					"additionalProperties": map[string]any{
						"$ref": "#/components/schemas/A",
					},
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)
	if !hasEdge(refs, "A", "B") {
		t.Errorf("expected edge A -> B via additionalProperties, got %v", refs["A"])
	}
	if !hasEdge(refs, "B", "A") {
		t.Errorf("expected edge B -> A via additionalProperties, got %v", refs["B"])
	}

	violations := checkRule52("api.yml", raw, nil, AuditOptions{Strict: true})
	if len(violations) == 0 {
		t.Fatalf("expected Rule 52 violation for cycle through additionalProperties: A -> B -> A")
	}
}

// TestRule52_MissingNestedPointerTarget verifies that hasUnresolvableLocalRef
// correctly identifies a reference to a nonexistent nested path inside an
// existing component schema.
func TestRule52_MissingNestedPointerTarget(t *testing.T) {
	// Component User exists with property "name"; no property "nonexistent".
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"User": map[string]any{
					"type": "object",
					"properties": map[string]any{
						"name": map[string]any{
							"type": "string",
						},
					},
				},
				"MySchema": map[string]any{
					"$ref": "#/components/schemas/User/properties/nonexistent",
				},
			},
		},
	}

	if !hasUnresolvableLocalRef(raw) {
		t.Error("expected unresolvable ref for missing nested path properties/nonexistent")
	}

	// Reference to existing nested path is resolvable.
	rawResolvable := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"User": map[string]any{
					"type": "object",
					"properties": map[string]any{
						"name": map[string]any{
							"type": "string",
						},
					},
				},
				"MySchema": map[string]any{
					"$ref": "#/components/schemas/User/properties/name",
				},
			},
		},
	}

	if hasUnresolvableLocalRef(rawResolvable) {
		t.Error("expected resolvable ref for existing nested path properties/name")
	}
}

func TestLocalRefTargetExistsArrayIndexes(t *testing.T) {
	tests := []struct {
		name  string
		index string
		want  bool
	}{
		{name: "existing", index: "0", want: true},
		{name: "out of range", index: "5"},
		{name: "non-numeric", index: "abc"},
		{name: "negative", index: "-1"},
		{name: "leading zero", index: "00"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			raw := map[string]any{
				"components": map[string]any{
					"schemas": map[string]any{
						"User":     map[string]any{"allOf": []any{map[string]any{"type": "object"}}},
						"MySchema": map[string]any{"$ref": "#/components/schemas/User/allOf/" + tt.index},
					},
				},
			}
			if got := !hasUnresolvableLocalRef(raw); got != tt.want {
				t.Errorf("reference at allOf/%s resolves = %v, want %v", tt.index, got, tt.want)
			}
		})
	}
}

// TestLocalRefTargetExists_EscapedKeys verifies JSON Pointer escape sequences
// (~1 → /, ~0 → ~) are decoded for map key lookup.
func TestLocalRefTargetExists_EscapedKeys(t *testing.T) {
	// Property key containing "/" (JSON Pointer: ~1).
	rawSlash := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"type": "object",
					"properties": map[string]any{
						"a/b": map[string]any{"type": "string"},
					},
				},
				"MySchema": map[string]any{
					"$ref": "#/components/schemas/A/properties/a~1b",
				},
			},
		},
	}

	if hasUnresolvableLocalRef(rawSlash) {
		t.Error("expected resolvable ref for escaped key a~1b (key a/b)")
	}

	// Property key containing "~" (JSON Pointer: ~0).
	rawTilde := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"type": "object",
					"properties": map[string]any{
						"a~b": map[string]any{"type": "string"},
					},
				},
				"MySchema": map[string]any{
					"$ref": "#/components/schemas/A/properties/a~0b",
				},
			},
		},
	}

	if hasUnresolvableLocalRef(rawTilde) {
		t.Error("expected resolvable ref for escaped key a~0b (key a~b)")
	}
}

// TestAuditRule49_MissingNestedPointerTargetIntegration verifies that a
// missing nested JSON Pointer target is classified as Rule 49 (broken ref)
// while a valid nested target is not, and an unrelated OpenAPI decoding error
// remains Rule 12.
func TestAuditRule49_MissingNestedPointerTargetIntegration(t *testing.T) {
	dir := t.TempDir()

	// Valid nested pointer: User/properties/name exists → no Rule 49.
	validPath := filepath.Join(dir, "valid-nested.yml")
	if err := os.WriteFile(validPath, []byte(minAPI(`
    User:
      type: object
      properties:
        name:
          type: string
    MySchema:
      $ref: "#/components/schemas/User/properties/name"
`)), 0o644); err != nil {
		t.Fatalf("write %s: %v", validPath, err)
	}
	doc, err, isRefErr := loadSpecWithRefCheck(validPath)
	if err != nil {
		t.Fatalf("valid nested pointer should load: %v", err)
	}
	if doc == nil || isRefErr {
		t.Errorf("valid nested pointer should not be Rule 49, got doc=%v isRefErr=%v", doc != nil, isRefErr)
	}

	// Missing nested pointer: User/properties/nonexistent does not exist → Rule 49.
	missingPath := filepath.Join(dir, "missing-nested.yml")
	if err := os.WriteFile(missingPath, []byte(minAPI(`
    User:
      type: object
      properties:
        name:
          type: string
    MySchema:
      $ref: "#/components/schemas/User/properties/nonexistent"
`)), 0o644); err != nil {
		t.Fatalf("write %s: %v", missingPath, err)
	}
	_, err, isRefErr = loadSpecWithRefCheck(missingPath)
	if err == nil {
		t.Fatal("missing nested pointer should fail to load")
	}
	if !isRefErr {
		t.Errorf("missing nested pointer should be Rule 49, got isRefErr=false")
	}

	// Unrelated OpenAPI decoding error (openapi version is a number) → Rule 12.
	decodeErrorPath := filepath.Join(dir, "decode-error.yml")
	if err := os.WriteFile(decodeErrorPath, []byte("openapi: 123\ninfo:\n  title: Test\n  version: \"1.0.0\"\npaths: {}\ncomponents:\n  schemas:\n    MySchema:\n      $ref: \"#/components/schemas/User/properties/nonexistent\"\n"), 0o644); err != nil {
		t.Fatalf("write %s: %v", decodeErrorPath, err)
	}
	_, err, isRefErr = loadSpecWithRefCheck(decodeErrorPath)
	if err == nil {
		t.Fatal("typed decode failure should fail to load")
	}
	if isRefErr {
		t.Errorf("typed decode failure should be Rule 12, got isRefErr=true")
	}
}

func TestRule52_ExtractComponentSchemaRefsIncludesDefinitions(t *testing.T) {
	raw := map[string]any{
		"components": map[string]any{
			"schemas": map[string]any{
				"A": map[string]any{
					"definitions": map[string]any{
						"Nested": map[string]any{
							"$ref": "#/components/schemas/B",
						},
					},
				},
				"B": map[string]any{
					"properties": map[string]any{
						"back": map[string]any{
							"$ref": "#/components/schemas/A",
						},
					},
				},
			},
		},
	}

	refs := extractComponentSchemaRefs(raw)

	if !hasEdge(refs, "A", "B") {
		t.Fatal("expected reference inside definitions to create edge A -> B")
	}

	if !hasEdge(refs, "B", "A") {
		t.Fatal("expected reference from B to A")
	}

	cycles := findCycles(refs)
	if len(cycles) != 1 {
		t.Fatalf("expected one cycle through definitions, got %d: %v", len(cycles), cycles)
	}
}

// writeTestAPIYMLWithOps creates a minimal construct api.yml containing the
// supplied path, HTTP method, and operationId declarations. Each generated
// operation includes the metadata required by the non-strict API validator.
func writeTestAPIYMLWithOps(
	t *testing.T,
	root, version, construct string,
	ops map[string]map[string]string,
) string {
	t.Helper()

	dir := filepath.Join(root, "schemas", "constructs", version, construct)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("create construct directory %s: %v", dir, err)
	}

	var sb strings.Builder
	sb.WriteString(`openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
paths:
`)

	for path, methods := range ops {
		sb.WriteString("  " + path + ":\n")

		for method, operationID := range methods {
			sb.WriteString("    " + method + ":\n")
			sb.WriteString("      operationId: " + operationID + "\n")
			sb.WriteString("      x-internal:\n")
			sb.WriteString("        - meshery\n")
			sb.WriteString("      responses:\n")
			sb.WriteString("        '200':\n")
			sb.WriteString("          description: OK\n")
		}
	}

	sb.WriteString("components:\n  schemas: {}\n")

	apiPath := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(apiPath, []byte(sb.String()), 0o644); err != nil {
		t.Fatalf("write API specification %s: %v", apiPath, err)
	}

	return apiPath
}

// rule53Violations returns only Rule 53 findings, excluding violations
// produced by unrelated validation rules during the same audit.
func rule53Violations(result AuditResult) []Violation {
	var violations []Violation

	for _, violation := range result.Blocking {
		if violation.RuleNumber == 53 {
			violations = append(violations, violation)
		}
	}

	for _, violation := range result.Advisory {
		if violation.RuleNumber == 53 {
			violations = append(violations, violation)
		}
	}

	return violations
}

// TestRule53_UniqueAcrossFiles verifies that distinct operationIds in
// different construct API specifications do not produce Rule 53 findings.
func TestRule53_UniqueAcrossFiles(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/alpha": {"get": "getAlpha"},
	})
	writeTestAPIYMLWithOps(t, root, "v1beta1", "beta", map[string]map[string]string{
		"/api/beta": {"post": "createBeta"},
	})

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})

	if violations := rule53Violations(result); len(violations) != 0 {
		t.Errorf("expected no Rule 53 findings for unique operationIds; got %+v", violations)
	}
}

// TestRule53_DuplicateAcrossConstructs verifies that an operationId declared
// in two different constructs produces one blocking Rule 53 violation that
// identifies both source locations.
func TestRule53_DuplicateAcrossConstructs(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})
	writeTestAPIYMLWithOps(t, root, "v1beta1", "beta", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	violations := rule53Violations(result)

	if len(violations) != 1 {
		t.Fatalf("expected one Rule 53 finding; got %d: %+v", len(violations), violations)
	}

	v := violations[0]
	if v.Severity != SeverityBlocking {
		t.Errorf("expected blocking severity; got %s", v.Severity)
	}

	for _, location := range []string{
		"schemas/constructs/v1beta1/alpha/api.yml",
		"schemas/constructs/v1beta1/beta/api.yml",
		"GET /api/foo",
	} {
		if !strings.Contains(v.Message, location) {
			t.Errorf("Rule 53 message missing %q: %s", location, v.Message)
		}
	}
}

// TestRule53_DuplicateThreeOrMore verifies that a duplicate operationId
// declared in three constructs reports every occurrence in one finding.
func TestRule53_DuplicateThreeOrMore(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})
	writeTestAPIYMLWithOps(t, root, "v1beta1", "beta", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})
	writeTestAPIYMLWithOps(t, root, "v1beta1", "gamma", map[string]map[string]string{
		"/api/bar": {"post": "getFoo"},
	})

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	violations := rule53Violations(result)

	if len(violations) != 1 {
		t.Fatalf("expected one Rule 53 finding for the three-way duplicate; got %d: %+v", len(violations), violations)
	}

	for _, location := range []string{
		"alpha/api.yml",
		"beta/api.yml",
		"gamma/api.yml",
		"GET /api/foo",
		"POST /api/bar",
	} {
		if !strings.Contains(violations[0].Message, location) {
			t.Errorf("Rule 53 message missing %q: %s", location, violations[0].Message)
		}
	}
}

// TestRule53_DuplicateWithinSameFile verifies that duplicate operationIds
// within a single API specification are also reported.
func TestRule53_DuplicateWithinSameFile(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo", "delete": "getFoo"},
	})

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	violations := rule53Violations(result)

	if len(violations) != 1 {
		t.Fatalf("expected one Rule 53 finding for the within-file duplicate; got %d: %+v", len(violations), violations)
	}

	for _, location := range []string{
		"alpha/api.yml",
		"GET /api/foo",
		"DELETE /api/foo",
	} {
		if !strings.Contains(violations[0].Message, location) {
			t.Errorf("Rule 53 message missing %q: %s", location, violations[0].Message)
		}
	}
}

// TestRule53_DifferentMethodsAndPaths verifies that duplicate operationIds
// are detected even when their HTTP methods and endpoint paths differ.
func TestRule53_DifferentMethodsAndPaths(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})
	writeTestAPIYMLWithOps(t, root, "v1beta1", "beta", map[string]map[string]string{
		"/api/foo": {"post": "getFoo"},
		"/api/bar": {"delete": "getFoo"},
	})

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})
	violations := rule53Violations(result)

	if len(violations) != 1 {
		t.Fatalf("expected one Rule 53 finding; got %d: %+v", len(violations), violations)
	}

	for _, location := range []string{
		"GET /api/foo",
		"POST /api/foo",
		"DELETE /api/bar",
	} {
		if !strings.Contains(violations[0].Message, location) {
			t.Errorf("Rule 53 message missing %q: %s", location, violations[0].Message)
		}
	}
}

// TestRule53_MissingOrEmptyID verifies that operations without an operationId
// or with an empty operationId are ignored by the uniqueness check.
func TestRule53_MissingOrEmptyID(t *testing.T) {
	root := t.TempDir()

	dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "alpha")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("create construct directory: %v", err)
	}

	content := `openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
paths:
  /api/no-id:
    get:
      x-internal:
        - meshery
      responses:
        '200':
          description: OK
  /api/empty-id:
    post:
      operationId: ""
      x-internal:
        - meshery
      responses:
        '200':
          description: OK
components:
  schemas: {}
`

	apiPath := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write API specification: %v", err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})

	if violations := rule53Violations(result); len(violations) != 0 {
		t.Errorf("expected no Rule 53 findings for missing or empty operationIds; got %+v", violations)
	}
}

// TestRule53_DeterministicOutput verifies that duplicate locations are
// reported in a stable order regardless of their insertion order.
func TestRule53_DeterministicOutput(t *testing.T) {
	makeOccurrences := func(locations []operationIDLocation) map[string][]operationIDLocation {
		occurrences := make(map[string][]operationIDLocation)
		occurrences["getFoo"] = append(occurrences["getFoo"], locations...)
		return occurrences
	}

	alpha := operationIDLocation{
		File:        "schemas/constructs/v1beta1/alpha/api.yml",
		Method:      "GET",
		Path:        "/api/a",
		OperationID: "getFoo",
	}
	beta := operationIDLocation{
		File:        "schemas/constructs/v1beta1/beta/api.yml",
		Method:      "POST",
		Path:        "/api/m",
		OperationID: "getFoo",
	}
	gamma := operationIDLocation{
		File:        "schemas/constructs/v1beta1/gamma/api.yml",
		Method:      "DELETE",
		Path:        "/api/z",
		OperationID: "getFoo",
	}

	first := reportDuplicateOperationIDs(makeOccurrences([]operationIDLocation{
		gamma, alpha, beta,
	}))
	second := reportDuplicateOperationIDs(makeOccurrences([]operationIDLocation{
		beta, gamma, alpha,
	}))

	if len(first) != 1 || len(second) != 1 {
		t.Fatalf("expected one violation from each input; got %d and %d", len(first), len(second))
	}

	if first[0].Message != second[0].Message {
		t.Errorf("expected deterministic messages, got:\n%s\n%s", first[0].Message, second[0].Message)
	}

	want := "GET /api/a (schemas/constructs/v1beta1/alpha/api.yml), " +
		"POST /api/m (schemas/constructs/v1beta1/beta/api.yml), " +
		"DELETE /api/z (schemas/constructs/v1beta1/gamma/api.yml)"

	if !strings.Contains(first[0].Message, want) {
		t.Errorf("expected sorted locations %q in message: %s", want, first[0].Message)
	}
}

// TestRule53_BlockingSeverityAndRuleNumber verifies that duplicate
// operationIds always produce a blocking Rule 53 finding in normal and
// strict audit modes.
func TestRule53_BlockingSeverityAndRuleNumber(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})
	writeTestAPIYMLWithOps(t, root, "v1beta1", "beta", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})

	for _, opts := range []AuditOptions{
		{RootDir: root, NoBaseline: true},
		{RootDir: root, NoBaseline: true, Strict: true},
	} {
		result := Audit(opts)
		violations := rule53Violations(result)

		if len(violations) != 1 {
			t.Errorf("expected one Rule 53 finding in mode %+v; got %d: %+v", opts, len(violations), violations)
			continue
		}

		if violations[0].Severity != SeverityBlocking {
			t.Errorf("expected SeverityBlocking, got %s", violations[0].Severity)
		}

		if violations[0].RuleNumber != 53 {
			t.Errorf("expected RuleNumber 53, got %d", violations[0].RuleNumber)
		}
	}
}

// TestRule53_DeprecatedConstructExcluded verifies the chosen scope policy:
// deprecated API specifications do not contribute operationIds to the
// global uniqueness check.
func TestRule53_DeprecatedConstructExcluded(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta3", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})

	dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "alpha")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("create deprecated construct directory: %v", err)
	}

	content := `openapi: "3.0.0"
info:
  title: Test Construct
  version: "1.0.0"
  x-deprecated: true
paths:
  /api/foo:
    get:
      operationId: getFoo
      responses:
        '200':
          description: OK
components:
  schemas: {}
`

	apiPath := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(apiPath, []byte(content), 0o644); err != nil {
		t.Fatalf("write deprecated API specification: %v", err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})

	if violations := rule53Violations(result); len(violations) != 0 {
		t.Errorf("expected deprecated API specification to be excluded from Rule 53; got %+v", violations)
	}
}

// TestRule53_MalformedSpecExcluded verifies that an API specification that
// cannot be loaded does not contribute operationIds to the uniqueness check.
// Its load failure remains independently reportable by the existing validator.
func TestRule53_MalformedSpecExcluded(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})

	dir := filepath.Join(root, "schemas", "constructs", "v1beta1", "beta")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatalf("create construct directory: %v", err)
	}

	apiPath := filepath.Join(dir, "api.yml")
	if err := os.WriteFile(apiPath, []byte("not: valid: yaml: [["), 0o644); err != nil {
		t.Fatalf("write malformed API specification: %v", err)
	}

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})

	var hasRule12 bool
	for _, violation := range result.Blocking {
		if violation.RuleNumber == 12 {
			hasRule12 = true
			break
		}
	}

	if !hasRule12 {
		t.Error("expected the malformed API specification to produce its existing Rule 12 load failure")
	}

	if violations := rule53Violations(result); len(violations) != 0 {
		t.Errorf("malformed API specification must not contribute to Rule 53; got %+v", violations)
	}
}

// TestRule53_SameConstructAcrossActiveVersions verifies that only the
// latest active API version of a construct contributes operationIds
// to the Rule 53 uniqueness check.
func TestRule53_SameConstructAcrossActiveVersions(t *testing.T) {
	root := t.TempDir()

	writeTestAPIYMLWithOps(t, root, "v1beta1", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})
	writeTestAPIYMLWithOps(t, root, "v1beta2", "alpha", map[string]map[string]string{
		"/api/foo": {"get": "getFoo"},
	})

	result := Audit(AuditOptions{RootDir: root, NoBaseline: true})

	if violations := rule53Violations(result); len(violations) != 0 {
		t.Errorf(
			"expected no Rule 53 findings when the same operationId is reused across active versions of one construct; got %+v",
			violations,
		)
	}
}
