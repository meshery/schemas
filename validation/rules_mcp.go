package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"unicode/utf8"

	"github.com/getkin/kin-openapi/openapi3"
	"gopkg.in/yaml.v3"
)

// Rule 48: an operation that carries `x-mcp` must be safe to generate a tool
// from.
//
// `x-mcp` marks an operation as a tool of the hosted MCP server (the value is
// defined by schemas/extensions/mcp-operation.yaml; the contract is
// docs/mcp-operation-contract.md). The server builds each tool from the
// operation alone, so everything it needs must be in the operation. The rule
// fails when an operation with `x-mcp`:
//
//   - has no `operationId` (the tool name),
//   - has no 2xx response with an `application/json` schema (the tool's
//     output schema),
//   - has no `scope`, or one that the extension schema does not define (the
//     scope a token needs to call it),
//   - is `approveRequest` or `denyRequest` (approving and denying are never
//     tools, so an AI app can never decide its own request),
//   - is a DELETE (the hosted server exposes no delete tool),
//   - does not accept the optional `X-Current-Orgid` header, which selects the
//     organization the call acts in,
//   - declares a header a tool cannot send: a tool's only header arguments
//     are `X-Current-Orgid` and, on a POST, `Idempotency-Key`; an optional
//     `If-Match` on a PUT is accepted for HTTP clients and is never a tool
//     argument (an operation whose tools need the precondition carries it
//     in the body, which this rule does not check), or
//   - has a value outside the extension schema (a missing `expose`, an unknown
//     key such as a hand-written read-only flag, or a `description` that is
//     empty, too long, or, on a GET, does not start with "Read-only."),
//   - states a tool hint (`destructive`, `idempotent`, `openWorld`) that is
//     not a boolean, sits on a GET, or only repeats its method's default, or
//   - names an `outputSchema` that is not a local component schema of the
//     same document, is not an object, or, at any depth, declares a property
//     the 2xx JSON response does not carry or requires one the response
//     leaves optional (a projection only removes fields).
const (
	mcpExtension         = "x-mcp"
	mcpExtensionSchema   = "schemas/extensions/mcp-operation.yaml"
	mcpOrganizationField = "X-Current-Orgid"

	// mcpDescriptionPrefix opens every GET tool description: today's hosted
	// tools are reads, and the description says so before anything else.
	// Write tools may be annotated later; they must not be forced into this
	// prefix.
	mcpDescriptionPrefix    = "Read-only."
	mcpDescriptionMaxLength = 2000

	// mcpIdempotencyField is the header whose declaration makes a POST
	// idempotent by default.
	mcpIdempotencyField = "Idempotency-Key"

	// mcpOutputSchemaPrefix opens every x-mcp.outputSchema: a component
	// schema of the same document.
	mcpOutputSchemaPrefix = "#/components/schemas/"

	// mcpHTTPOnlyPreconditionField is the one header an annotated PUT may
	// declare beyond the tool arguments: optional, for HTTP clients that read
	// an ETag. A tool never sends it.
	mcpHTTPOnlyPreconditionField = "If-Match"
)

// mcpValueKeys are the keys an x-mcp value may carry
// (schemas/extensions/mcp-operation.yaml).
var mcpValueKeys = map[string]bool{
	"expose": true, "title": true, "scope": true, "description": true,
	"destructive": true, "idempotent": true, "openWorld": true, "outputSchema": true,
}

// mcpForbiddenOperationIDs are operations that never become tools.
var mcpForbiddenOperationIDs = map[string]string{
	"approveRequest": "approving a request is a human act in the app, never a tool",
	"denyRequest":    "denying a request is a human act in the app, never a tool",
}

var mcpScopeCache sync.Map // root dir -> map[string]bool

