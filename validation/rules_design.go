package validation

import (
	"fmt"
	"regexp"
	"sort"
	"strings"

	"github.com/getkin/kin-openapi/openapi3"
)

// --- Rule 1: Entity schemas must have additionalProperties: false ---

func checkRule1(filePath string, entity *entitySchema, _ AuditOptions) []Violation {
	if entity == nil || entity.Type != "object" {
		return nil
	}
	if entity.AdditionalProperties == nil || *entity.AdditionalProperties != false {
		return []Violation{{
			File:       filePath,
			Message:    "Missing `additionalProperties: false` at top level. Entity schemas must set this to prevent unknown fields in generated structs.",
			Severity:   SeverityBlocking,
			RuleNumber: 1,
		}}
	}
	return nil
}

// --- Rule 2: POST/PUT requestBody must not require server-generated fields ---

func checkRule2(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, pair := range []struct {
			method string
			op     *openapi3.Operation
		}{{"POST", item.Post}, {"PUT", item.Put}, {"PATCH", item.Patch}} {
			if pair.op == nil || pair.op.RequestBody == nil || pair.op.RequestBody.Value == nil {
				continue
			}
			for _, media := range pair.op.RequestBody.Value.Content {
				if media.Schema == nil {
					continue
				}
				// Check $ref schema name: POST/PUT requestBody should reference a *Payload schema.
				// Advisory-only: many existing schemas use *Request naming; this is a
				// suggestion for new schemas, not a blocking rule.
				if media.Schema.Ref != "" {
					name := refTail(media.Schema.Ref)
					if !strings.HasSuffix(name, "Payload") && !strings.HasSuffix(name, "Request") {
						out = append(out, Violation{
							File: filePath,
							Message: fmt.Sprintf(
								`%s %s — requestBody references %q, which is not a *Payload schema. `+
									`POST/PUT requestBody should reference a dedicated *Payload schema with only client-settable fields. `+
									`See AGENTS.md § "The Dual-Schema Pattern".`,
								pair.method, path, name),
							Severity:   SeverityAdvisory,
							RuleNumber: 2,
						})
					}
				}
				if media.Schema.Value == nil {
					continue
				}
				for _, req := range media.Schema.Value.Required {
					if serverGeneratedFields[req] {
						out = append(out, Violation{
							File: filePath,
							Message: fmt.Sprintf(
								`%s %s — requestBody has server-generated field(s) in required: [%s]. Use a dedicated *Payload schema. See AGENTS.md § "The Dual-Schema Pattern".`,
								pair.method, path, req),
							Severity:   SeverityBlocking,
							RuleNumber: 2,
						})
					}
				}
			}
		}
	}
	return out
}

// --- Rule 5: DELETE must not have a requestBody ---

func checkRule5(filePath string, doc *openapi3.T, _ AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		if item.Delete != nil && item.Delete.RequestBody != nil {
			out = append(out, Violation{
				File: filePath,
				Message: fmt.Sprintf(
					`DELETE %s — DELETE operations must not have a requestBody. Use a POST sub-resource for bulk deletes. See docs/http-api-design.md.`,
					path),
				Severity:   SeverityBlocking,
				RuleNumber: 5,
			})
		}
	}
	return out
}

// --- Rule 12: api.yml must declare openapi: 3.0.x ---

var openapi30RE = regexp.MustCompile(`^3\.0\.\d+$`)

func checkRule12(filePath string, doc *openapi3.T, _ AuditOptions) []Violation {
	if doc == nil {
		return nil
	}
	if doc.OpenAPI == "" {
		return []Violation{{File: filePath, Message: `Missing openapi version declaration. Must be "3.0.0" or "3.0.x".`, Severity: SeverityBlocking, RuleNumber: 12}}
	}
	if !openapi30RE.MatchString(doc.OpenAPI) {
		return []Violation{{File: filePath,
			Message:    fmt.Sprintf(`OpenAPI version %q is not supported. Must be 3.0.x. oapi-codegen requires 3.0.x and will fail on 3.1.0.`, doc.OpenAPI),
			Severity:   SeverityBlocking,
			RuleNumber: 12,
		}}
	}
	return nil
}

// --- Rule 13: api.yml must have info.title and info.version ---

