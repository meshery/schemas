package validation

import (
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
		{"%23/components/schemas/Foo", "Foo", true},
		{"#/components/schemas%2FA", "A", true},
		{"#/components/schemas/", "", false},
		{"#/components/responses/foo", "", false},
		{"#/components/parameters/foo", "", false},
		{"./external.yaml#/components/schemas/Foo", "", false},
		{"#/components/schemas/", "", false},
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
				"A/B": map[string]any{
					"$ref": "#/components/schemas/C",
				},
				"C": map[string]any{
					"$ref": "#/components/schemas/A~1B",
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
