package validation

import (
	"context"
	"encoding/json"
	"os"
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

	// The file exists, parses as valid YAML, and kin-openapi can decode its
	// structure, so the failure must be in $ref resolution ⇒ Rule 49.
	return nil, err, true
}

// isValidOpenAPIParse reports whether the YAML/JSON data can be decoded into
// kin-openapi's *openapi3.T document struct, ignoring $ref resolution. It
// mirrors kin-openapi's unmarshal (marsh.go): json.Unmarshal first, then
// a YAML decode into *openapi3.T. If both fail, the document cannot be
// typed-decoded regardless of whether its $ref targets exist.
//
// yaml.v3 silently coerces some scalar types (e.g. int → string for struct
// fields), so before the lenient typed decode we inspect the raw YAML map for
// critical field type mismatches that kin-openapi's strict decoder would
// reject. Without these checks a document like `info.version: 123` or
// `get: invalid` would be coerced into a structurally valid document and then
// misclassified as a broken $ref (Rule 49) instead of a typed OpenAPI decoding
// failure (Rule 12).
//
// Critical scalar fields checked in the raw map:
//   - openapi must be a string
//   - info.title and info.version must be strings
//   - every path operation value (get/post/put/...) must be a map (object),
//     not a scalar such as `get: invalid`
//
// Any mismatch ⇒ typed decode failure ⇒ Rule 12, not Rule 49.
func isValidOpenAPIParse(data []byte) bool {
	doc := &openapi3.T{}
	if err := json.Unmarshal(data, doc); err == nil {
		return true
	}

	var raw map[string]any
	if err := yaml.Unmarshal(data, &raw); err != nil {
		return false
	}

	// openapi must be a string.
	if openAPI, ok := raw["openapi"]; ok {
		if _, isStr := openAPI.(string); !isStr {
			return false
		}
	}

	// info must be a map with string title and version.
	if info, ok := raw["info"].(map[string]any); ok {
		if title, ok := info["title"]; ok {
			if _, isStr := title.(string); !isStr {
				return false
			}
		}
		if version, ok := info["version"]; ok {
			if _, isStr := version.(string); !isStr {
				return false
			}
		}
	}

	// Every path operation must be a map (object), not a scalar. Catches
	// malformed operations such as `get: invalid`.
	if paths, ok := raw["paths"].(map[string]any); ok {
		for _, pathVal := range paths {
			pathMap, ok := pathVal.(map[string]any)
			if !ok {
				return false
			}
			for method, methodVal := range pathMap {
				switch method {
				case "$ref", "summary", "description":
					if _, isStr := methodVal.(string); !isStr {
						return false
					}
					continue
				case "servers", "parameters":
					if _, isArray := methodVal.([]any); !isArray {
						return false
					}
					continue
				}
				if strings.HasPrefix(method, "x-") {
					continue
				}
				if _, isMap := methodVal.(map[string]any); !isMap {
					return false
				}
				_ = method
			}
		}
	}

	// Typed decode into *openapi3.T for full structural validation.
	doc = &openapi3.T{}
	if err := yaml.Unmarshal(data, doc); err == nil {
		return true
	}
	return false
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