func checkRule13(filePath string, doc *openapi3.T, _ AuditOptions) []Violation {
	if doc == nil {
		return nil
	}
	var out []Violation
	if doc.Info == nil {
		return []Violation{{File: filePath, Message: "Missing `info` section. Must have info.title and info.version.", Severity: SeverityBlocking, RuleNumber: 13}}
	}
	if doc.Info.Title == "" {
		out = append(out, Violation{File: filePath, Message: "Missing `info.title`. Every api.yml must declare a title.", Severity: SeverityBlocking, RuleNumber: 13})
	}
	if doc.Info.Version == "" {
		out = append(out, Violation{File: filePath, Message: "Missing `info.version`. Every api.yml must declare a version.", Severity: SeverityBlocking, RuleNumber: 13})
	}
	return out
}

// --- Rule 19: No unnecessary single-entry allOf ---

func checkRule19(filePath string, doc *openapi3.T, _ AuditOptions) []Violation {
	if doc == nil || doc.Components == nil || doc.Components.Schemas == nil {
		return nil
	}
	var out []Violation
	for name, ref := range doc.Components.Schemas {
		if ref == nil || ref.Value == nil || ref.Value.Properties == nil {
			continue
		}
		for propName, propRef := range ref.Value.Properties {
			if propRef == nil || propRef.Value == nil {
				continue
			}
			s := propRef.Value
			if len(s.AllOf) == 1 && s.AllOf[0] != nil && s.AllOf[0].Ref != "" &&
				s.Description == "" &&
				s.Extensions["x-go-type"] == nil &&
				s.Extensions["x-go-name"] == nil &&
				s.Extensions["x-oapi-codegen-extra-tags"] == nil {
				out = append(out, Violation{
					File: filePath,
					Message: fmt.Sprintf(
						`Schema %q — property %q has an unnecessary single-entry allOf wrapping $ref %q. Use a direct $ref instead.`,
						name, propName, s.AllOf[0].Ref),
					Severity:   SeverityBlocking,
					RuleNumber: 19,
				})
			}
		}
	}
	return out
}

// --- Rule 20: Entity schema must have properties and required ---

func checkRule20(filePath string, entity *entitySchema, _ AuditOptions) []Violation {
	if entity == nil || entity.Type != "object" {
		return nil
	}
	var out []Violation
	if len(entity.Properties) == 0 {
		out = append(out, Violation{File: filePath, Message: "Entity schema has type: object but no `properties`. Entity schemas must define their properties explicitly.", Severity: SeverityBlocking, RuleNumber: 20})
	}
	if len(entity.Required) == 0 {
		out = append(out, Violation{File: filePath, Message: "Entity schema has no `required` array (or it is empty). Entity schemas should list server-generated fields that are always present in `required`.", Severity: SeverityBlocking, RuleNumber: 20})
	}
	return out
}

// --- Rule 21: GET responses must not reference *Payload schemas ---

func checkRule21(filePath string, doc *openapi3.T, _ AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		if item.Get == nil || item.Get.Responses == nil {
			continue
		}
		for code, resp := range item.Get.Responses.Map() {
			if resp == nil || resp.Value == nil {
				continue
			}
			for _, media := range resp.Value.Content {
				if media.Schema == nil {
					continue
				}
				ref := media.Schema.Ref
				if ref != "" {
					name := refTail(ref)
					if strings.HasSuffix(name, "Payload") {
						out = append(out, Violation{
							File: filePath,
							Message: fmt.Sprintf(
								`GET %s — response %s references Payload schema %q. GET responses must use the full entity schema.`,
								path, code, name),
							Severity:   SeverityBlocking,
							RuleNumber: 21,
						})
					}
				}
			}
		}
	}
	return out
}

// --- Rule 23: Operations must define standard error responses ---

func checkRule23(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil {
				continue
			}
			codes := collectResponseCodes(op)
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)

			// Check for explicitly public endpoints.
			isPublic := isExplicitlyPublic(op, doc)

			if !isPublic && !codes["401"] {
				out = append(out, Violation{File: filePath, Message: fmt.Sprintf("%s — missing `401` (Unauthorized) response.", label), Severity: classifyDesignIssue(opts), RuleNumber: 23})
			}
			if !codes["500"] {
				out = append(out, Violation{File: filePath, Message: fmt.Sprintf("%s — missing `500` (Internal Server Error) response.", label), Severity: classifyDesignIssue(opts), RuleNumber: 23})
			}
			if (method == "post" || method == "put" || method == "patch") && !codes["400"] {
				out = append(out, Violation{File: filePath, Message: fmt.Sprintf("%s — missing `400` (Bad Request) response.", label), Severity: classifyDesignIssue(opts), RuleNumber: 23})
			}
			if strings.Contains(path, "{") && !codes["404"] {
				out = append(out, Violation{File: filePath, Message: fmt.Sprintf("%s — missing `404` (Not Found) response.", label), Severity: classifyDesignIssue(opts), RuleNumber: 23})
			}
		}
	}
	return out
}

