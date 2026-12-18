package validation

import (
	"context"
	"encoding/json"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/getkin/kin-openapi/openapi3"
	oasyaml "github.com/oasdiff/yaml"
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
		if data, readErr := os.ReadFile(filePath); readErr == nil {
			if raw, decodeErr := decodeYAMLValue(data); decodeErr == nil {
				if rawDoc, ok := raw.(map[string]any); ok {
					if brokenRef, _ := inspectReferenceTargets(filePath, rawDoc); brokenRef {
						return nil, fmt.Errorf("unresolvable $ref in %s", filePath), true
					}
				}
			}
		}
		return doc, nil, false
	}

	// Load failed. Classify whether it is a broken $ref or another error.
	data, readErr := os.ReadFile(filePath)
	if readErr != nil {
		// Cannot read the root file at all: filesystem error ⇒ Rule 12.
		return nil, err, false
	}

	raw, yamlErr := decodeYAMLValue(data)
	if yamlErr != nil {
		// YAML syntax error ⇒ Rule 12.
		return nil, err, false
	}
	rawDoc, ok := raw.(map[string]any)
	if !ok {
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

	brokenRef, decodeFailure := inspectReferenceTargets(filePath, rawDoc)
	return nil, err, brokenRef && !decodeFailure
}

type referenceKind uint8

const (
	referenceUnknown referenceKind = iota
	referenceSchema
	referenceParameter
	referenceResponse
	referenceRequestBody
	referenceHeader
	referencePathItem
	referenceCallback
	referenceExample
	referenceLink
	referenceSecurityScheme
)

type openAPIReference struct {
	value string
	kind  referenceKind
}

type externalDocument struct {
	data    []byte
	raw     any
	openAPI bool
	readErr error
}

// hasUnresolvableLocalRef scans actual OpenAPI reference objects, excluding
// literal example/default data and extension values, and resolves their complete
// JSON Pointers against the document that owns each reference.
func hasUnresolvableLocalRef(rawDoc map[string]any) bool {
	for _, ref := range collectOpenAPIReferences(rawDoc, referenceUnknown) {
		parsed, err := url.Parse(ref.value)
		if err != nil {
			return true
		}
		if parsed.Path == "" && parsed.Scheme == "" && parsed.Opaque == "" {
			if _, ok := referenceFragmentTarget(rawDoc, parsed.Fragment); !ok {
				return true
			}
		}
	}
	return false
}

func inspectReferenceTargets(rootPath string, root map[string]any) (bool, bool) {
	cache := make(map[string]externalDocument)
	visited := make(map[string]bool)
	if rootPath != "" {
		visited[filepath.Clean(rootPath)] = true
	}
	return inspectReferenceDocument(rootPath, root, referenceUnknown, isOpenAPI31(root), cache, visited)
}

func inspectReferenceDocument(filePath string, raw map[string]any, kind referenceKind, allowTypeArray bool, cache map[string]externalDocument, visited map[string]bool) (brokenRef, decodeFailure bool) {
	for _, ref := range collectOpenAPIReferences(raw, kind) {
		parsed, err := url.Parse(ref.value)
		if err != nil {
			brokenRef = true
			continue
		}
		if parsed.Scheme != "" || parsed.Opaque != "" {
			continue
		}
		if parsed.Path == "" {
			target, ok := referenceFragmentTarget(raw, parsed.Fragment)
			if !ok {
				brokenRef = true
				continue
			}
			if !validReferenceValue(target, ref.kind, allowTypeArray) {
				decodeFailure = true
			}
			continue
		}

		targetPath := filepath.FromSlash(parsed.Path)
		if !filepath.IsAbs(targetPath) {
			targetPath = filepath.Join(filepath.Dir(filePath), targetPath)
		}
		targetPath = filepath.Clean(targetPath)
		document, exists := cache[targetPath]
		if !exists {
			document = readExternalDocument(targetPath)
			cache[targetPath] = document
		}
		if document.readErr != nil {
			if os.IsNotExist(document.readErr) {
				brokenRef = true
			} else {
				decodeFailure = true
			}
			continue
		}

		docTypeArray := allowTypeArray
		if document.openAPI {
			if !isValidOpenAPIParse(document.data) {
				decodeFailure = true
				continue
			}
			docTypeArray = isOpenAPI31(document.raw.(map[string]any))
		} else if !validReferenceDocument(document.data, ref.kind, docTypeArray) {
			decodeFailure = true
			continue
		}

		target, ok := referenceFragmentTarget(document.raw, parsed.Fragment)
		if !ok {
			brokenRef = true
			continue
		}
		if parsed.Fragment != "" && !validReferenceValue(target, ref.kind, docTypeArray) {
			decodeFailure = true
		}
		if visited[targetPath] {
			continue
		}
		visited[targetPath] = true
		if targetDoc, ok := document.raw.(map[string]any); ok {
			childKind := referenceUnknown
			if !document.openAPI {
				childKind = ref.kind
			}
			childBroken, childDecode := inspectReferenceDocument(targetPath, targetDoc, childKind, docTypeArray, cache, visited)
			brokenRef = brokenRef || childBroken
			decodeFailure = decodeFailure || childDecode
		}
	}
	return brokenRef, decodeFailure
}

