package validation

import (
	"fmt"
	"sort"
	"strings"

	"github.com/getkin/kin-openapi/openapi3"
)

// Rules 42-44: OpenAPI 3 conformance and request-body content-type parity.
//
// These rules catch schema shapes that look syntactically valid in an
// `api.yml` but silently produce broken generated clients — the class of
// bug where the spec, the server handler, and the generated RTK/Go client
// all disagree.
//
// Canonical example: meshery/schemas#771 — /api/pattern/import declared
// multipart/form-data with a camelCase `fileName` and `format: file`, but
// the Meshery server handler decoded the body as application/json with a
// snake_case `file_name` Go struct tag. Clients generated from the spec
// sent requests the server rejected with 400 "Unable to parse request body".

// --- Rule 42: `format: file` is a Swagger 2.0 relic invalid in OpenAPI 3 ---
//
// OpenAPI 3 uses `type: string` with either `format: binary` (raw bytes,
// valid only inside multipart/form-data) or `format: byte` (base64-encoded
// bytes, valid in any content-type including application/json). A literal
// `format: file` is a Swagger 2.0 concept that codegen tooling silently
// accepts but produces inconsistent outputs: oapi-codegen emits `*string`,
// not `*[]byte`, so the server side cannot unmarshal a binary payload.
func checkRule42(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Components == nil || doc.Components.Schemas == nil {
		return nil
	}
	sev := classifyDesignIssue(opts)
	var out []Violation
	onPath := map[*openapi3.Schema]bool{}
	for name, ref := range doc.Components.Schemas {
		if ref == nil || ref.Value == nil {
			continue
		}
		visitFormatFile(ref.Value, fmt.Sprintf("Schema %q", name), filePath, sev, &out, onPath)
	}
	return out
}

// visitFormatFile recursively descends a schema, reporting any property
// that declares `format: file`. The path argument is a human-readable
// breadcrumb (e.g., `Schema "Foo".bar.items`) so the violation message
// points the author at the exact offender.
//
// onPath holds the schemas currently on the recursion stack. Resolved
// OpenAPI schemas form a graph, not a tree: a cyclic $ref (e.g. a model that
// references components that reference the model) yields a pointer cycle, so
// without this guard the descent recurses until the stack is exhausted. We
// skip a schema only when it is its own ancestor, which breaks cycles while
// preserving identical traversal of acyclic shapes reached via multiple paths.
func visitFormatFile(schema *openapi3.Schema, path, filePath string, sev Severity, out *[]Violation, onPath map[*openapi3.Schema]bool) {
	if schema == nil || onPath[schema] {
		return
	}
	onPath[schema] = true
	defer delete(onPath, schema)
	if schema.Format == "file" {
		*out = append(*out, Violation{
			File: filePath,
			Message: fmt.Sprintf(
				`%s — property uses `+"`format: file`"+`, a Swagger 2.0 relic invalid in OpenAPI 3. `+
					`For multipart/form-data uploads use `+"`type: string, format: binary`"+`. `+
					`For base64-encoded bytes embedded in application/json, use `+"`type: string, format: byte`"+` (consumers generate *[]byte).`,
				path),
			Severity:   sev,
			RuleNumber: 42,
		})
	}
	for propName, propRef := range schema.Properties {
		if propRef != nil && propRef.Value != nil {
			visitFormatFile(propRef.Value, fmt.Sprintf("%s.%s", path, propName), filePath, sev, out, onPath)
		}
	}
	if schema.Items != nil && schema.Items.Value != nil {
		visitFormatFile(schema.Items.Value, path+".items", filePath, sev, out, onPath)
	}
	for _, combiner := range []struct {
		name string
		refs openapi3.SchemaRefs
	}{{"allOf", schema.AllOf}, {"oneOf", schema.OneOf}, {"anyOf", schema.AnyOf}} {
		for i, ref := range combiner.refs {
			if ref != nil && ref.Value != nil {
				visitFormatFile(ref.Value, fmt.Sprintf("%s.%s[%d]", path, combiner.name, i), filePath, sev, out, onPath)
			}
		}
	}
}