// --- Rule 24: validate security scheme declarations and configuration ---
//
// Rule 24 requires specs with at least one path operation to declare at least
// one entry under `components.securitySchemes` (specs without path operations
// are exempt from requiring schemes), and validates every declared scheme:
//   - JWT/Bearer-named schemes (names containing "jwt" or "bearer",
//     case-insensitively) must use type "http".
//   - Schemes must define a supported "type" (apiKey, http, oauth2, or
//     openIdConnect).
//   - apiKey schemes must define a non-empty "name" and a valid "in"
//     (header, query, or cookie).
//   - http schemes must define a scheme from the supported allowlist (bearer,
//     basic).
//   - oauth2 schemes must define flows and at least one configured flow; each
//     configured flow must define its required URLs (authorizationUrl and/or
//     tokenUrl) and a non-nil scopes map (explicitly empty maps are accepted).
//   - openIdConnect schemes must define a non-empty openIdConnectUrl.
//
// Schemes are visited in sorted name order and OAuth2 flows are checked in
// fixed order so the validator output is stable regardless of Go map iteration
// order.
func checkRule24(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	sev := classifyDesignIssue(opts)
	if doc == nil {
		return nil
	}

	hasOperations := false
	if doc.Paths != nil {
		for _, item := range doc.Paths.Map() {
			if item == nil {
				continue
			}
			for _, method := range httpMethods {
				if getOperation(item, method) != nil {
					hasOperations = true
					break
				}
			}
			if hasOperations {
				break
			}
		}
	}

	schemes := doc.Components
	if schemes == nil || len(schemes.SecuritySchemes) == 0 {
		if !hasOperations {
			return nil
		}
		return []Violation{{
			File:       filePath,
			Message:    "No security schemes declared. api.yml files with path operations must define at least one entry under `components.securitySchemes`.",
			Severity:   sev,
			RuleNumber: 24,
		}}
	}

	validHTTPSchemes := map[string]bool{
		"bearer": true,
		"basic":  true,
	}

	validAPIKeyLocations := map[string]bool{
		"header": true,
		"query":  true,
		"cookie": true,
	}

	var out []Violation

	names := make([]string, 0, len(schemes.SecuritySchemes))
	for name := range schemes.SecuritySchemes {
		names = append(names, name)
	}
	sort.Strings(names)

	for _, name := range names {
		ref := schemes.SecuritySchemes[name]
		if ref == nil || ref.Value == nil {
			continue
		}
		scheme := ref.Value
		lower := strings.ToLower(name)

		if (strings.Contains(lower, "jwt") || strings.Contains(lower, "bearer")) && scheme.Type != "http" {
			out = append(out, newRule24Violation(filePath, name, sev,
				`Security scheme %q should use type "http" when representing JWT/Bearer authentication.`))
		}

		switch scheme.Type {
		case "http":
			if scheme.Scheme == "" {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q of type "http" must define a scheme.`))
				continue
			}
			if !validHTTPSchemes[strings.ToLower(scheme.Scheme)] {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q uses unsupported http scheme %q.`,
					scheme.Scheme))
			}
		case "apiKey":
			if scheme.Name == "" {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q of type "apiKey" must define a "name".`))
			}
			if !validAPIKeyLocations[scheme.In] {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q of type "apiKey" must define a valid "in" value (header, query, or cookie).`))
			}
		case "oauth2":
			if scheme.Flows == nil {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q of type "oauth2" must define flows.`))
				continue
			}
			if scheme.Flows.AuthorizationCode == nil &&
				scheme.Flows.ClientCredentials == nil &&
				scheme.Flows.Implicit == nil &&
				scheme.Flows.Password == nil {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q of type "oauth2" must define at least one OAuth flow.`))
				continue
			}

			flowChecks := []struct {
				flow     *openapi3.OAuthFlow
				flowType string
				authURL  bool
				tokenURL bool
			}{
				{scheme.Flows.AuthorizationCode, "authorizationCode", true, true},
				{scheme.Flows.ClientCredentials, "clientCredentials", false, true},
				{scheme.Flows.Implicit, "implicit", true, false},
				{scheme.Flows.Password, "password", false, true},
			}
			for _, fc := range flowChecks {
				if fc.flow == nil {
					continue
				}
				if fc.authURL && fc.flow.AuthorizationURL == "" {
					out = append(out, newRule24Violation(filePath, name, sev,
						`OAuth2 security scheme %q flow %q must define "authorizationUrl".`, fc.flowType))
				}
				if fc.tokenURL && fc.flow.TokenURL == "" {
					out = append(out, newRule24Violation(filePath, name, sev,
						`OAuth2 security scheme %q flow %q must define "tokenUrl".`, fc.flowType))
				}

				if fc.flow.Scopes == nil {
					out = append(out, newRule24Violation(filePath, name, sev,
						`OAuth2 security scheme %q flow %q must define at least one scope.`, fc.flowType))
				}
			}
		case "openIdConnect":
			if scheme.OpenIdConnectUrl == "" {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q of type "openIdConnect" must define a non-empty "openIdConnectUrl".`))
			}
		default:

			if scheme.Type == "" {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q must define a "type".`))
			} else {
				out = append(out, newRule24Violation(filePath, name, sev,
					`Security scheme %q uses unsupported type %q. Supported types: apiKey, http, oauth2, openIdConnect.`,
					scheme.Type))
			}
		}
	}
	return out
}

