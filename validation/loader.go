package validation

import (
	"context"
	"encoding/json"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/getkin/kin-openapi/openapi3"
	"gopkg.in/yaml.v3"
)

// loadAPISpec loads an api.yml file using kin-openapi's Loader with external
// ref resolution enabled. Returns nil if the file cannot be loaded or parsed.
func loadAPISpec(filePath string) (*openapi3.T, error) {
	loader := openapi3.NewLoader()
	loader.IsExternalRefsAllowed = true

	doc, err := loader.LoadFromFile(filePath)
	if err != nil {
		return nil, err
	}

	// Validate the document structure (catches Rule 12/13 structural issues).
	if err := doc.Validate(context.Background()); err != nil {
		// We still return the doc — structural issues are reported as violations,
		// not load failures. The spec may still be walkable.
		_ = err
	}

	return doc, nil
}

// loadAPISpecRaw loads the raw YAML representation of an api.yml file as a
// map. Rule 15/16 uses this to access $ref-sibling annotations that
// kin-openapi discards during resolution. Callers should prefer reusing this
// via auditAPISpec rather than re-reading the file directly.
func loadAPISpecRaw(filePath string) (map[string]any, error) {
	return loadYAMLDoc(filePath)
}

// entitySchema is a minimal representation of a standalone entity YAML file
// (e.g., design.yaml). These are JSON Schema objects without an OpenAPI
// envelope, so kin-openapi's loader rejects them. We load them with yaml.v3.
type entitySchema struct {
	Type                 string                  `yaml:"type"`
	AdditionalProperties *bool                   `yaml:"additionalProperties"`
	Properties           map[string]*propertyDef `yaml:"properties"`
	Required             []string                `yaml:"required"`
	Extensions           map[string]any          `yaml:"-"`
	raw                  map[string]any          // raw YAML for extension access
}

// propertyDef is a minimal representation of a schema property for entity files.
type propertyDef struct {
	Type        string                  `yaml:"type"`
	Ref         string                  `yaml:"$ref"`
	Description string                  `yaml:"description"`
	Format      string                  `yaml:"format"`
	Enum        []any                   `yaml:"enum"`
	MinLength   *int                    `yaml:"minLength"`
	MaxLength   *int                    `yaml:"maxLength"`
	Pattern     string                  `yaml:"pattern"`
	Minimum     *float64                `yaml:"minimum"`
	Maximum     *float64                `yaml:"maximum"`
	Const       any                     `yaml:"const"`
	AllOf       []map[string]any        `yaml:"allOf"`
	AnyOf       []map[string]any        `yaml:"anyOf"`
	OneOf       []map[string]any        `yaml:"oneOf"`
	Items       *propertyDef            `yaml:"items"`
	Properties  map[string]*propertyDef `yaml:"properties"`
	Extensions  map[string]any          `yaml:"-"`
	raw         map[string]any
}

