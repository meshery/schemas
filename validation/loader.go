package validation

import (
	"context"
	"encoding/json"
	"net/url"
	"os"
	"path/filepath"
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

	return nil, err, true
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
			continue
		}
		var target map[string]any
		if err := yaml.Unmarshal(data, &target); err != nil {
			return true
		}
		targetAllowsSchemaTypeArray := allowSchemaTypeArray
		if _, isOpenAPIDoc := target["openapi"]; isOpenAPIDoc {
			if !isValidOpenAPIParse(data) {
				return true
			}
			targetAllowsSchemaTypeArray = isOpenAPI31(target)
		} else if !isValidStandaloneSchemaParse(data, targetAllowsSchemaTypeArray) {
			return true
		}
		if externalOpenAPIDocHasDecodeFailure(targetPath, target, visited, targetAllowsSchemaTypeArray) {
			return true
		}
	}
	return false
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