// newRule24Violation constructs a Rule 24 violation for a security scheme.
func newRule24Violation(filePath, name string, sev Severity, format string, args ...any) Violation {
	return Violation{
		File:       filePath,
		Message:    fmt.Sprintf(format, append([]any{name}, args...)...),
		Severity:   sev,
		RuleNumber: 24,
	}
}

// --- Rule 25: List endpoints must reference pagination parameters ---

func checkRule25(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		if item.Get == nil {
			continue
		}
		op := item.Get
		if !looksLikeListEndpoint(path, op, doc) {
			continue
		}
		paramNames := collectParamNames(item, op)
		var missing []string
		if !paramNames["page"] {
			missing = append(missing, "page")
		}
		// Accept any canonical page-size parameter name: the snake/lowercase
		// variants are retained for legacy compatibility inside existing API
		// versions, while newly authored / canonical-casing API versions use
		// "pageSize". See docs/casing-rules.md.
		if !paramNames["pagesize"] && !paramNames["page_size"] && !paramNames["pageSize"] {
			missing = append(missing, "pageSize")
		}
		if len(missing) > 0 {
			out = append(out, Violation{
				File: filePath,
				Message: fmt.Sprintf("GET %s — list endpoint (returns array or paged response) is missing pagination parameter(s): %s. Reference the shared parameters from v1alpha1/core/api.yml for consistent pagination across all list endpoints.",
					path, strings.Join(missing, ", ")),
				Severity: classifyDesignIssue(opts), RuleNumber: 25,
			})
		}
	}
	return out
}

// --- Rule 26: Inline schemas with 4+ properties → extract ---

func checkRule26(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil {
				continue
			}
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
			if op.Responses != nil {
				for code, resp := range op.Responses.Map() {
					if resp == nil || resp.Value == nil {
						continue
					}
					for _, media := range resp.Value.Content {
						if media.Schema != nil && media.Schema.Ref == "" && media.Schema.Value != nil {
							if len(media.Schema.Value.Properties) >= 4 {
								out = append(out, Violation{
									File:     filePath,
									Message:  fmt.Sprintf("%s — response %s has an inline schema with %d properties. Extract it to `components/schemas`.", label, code, len(media.Schema.Value.Properties)),
									Severity: classifyDesignIssue(opts), RuleNumber: 26,
								})
							}
						}
					}
				}
			}
		}
	}
	return out
}

// --- Rule 28: Response codes match method semantics ---

var (
	createPrefixes = []string{"create", "add", "register"}
	actionSuffixRE = regexp.MustCompile(`/(accept|reject|approve|deny|revoke|verify|start|stop|cancel|upgrade|upgradePreview|webhooks|submit|withdraw)$`)
)