// loadMcpScopes reads the scopes defined by the extension schema under root.
func loadMcpScopes(root string) (map[string]bool, error) {
	if cached, ok := mcpScopeCache.Load(root); ok {
		return cached.(map[string]bool), nil
	}
	data, err := os.ReadFile(filepath.Join(root, filepath.FromSlash(mcpExtensionSchema)))
	if err != nil {
		return nil, err
	}
	var schema struct {
		Definitions struct {
			McpScope struct {
				Enum []string `yaml:"enum"`
			} `yaml:"McpScope"`
		} `yaml:"definitions"`
	}
	if err := yaml.Unmarshal(data, &schema); err != nil {
		return nil, err
	}
	scopes := map[string]bool{}
	for _, s := range schema.Definitions.McpScope.Enum {
		scopes[s] = true
	}
	if len(scopes) == 0 {
		return nil, fmt.Errorf("%s defines no scopes", mcpExtensionSchema)
	}
	mcpScopeCache.Store(root, scopes)
	return scopes, nil
}

func checkRule48(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil || !docHasMcpOperation(doc) {
		return nil
	}
	scopes, err := loadMcpScopes(opts.RootDir)
	if err != nil {
		return []Violation{{File: filePath,
			Message:  fmt.Sprintf("x-mcp is used but its scopes cannot be read from %s: %v", mcpExtensionSchema, err),
			Severity: SeverityBlocking, RuleNumber: 48}}
	}
	return lintMcpOperations(filePath, doc, scopes)
}

// walkBundledConstructDocs visits every non-deprecated construct api.yml of
// every version, which is what the OpenAPI bundler merges. Unlike
// walkValidatedConstructSpecs it does not keep only the newest version of
// each construct: an operation can still be served from an older version of a
// construct whose newest version does not define it (getUsersForOrg, in v1beta2/user).
// A spec that fails to load is still visited, with a nil doc and the load
// error, so callers can report it: its operations go unchecked, and silently
// skipping it would leave them that way. Only a spec that loads and carries
// x-deprecated is skipped, and that skip is intentional.
func walkBundledConstructDocs(rootDir string, fn func(relPath string, doc *openapi3.T, loadErr error)) {
	constructsDir := filepath.Join(rootDir, "schemas", "constructs")
	versions, err := os.ReadDir(constructsDir)
	if err != nil {
		return
	}
	for _, v := range versions {
		if !v.IsDir() || !shouldValidateVersion(v.Name()) {
			continue
		}
		constructs, err := os.ReadDir(filepath.Join(constructsDir, v.Name()))
		if err != nil {
			continue
		}
		for _, c := range constructs {
			apiPath := filepath.Join(constructsDir, v.Name(), c.Name(), "api.yml")
			if !c.IsDir() || !fileExists(apiPath) {
				continue
			}
			doc, err := loadAPISpec(apiPath)
			if err != nil {
				fn(relativeToRoot(apiPath, rootDir), nil, err)
				continue
			}
			if doc == nil || isDeprecatedDoc(doc) {
				continue
			}
			fn(relativeToRoot(apiPath, rootDir), doc, nil)
		}
	}
}

func fileExists(path string) bool {
	info, err := os.Stat(path)
	return err == nil && !info.IsDir()
}

// auditMcpOperations applies Rule 48 across every bundled construct api.yml.
// malformedAlreadyReported contains paths for which Audit has already emitted
// the blocking Rule 12 load failure; those paths are excluded to avoid a
// duplicate, out-of-scope Rule 48 finding.
func auditMcpOperations(opts AuditOptions, baseline map[string]bool, result *AuditResult,
	malformedAlreadyReported map[string]struct{}) {
	walkBundledConstructDocs(opts.RootDir, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			if _, reported := malformedAlreadyReported[relPath]; reported {
				return
			}
			addViolation(result, Violation{File: relPath,
				Message:  fmt.Sprintf("the spec could not be loaded, so its x-mcp operations were not checked: %v", loadErr),
				Severity: SeverityBlocking, RuleNumber: 48}, baseline)
			return
		}
		for _, v := range checkRule48(relPath, doc, opts) {
			addViolation(result, v, baseline)
		}
	})
}