// --- Rule 43: `enum` on `type: object` with `properties` is meaningless ---
//
// A JSON object cannot equal a string; declaring `enum: [foo, bar]` on an
// object-typed schema with a `properties` block is silently ignored by
// validators but signals a failed attempt at discriminated union. The
// author almost always meant `oneOf` with a `discriminator` or a plain
// enum on a nested property.
func checkRule43(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Components == nil || doc.Components.Schemas == nil {
		return nil
	}
	sev := classifyDesignIssue(opts)
	var out []Violation
	for name, ref := range doc.Components.Schemas {
		if ref == nil || ref.Value == nil {
			continue
		}
		s := ref.Value
		hasObjectType := s.Type != nil && s.Type.Is("object")
		if hasObjectType && len(s.Properties) > 0 && len(s.Enum) > 0 {
			out = append(out, Violation{
				File: filePath,
				Message: fmt.Sprintf(
					`Schema %q — declares `+"`enum`"+` on a `+"`type: object`"+` schema with `+"`properties`"+`. `+
						`An object cannot equal a scalar value; the enum is silently ignored. `+
						`Use `+"`oneOf`"+` with a `+"`discriminator`"+` if the schema represents a tagged union, `+
						`or move the enum onto the specific property it constrains.`,
					name),
				Severity:   sev,
				RuleNumber: 43,
			})
		}
	}
	return out
}

// --- Rule 44: Request body `multipart/form-data` vs JSON-Bind handler drift ---
//
// The spec declares the wire format; the Go server handler decides how to
// decode it. If a request body is declared as `multipart/form-data`, the
// handler must call `r.ParseMultipartForm` / `r.FormFile`. If it's declared
// as `application/json`, the handler must call one of `json.NewDecoder`,
// `json.Unmarshal`, or Echo's `c.Bind`.
//
// Schema-only check (the static validator doesn't see Go handlers): flag
// request bodies that declare ONLY `multipart/form-data` whose schema has
// no `format: binary` property. In practice this is a drift smell — a
// multipart request that has no binary payload is almost always a spec
// error for what is actually a JSON request. The consumer-audit tool
// cross-checks against the real handler for the definitive verdict.
func checkRule44(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	sev := classifyDesignIssue(opts)
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, pair := range []struct {
			method string
			op     *openapi3.Operation
		}{{"POST", item.Post}, {"PUT", item.Put}, {"PATCH", item.Patch}} {
			if pair.op == nil || pair.op.RequestBody == nil || pair.op.RequestBody.Value == nil {
				continue
			}
			content := pair.op.RequestBody.Value.Content
			if len(content) != 1 {
				continue
			}
			media, ok := content["multipart/form-data"]
			if !ok || media.Schema == nil || media.Schema.Value == nil {
				continue
			}
			if !schemaHasBinaryProperty(media.Schema.Value) {
				out = append(out, Violation{
					File: filePath,
					Message: fmt.Sprintf(
						`%s %s — declares `+"`multipart/form-data`"+` but the request schema has no `+"`format: binary`"+` property. `+
							`A multipart request without a binary field is almost always a spec error for what is actually `+"`application/json`"+`. `+
							`Run `+"`go run ./cmd/consumer-audit`"+` to verify what the handler actually decodes.`,
						pair.method, path),
					Severity:   sev,
					RuleNumber: 44,
				})
			}
		}
	}
	return out
}

// schemaHasBinaryProperty reports whether a schema (or one of its
// properties, recursively through allOf/oneOf/anyOf) contains at least one
// `format: binary` field. $ref values are resolved by kin-openapi so we
// only walk the resolved .Value trees.
func schemaHasBinaryProperty(s *openapi3.Schema) bool {
	if s == nil {
		return false
	}
	if strings.EqualFold(s.Format, "binary") {
		return true
	}
	for _, propRef := range s.Properties {
		if propRef != nil && propRef.Value != nil && schemaHasBinaryProperty(propRef.Value) {
			return true
		}
	}
	for _, combined := range [...]openapi3.SchemaRefs{s.AllOf, s.OneOf, s.AnyOf} {
		for _, ref := range combined {
			if ref != nil && ref.Value != nil && schemaHasBinaryProperty(ref.Value) {
				return true
			}
		}
	}
	return false
}