func checkRule28(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	sev := classifyContractIssue(opts)
	if sev == nil {
		return nil
	}
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	paths := doc.Paths.Map()
	orderedPaths := make([]string, 0, len(paths))
	for path := range paths {
		orderedPaths = append(orderedPaths, path)
	}
	sort.Strings(orderedPaths)
	for _, path := range orderedPaths {
		item := paths[path]
		// POST create → 201.
		if item.Post != nil && item.Post.Responses != nil {
			if isCreatePost(item.Post, path) {
				codes := collectResponseCodes(item.Post)
				if codes["200"] && !codes["201"] {
					desc := createResponseDescription(item.Post)
					msg := fmt.Sprintf("POST %s —", path)
					if desc != "" {
						msg += fmt.Sprintf(" response description %q", desc)
					}
					msg += " appears to create a resource but uses 200 instead of 201 (Created). Use 201 for POST endpoints that exclusively create new resources."
					out = append(out, Violation{File: filePath,
						Message: msg, Severity: *sev, RuleNumber: 28})
				}
			}
		}
		// DELETE single-resource → 204.
		if item.Delete != nil && item.Delete.Responses != nil {
			if isSingleResourceDeletePath(path) {
				codes := collectResponseCodes(item.Delete)
				if codes["200"] && !codes["204"] {
					out = append(out, Violation{File: filePath,
						Message:  fmt.Sprintf("DELETE %s — single-resource DELETE should return 204 (No Content) instead of 200.", path),
						Severity: *sev, RuleNumber: 28})
				}
			}
		}
	}
	return out
}

// --- Rule 30: Response schemas should use $ref ---

func checkRule30(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil || op.Responses == nil {
				continue
			}
			for code, resp := range op.Responses.Map() {
				if !strings.HasPrefix(code, "2") {
					continue
				}
				if resp == nil || resp.Value == nil {
					continue
				}
				for _, media := range resp.Value.Content {
					if media.Schema == nil || media.Schema.Ref != "" {
						continue
					}
					s := media.Schema.Value
					if s != nil && s.Type != nil && s.Type.Is("array") && s.Items != nil && s.Items.Ref == "" {
						if s.Items.Value != nil && len(s.Items.Value.Properties) >= 3 {
							out = append(out, Violation{File: filePath,
								Message: fmt.Sprintf("%s %s — response %s returns an array with inline item schema (%d properties). Extract to `components/schemas`.",
									strings.ToUpper(method), path, code, len(s.Items.Value.Properties)),
								Severity: classifyDesignIssue(opts), RuleNumber: 30})
						}
					}
				}
			}
		}
	}
	return out
}

// --- Rule 31: Response text must not include "successfully" ---

var successfullyRE = regexp.MustCompile(`(?i)\bsuccessfully\b`)

func checkRule31(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil || op.Responses == nil {
				continue
			}
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
			for code, resp := range op.Responses.Map() {
				if resp == nil || resp.Value == nil || resp.Value.Description == nil {
					continue
				}
				if successfullyRE.MatchString(*resp.Value.Description) {
					out = append(out, Violation{File: filePath,
						Message:  fmt.Sprintf(`%s — response %s description contains the word "successfully". Use neutral wording.`, label, code),
						Severity: classifyDesignIssue(opts), RuleNumber: 31})
				}
			}
		}
	}
	return out
}

// --- Rule 36: Operations must have tags ---

func checkRule36(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	declaredTags := make(map[string]bool)
	for _, t := range doc.Tags {
		if t != nil {
			declaredTags[t.Name] = true
		}
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil {
				continue
			}
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
			if len(op.Tags) == 0 {
				out = append(out, Violation{File: filePath, Message: fmt.Sprintf("%s — operation is missing `tags`.", label), Severity: classifyDesignIssue(opts), RuleNumber: 36})
				continue
			}
			if len(declaredTags) > 0 {
				for _, tag := range op.Tags {
					if !declaredTags[tag] {
						out = append(out, Violation{File: filePath,
							Message:  fmt.Sprintf(`%s — operation tag %q is not declared in the document-root tags section.`, label, tag),
							Severity: classifyDesignIssue(opts), RuleNumber: 36})
					}
				}
			}
		}
	}
	return out
}

// --- design helpers ---