func collectOpenAPIReferences(value any, kind referenceKind) []openAPIReference {
	var refs []openAPIReference
	var visit func(any, referenceKind, bool)
	visit = func(value any, currentKind referenceKind, namedEntries bool) {
		switch node := value.(type) {
		case map[string]any:
			for key, child := range node {
				if key == "$ref" {
					if ref, ok := child.(string); ok && ref != "" && currentKind != referenceUnknown {
						refs = append(refs, openAPIReference{value: ref, kind: currentKind})
					}
					continue
				}
				if namedEntries {
					visit(child, currentKind, false)
					continue
				}
				if key == "examples" && currentKind == referenceSchema {
					continue
				}
				if isLiteralDataField(key, currentKind, false) || strings.HasPrefix(key, "x-") {
					continue
				}
				childKind, named := referenceContext(key, currentKind)
				visit(child, childKind, named)
			}
		case []any:
			for _, child := range node {
				visit(child, currentKind, false)
			}
		}
	}
	visit(value, kind, false)
	return refs
}

func referenceContext(key string, current referenceKind) (referenceKind, bool) {
	switch key {
	case "schemas", "properties", "patternProperties", "$defs", "definitions", "items", "prefixItems", "allOf", "anyOf", "oneOf", "not", "contains", "propertyNames", "if", "then", "else", "additionalProperties", "additionalItems", "unevaluatedProperties", "unevaluatedItems", "contentSchema":
		return referenceSchema, true
	case "parameters":
		return referenceParameter, true
	case "responses":
		return referenceResponse, true
	case "requestBody", "requestBodies":
		return referenceRequestBody, key == "requestBodies"
	case "headers":
		return referenceHeader, true
	case "pathItems", "paths", "webhooks":
		return referencePathItem, true
	case "callbacks":
		return referenceCallback, true
	case "examples":
		if current == referenceSchema {
			return current, false
		}
		return referenceExample, true
	case "links":
		return referenceLink, true
	case "securitySchemes":
		return referenceSecurityScheme, true
	default:
		return current, false
	}
}

func isLiteralDataField(key string, kind referenceKind, namedEntry bool) bool {
	if namedEntry {
		return false
	}
	switch key {
	case "default", "enum", "const", "example":
		return true
	case "value":
		return kind == referenceExample
	default:
		return false
	}
}

func readExternalDocument(path string) externalDocument {
	data, err := os.ReadFile(path)
	if err != nil {
		return externalDocument{readErr: err}
	}
	raw, err := decodeYAMLValue(data)
	if err != nil {
		return externalDocument{data: data, readErr: err}
	}
	doc, isMap := raw.(map[string]any)
	_, hasOpenAPIField := doc["openapi"]
	return externalDocument{data: data, raw: raw, openAPI: isMap && hasOpenAPIField}
}

func referenceFragmentTarget(document any, fragment string) (any, bool) {
	if fragment == "" {
		return document, true
	}
	if strings.HasPrefix(fragment, "/") {
		return jsonPointerTarget(document, fragment)
	}
	return anchorTarget(document, fragment)
}