func docHasMcpOperation(doc *openapi3.T) bool {
	for _, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			if op := getOperation(item, method); op != nil {
				if _, ok := op.Extensions[mcpExtension]; ok {
					return true
				}
			}
		}
	}
	return false
}

// lintMcpOperations applies Rule 48 to every operation of doc that carries
// x-mcp, against the defined scopes.
func lintMcpOperations(filePath string, doc *openapi3.T, scopes map[string]bool) []Violation {
	var out []Violation
	paths := doc.Paths.Map()
	routes := make([]string, 0, len(paths))
	for route := range paths {
		routes = append(routes, route)
	}
	sort.Strings(routes)
	for _, route := range routes {
		item := paths[route]
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil {
				continue
			}
			raw, ok := op.Extensions[mcpExtension]
			if !ok {
				continue
			}
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), route)
			if op.OperationID != "" {
				label = fmt.Sprintf("%s (%s)", label, op.OperationID)
			}
			fail := func(format string, args ...any) {
				out = append(out, Violation{File: filePath,
					Message:  fmt.Sprintf("%s - x-mcp: %s", label, fmt.Sprintf(format, args...)),
					Severity: SeverityBlocking, RuleNumber: 48})
			}

			if op.OperationID == "" {
				fail("the operation has no operationId; the tool name is the operationId")
			}
			if why, forbidden := mcpForbiddenOperationIDs[op.OperationID]; forbidden {
				fail("%s must not carry x-mcp: %s", op.OperationID, why)
			}
			if method == "delete" {
				fail("a DELETE operation must not carry x-mcp: the hosted server exposes no delete tool")
			}
			if !hasJSONSuccessResponse(op) {
				fail("the operation has no 2xx response with an application/json schema; the tool's output schema comes from it")
			}
			if !acceptsOptionalHeader(item, op, mcpOrganizationField) {
				fail("the operation does not accept the optional %s header (reference the shared currentOrgId parameter)", mcpOrganizationField)
			}
			for _, msg := range mcpHeaderProblems(method, item, op) {
				fail("%s", msg)
			}

			value, isMap := raw.(map[string]any)
			if !isMap {
				fail("the value must be an object with expose and scope (schemas/extensions/mcp-operation.yaml)")
				continue
			}
			if expose, present := value["expose"]; !present {
				fail("expose is required")
			} else if _, isBool := expose.(bool); !isBool {
				fail("expose must be a boolean")
			}
			if title, present := value["title"]; present {
				if s, isString := title.(string); !isString || s == "" {
					fail("title must be a non-empty string when present")
				}
			}
			if description, present := value["description"]; present {
				s, isString := description.(string)
				switch {
				case !isString || s == "":
					fail("description must be a non-empty string when present")
				case utf8.RuneCountInString(s) > mcpDescriptionMaxLength:
					fail("description must be at most %d characters", mcpDescriptionMaxLength)
				case method == "get" && !strings.HasPrefix(s, mcpDescriptionPrefix):
					fail("GET description must start with %q", mcpDescriptionPrefix)
				}
			}
			scope, hasScope := value["scope"]
			switch {
			case !hasScope:
				fail("the operation has no scope mapping; scope must be one of %s", strings.Join(sortedScopeNames(scopes), ", "))
			case !isDefinedScope(scope, scopes):
				fail("scope %v is not a defined scope; it must be one of %s", scope, strings.Join(sortedScopeNames(scopes), ", "))
			}
			for _, key := range sortedMapKeys(value) {
				if !mcpValueKeys[key] {
					fail("unknown key %q; the keys are %s (read-only derives from the HTTP method and is never written by hand)", key, strings.Join(sortedMapKeys(mcpValueKeys), ", "))
				}
			}
			for _, msg := range mcpHintProblems(method, item, op, value) {
				fail("%s", msg)
			}
			if ref, present := value["outputSchema"]; present {
				if msg := mcpOutputSchemaProblem(doc, op, ref); msg != "" {
					fail("%s", msg)
				}
			}
		}
	}
	return out
}