func refTail(ref string) string {
	if idx := strings.LastIndex(ref, "/"); idx >= 0 {
		return ref[idx+1:]
	}
	return ref
}

func collectResponseCodes(op *openapi3.Operation) map[string]bool {
	codes := make(map[string]bool)
	if op.Responses != nil {
		for code := range op.Responses.Map() {
			codes[code] = true
		}
	}
	return codes
}

func isExplicitlyPublic(op *openapi3.Operation, doc *openapi3.T) bool {
	if op.Security != nil && len(*op.Security) == 0 {
		return true
	}
	if op.Security == nil && doc.Security != nil && len(doc.Security) == 0 {
		return true
	}
	return false
}

// createResponseDescription returns the response description that triggered the
// "create" heuristic, or "" if detection was based on operationID alone.
func createResponseDescription(op *openapi3.Operation) string {
	if op.Responses == nil {
		return ""
	}
	// Iterate in sorted status-code order so the chosen description is stable
	// across runs; ranging over the responses map directly is nondeterministic.
	codes := make([]string, 0, len(op.Responses.Map()))
	for code := range op.Responses.Map() {
		codes = append(codes, code)
	}
	sort.Strings(codes)
	for _, code := range codes {
		resp := op.Responses.Value(code)
		if resp != nil && resp.Value != nil && resp.Value.Description != nil {
			desc := *resp.Value.Description
			lower := strings.ToLower(desc)
			if strings.Contains(lower, "created") || strings.Contains(lower, "new") {
				return desc
			}
		}
	}
	return ""
}

func isCreatePost(op *openapi3.Operation, path string) bool {
	if strings.HasSuffix(path, "/delete") || actionSuffixRE.MatchString(path) {
		return false
	}
	if op.OperationID != "" {
		lower := strings.ToLower(op.OperationID)
		for _, prefix := range createPrefixes {
			if strings.HasPrefix(lower, prefix) {
				return true
			}
		}
	}
	if op.Responses != nil {
		for _, resp := range op.Responses.Map() {
			if resp != nil && resp.Value != nil && resp.Value.Description != nil {
				desc := strings.ToLower(*resp.Value.Description)
				if strings.Contains(desc, "created") || strings.Contains(desc, "new") {
					return true
				}
			}
		}
	}
	return false
}

func isSingleResourceDeletePath(path string) bool {
	return regexp.MustCompile(`\{[^}]+\}$`).MatchString(path)
}

func looksLikeListEndpoint(path string, op *openapi3.Operation, doc *openapi3.T) bool {
	if op.OperationID != "" && !regexp.MustCompile(`(?i)^(get|list|search|find)`).MatchString(op.OperationID) {
		return false
	}
	// Exclude single-resource reads.
	if regexp.MustCompile(`/\{[^/]+\}$`).MatchString(path) && op.OperationID != "" {
		lower := strings.ToLower(op.OperationID)
		if strings.Contains(lower, "byid") || regexp.MustCompile(`^get[A-Z][a-zA-Z0-9]*$`).MatchString(op.OperationID) {
			return false
		}
	}
	if op.Responses == nil {
		return false
	}
	resp200 := op.Responses.Value("200")
	if resp200 == nil || resp200.Value == nil {
		return false
	}
	for _, media := range resp200.Value.Content {
		if media.Schema == nil || media.Schema.Value == nil {
			continue
		}
		s := media.Schema.Value
		if s.Type != nil && s.Type.Is("array") {
			return true
		}
		// Check for pagination envelope fields.
		if s.Properties != nil {
			_, hasPage := s.Properties["page"]
			_, hasTotal := s.Properties["total_count"]
			_, hasPageSize := s.Properties["page_size"]
			if hasPage || hasTotal || hasPageSize {
				return true
			}
		}
	}
	return false
}

func collectParamNames(item *openapi3.PathItem, op *openapi3.Operation) map[string]bool {
	names := make(map[string]bool)
	for _, p := range item.Parameters {
		if p != nil && p.Value != nil {
			names[p.Value.Name] = true
		}
	}
	for _, p := range op.Parameters {
		if p != nil && p.Value != nil {
			names[p.Value.Name] = true
		}
	}
	return names
}

// --- Rule 47: 2xx responses (except 204 and 205) must have content and schema ---