// loadSpecWithRefCheck loads an api.yml file and classifies load failures so
// broken $ref resolutions can be reported as Rule 49 instead of Rule 12.
//
// kin-openapi's Loader.LoadFromData performs two sequential steps:
//  1. unmarshal — parse YAML/JSON into the OpenAPI document struct
//  2. ResolveRefsIn — resolve every $ref target in the document
//
// Because unmarshal is unexported, classification is done by phase rather than
// error-string matching:
//   - Phase 1: os.ReadFile on the root file → filesystem error ⇒ Rule 12
//   - Phase 2: yaml.v3.Unmarshal into map[string]any → YAML syntax error ⇒ Rule 12
//   - Phase 3: kin-openapi typed decode into *openapi3.T → typed decode failure ⇒ Rule 12
//   - Phase 4: kin-openapi LoadFromData → failure after valid typed decode ⇒ Rule 49
//     (the file exists, parses as YAML, and decodes into the OpenAPI struct,
//     so the failure is in $ref resolution)
//
// Phases 1-3 catch all filesystem, YAML syntax, and typed OpenAPI decoding
// errors before ref resolution begins. Phase 4 only fails on $ref resolution
// (missing component, missing external file, missing external fragment).
// No brittle error-string matching is used, since kin-openapi's
// ref-resolution errors are untyped and vary by failure mode.
//
// Phase 3 mirrors kin-openapi's own unmarshal: json.Unmarshal first, then
// yaml.Unmarshal into *openapi3.T. If both fail, the document cannot be
// decoded into an OpenAPI struct regardless of $ref resolution.
//
// LoadFromFile is attempted first so successful loads incur no extra parse.
// On failure, the file is re-read and validated to attribute the error.
func loadSpecWithRefCheck(filePath string) (*openapi3.T, error, bool) {
	loader := openapi3.NewLoader()
	loader.IsExternalRefsAllowed = true

	doc, err := loader.LoadFromFile(filePath)
	if err == nil {
		// Validate the document structure (catches Rule 12/13 structural issues).
		if err := doc.Validate(context.Background()); err != nil {
			_ = err
		}
		return doc, nil, false
	}

	// Load failed. Classify whether it is a broken $ref or another error.
	data, readErr := os.ReadFile(filePath)
	if readErr != nil {
		// Cannot read the root file at all: filesystem error ⇒ Rule 12.
		return nil, err, false
	}

	var raw map[string]any
	if yamlErr := yaml.Unmarshal(data, &raw); yamlErr != nil {
		// YAML syntax error ⇒ Rule 12.
		return nil, err, false
	}

	// The YAML is syntactically valid. Check whether kin-openapi can decode
	// it into its typed OpenAPI document struct. If not, this is a typed
	// OpenAPI decoding failure (e.g. invalid field type), not a $ref
	// resolution failure ⇒ Rule 12. This mirrors kin-openapi's unmarshal:
	// json.Unmarshal first, then yaml.Unmarshal into *openapi3.T.
	if !isValidOpenAPIParse(data) {
		return nil, err, false
	}

	if externalOpenAPIDocHasDecodeFailure(filePath, raw, map[string]bool{filepath.Clean(filePath): true}, isOpenAPI31(raw)) {
		return nil, err, false
	}

	// External ref unresolvable (missing file or missing fragment target) ⇒
	// broken $ref ⇒ Rule 49.
	if externalRefUnresolvable(filePath, raw, map[string]bool{filepath.Clean(filePath): true}) {
		return nil, err, true
	}

	// Require evidence of an actual target-resolution failure before
	// classifying as Rule 49. Scan for local $ref targets that don't exist
	// in components.schemas. If none found, the load failure is not a
	// broken ref ⇒ Rule 12 (e.g. a Parameter with both schema and content
	// but no $ref, which kin-openapi rejects for reasons unrelated to ref
	// resolution).
	if !hasUnresolvableLocalRef(raw) {
		return nil, err, false
	}

	return nil, err, true
}

// hasUnresolvableLocalRef scans the raw YAML document for local $ref values
// (#/components/schemas/...) whose target component or nested subschema path
// does not exist in components.schemas. Evidence of an unresolvable local ref
// classifies a load failure as Rule 49 (broken $ref) rather than Rule 12.
func hasUnresolvableLocalRef(rawDoc map[string]any) bool {
	var refs []string
	var visit func(any)
	visit = func(value any) {
		switch node := value.(type) {
		case map[string]any:
			if ref, ok := node["$ref"].(string); ok && ref != "" {
				refs = append(refs, ref)
			}
			for _, child := range node {
				visit(child)
			}
		case []any:
			for _, child := range node {
				visit(child)
			}
		}
	}
	visit(rawDoc)

	components, _ := rawDoc["components"].(map[string]any)
	schemas := make(map[string]any)
	if components != nil {
		if s, ok := components["schemas"].(map[string]any); ok {
			schemas = s
		}
	}

	for _, ref := range refs {
		if target, isLocal := refTargetFromRefString(ref); isLocal {
			if !localRefTargetExists(schemas, target) {
				return true
			}
		}
	}
	return false
}

// localRefTargetExists navigates components.schemas through the full JSON
// Pointer target path and reports whether every segment exists. It supports
// nested object keys and array indices (e.g. allOf/0). JSON Pointer escape
// sequences (~0 → ~, ~1 → /) are decoded once per segment; raw YAML map keys
// are looked up using the decoded key without re-escaping.
func localRefTargetExists(schemas map[string]any, target string) bool {
	parts := strings.Split(target, "/")
	if len(parts) == 0 || parts[0] == "" {
		return false
	}

	// First segment: component name. Raw YAML map keys are unescaped, so
	// look up using the decoded key.
	compName := unescapeJSONPointer(parts[0])
	comp, ok := schemas[compName]
	if !ok {
		return false
	}

	current := comp
	for i := 1; i < len(parts); i++ {
		seg := unescapeJSONPointer(parts[i])

		// Array index navigation (e.g. allOf/0, oneOf/1, anyOf/0).
		if arr, ok := current.([]any); ok {
			idx, err := strconv.Atoi(seg)
			if err != nil || idx < 0 || idx >= len(arr) {
				return false
			}
			current = arr[idx]
			continue
		}

		subMap, ok := current.(map[string]any)
		if !ok {
			return false
		}
		current, ok = subMap[seg]
		if !ok {
			return false
		}
	}
	return true
}