// mcpHeaderProblems checks the header parameters of an annotated operation.
// A tool sets only two headers, X-Current-Orgid (the organizationId argument)
// and, on a POST, Idempotency-Key (the idempotencyKey argument). A PUT may
// also accept an optional If-Match for HTTP clients; the tool never sends it.
// Whether the body offers a precondition in its place is the operation's
// design, reviewed by hand, not checked here. Any other
// header, or a required one, would be an argument the hosted server cannot
// build.
func mcpHeaderProblems(method string, item *openapi3.PathItem, op *openapi3.Operation) []string {
	var problems []string
	seen := map[string]bool{}
	for _, params := range []openapi3.Parameters{op.Parameters, item.Parameters} {
		for _, ref := range params {
			if ref == nil || ref.Value == nil || ref.Value.In != "header" {
				continue
			}
			p := ref.Value
			key := strings.ToLower(p.Name)
			if seen[key] {
				continue // an operation-level parameter overrides the path-level one
			}
			seen[key] = true
			switch {
			case strings.EqualFold(p.Name, mcpOrganizationField):
				// checked by acceptsOptionalHeader
			case strings.EqualFold(p.Name, mcpIdempotencyField):
				if method != "post" {
					problems = append(problems, fmt.Sprintf("header %s is a tool argument only on a POST", p.Name))
				} else if p.Required {
					problems = append(problems, fmt.Sprintf("header %s must be optional", p.Name))
				}
			case strings.EqualFold(p.Name, mcpHTTPOnlyPreconditionField):
				if method != "put" {
					problems = append(problems, fmt.Sprintf("header %s is accepted only on a PUT, for HTTP clients", p.Name))
				} else if p.Required {
					problems = append(problems, fmt.Sprintf("header %s must be optional: a tool never sends it", p.Name))
				}
			default:
				problems = append(problems, fmt.Sprintf("header %s is not one a tool can send; a tool's header arguments are %s and, on a POST, %s", p.Name, mcpOrganizationField, mcpIdempotencyField))
			}
		}
	}
	return problems
}

// mcpHintDefaults are the MCP tool hints an operation gets from its method
// when x-mcp states none: no tool is destructive or reaches an open world,
// GET and PUT are idempotent, a POST is idempotent when it declares the
// Idempotency-Key header (optional or required), and any other method is not.
func mcpHintDefaults(method string, item *openapi3.PathItem, op *openapi3.Operation) map[string]bool {
	idempotent := method == "get" || method == "put"
	if method == "post" {
		idempotent = declaresHeader(item, op, mcpIdempotencyField)
	}
	return map[string]bool{"destructive": false, "idempotent": idempotent, "openWorld": false}
}

// mcpHintProblems checks the written tool hints: each is a boolean, none sits
// on a GET except openWorld, and none repeats the default the method already
// gives, so a written hint always carries information.
func mcpHintProblems(method string, item *openapi3.PathItem, op *openapi3.Operation, value map[string]any) []string {
	defaults := mcpHintDefaults(method, item, op)
	var problems []string
	for _, hint := range []string{"destructive", "idempotent", "openWorld"} {
		raw, present := value[hint]
		if !present {
			continue
		}
		b, isBool := raw.(bool)
		switch {
		case !isBool:
			problems = append(problems, fmt.Sprintf("%s must be a boolean", hint))
		case method == "get" && hint != "openWorld":
			problems = append(problems, fmt.Sprintf("a GET must not state %s: a read is never destructive and always idempotent", hint))
		case b == defaults[hint]:
			problems = append(problems, fmt.Sprintf("%s: %t only repeats the default of a %s; state a hint only where the default is wrong", hint, b, strings.ToUpper(method)))
		}
	}
	return problems
}