func checkRule47(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil || op.Responses == nil {
				continue
			}
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
			for code, respRef := range op.Responses.Map() {
				// Only interested in 2xx responses, excluding 204 (No Content) and 205 (Reset Content).
				if !strings.HasPrefix(code, "2") || code == "204" || code == "205" {
					continue
				}
				if respRef == nil || respRef.Value == nil {
					continue
				}
				resp := respRef.Value
				if len(resp.Content) == 0 {
					out = append(out, Violation{
						File:       filePath,
						Message:    fmt.Sprintf("%s — response %s is missing a `content` block. All 2xx responses (except 204 and 205) must declare a content-type.", label, code),
						Severity:   classifyDesignIssue(opts),
						RuleNumber: 47,
					})
					continue
				}
				for contentType, media := range resp.Content {
					if media == nil || media.Schema == nil {
						out = append(out, Violation{
							File:       filePath,
							Message:    fmt.Sprintf("%s — response %s (%s) is missing a `schema`. Every response content block must define a schema to ensure valid client generation.", label, code, contentType),
							Severity:   classifyDesignIssue(opts),
							RuleNumber: 47,
						})
					}
				}
			}
		}
	}
	return out
}

// --- Rule 50: Operations must have a summary or description ---

func checkRule50(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil {
				continue
			}
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
			if strings.TrimSpace(op.Summary) == "" && strings.TrimSpace(op.Description) == "" {
				out = append(out, Violation{File: filePath,
					Message:  fmt.Sprintf("%s - operation is missing both `summary` and `description`. At least one is required for readable API documentation.", label),
					Severity: classifyDesignIssue(opts), RuleNumber: 50})
			}
		}
	}
	return out
}

// --- Rule 51: Path, query, and header parameters must have a description ---

// documentedParamLocations are the parameter locations Rule 51 checks. Cookie
// parameters are intentionally excluded, matching the issue scope.
var documentedParamLocations = map[string]bool{"path": true, "query": true, "header": true}

func checkRule51(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil {
		return nil
	}
	c := paramDescriptionCheck{filePath: filePath, opts: opts, seen: map[*openapi3.Parameter]bool{}}

	// Shared parameters under components.parameters come first, so that every
	// definition this file declares is checked once, at its definition, before
	// any use of it is seen.
	if doc.Components != nil {
		for name, ref := range doc.Components.Parameters {
			c.check(ref, "components.parameters."+name)
		}
	}

	// Parameters declared on path items and operations, inline or via $ref.
	if doc.Paths != nil {
		for path, item := range doc.Paths.Map() {
			for _, ref := range item.Parameters {
				c.check(ref, path)
			}
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil {
					continue
				}
				label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
				for _, ref := range op.Parameters {
					c.check(ref, label)
				}
			}
		}
	}
	return c.out
}

// paramDescriptionCheck accumulates Rule 51 findings for one file.
type paramDescriptionCheck struct {
	filePath string
	opts     AuditOptions
	// seen holds every resolved parameter definition already checked, keyed by
	// identity: kin-openapi resolves each $ref to its target definition, so all
	// uses of one definition share a value, while two distinct definitions do
	// not, even when their relative $ref strings are identical.
	seen map[*openapi3.Parameter]bool
	out  []Violation
}

// check reports ref when it resolves to a path, query, or header parameter
// without a description. Each resolved definition is checked once per file.
//
// A use of a parameter this file already checked (a local $ref to one of its
// components.parameters entries, or a repeated use of the same external
// definition) is therefore not reported again. Any other $ref is checked
// through its resolved value: a local $ref whose target is not one of this
// file's components.parameters, and an external $ref. The referenced file is
// not necessarily audited itself, because only the latest version of each
// construct is walked and specs reference older versions (e.g. v1beta2/team
// uses v1alpha1/core parameters).
func (c *paramDescriptionCheck) check(ref *openapi3.ParameterRef, label string) {
	if ref == nil || ref.Value == nil {
		return
	}
	p := ref.Value
	if c.seen[p] {
		return
	}
	c.seen[p] = true
	if !documentedParamLocations[p.In] || strings.TrimSpace(p.Description) != "" {
		return
	}
	msg := fmt.Sprintf("%s - %s parameter %q is missing a `description`.", label, p.In, p.Name)
	if ref.Ref != "" {
		// The label of whichever use is seen first is left out: path order is
		// not stable, and the advisory baseline matches findings by message.
		msg = fmt.Sprintf("%s parameter %q referenced via %q is missing a `description` at its definition.", p.In, p.Name, ref.Ref)
	}
	c.out = append(c.out, Violation{File: c.filePath, Message: msg,
		Severity: classifyDesignIssue(c.opts), RuleNumber: 51})
}