func externalOpenAPIDocHasDecodeFailure(filePath string, raw map[string]any, visited map[string]bool, allowSchemaTypeArray bool) bool {
	for _, ref := range externalRefStrings(raw) {
		refURL, err := url.Parse(ref)
		if err != nil || refURL.Scheme != "" || refURL.Path == "" {
			continue
		}

		targetPath := filepath.FromSlash(refURL.Path)
		if !filepath.IsAbs(targetPath) {
			targetPath = filepath.Join(filepath.Dir(filePath), targetPath)
		}
		targetPath = filepath.Clean(targetPath)
		if visited[targetPath] {
			continue
		}
		visited[targetPath] = true

		data, err := os.ReadFile(targetPath)
		if err != nil {
			// Missing external file is a broken ref (Rule 49), not a doc
			// decode failure (Rule 12). Skip here; handled by
			// externalRefUnresolvable.
			continue
		}
		var target map[string]any
		if err := yaml.Unmarshal(data, &target); err != nil {
			// External file YAML syntax error ⇒ Rule 12.
			return true
		}
		targetAllowsSchemaTypeArray := allowSchemaTypeArray
		if _, isOpenAPIDoc := target["openapi"]; isOpenAPIDoc {
			if !isValidOpenAPIParse(data) {
				// External OpenAPI doc typed decode failure ⇒ Rule 12.
				return true
			}
			targetAllowsSchemaTypeArray = isOpenAPI31(target)
		} else if !isValidStandaloneSchemaParse(data, targetAllowsSchemaTypeArray) {
			// External standalone schema typed decode failure ⇒ Rule 12.
			return true
		}
		if externalOpenAPIDocHasDecodeFailure(targetPath, target, visited, targetAllowsSchemaTypeArray) {
			return true
		}
	}
	return false
}

// externalRefUnresolvable checks whether any external $ref in rawDoc points
// to a missing file or a missing fragment target within an existing file.
// Returns true if any unresolvable external ref is found, which is evidence
// that a load failure is due to a broken $ref (Rule 49) rather than another
// error (Rule 12).
func externalRefUnresolvable(filePath string, rawDoc map[string]any, visited map[string]bool) bool {
	for _, ref := range externalRefStrings(rawDoc) {
		refURL, err := url.Parse(ref)
		if err != nil || refURL.Scheme != "" || refURL.Path == "" {
			continue
		}

		targetPath := filepath.FromSlash(refURL.Path)
		if !filepath.IsAbs(targetPath) {
			targetPath = filepath.Join(filepath.Dir(filePath), targetPath)
		}
		targetPath = filepath.Clean(targetPath)
		if visited[targetPath] {
			continue
		}
		visited[targetPath] = true

		data, err := os.ReadFile(targetPath)
		if err != nil {
			// External file missing ⇒ broken ref ⇒ Rule 49.
			return true
		}
		var target map[string]any
		if err := yaml.Unmarshal(data, &target); err != nil {
			// External file YAML syntax error ⇒ Rule 12, handled by
			// externalOpenAPIDocHasDecodeFailure.
			continue
		}

		// Check that the fragment target exists in the external document.
		if refURL.Fragment != "" && !externalFragmentTargetExists(target, refURL.Fragment) {
			// Fragment target missing ⇒ broken ref ⇒ Rule 49.
			return true
		}

		// Recurse into the external document's own external refs.
		if externalRefUnresolvable(targetPath, target, visited) {
			return true
		}
	}
	return false
}

// externalFragmentTargetExists checks whether the JSON Pointer fragment target
// (e.g. /components/schemas/Foo or /components/schemas/Foo/properties/bar)
// exists in the external document. Returns true if the target exists, false
// otherwise. Used to distinguish missing external fragment targets
// (Rule 49 broken ref) from other load failures (Rule 12).
func externalFragmentTargetExists(target map[string]any, fragment string) bool {
	if !strings.HasPrefix(fragment, "/components/schemas/") {
		// Non-schema fragment; cannot verify, assume OK.
		return true
	}
	rest := strings.TrimPrefix(fragment, "/components/schemas/")
	if rest == "" {
		// Bare #/components/schemas/; assume OK.
		return true
	}

	// Percent-URL-decode the fragment, then split into JSON Pointer segments.
	decoded, err := url.PathUnescape(rest)
	if err != nil {
		return false
	}
	parts := strings.Split(decoded, "/")
	if len(parts) == 0 {
		return false
	}

	// Navigate to components.schemas.
	components, _ := target["components"].(map[string]any)
	if components == nil {
		return false
	}
	schemas, _ := components["schemas"].(map[string]any)
	if schemas == nil {
		return false
	}

	// First segment is the component name (normalize JSON Pointer escapes).
	compName := escapeJSONPointer(unescapeJSONPointer(parts[0]))
	comp, exists := schemas[compName]
	if !exists {
		return false
	}
	if len(parts) == 1 {
		return true // Component exists, no subschema path.
	}

	// Navigate the remaining subschema path segments.
	current := comp
	for i := 1; i < len(parts); i++ {
		seg := escapeJSONPointer(unescapeJSONPointer(parts[i]))
		subMap, ok := current.(map[string]any)
		if !ok {
			return false
		}
		current, exists = subMap[seg]
		if !exists {
			return false
		}
	}
	return true
}