// mcpOutputSchemaProblem checks x-mcp.outputSchema: a local component schema
// of the same document, an object, and a projection of the 2xx JSON
// response (every property it declares, the response carries). It returns ""
// when the reference is sound.
func mcpOutputSchemaProblem(doc *openapi3.T, op *openapi3.Operation, raw any) string {
	ref, isString := raw.(string)
	if !isString || !strings.HasPrefix(ref, mcpOutputSchemaPrefix) || len(ref) == len(mcpOutputSchemaPrefix) {
		return fmt.Sprintf("outputSchema must be a local %s<Name> reference, got %v", mcpOutputSchemaPrefix, raw)
	}
	name := strings.TrimPrefix(ref, mcpOutputSchemaPrefix)
	if doc.Components == nil || doc.Components.Schemas[name] == nil || doc.Components.Schemas[name].Value == nil {
		return fmt.Sprintf("outputSchema %s names no schema of this document", ref)
	}
	projection := doc.Components.Schemas[name].Value
	projected := schemaPropertyNames(projection)
	if !isObjectSchema(projection) || len(projected) == 0 {
		return fmt.Sprintf("outputSchema %s must be an object schema that declares its properties (an MCP outputSchema is an object)", ref)
	}
	response := jsonSuccessSchema(op)
	if response == nil || !isObjectSchema(response) {
		return fmt.Sprintf("outputSchema %s needs a 2xx application/json response that is an object to project", ref)
	}
	if problems := projectionProblems(projection, response, ""); len(problems) > 0 {
		return fmt.Sprintf("outputSchema %s is not a projection of the 2xx response: %s; a projection only removes fields, at every depth", ref, strings.Join(problems, "; "))
	}
	return ""
}

// projectionProblems compares a projection schema with the response schema it
// projects, at every depth: each property the projection declares (allOf
// followed) is a property of the response at the same path, each property it
// requires the response requires too (a projection never promises a field the
// response may leave out), and an array projects an array through its items.
// at is the JSON path of the pair, "" at the root. Scalars are not compared:
// the projection may restate a field's schema with its own description.
func projectionProblems(projection, response *openapi3.Schema, at string) []string {
	if projection == nil || response == nil {
		return nil
	}
	label := func(name string) string {
		if at == "" {
			return name
		}
		return at + "." + name
	}
	var problems []string
	if projection.Items != nil && projection.Items.Value != nil {
		if response.Items == nil || response.Items.Value == nil {
			return []string{fmt.Sprintf("%s is an array in the projection but not in the response", displayPath(at))}
		}
		return projectionProblems(projection.Items.Value, response.Items.Value, at+"[]")
	}
	projected := schemaPropertyNames(projection)
	if len(projected) == 0 {
		return nil
	}
	carried := schemaPropertyNames(response)
	for _, name := range sortedMapKeys(projected) {
		if !carried[name] {
			problems = append(problems, fmt.Sprintf("%s is not in the response", label(name)))
			continue
		}
		problems = append(problems, projectionProblems(schemaProperty(projection, name), schemaProperty(response, name), label(name))...)
	}
	responseRequired := schemaRequiredNames(response)
	for _, name := range sortedMapKeys(schemaRequiredNames(projection)) {
		if !responseRequired[name] {
			problems = append(problems, fmt.Sprintf("%s is required in the projection but optional in the response", label(name)))
		}
	}
	return problems
}

// displayPath names a projection path in a lint message: the JSON path, or
// "the root" for the empty path.
func displayPath(at string) string {
	if at == "" {
		return "the root"
	}
	return at
}

// schemaProperty returns the schema of a top-level property of an object
// schema, following allOf, or nil.
func schemaProperty(s *openapi3.Schema, name string) *openapi3.Schema {
	if s == nil {
		return nil
	}
	if ref, ok := s.Properties[name]; ok && ref != nil {
		return ref.Value
	}
	for _, part := range s.AllOf {
		if part == nil {
			continue
		}
		if found := schemaProperty(part.Value, name); found != nil {
			return found
		}
	}
	return nil
}