// --- Rule 52: Circular $ref detection ---
//
// kin-openapi resolves $ref targets using backtracking (visitedRefs), so it
// silently breaks cycles instead of reporting them. A document with circular
// $refs loads successfully, which means Rule 49 (broken ref) does not catch
// them. Rule 52 detects circular $ref chains and reports them.
//
// Cycle detection walks the raw YAML document (already loaded as rawDoc by
// auditAPISpec) to find $ref strings across all schema-bearing locations
// (components.schemas, components.parameters, components.requestBodies,
// components.responses, components.headers, and path/operation parameters,
// request bodies, and response content schemas), builds a directed graph of
// schema-name -> referenced-schema-names, and runs DFS with visited/active
// sets to find cycles.
//
// Direct self-reference (A -> A) is treated as valid recursion (the most
// common recursive-schema pattern, e.g. tree nodes) and is NOT flagged.
// Multi-node cycles (A -> B -> A, A -> B -> C -> A) are reported as Rule 52
// violations with the full reference chain in the diagnostic message.
// Cycles involving external schema files are NOT detected: following external
// refs would require recursively loading and parsing external files.
//
// Severity follows the classifyDesignIssue pattern: advisory by default,
// blocking in strict mode. Circular references are valid OpenAPI/JSON Schema
// (recursive data structures) and are accepted by the repository's bundler,
// Go generator, and TypeScript generator, so they are not blocking unless
// strict mode is enabled.
//
// checkRule52 detects circular $ref chains.
func checkRule52(filePath string, rawDoc map[string]any, _ *openapi3.T, opts AuditOptions) []Violation {
	if rawDoc == nil {
		return nil
	}

	refs := extractComponentSchemaRefs(rawDoc)
	if len(refs) == 0 {
		return nil
	}

	cycles := findCycles(refs)
	if len(cycles) == 0 {
		return nil
	}

	severity := classifyDesignIssue(opts)
	var violations []Violation
	for _, cycle := range cycles {
		// Skip direct self-references: valid recursion, not a problem.
		if len(cycle) == 2 && cycle[0] == cycle[1] {
			continue
		}
		violations = append(violations, Violation{
			File:       filePath,
			Message:    fmt.Sprintf("Circular $ref detected: %s", strings.Join(cycle, " -> ")),
			Severity:   severity,
			RuleNumber: 52,
		})
	}

	return violations
}

// extractComponentSchemaRefs walks the raw YAML document and builds a graph
// of local component schema $ref edges.
//
// Graph nodes are schema-component subschemas identified by their full JSON
// Pointer path relative to the component root (e.g. "Foo", "Foo/properties/bar").
// A ref such as #/components/schemas/B/properties/leaf therefore creates an edge
// to the node "B/properties/leaf" — the leaf subschema — rather than collapsing
// to the enclosing component "B". This prevents false-positive cycles: a terminal
// leaf subschema has no outgoing refs, so it cannot participate in a cycle even
// when its enclosing component references back to the source.
//
// Only components.schemas entries are graph nodes. Non-schema component kinds
// (parameters, requestBodies, responses, headers) and inline path/operation
// schemas are usages of named schemas, not named cycle participants, so they are
// not walked as graph sources. This keeps same-named parameter/schema components
// from being conflated and keeps path-level inline schemas from producing
// spurious edges.
//
// External refs and non-schema refs are ignored. $defs entries are walked with
// the parent schema as source (they are definitions within the parent, not
// standalone nodes).
func extractComponentSchemaRefs(rawDoc map[string]any) map[string][]string {
	refs := make(map[string]map[string]bool) // dedup edges

	components, _ := rawDoc["components"].(map[string]any)
	if components != nil {
		schemas, _ := components["schemas"].(map[string]any)
		if schemas != nil {
			for compName, compVal := range schemas {
				compMap, ok := compVal.(map[string]any)
				if !ok || compMap == nil {
					continue
				}
				// compName is the raw YAML map key; ref targets are decoded
				// per RFC 6901, so a YAML key "A/B" matches a ref "A~1B".
				walkSchemaSubtree(compMap, compName, refs)
			}
		}
	}

	// Deduplicate into slice form, with each node's targets sorted for
	// deterministic cycle diagnostics.
	result := make(map[string][]string, len(refs))
	for src, targets := range refs {
		sorted := make([]string, 0, len(targets))
		for t := range targets {
			sorted = append(sorted, t)
		}
		sort.Strings(sorted)
		result[src] = sorted
	}
	return result
}