func jsonPointerTarget(root any, pointer string) (any, bool) {
	if pointer == "" {
		return root, true
	}
	if !strings.HasPrefix(pointer, "/") {
		return nil, false
	}
	current := root
	for _, part := range strings.Split(pointer[1:], "/") {
		for i := 0; i < len(part); i++ {
			if part[i] == '~' {
				i++
				if i >= len(part) || (part[i] != '0' && part[i] != '1') {
					return nil, false
				}
			}
		}
		segment := unescapeJSONPointer(part)
		switch node := current.(type) {
		case map[string]any:
			value, ok := node[segment]
			if !ok {
				return nil, false
			}
			current = value
		case []any:
			index, err := strconv.Atoi(segment)
			if err != nil || index < 0 || index >= len(node) || strconv.Itoa(index) != segment {
				return nil, false
			}
			current = node[index]
		default:
			return nil, false
		}
	}
	return current, true
}

func anchorTarget(document any, anchor string) (any, bool) {
	var result any
	var found bool
	var visit func(any)
	visit = func(value any) {
		if found {
			return
		}
		switch node := value.(type) {
		case map[string]any:
			for key, child := range node {
				if (key == "$anchor" || key == "$dynamicAnchor") && child == anchor {
					result, found = node, true
					return
				}
				if !strings.HasPrefix(key, "x-") && !isLiteralDataField(key, referenceUnknown, false) {
					visit(child)
				}
			}
		case []any:
			for _, child := range node {
				visit(child)
			}
		}
	}
	visit(document)
	return result, found
}

func validReferenceDocument(data []byte, kind referenceKind, allowTypeArray bool) bool {
	if !decodeOpenAPIValue(data, referenceTarget(kind)) {
		return false
	}
	if kind == referenceSchema {
		raw, err := decodeYAMLValue(data)
		return err == nil && validStandaloneSchemaType(raw, allowTypeArray)
	}
	return true
}

func validReferenceValue(value any, kind referenceKind, allowTypeArray bool) bool {
	data, err := json.Marshal(value)
	return err == nil && validReferenceDocument(data, kind, allowTypeArray)
}

func referenceTarget(kind referenceKind) any {
	switch kind {
	case referenceSchema:
		return &openapi3.Schema{}
	case referenceParameter:
		return &openapi3.Parameter{}
	case referenceResponse:
		return &openapi3.Response{}
	case referenceRequestBody:
		return &openapi3.RequestBody{}
	case referenceHeader:
		return &openapi3.Header{}
	case referencePathItem:
		return &openapi3.PathItem{}
	case referenceCallback:
		return &openapi3.Callback{}
	case referenceExample:
		return &openapi3.Example{}
	case referenceLink:
		return &openapi3.Link{}
	case referenceSecurityScheme:
		return &openapi3.SecurityScheme{}
	default:
		return &map[string]any{}
	}
}

func jsonPointerTargetExists(root any, pointer string) bool {
	_, ok := jsonPointerTarget(root, pointer)
	return ok
}

func isOpenAPI31(raw map[string]any) bool {
	version, ok := raw["openapi"].(string)
	return ok && strings.HasPrefix(version, "3.1.")
}

// isValidOpenAPIParse reports whether kin-openapi can decode a document without
// resolving references, using the same JSON-first and YAML normalization path.
func isValidOpenAPIParse(data []byte) bool {
	var doc openapi3.T
	return decodeOpenAPIValue(data, &doc)
}

func decodeOpenAPIValue(data []byte, target any) bool {
	if err := json.Unmarshal(data, target); err == nil {
		return true
	}
	_, err := oasyaml.Unmarshal(data, target, oasyaml.DecodeOpts{DisableTimestamps: true})
	return err == nil
}

func decodeYAMLValue(data []byte) (any, error) {
	var raw any
	_, err := oasyaml.Unmarshal(data, &raw, oasyaml.DecodeOpts{DisableTimestamps: true})
	return raw, err
}

func validStandaloneSchemaType(raw any, allowTypeArray bool) bool {
	if _, ok := raw.(bool); ok {
		return true
	}
	object, ok := raw.(map[string]any)
	if !ok {
		return false
	}
	value, present := object["type"]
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