// --- Rule 50: Operations must have a summary or description ---

func checkRule50(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil || doc.Paths == nil {
		return nil
	}
	var out []Violation
	for path, item := range doc.Paths.Map() {
		for _, method := range httpMethods {
			op := getOperation(item, method)
			if op == nil {
				continue
			}
			label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
			if strings.TrimSpace(op.Summary) == "" && strings.TrimSpace(op.Description) == "" {
				out = append(out, Violation{File: filePath,
					Message:  fmt.Sprintf("%s - operation is missing both `summary` and `description`. At least one is required for readable API documentation.", label),
					Severity: classifyDesignIssue(opts), RuleNumber: 50})
			}
		}
	}
	return out
}

// --- Rule 51: Path, query, and header parameters must have a description ---

// documentedParamLocations are the parameter locations Rule 51 checks. Cookie
// parameters are intentionally excluded, matching the issue scope.
var documentedParamLocations = map[string]bool{"path": true, "query": true, "header": true}

func checkRule51(filePath string, doc *openapi3.T, opts AuditOptions) []Violation {
	if doc == nil {
		return nil
	}
	c := paramDescriptionCheck{filePath: filePath, opts: opts, seen: map[*openapi3.Parameter]bool{}}

	// Shared parameters under components.parameters come first, so that every
	// definition this file declares is checked once, at its definition, before
	// any use of it is seen.
	if doc.Components != nil {
		for name, ref := range doc.Components.Parameters {
			c.check(ref, "components.parameters."+name)
		}
	}

	// Parameters declared on path items and operations, inline or via $ref.
	if doc.Paths != nil {
		for path, item := range doc.Paths.Map() {
			for _, ref := range item.Parameters {
				c.check(ref, path)
			}
			for _, method := range httpMethods {
				op := getOperation(item, method)
				if op == nil {
					continue
				}
				label := fmt.Sprintf("%s %s", strings.ToUpper(method), path)
				for _, ref := range op.Parameters {
					c.check(ref, label)
				}
			}
		}
	}
	return c.out
}

// paramDescriptionCheck accumulates Rule 51 findings for one file.
type paramDescriptionCheck struct {
	filePath string
	opts     AuditOptions
	// seen holds every resolved parameter definition already checked, keyed by
	// identity: kin-openapi resolves each $ref to its target definition, so all
	// uses of one definition share a value, while two distinct definitions do
	// not, even when their relative $ref strings are identical.
	seen map[*openapi3.Parameter]bool
	out  []Violation
}

// check reports ref when it resolves to a path, query, or header parameter
// without a description. Each resolved definition is checked once per file.
//
// A use of a parameter this file already checked (a local $ref to one of its
// components.parameters entries, or a repeated use of the same external
// definition) is therefore not reported again. Any other $ref is checked
// through its resolved value: a local $ref whose target is not one of this
// file's components.parameters, and an external $ref. The referenced file is
// not necessarily audited itself, because only the latest version of each
// construct is walked and specs reference older versions (e.g. v1beta2/team
// uses v1alpha1/core parameters).
func (c *paramDescriptionCheck) check(ref *openapi3.ParameterRef, label string) {
	if ref == nil || ref.Value == nil {
		return
	}
	p := ref.Value
	if c.seen[p] {
		return
	}
	c.seen[p] = true
	if !documentedParamLocations[p.In] || strings.TrimSpace(p.Description) != "" {
		return
	}
	msg := fmt.Sprintf("%s - %s parameter %q is missing a `description`.", label, p.In, p.Name)
	if ref.Ref != "" {
		// The label of whichever use is seen first is left out: path order is
		// not stable, and the advisory baseline matches findings by message.
		msg = fmt.Sprintf("%s parameter %q referenced via %q is missing a `description` at its definition.", p.In, p.Name, ref.Ref)
	}
	c.out = append(c.out, Violation{File: c.filePath, Message: msg,
		Severity: classifyDesignIssue(c.opts), RuleNumber: 51})
}