// addEdge records a ref edge from source to target, deduplicating.
func addEdge(refs map[string]map[string]bool, source, target string) {
	if refs[source] == nil {
		refs[source] = make(map[string]bool)
	}
	refs[source][target] = true
}

// walkSchemaSubtree recursively walks a schema map (from raw YAML), recording
// every $ref string as an edge attributed to sourceComponent (the enclosing
// component schema). All refs found anywhere within a component's subtree are
// attributed to that component, so a ref to a bare component (e.g. A->B)
// correctly reaches that component's outgoing refs (e.g. B->A), preserving
// genuine multi-node cycles.
//
// The edge target preserves the full JSON Pointer path from the ref string:
// a ref to #/components/schemas/B/properties/leaf targets the leaf subschema
// node "B/properties/leaf", not the enclosing component "B". A terminal leaf
// subschema has no outgoing edges, so it cannot participate in a cycle — this
// eliminates false-positive cycles where a terminal subschema reference was
// collapsed to its enclosing component.
//
// nodePath-style tracking is intentionally not used for attribution: source is
// always the component, which keeps cycle detection at the right granularity
// while the target carries the subschema identity.
func walkSchemaSubtree(schemaMap map[string]any, sourceComponent string, refs map[string]map[string]bool) {
	if schemaMap == nil {
		return
	}

	// Check if this sub-schema is itself a $ref. kin-openapi discards $ref
	// siblings, so record the edge and do not recurse.
	if refStr, _ := schemaMap["$ref"].(string); refStr != "" {
		if target, isLocal := refTargetFromRefString(refStr); isLocal {
			addEdge(refs, sourceComponent, target)
		}
		return
	}

	// Properties map.
	if props, _ := schemaMap["properties"].(map[string]any); props != nil {
		for _, propVal := range props {
			if propMap, ok := propVal.(map[string]any); ok {
				walkSchemaSubtree(propMap, sourceComponent, refs)
			}
		}
	}

	// Items.
	if items, _ := schemaMap["items"].(map[string]any); items != nil {
		walkSchemaSubtree(items, sourceComponent, refs)
	}

	// allOf / anyOf / oneOf / prefixItems slices.
	for _, key := range []string{"allOf", "anyOf", "oneOf", "prefixItems"} {
		if arr, _ := schemaMap[key].([]any); arr != nil {
			for _, item := range arr {
				if itemMap, ok := item.(map[string]any); ok {
					walkSchemaSubtree(itemMap, sourceComponent, refs)
				}
			}
		}
	}

	// not / contains / propertyNames / if / then / else.
	for _, key := range []string{"not", "contains", "propertyNames", "if", "then", "else"} {
		if sub, _ := schemaMap[key].(map[string]any); sub != nil {
			walkSchemaSubtree(sub, sourceComponent, refs)
		}
	}

	// additionalProperties (BoolSchema: boolean or schema object). Only a map
	// (schema object) is traversed; a boolean terminal is not.
	if ap, _ := schemaMap["additionalProperties"].(map[string]any); ap != nil {
		walkSchemaSubtree(ap, sourceComponent, refs)
	}

	// unevaluatedProperties / unevaluatedItems (BoolSchema: boolean or schema
	// object). Only a map is traversed; a boolean terminal is not.
	if up, _ := schemaMap["unevaluatedProperties"].(map[string]any); up != nil {
		walkSchemaSubtree(up, sourceComponent, refs)
	}
	if ui, _ := schemaMap["unevaluatedItems"].(map[string]any); ui != nil {
		walkSchemaSubtree(ui, sourceComponent, refs)
	}

	// patternProperties map.
	if pp, _ := schemaMap["patternProperties"].(map[string]any); pp != nil {
		for _, ppVal := range pp {
			if ppMap, ok := ppVal.(map[string]any); ok {
				walkSchemaSubtree(ppMap, sourceComponent, refs)
			}
		}
	}

	// dependentSchemas map.
	if ds, _ := schemaMap["dependentSchemas"].(map[string]any); ds != nil {
		for _, dsVal := range ds {
			if dsMap, ok := dsVal.(map[string]any); ok {
				walkSchemaSubtree(dsMap, sourceComponent, refs)
			}
		}
	}

	// $defs map (OpenAPI 3.1). Walk with the parent schema as source so ref
	// attribution retains correct identity — $defs entries are not standalone
	// schemas, they're definitions within the parent schema.
	if defs, _ := schemaMap["$defs"].(map[string]any); defs != nil {
		for _, defVal := range defs {
			if defMap, ok := defVal.(map[string]any); ok {
				walkSchemaSubtree(defMap, sourceComponent, refs)
			}
		}
	}

	// contentSchema.
	if cs, _ := schemaMap["contentSchema"].(map[string]any); cs != nil {
		walkSchemaSubtree(cs, sourceComponent, refs)
	}
}