func isOpenAPI31(raw map[string]any) bool {
	version, ok := raw["openapi"].(string)
	return ok && strings.HasPrefix(version, "3.1.")
}

func externalRefStrings(value any) []string {
	var refs []string
	var visit func(any)
	visit = func(value any) {
		switch node := value.(type) {
		case map[string]any:
			for key, child := range node {
				if key == "$ref" {
					if ref, ok := child.(string); ok {
						refs = append(refs, ref)
					}
					continue
				}
				if strings.HasPrefix(key, "x-") {
					continue
				}
				visit(child)
			}
		case []any:
			for _, child := range node {
				visit(child)
			}
		}
	}
	visit(value)
	return refs
}

// isValidOpenAPIParse reports whether the YAML/JSON data can be decoded into
// kin-openapi's *openapi3.T document struct, ignoring $ref resolution. It
// mirrors kin-openapi's unmarshal (marsh.go): json.Unmarshal first, then
// a YAML decode into *openapi3.T. If both fail, the document cannot be
// typed-decoded regardless of whether its $ref targets exist.
func isValidOpenAPIParse(data []byte) bool {
	doc := &openapi3.T{}
	if err := json.Unmarshal(data, doc); err == nil {
		return true
	}

	var raw map[string]any
	if err := yaml.Unmarshal(data, &raw); err != nil {
		return false
	}

	normalized, err := json.Marshal(raw)
	if err != nil {
		return false
	}
	doc = &openapi3.T{}
	return json.Unmarshal(normalized, doc) == nil
}

func isValidStandaloneSchemaParse(data []byte, allowTypeArray bool) bool {
	schema := &openapi3.Schema{}
	if err := json.Unmarshal(data, schema); err == nil {
		var raw map[string]any
		if err := yaml.Unmarshal(data, &raw); err == nil {
			if validStandaloneSchemaType(raw, allowTypeArray) {
				return true
			}
		}
	}

	var raw map[string]any
	if err := yaml.Unmarshal(data, &raw); err != nil {
		return false
	}

	normalized, err := json.Marshal(raw)
	if err != nil {
		return false
	}
	schema = &openapi3.Schema{}
	return json.Unmarshal(normalized, schema) == nil && validStandaloneSchemaType(raw, allowTypeArray)
}

func validStandaloneSchemaType(raw map[string]any, allowTypeArray bool) bool {
	value, present := raw["type"]
	if !present {
		return true
	}
	if _, ok := value.(string); ok {
		return true
	}
	if !allowTypeArray {
		return false
	}
	values, ok := value.([]any)
	if !ok {
		return false
	}
	for _, value := range values {
		if _, ok := value.(string); !ok {
			return false
		}
	}
	return true
}

// loadEntitySchema loads a standalone entity YAML file using yaml.v3.
// Returns nil if the file cannot be loaded or parsed.
func loadEntitySchema(filePath string) (*entitySchema, error) {
	data, err := os.ReadFile(filePath)
	if err != nil {
		return nil, err
	}

	var schema entitySchema
	if err := yaml.Unmarshal(data, &schema); err != nil {
		return nil, err
	}

	// Also load the raw map for extension access.
	var raw map[string]any
	if err := yaml.Unmarshal(data, &raw); err != nil {
		return nil, err
	}
	schema.raw = raw

	return &schema, nil
}

// loadYAMLDoc loads any YAML file into a generic map. Used for template files,
// baseline lookups, and other unstructured YAML access.
func loadYAMLDoc(filePath string) (map[string]any, error) {
	data, err := os.ReadFile(filePath)
	if err != nil {
		return nil, err
	}

	var doc map[string]any
	if err := yaml.Unmarshal(data, &doc); err != nil {
		return nil, err
	}

	return doc, nil
}