// schemaRequiredNames returns the required property names of an object
// schema, following allOf.
func schemaRequiredNames(s *openapi3.Schema) map[string]bool {
	names := map[string]bool{}
	if s == nil {
		return names
	}
	for _, name := range s.Required {
		names[name] = true
	}
	for _, part := range s.AllOf {
		if part == nil {
			continue
		}
		for name := range schemaRequiredNames(part.Value) {
			names[name] = true
		}
	}
	return names
}

// jsonSuccessSchema returns the schema of the first 2xx response, in status
// order, whose application/json content has one.
func jsonSuccessSchema(op *openapi3.Operation) *openapi3.Schema {
	if op.Responses == nil {
		return nil
	}
	codes := make([]string, 0, op.Responses.Len())
	for code := range op.Responses.Map() {
		codes = append(codes, code)
	}
	sort.Strings(codes)
	for _, code := range codes {
		ref := op.Responses.Value(code)
		if !strings.HasPrefix(code, "2") || ref == nil || ref.Value == nil {
			continue
		}
		if media := ref.Value.Content.Get("application/json"); media != nil && media.Schema != nil && media.Schema.Value != nil {
			return media.Schema.Value
		}
	}
	return nil
}

// isObjectSchema reports whether a schema describes a JSON object: typed
// object, or composed with allOf of object parts.
func isObjectSchema(s *openapi3.Schema) bool {
	if s == nil {
		return false
	}
	if s.Type != nil && s.Type.Is("object") {
		return true
	}
	if (s.Type == nil || len(s.Type.Slice()) == 0) && len(s.Properties) > 0 {
		return true
	}
	for _, part := range s.AllOf {
		if part != nil && isObjectSchema(part.Value) {
			return true
		}
	}
	return false
}

// schemaPropertyNames returns the top-level property names of an object
// schema, following allOf.
func schemaPropertyNames(s *openapi3.Schema) map[string]bool {
	names := map[string]bool{}
	if s == nil {
		return names
	}
	for name := range s.Properties {
		names[name] = true
	}
	for _, part := range s.AllOf {
		if part == nil {
			continue
		}
		for name := range schemaPropertyNames(part.Value) {
			names[name] = true
		}
	}
	return names
}

// sortedMapKeys returns the keys of m in order.
func sortedMapKeys[V any](m map[string]V) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

func isDefinedScope(scope any, scopes map[string]bool) bool {
	s, ok := scope.(string)
	return ok && scopes[s]
}

func sortedScopeNames(m map[string]bool) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

// hasJSONSuccessResponse reports whether the operation declares a 2xx response
// whose application/json content has a schema.
func hasJSONSuccessResponse(op *openapi3.Operation) bool {
	if op.Responses == nil {
		return false
	}
	for code, ref := range op.Responses.Map() {
		if !strings.HasPrefix(code, "2") || ref == nil || ref.Value == nil {
			continue
		}
		if media := ref.Value.Content.Get("application/json"); media != nil && media.Schema != nil {
			return true
		}
	}
	return false
}

// declaresHeader reports whether the operation or its path item declares the
// named header parameter, optional or required.
func declaresHeader(item *openapi3.PathItem, op *openapi3.Operation, name string) bool {
	for _, params := range []openapi3.Parameters{op.Parameters, item.Parameters} {
		for _, ref := range params {
			if ref != nil && ref.Value != nil && ref.Value.In == "header" && strings.EqualFold(ref.Value.Name, name) {
				return true
			}
		}
	}
	return false
}

// acceptsOptionalHeader reports whether the operation declares the named header
// parameter as optional. An operation-level parameter with the same name and
// location overrides the path-level one, so the path item is consulted only
// when the operation does not redeclare the header.
func acceptsOptionalHeader(item *openapi3.PathItem, op *openapi3.Operation, name string) bool {
	for _, params := range []openapi3.Parameters{op.Parameters, item.Parameters} {
		for _, ref := range params {
			if ref == nil || ref.Value == nil {
				continue
			}
			p := ref.Value
			if p.In == "header" && strings.EqualFold(p.Name, name) {
				return !p.Required
			}
		}
	}
	return false
}