// refTargetFromRefString parses a $ref string and returns the referenced local
// schema node, or "" with isLocal=false for external or non-schema refs.
// The full JSON Pointer target is preserved, including any subschema suffix:
//   - #/components/schemas/Foo          -> "Foo", true
//   - #/components/schemas/Foo/properties/bar -> "Foo/properties/bar", true
//   - ./external.yaml#/components/schemas/Foo -> "", false (external)
//   - #/components/responses/foo        -> "", false (not a schema ref)
//
// JSON Pointer escape sequences (~0 → ~, ~1 → /) are decoded per RFC 6901 so a
// YAML key "A/B" matches a ref "A~1B".
func refTargetFromRefString(ref string) (string, bool) {
	if !strings.HasPrefix(ref, "#/components/schemas/") {
		return "", false
	}
	rest := strings.TrimPrefix(ref, "#/components/schemas/")
	if rest == "" {
		return "", false
	}
	parts := strings.Split(rest, "/")
	if len(parts) == 0 {
		return "", false
	}
	// Decode every JSON Pointer segment; the first is the component name, the
	// remainder is the subschema pointer path.
	decoded := make([]string, len(parts))
	for i, p := range parts {
		decoded[i] = unescapeJSONPointer(p)
	}
	if decoded[0] == "" {
		return "", false
	}
	return strings.Join(decoded, "/"), true
}

// unescapeJSONPointer decodes JSON Pointer escape sequences per RFC 6901:
// ~0 → ~, ~1 → /. Must be applied in order: ~1 first, then ~0.
func unescapeJSONPointer(s string) string {
	s = strings.ReplaceAll(s, "~1", "/")
	s = strings.ReplaceAll(s, "~0", "~")
	return s
}

// findCycles runs DFS with visited/active sets over the ref graph and returns
// all detected cycles as node chains (e.g. ["A", "B", "A"]).
//
// Graph roots and each node's neighbors are visited in sorted order so that
// equivalent graphs always produce stable cycle diagnostics regardless of map
// iteration order.
func findCycles(refs map[string][]string) [][]string {
	var cycles [][]string
	visited := make(map[string]bool)
	active := make(map[string]bool)
	var path []string

	var dfs func(node string)
	dfs = func(node string) {
		visited[node] = true
		active[node] = true
		path = append(path, node)

		// Neighbors are already sorted by extractComponentSchemaRefs.
		for _, target := range refs[node] {
			if active[target] {
				// Found a cycle: locate where target appears in the current path.
				cycleStart := -1
				for i, n := range path {
					if n == target {
						cycleStart = i
						break
					}
				}
				if cycleStart >= 0 {
					cycle := append([]string{}, path[cycleStart:]...)
					cycle = append(cycle, target) // close the cycle
					cycles = append(cycles, cycle)
				}
			} else if !visited[target] {
				dfs(target)
			}
		}

		path = path[:len(path)-1]
		active[node] = false
	}

	// Sort graph roots for deterministic traversal.
	roots := make([]string, 0, len(refs))
	for node := range refs {
		roots = append(roots, node)
	}
	sort.Strings(roots)

	for _, node := range roots {
		if !visited[node] {
			dfs(node)
		}
	}

	// Sort cycles for stable diagnostic output across runs.
	sort.Slice(cycles, func(i, j int) bool {
		return strings.Join(cycles[i], " -> ") < strings.Join(cycles[j], " -> ")
	})

	return cycles
}
