package validation

import (
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// ---------------------------------------------------------------------------
// Rule 1: Entity schemas must have additionalProperties: false
// ---------------------------------------------------------------------------

func TestCheckRule1_MissingAdditionalProperties(t *testing.T) {
	entity := &entitySchema{Type: "object"}
	vs := checkRule1("entity.yaml", entity, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation, got %d", len(vs))
	}
	if vs[0].RuleNumber != 1 {
		t.Errorf("expected rule 1, got %d", vs[0].RuleNumber)
	}
	if vs[0].Severity != SeverityBlocking {
		t.Errorf("expected blocking severity")
	}
}

func TestCheckRule1_AdditionalPropertiesTrue(t *testing.T) {
	tr := true
	entity := &entitySchema{Type: "object", AdditionalProperties: &tr}
	vs := checkRule1("entity.yaml", entity, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation when additionalProperties is true, got %d", len(vs))
	}
}

func TestCheckRule1_AdditionalPropertiesFalse(t *testing.T) {
	f := false
	entity := &entitySchema{Type: "object", AdditionalProperties: &f}
	vs := checkRule1("entity.yaml", entity, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when additionalProperties is false, got %d", len(vs))
	}
}

func TestCheckRule1_NonObjectType(t *testing.T) {
	entity := &entitySchema{Type: "string"}
	vs := checkRule1("entity.yaml", entity, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for non-object type, got %d", len(vs))
	}
}

func TestCheckRule1_NilEntity(t *testing.T) {
	vs := checkRule1("entity.yaml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil entity, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 2: POST/PUT requestBody must not require server-generated fields
// ---------------------------------------------------------------------------

func makeDocWithRequestBody(method, path string, required []string) *openapi3.T {
	schema := &openapi3.Schema{
		Type:     &openapi3.Types{"object"},
		Required: required,
	}
	mediaType := openapi3.NewMediaType().WithSchema(schema)
	reqBody := &openapi3.RequestBody{
		Content: openapi3.Content{"application/json": mediaType},
	}
	op := &openapi3.Operation{
		RequestBody: &openapi3.RequestBodyRef{Value: reqBody},
		Responses:   openapi3.NewResponses(),
	}

	pathItem := &openapi3.PathItem{}
	switch strings.ToUpper(method) {
	case "POST":
		pathItem.Post = op
	case "PUT":
		pathItem.Put = op
	case "PATCH":
		pathItem.Patch = op
	}

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set(path, pathItem)
	return doc
}

func TestCheckRule2_ServerFieldInRequired(t *testing.T) {
	doc := makeDocWithRequestBody("POST", "/api/items", []string{"name", "created_at"})
	vs := checkRule2("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for created_at in required, got %d", len(vs))
	}
	if vs[0].RuleNumber != 2 {
		t.Errorf("expected rule 2, got %d", vs[0].RuleNumber)
	}
	if !strings.Contains(vs[0].Message, "created_at") {
		t.Errorf("expected message to mention created_at, got %q", vs[0].Message)
	}
}

func TestCheckRule2_MultipleServerFields(t *testing.T) {
	doc := makeDocWithRequestBody("PUT", "/api/items/{id}", []string{"created_at", "updated_at"})
	vs := checkRule2("api.yml", doc, AuditOptions{})
	if len(vs) != 2 {
		t.Fatalf("expected 2 violations for two server-generated fields, got %d", len(vs))
	}
}

func TestCheckRule2_NoServerFields(t *testing.T) {
	doc := makeDocWithRequestBody("POST", "/api/items", []string{"name", "description"})
	vs := checkRule2("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations with only client fields, got %d", len(vs))
	}
}

func TestCheckRule2_PatchMethod(t *testing.T) {
	doc := makeDocWithRequestBody("PATCH", "/api/items/{id}", []string{"deleted_at"})
	vs := checkRule2("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for PATCH with deleted_at, got %d", len(vs))
	}
}

func TestCheckRule2_NilDoc(t *testing.T) {
	vs := checkRule2("api.yml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

func TestCheckRule2_NoPaths(t *testing.T) {
	doc := &openapi3.T{OpenAPI: "3.0.0", Info: &openapi3.Info{Title: "T", Version: "v1"}}
	vs := checkRule2("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when no paths, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 5: DELETE must not have a requestBody
// ---------------------------------------------------------------------------

func TestCheckRule5_DeleteWithBody(t *testing.T) {
	reqBody := &openapi3.RequestBody{
		Content: openapi3.Content{
			"application/json": openapi3.NewMediaType().WithSchema(openapi3.NewObjectSchema()),
		},
	}
	pathItem := &openapi3.PathItem{
		Delete: &openapi3.Operation{
			RequestBody: &openapi3.RequestBodyRef{Value: reqBody},
			Responses:   openapi3.NewResponses(),
		},
	}
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", pathItem)

	vs := checkRule5("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for DELETE with requestBody, got %d", len(vs))
	}
	if vs[0].RuleNumber != 5 {
		t.Errorf("expected rule 5, got %d", vs[0].RuleNumber)
	}
	if vs[0].Severity != SeverityBlocking {
		t.Errorf("expected blocking severity")
	}
}

func TestCheckRule5_DeleteWithoutBody(t *testing.T) {
	pathItem := &openapi3.PathItem{
		Delete: &openapi3.Operation{Responses: openapi3.NewResponses()},
	}
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items/{itemId}", pathItem)

	vs := checkRule5("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for DELETE without body, got %d", len(vs))
	}
}

func TestCheckRule5_NilDoc(t *testing.T) {
	vs := checkRule5("api.yml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

func TestCheckRule5_MultipleDeletePaths(t *testing.T) {
	reqBody := &openapi3.RequestBody{
		Content: openapi3.Content{
			"application/json": openapi3.NewMediaType().WithSchema(openapi3.NewObjectSchema()),
		},
	}
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/a", &openapi3.PathItem{
		Delete: &openapi3.Operation{
			RequestBody: &openapi3.RequestBodyRef{Value: reqBody},
			Responses:   openapi3.NewResponses(),
		},
	})
	doc.Paths.Set("/api/b", &openapi3.PathItem{
		Delete: &openapi3.Operation{
			RequestBody: &openapi3.RequestBodyRef{Value: reqBody},
			Responses:   openapi3.NewResponses(),
		},
	})

	vs := checkRule5("api.yml", doc, AuditOptions{})
	if len(vs) != 2 {
		t.Errorf("expected 2 violations for two DELETE paths with bodies, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 12: api.yml must declare openapi: 3.0.x
// ---------------------------------------------------------------------------

func TestCheckRule12(t *testing.T) {
	tests := []struct {
		name      string
		version   string
		wantCount int
	}{
		{"valid 3.0.0", "3.0.0", 0},
		{"valid 3.0.3", "3.0.3", 0},
		{"valid 3.0.99", "3.0.99", 0},
		{"invalid 3.1.0", "3.1.0", 1},
		{"invalid 2.0.0", "2.0.0", 1},
		{"empty version", "", 1},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			doc := &openapi3.T{OpenAPI: tt.version}
			vs := checkRule12("api.yml", doc, AuditOptions{})
			if len(vs) != tt.wantCount {
				t.Errorf("checkRule12(%q) got %d violations, want %d", tt.version, len(vs), tt.wantCount)
			}
			for _, v := range vs {
				if v.RuleNumber != 12 {
					t.Errorf("expected rule 12, got %d", v.RuleNumber)
				}
				if v.Severity != SeverityBlocking {
					t.Errorf("expected blocking severity")
				}
			}
		})
	}
}

func TestCheckRule12_NilDoc(t *testing.T) {
	vs := checkRule12("api.yml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 19: No unnecessary single-entry allOf
// ---------------------------------------------------------------------------

func TestCheckRule19_SingleEntryAllOf(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{
				"MySchema": &openapi3.SchemaRef{
					Value: &openapi3.Schema{
						Properties: openapi3.Schemas{
							"status": &openapi3.SchemaRef{
								Value: &openapi3.Schema{
									AllOf: openapi3.SchemaRefs{
										{Ref: "#/components/schemas/StatusEnum"},
									},
								},
							},
						},
					},
				},
			},
		},
	}

	vs := checkRule19("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for single-entry allOf, got %d", len(vs))
	}
	if vs[0].RuleNumber != 19 {
		t.Errorf("expected rule 19, got %d", vs[0].RuleNumber)
	}
	if !strings.Contains(vs[0].Message, "unnecessary single-entry allOf") {
		t.Errorf("expected message about single-entry allOf, got %q", vs[0].Message)
	}
}

func TestCheckRule19_SingleEntryAllOfWithDescription(t *testing.T) {
	// When the property has a description alongside the allOf, it is intentional
	// (description extends the $ref). No violation expected.
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{
				"MySchema": &openapi3.SchemaRef{
					Value: &openapi3.Schema{
						Properties: openapi3.Schemas{
							"status": &openapi3.SchemaRef{
								Value: &openapi3.Schema{
									Description: "The connection status.",
									AllOf: openapi3.SchemaRefs{
										{Ref: "#/components/schemas/StatusEnum"},
									},
								},
							},
						},
					},
				},
			},
		},
	}

	vs := checkRule19("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when allOf+description, got %d", len(vs))
	}
}

func TestCheckRule19_SingleEntryAllOfWithGoType(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{
				"MySchema": &openapi3.SchemaRef{
					Value: &openapi3.Schema{
						Properties: openapi3.Schemas{
							"status": &openapi3.SchemaRef{
								Value: &openapi3.Schema{
									Extensions: map[string]any{"x-go-type": "custom.Type"},
									AllOf: openapi3.SchemaRefs{
										{Ref: "#/components/schemas/StatusEnum"},
									},
								},
							},
						},
					},
				},
			},
		},
	}

	vs := checkRule19("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when allOf has x-go-type, got %d", len(vs))
	}
}

func TestCheckRule19_MultiEntryAllOf(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Components: &openapi3.Components{
			Schemas: openapi3.Schemas{
				"MySchema": &openapi3.SchemaRef{
					Value: &openapi3.Schema{
						Properties: openapi3.Schemas{
							"status": &openapi3.SchemaRef{
								Value: &openapi3.Schema{
									AllOf: openapi3.SchemaRefs{
										{Ref: "#/components/schemas/A"},
										{Ref: "#/components/schemas/B"},
									},
								},
							},
						},
					},
				},
			},
		},
	}

	vs := checkRule19("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for multi-entry allOf, got %d", len(vs))
	}
}

func TestCheckRule19_NilDoc(t *testing.T) {
	vs := checkRule19("api.yml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 20: Entity schema must have properties and required
// ---------------------------------------------------------------------------

func TestCheckRule20_MissingPropertiesAndRequired(t *testing.T) {
	entity := &entitySchema{Type: "object"}
	vs := checkRule20("entity.yaml", entity, AuditOptions{})
	if len(vs) != 2 {
		t.Fatalf("expected 2 violations (no properties, no required), got %d", len(vs))
	}
	for _, v := range vs {
		if v.RuleNumber != 20 {
			t.Errorf("expected rule 20, got %d", v.RuleNumber)
		}
	}
}

func TestCheckRule20_HasPropertiesButNoRequired(t *testing.T) {
	entity := &entitySchema{
		Type: "object",
		Properties: map[string]*propertyDef{
			"name": {Type: "string"},
		},
	}
	vs := checkRule20("entity.yaml", entity, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation (no required), got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "required") {
		t.Errorf("expected message about missing required, got %q", vs[0].Message)
	}
}

func TestCheckRule20_HasRequiredButNoProperties(t *testing.T) {
	entity := &entitySchema{
		Type:     "object",
		Required: []string{"id"},
	}
	vs := checkRule20("entity.yaml", entity, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation (no properties), got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "properties") {
		t.Errorf("expected message about missing properties, got %q", vs[0].Message)
	}
}

func TestCheckRule20_BothPresent(t *testing.T) {
	entity := &entitySchema{
		Type: "object",
		Properties: map[string]*propertyDef{
			"id": {Type: "string"},
		},
		Required: []string{"id"},
	}
	vs := checkRule20("entity.yaml", entity, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when both properties and required are present, got %d", len(vs))
	}
}

func TestCheckRule20_NonObjectType(t *testing.T) {
	entity := &entitySchema{Type: "array"}
	vs := checkRule20("entity.yaml", entity, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for non-object type, got %d", len(vs))
	}
}

func TestCheckRule20_NilEntity(t *testing.T) {
	vs := checkRule20("entity.yaml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil entity, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 21: GET responses must not reference Payload schemas
// ---------------------------------------------------------------------------

func TestCheckRule21_PayloadRefInGET(t *testing.T) {
	desc := "Returns a connection"
	resp200 := &openapi3.Response{
		Description: &desc,
		Content: openapi3.Content{
			"application/json": &openapi3.MediaType{
				Schema: &openapi3.SchemaRef{
					Ref: "#/components/schemas/ConnectionPayload",
				},
			},
		},
	}
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: resp200})
	doc.Paths.Set("/api/connections/{connectionId}", &openapi3.PathItem{
		Get: &openapi3.Operation{
			Responses: responses,
		},
	})

	vs := checkRule21("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for GET returning Payload ref, got %d", len(vs))
	}
	if vs[0].RuleNumber != 21 {
		t.Errorf("expected rule 21, got %d", vs[0].RuleNumber)
	}
	if !strings.Contains(vs[0].Message, "ConnectionPayload") {
		t.Errorf("expected message to mention ConnectionPayload, got %q", vs[0].Message)
	}
}

func TestCheckRule21_NonPayloadRefInGET(t *testing.T) {
	desc := "Returns a connection"
	resp200 := &openapi3.Response{
		Description: &desc,
		Content: openapi3.Content{
			"application/json": &openapi3.MediaType{
				Schema: &openapi3.SchemaRef{
					Ref: "#/components/schemas/Connection",
				},
			},
		},
	}
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: resp200})
	doc.Paths.Set("/api/connections/{connectionId}", &openapi3.PathItem{
		Get: &openapi3.Operation{
			Responses: responses,
		},
	})

	vs := checkRule21("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for GET returning non-Payload ref, got %d", len(vs))
	}
}

func TestCheckRule21_NoGETOperation(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Post: &openapi3.Operation{Responses: openapi3.NewResponses()},
	})

	vs := checkRule21("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when no GET, got %d", len(vs))
	}
}

func TestCheckRule21_NilDoc(t *testing.T) {
	vs := checkRule21("api.yml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

func rule24TestDocument(paths *openapi3.Paths, schemes openapi3.SecuritySchemes) *openapi3.T {
	return &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   paths,
		Components: &openapi3.Components{
			SecuritySchemes: schemes,
		},
	}
}

func rule24TestScheme(scheme *openapi3.SecurityScheme) *openapi3.SecuritySchemeRef {
	return &openapi3.SecuritySchemeRef{Value: scheme}
}

func rule24OAuth2Document(name string, flows *openapi3.OAuthFlows) *openapi3.T {
	return rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
		name: rule24TestScheme(&openapi3.SecurityScheme{Type: "oauth2", Flows: flows}),
	})
}

func rule24SingleOAuthFlowDocument(name, flowType string, flow *openapi3.OAuthFlow) *openapi3.T {
	flows := &openapi3.OAuthFlows{}
	switch flowType {
	case "authorizationCode":
		flows.AuthorizationCode = flow
	case "clientCredentials":
		flows.ClientCredentials = flow
	case "implicit":
		flows.Implicit = flow
	case "password":
		flows.Password = flow
	default:
		panic("unsupported OAuth2 flow type: " + flowType)
	}
	return rule24OAuth2Document(name, flows)
}

func assertRule24Messages(t *testing.T, doc *openapi3.T, want ...string) {
	t.Helper()
	got := checkRule24("api.yml", doc, AuditOptions{})
	if len(got) != len(want) {
		t.Fatalf("expected %d Rule 24 violations, got %d: %+v", len(want), len(got), got)
	}
	for i, violation := range got {
		if violation.RuleNumber != 24 {
			t.Errorf("violation %d: expected Rule 24, got Rule %d", i, violation.RuleNumber)
		}
		if violation.Message != want[i] {
			t.Errorf("violation %d: expected %q, got %q", i, want[i], violation.Message)
		}
	}
}

func TestCheckRule24_SecuritySchemeValidation(t *testing.T) {
	t.Run("paths and operation edge cases", func(t *testing.T) {
		t.Run("validates schemes when paths are nil", func(t *testing.T) {
			doc := rule24TestDocument(nil, openapi3.SecuritySchemes{
				"jwt": rule24TestScheme(&openapi3.SecurityScheme{Type: "apiKey", Name: "Authorization", In: "header"}),
			})
			assertRule24Messages(t, doc,
				`Security scheme "jwt" should use type "http" when representing JWT/Bearer authentication.`)
		})

		t.Run("operations require a security scheme", func(t *testing.T) {
			paths := openapi3.NewPaths()
			paths.Set("/test", &openapi3.PathItem{Get: &openapi3.Operation{Responses: openapi3.NewResponses()}})
			assertRule24Messages(t, rule24TestDocument(paths, nil),
				"No security schemes declared. api.yml files with path operations must define at least one entry under `components.securitySchemes`.")
		})

		t.Run("component-only spec does not require security schemes", func(t *testing.T) {
			assertRule24Messages(t, rule24TestDocument(nil, nil))
		})

		for _, method := range []string{"head", "options", "trace"} {
			t.Run(method+" operation requires a security scheme", func(t *testing.T) {
				operation := &openapi3.Operation{Responses: openapi3.NewResponses()}
				item := &openapi3.PathItem{}
				switch method {
				case "head":
					item.Head = operation
				case "options":
					item.Options = operation
				case "trace":
					item.Trace = operation
				}
				if getOperation(item, method) == nil {
					t.Fatalf("getOperation did not detect %s operation", method)
				}
				paths := openapi3.NewPaths()
				paths.Set("/test", item)
				assertRule24Messages(t, rule24TestDocument(paths, nil),
					"No security schemes declared. api.yml files with path operations must define at least one entry under `components.securitySchemes`.")
			})
		}
	})

	t.Run("JWT and Bearer naming", func(t *testing.T) {
		for _, name := range []string{"bearerAuth", "jwtAuth", "jwt_token", "myJWTBearer"} {
			t.Run(name+" requires HTTP", func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					name: rule24TestScheme(&openapi3.SecurityScheme{Type: "apiKey", Name: "Authorization", In: "header"}),
				})
				assertRule24Messages(t, doc,
					`Security scheme "`+name+`" should use type "http" when representing JWT/Bearer authentication.`)
			})
		}

		for _, name := range []string{"jwt", "bearerAuth"} {
			t.Run(name+" HTTP bearer is valid", func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					name: rule24TestScheme(&openapi3.SecurityScheme{Type: "http", Scheme: "bearer"}),
				})
				assertRule24Messages(t, doc)
			})
		}
	})

	t.Run("API key fields and locations", func(t *testing.T) {
		tests := []struct {
			name   string
			scheme *openapi3.SecurityScheme
			want   []string
		}{
			{
				name:   "missing name",
				scheme: &openapi3.SecurityScheme{Type: "apiKey", In: "header"},
				want:   []string{`Security scheme "apiKey" of type "apiKey" must define a "name".`},
			},
			{
				name:   "missing location",
				scheme: &openapi3.SecurityScheme{Type: "apiKey", Name: "X-API-Key"},
				want:   []string{`Security scheme "apiKey" of type "apiKey" must define a valid "in" value (header, query, or cookie).`},
			},
			{
				name:   "invalid location",
				scheme: &openapi3.SecurityScheme{Type: "apiKey", Name: "X-API-Key", In: "foo"},
				want:   []string{`Security scheme "apiKey" of type "apiKey" must define a valid "in" value (header, query, or cookie).`},
			},
			{
				name:   "valid fields",
				scheme: &openapi3.SecurityScheme{Type: "apiKey", Name: "X-API-Key", In: "header"},
			},
		}
		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					"apiKey": rule24TestScheme(tt.scheme),
				})
				assertRule24Messages(t, doc, tt.want...)
			})
		}

		for _, location := range []string{"header", "query", "cookie"} {
			t.Run("valid "+location+" location", func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					"apiKey": rule24TestScheme(&openapi3.SecurityScheme{Type: "apiKey", Name: "X-API-Key", In: location}),
				})
				assertRule24Messages(t, doc)
			})
		}
	})

	t.Run("HTTP schemes", func(t *testing.T) {
		tests := []struct {
			name   string
			scheme string
			want   string
		}{
			{name: "missing scheme", want: `Security scheme "httpAuth" of type "http" must define a scheme.`},
			{name: "unsupported scheme", scheme: "potato", want: `Security scheme "httpAuth" uses unsupported http scheme "potato".`},
			{name: "negotiate rejected", scheme: "negotiate", want: `Security scheme "httpAuth" uses unsupported http scheme "negotiate".`},
		}
		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					"httpAuth": rule24TestScheme(&openapi3.SecurityScheme{Type: "http", Scheme: tt.scheme}),
				})
				assertRule24Messages(t, doc, tt.want)
			})
		}
		for _, scheme := range []string{"bearer", "basic"} {
			t.Run("valid "+scheme, func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					"httpAuth": rule24TestScheme(&openapi3.SecurityScheme{Type: "http", Scheme: scheme}),
				})
				assertRule24Messages(t, doc)
			})
		}
	})

	t.Run("OpenID Connect URL", func(t *testing.T) {
		tests := []struct {
			name string
			url  string
			want []string
		}{
			{
				name: "missing URL",
				want: []string{`Security scheme "oidc" of type "openIdConnect" must define a non-empty "openIdConnectUrl".`},
			},
			{name: "valid URL", url: "https://example.com/.well-known/openid-configuration"},
		}
		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					"oidc": rule24TestScheme(&openapi3.SecurityScheme{Type: "openIdConnect", OpenIdConnectUrl: tt.url}),
				})
				assertRule24Messages(t, doc, tt.want...)
			})
		}
	})

	t.Run("missing, unsupported, and supported types", func(t *testing.T) {
		tests := []struct {
			name   string
			scheme *openapi3.SecurityScheme
			want   []string
		}{
			{
				name:   "missing type",
				scheme: &openapi3.SecurityScheme{},
				want:   []string{`Security scheme "scheme" must define a "type".`},
			},
			{
				name:   "unsupported type",
				scheme: &openapi3.SecurityScheme{Type: "foo"},
				want:   []string{`Security scheme "scheme" uses unsupported type "foo". Supported types: apiKey, http, oauth2, openIdConnect.`},
			},
			{name: "apiKey", scheme: &openapi3.SecurityScheme{Type: "apiKey", Name: "X-API-Key", In: "header"}},
			{name: "http", scheme: &openapi3.SecurityScheme{Type: "http", Scheme: "basic"}},
			{name: "oauth2", scheme: &openapi3.SecurityScheme{
				Type: "oauth2",
				Flows: &openapi3.OAuthFlows{ClientCredentials: &openapi3.OAuthFlow{
					TokenURL: "https://example.com/token", Scopes: map[string]string{"read": "Read access"},
				}},
			}},
			{name: "openIdConnect", scheme: &openapi3.SecurityScheme{
				Type: "openIdConnect", OpenIdConnectUrl: "https://example.com/.well-known/openid-configuration",
			}},
		}
		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
					"scheme": rule24TestScheme(tt.scheme),
				})
				assertRule24Messages(t, doc, tt.want...)
			})
		}
	})

	t.Run("violation ordering is deterministic", func(t *testing.T) {
		doc := rule24TestDocument(openapi3.NewPaths(), openapi3.SecuritySchemes{
			"zeta":  rule24TestScheme(&openapi3.SecurityScheme{Type: "http"}),
			"alpha": rule24TestScheme(&openapi3.SecurityScheme{Type: "apiKey", In: "header"}),
			"gamma": rule24TestScheme(&openapi3.SecurityScheme{Type: "openIdConnect"}),
		})
		want := []string{
			`Security scheme "alpha" of type "apiKey" must define a "name".`,
			`Security scheme "gamma" of type "openIdConnect" must define a non-empty "openIdConnectUrl".`,
			`Security scheme "zeta" of type "http" must define a scheme.`,
		}
		assertRule24Messages(t, doc, want...)
		assertRule24Messages(t, doc, want...)
	})
}

func TestCheckRule24_OAuth2Validation(t *testing.T) {
	t.Run("flow declaration and scopes", func(t *testing.T) {
		tests := []struct {
			name  string
			flows *openapi3.OAuthFlows
			want  []string
		}{
			{
				name: "missing flows",
				want: []string{`Security scheme "oauth2" of type "oauth2" must define flows.`},
			},
			{
				name:  "empty flows",
				flows: &openapi3.OAuthFlows{},
				want:  []string{`Security scheme "oauth2" of type "oauth2" must define at least one OAuth flow.`},
			},
			{
				name: "nil scopes rejected",
				flows: &openapi3.OAuthFlows{ClientCredentials: &openapi3.OAuthFlow{
					TokenURL: "https://example.com/token", Scopes: nil,
				}},
				want: []string{`OAuth2 security scheme "oauth2" flow "clientCredentials" must define at least one scope.`},
			},
			{
				name: "empty non-nil scopes accepted",
				flows: &openapi3.OAuthFlows{ClientCredentials: &openapi3.OAuthFlow{
					TokenURL: "https://example.com/token", Scopes: map[string]string{},
				}},
			},
			{
				name: "populated scopes accepted",
				flows: &openapi3.OAuthFlows{ClientCredentials: &openapi3.OAuthFlow{
					TokenURL: "https://example.com/token", Scopes: map[string]string{"read": "Read access"},
				}},
			},
			{
				name: "nil scope does not skip validation of other flows",
				flows: &openapi3.OAuthFlows{
					AuthorizationCode: &openapi3.OAuthFlow{
						AuthorizationURL: "https://example.com/auth",
						TokenURL:         "https://example.com/token",
						Scopes:           nil,
					},
					Password: &openapi3.OAuthFlow{Scopes: map[string]string{"read": "Read access"}},
				},
				want: []string{
					`OAuth2 security scheme "oauth2" flow "authorizationCode" must define at least one scope.`,
					`OAuth2 security scheme "oauth2" flow "password" must define "tokenUrl".`,
				},
			},
		}
		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				assertRule24Messages(t, rule24OAuth2Document("oauth2", tt.flows), tt.want...)
			})
		}
	})

	t.Run("flow-specific required URLs", func(t *testing.T) {
		validScopes := map[string]string{"read": "Read access"}
		tests := []struct {
			name     string
			flowType string
			flow     *openapi3.OAuthFlow
			want     []string
		}{
			{
				name:     "implicit missing authorizationUrl",
				flowType: "implicit",
				flow:     &openapi3.OAuthFlow{Scopes: validScopes},
				want:     []string{`OAuth2 security scheme "oauth2" flow "implicit" must define "authorizationUrl".`},
			},
			{
				name:     "implicit valid",
				flowType: "implicit",
				flow:     &openapi3.OAuthFlow{AuthorizationURL: "https://example.com/auth", Scopes: validScopes},
			},
			{
				name:     "authorizationCode missing authorizationUrl",
				flowType: "authorizationCode",
				flow:     &openapi3.OAuthFlow{TokenURL: "https://example.com/token", Scopes: validScopes},
				want:     []string{`OAuth2 security scheme "oauth2" flow "authorizationCode" must define "authorizationUrl".`},
			},
			{
				name:     "authorizationCode missing tokenUrl",
				flowType: "authorizationCode",
				flow:     &openapi3.OAuthFlow{AuthorizationURL: "https://example.com/auth", Scopes: validScopes},
				want:     []string{`OAuth2 security scheme "oauth2" flow "authorizationCode" must define "tokenUrl".`},
			},
			{
				name:     "authorizationCode valid",
				flowType: "authorizationCode",
				flow: &openapi3.OAuthFlow{
					AuthorizationURL: "https://example.com/auth", TokenURL: "https://example.com/token", Scopes: validScopes,
				},
			},
			{
				name:     "password missing tokenUrl",
				flowType: "password",
				flow:     &openapi3.OAuthFlow{Scopes: validScopes},
				want:     []string{`OAuth2 security scheme "oauth2" flow "password" must define "tokenUrl".`},
			},
			{
				name:     "password valid",
				flowType: "password",
				flow:     &openapi3.OAuthFlow{TokenURL: "https://example.com/token", Scopes: validScopes},
			},
			{
				name:     "clientCredentials missing tokenUrl",
				flowType: "clientCredentials",
				flow:     &openapi3.OAuthFlow{Scopes: validScopes},
				want:     []string{`OAuth2 security scheme "oauth2" flow "clientCredentials" must define "tokenUrl".`},
			},
			{
				name:     "clientCredentials valid",
				flowType: "clientCredentials",
				flow:     &openapi3.OAuthFlow{TokenURL: "https://example.com/token", Scopes: validScopes},
			},
		}
		for _, tt := range tests {
			t.Run(tt.name, func(t *testing.T) {
				doc := rule24SingleOAuthFlowDocument("oauth2", tt.flowType, tt.flow)
				assertRule24Messages(t, doc, tt.want...)
			})
		}
	})

	t.Run("JWT and Bearer names cannot bypass OAuth2 validation", func(t *testing.T) {
		for _, name := range []string{"jwtAuth", "bearer"} {
			t.Run(name, func(t *testing.T) {
				doc := rule24OAuth2Document(name, &openapi3.OAuthFlows{})
				assertRule24Messages(t, doc,
					`Security scheme "`+name+`" should use type "http" when representing JWT/Bearer authentication.`,
					`Security scheme "`+name+`" of type "oauth2" must define at least one OAuth flow.`)
			})
		}
	})
}

// ---------------------------------------------------------------------------
// Rule 28: Response codes match method semantics
// ---------------------------------------------------------------------------

func TestCheckRule28_PostCreateWith200(t *testing.T) {
	desc := "Resource created"
	resp200 := &openapi3.Response{Description: &desc}
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: resp200})

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Post: &openapi3.Operation{
			OperationID: "createItem",
			Responses:   responses,
		},
	})

	vs := checkRule28("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for POST create using 200 instead of 201, got %d", len(vs))
	}
	if vs[0].RuleNumber != 28 {
		t.Errorf("expected rule 28, got %d", vs[0].RuleNumber)
	}
	if !strings.Contains(vs[0].Message, "201") {
		t.Errorf("expected message to mention 201, got %q", vs[0].Message)
	}
}

func TestCheckRule28_FindingsAreOrderedByPath(t *testing.T) {
	desc := "Resource created"
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: &openapi3.Response{Description: &desc}})
	doc := &openapi3.T{Paths: openapi3.NewPaths()}
	for _, path := range []string{"/api/z-items", "/api/a-items", "/api/m-items"} {
		doc.Paths.Set(path, &openapi3.PathItem{Post: &openapi3.Operation{
			OperationID: "createItem",
			Responses:   responses,
		}})
	}

	violations := checkRule28("api.yml", doc, AuditOptions{})
	if len(violations) != 3 {
		t.Fatalf("expected 3 Rule 28 violations, got %d", len(violations))
	}
	for i, path := range []string{"/api/a-items", "/api/m-items", "/api/z-items"} {
		if !strings.Contains(violations[i].Message, "POST "+path) {
			t.Errorf("violation %d should describe %s, got %q", i, path, violations[i].Message)
		}
	}
}

func TestCheckRule28_PostCreateWith201(t *testing.T) {
	desc := "Resource created"
	resp201 := &openapi3.Response{Description: &desc}
	responses := openapi3.NewResponses()
	responses.Set("201", &openapi3.ResponseRef{Value: resp201})

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Post: &openapi3.Operation{
			OperationID: "createItem",
			Responses:   responses,
		},
	})

	vs := checkRule28("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when POST create uses 201, got %d", len(vs))
	}
}

func TestCheckRule28_DeleteSingleResourceWith200(t *testing.T) {
	desc := "Item deleted"
	resp200 := &openapi3.Response{Description: &desc}
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: resp200})

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items/{itemId}", &openapi3.PathItem{
		Delete: &openapi3.Operation{
			Responses: responses,
		},
	})

	vs := checkRule28("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for DELETE single-resource using 200, got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "204") {
		t.Errorf("expected message to mention 204, got %q", vs[0].Message)
	}
}

func TestCheckRule28_DeleteSingleResourceWith204(t *testing.T) {
	desc := "Item deleted"
	resp204 := &openapi3.Response{Description: &desc}
	responses := openapi3.NewResponses()
	responses.Set("204", &openapi3.ResponseRef{Value: resp204})

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items/{itemId}", &openapi3.PathItem{
		Delete: &openapi3.Operation{
			Responses: responses,
		},
	})

	vs := checkRule28("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations when DELETE uses 204, got %d", len(vs))
	}
}

func TestCheckRule28_PostDeleteSubResourceIgnored(t *testing.T) {
	// /api/items/delete is a bulk-delete sub-resource, not a "create" endpoint.
	desc := "Items deleted"
	resp200 := &openapi3.Response{Description: &desc}
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: resp200})

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items/delete", &openapi3.PathItem{
		Post: &openapi3.Operation{
			OperationID: "deleteItems",
			Responses:   responses,
		},
	})

	vs := checkRule28("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for /delete sub-resource POST, got %d", len(vs))
	}
}

func TestCheckRule28_PostActionSuffixIgnored(t *testing.T) {
	// Action suffixes (e.g., /accept) are not "create" operations.
	desc := "Invitation accepted"
	resp200 := &openapi3.Response{Description: &desc}
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: resp200})

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/invitations/{invitationId}/accept", &openapi3.PathItem{
		Post: &openapi3.Operation{
			OperationID: "acceptInvitation",
			Responses:   responses,
		},
	})

	vs := checkRule28("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for action-suffix path, got %d", len(vs))
	}
}

func TestCheckRule28_NilDoc(t *testing.T) {
	vs := checkRule28("api.yml", nil, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

func TestCheckRule28_DeleteCollectionPathIgnored(t *testing.T) {
	// A DELETE on a collection path (no trailing {param}) is not a single-resource
	// delete, so it should not be flagged for missing 204.
	desc := "Bulk delete"
	resp200 := &openapi3.Response{Description: &desc}
	responses := openapi3.NewResponses()
	responses.Set("200", &openapi3.ResponseRef{Value: resp200})

	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Delete: &openapi3.Operation{Responses: responses},
	})

	vs := checkRule28("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for collection DELETE, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 47: 2xx responses (except 204 and 205) must have content and schema
// ---------------------------------------------------------------------------

func TestCheckRule47_MissingContent(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	desc := "Success"
	responses.Set("200", &openapi3.ResponseRef{Value: &openapi3.Response{Description: &desc}})
	doc.Paths.Set("/api/test", &openapi3.PathItem{
		Get: &openapi3.Operation{Responses: responses},
	})

	vs := checkRule47("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for missing content on 200, got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "missing a `content` block") {
		t.Errorf("expected message about missing content, got %q", vs[0].Message)
	}
}

func TestCheckRule47_MissingSchema(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	desc := "Success"
	responses.Set("201", &openapi3.ResponseRef{Value: &openapi3.Response{
		Description: &desc,
		Content: openapi3.Content{
			"application/json": &openapi3.MediaType{}, // Missing Schema
		},
	}})
	doc.Paths.Set("/api/test", &openapi3.PathItem{
		Post: &openapi3.Operation{Responses: responses},
	})

	vs := checkRule47("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for missing schema, got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "missing a `schema`") {
		t.Errorf("expected message about missing schema, got %q", vs[0].Message)
	}
}

func TestCheckRule47_Valid204(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	desc := "No Content"
	responses.Set("204", &openapi3.ResponseRef{Value: &openapi3.Response{Description: &desc}})
	doc.Paths.Set("/api/test", &openapi3.PathItem{
		Delete: &openapi3.Operation{Responses: responses},
	})

	vs := checkRule47("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for 204 response without content, got %d", len(vs))
	}
}

func TestCheckRule47_Valid200(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	desc := "Success"
	responses.Set("200", &openapi3.ResponseRef{Value: &openapi3.Response{
		Description: &desc,
		Content: openapi3.Content{
			"application/json": &openapi3.MediaType{
				Schema: &openapi3.SchemaRef{Value: openapi3.NewObjectSchema()},
			},
		},
	}})
	doc.Paths.Set("/api/test", &openapi3.PathItem{
		Get: &openapi3.Operation{Responses: responses},
	})

	vs := checkRule47("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for valid 200 response, got %d", len(vs))
	}
}

func TestCheckRule47_Valid205(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	desc := "Reset Content"
	responses.Set("205", &openapi3.ResponseRef{Value: &openapi3.Response{Description: &desc}})
	doc.Paths.Set("/api/test", &openapi3.PathItem{
		Post: &openapi3.Operation{Responses: responses},
	})

	vs := checkRule47("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations for 205 response without content, got %d", len(vs))
	}
}

// TestCreateResponseDescription_Deterministic guards the Rule 28 message
// against map iteration order by comparing equivalent, independently
// constructed operations without treating either matching description as
// canonical.
func TestCreateResponseDescription_Deterministic(t *testing.T) {
	entries := []struct {
		code        string
		description string
	}{
		{
			code:        "200",
			description: "New claim renewed",
		},
		{
			code:        "409",
			description: "Conflict - another connection holds the resource's active claim, the claim is not active, or the caller may not renew or release it",
		},
	}

	newOperation := func(reverse bool) *openapi3.Operation {
		responses := openapi3.NewResponses()
		for i := range entries {
			index := i
			if reverse {
				index = len(entries) - 1 - i
			}
			entry := entries[index]
			description := entry.description
			responses.Set(entry.code, &openapi3.ResponseRef{
				Value: &openapi3.Response{Description: &description},
			})
		}
		return &openapi3.Operation{Responses: responses}
	}

	first := createResponseDescription(newOperation(false))
	if first == "" {
		t.Fatal("expected a matching response description")
	}
	for i := 0; i < 20; i++ {
		if got := createResponseDescription(newOperation(i%2 == 1)); got != first {
			t.Fatalf("run %d returned %q, want stable result %q", i, got, first)
		}
	}
}

// ---------------------------------------------------------------------------
// Rule 50: Operations must have a summary or description
// ---------------------------------------------------------------------------

func makeDocWithOperation(summary, description string) *openapi3.T {
	op := &openapi3.Operation{
		Summary:     summary,
		Description: description,
		Responses:   openapi3.NewResponses(),
	}
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{Get: op})
	return doc
}

func TestCheckRule50_MissingBoth(t *testing.T) {
	doc := makeDocWithOperation("", "")
	vs := checkRule50("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation when summary and description are both empty, got %d", len(vs))
	}
	if vs[0].RuleNumber != 50 {
		t.Errorf("expected rule 50, got %d", vs[0].RuleNumber)
	}
	if vs[0].Severity != SeverityAdvisory {
		t.Errorf("expected advisory severity by default")
	}
}

func TestCheckRule50_SummaryOnly(t *testing.T) {
	doc := makeDocWithOperation("List items", "")
	vs := checkRule50("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations with a summary, got %d", len(vs))
	}
}

func TestCheckRule50_DescriptionOnly(t *testing.T) {
	doc := makeDocWithOperation("", "Returns all items.")
	vs := checkRule50("api.yml", doc, AuditOptions{})
	if len(vs) != 0 {
		t.Errorf("expected 0 violations with a description, got %d", len(vs))
	}
}

func TestCheckRule50_WhitespaceOnlyCountsAsMissing(t *testing.T) {
	doc := makeDocWithOperation("   ", "\n\t")
	vs := checkRule50("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for whitespace-only summary/description, got %d", len(vs))
	}
}

func TestCheckRule50_StrictIsBlocking(t *testing.T) {
	doc := makeDocWithOperation("", "")
	vs := checkRule50("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 1 || vs[0].Severity != SeverityBlocking {
		t.Fatalf("expected 1 blocking violation in strict mode, got %d", len(vs))
	}
}

func TestCheckRule50_NilDoc(t *testing.T) {
	if vs := checkRule50("api.yml", nil, AuditOptions{}); len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

// ---------------------------------------------------------------------------
// Rule 51: Path, query, and header parameters must have a description
// ---------------------------------------------------------------------------

func paramRef(name, in, description string) *openapi3.ParameterRef {
	return &openapi3.ParameterRef{Value: &openapi3.Parameter{Name: name, In: in, Description: description}}
}

func TestCheckRule51_ComponentParamMissingDescription(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"tokenId": paramRef("tokenId", "path", "")}},
	}
	vs := checkRule51("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for undocumented component parameter, got %d", len(vs))
	}
	if vs[0].RuleNumber != 51 {
		t.Errorf("expected rule 51, got %d", vs[0].RuleNumber)
	}
	if !strings.Contains(vs[0].Message, "tokenId") {
		t.Errorf("expected message to name the parameter, got %q", vs[0].Message)
	}
}

func TestCheckRule51_ComponentParamWithDescription(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"tokenId": paramRef("tokenId", "path", "Token ID")}},
	}
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Errorf("expected 0 violations for documented component parameter, got %d", len(vs))
	}
}

// externalParamRef returns a parameter reached through an external $ref, as
// kin-openapi leaves it after resolving: Ref keeps the pointer, Value the target.
func externalParamRef(description string) *openapi3.ParameterRef {
	ref := paramRef("page", "query", description)
	ref.Ref = "../../v1alpha1/core/api.yml#/components/parameters/page"
	return ref
}

func TestCheckRule51_ExternalRefComponentParamMissingDescription(t *testing.T) {
	// The referenced file is not necessarily audited (only the latest version
	// of each construct is walked), so an external ref is checked through its
	// resolved value.
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"page": externalParamRef("")}},
	}
	vs := checkRule51("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for undocumented external $ref'd component parameter, got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "v1alpha1/core/api.yml#/components/parameters/page") {
		t.Errorf("expected message to name the external ref, got %q", vs[0].Message)
	}
}

func TestCheckRule51_ExternalRefComponentParamWithDescription(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"page": externalParamRef("Page number.")}},
	}
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Errorf("expected 0 violations for documented external $ref'd component parameter, got %d", len(vs))
	}
}

func TestCheckRule51_ExternalRefOperationParamMissingDescription(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/teams", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{externalParamRef("")}, Responses: openapi3.NewResponses()},
	})
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 1 {
		t.Fatalf("expected 1 violation for undocumented external $ref'd operation parameter, got %d", len(vs))
	}
}

func TestCheckRule51_ExternalRefOperationParamWithDescription(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/teams", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{externalParamRef("Page number.")}, Responses: openapi3.NewResponses()},
	})
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Errorf("expected 0 violations for documented external $ref'd operation parameter, got %d", len(vs))
	}
}

func TestCheckRule51_ExternalRefReportedOncePerFile(t *testing.T) {
	// kin-openapi resolves every use of one definition to the same value, so
	// the same undocumented external parameter used by several operations is
	// one problem at one definition and is reported once.
	shared := externalParamRef("")
	again := &openapi3.ParameterRef{Ref: shared.Ref, Value: shared.Value}
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/teams", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{shared}, Responses: openapi3.NewResponses()},
	})
	doc.Paths.Set("/api/teams/{teamId}/users", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{again}, Responses: openapi3.NewResponses()},
	})
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 1 {
		t.Fatalf("expected the shared external parameter to be reported once, got %d", len(vs))
	}
}

func TestCheckRule51_DistinctDefinitionsWithSameRefStringBothReported(t *testing.T) {
	// Two external path items can use the same relative $ref string and still
	// resolve to different files. Distinct definitions are distinct findings.
	first := externalParamRef("")
	second := externalParamRef("")
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/teams", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{first}, Responses: openapi3.NewResponses()},
	})
	doc.Paths.Set("/api/roles", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{second}, Responses: openapi3.NewResponses()},
	})
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 2 {
		t.Fatalf("expected one finding per distinct definition, got %d", len(vs))
	}
}

func TestCheckRule51_LocalRefComponentParamNotDuplicated(t *testing.T) {
	// An operation using a local ref to an undocumented component parameter
	// yields one finding, at the components.parameters entry.
	component := paramRef("page", "query", "")
	local := &openapi3.ParameterRef{Ref: "#/components/parameters/page", Value: component.Value}
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"page": component}},
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{local}, Responses: openapi3.NewResponses()},
	})
	vs := checkRule51("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected exactly 1 violation (at the definition), got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "components.parameters.page") {
		t.Errorf("expected the finding at the component definition, got %q", vs[0].Message)
	}
}

func TestCheckRule51_InlineOperationParamMissingDescription(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Get: &openapi3.Operation{
			Parameters: openapi3.Parameters{paramRef("search", "query", "")},
			Responses:  openapi3.NewResponses(),
		},
	})
	vs := checkRule51("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation for undocumented inline operation parameter, got %d", len(vs))
	}
	if !strings.Contains(vs[0].Message, "GET /api/items") {
		t.Errorf("expected message to carry the operation label, got %q", vs[0].Message)
	}
}

func TestCheckRule51_InlinePathItemParamMissingDescription(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items/{itemId}", &openapi3.PathItem{
		Parameters: openapi3.Parameters{paramRef("itemId", "path", "")},
		Get:        &openapi3.Operation{Responses: openapi3.NewResponses()},
	})
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 1 {
		t.Fatalf("expected 1 violation for undocumented path-item parameter, got %d", len(vs))
	}
}

func TestCheckRule51_RefdInlineParamSkipped(t *testing.T) {
	// A local ref to a documented components.parameters entry of the same file:
	// the definition is checked once, and the use adds nothing.
	component := paramRef("page", "query", "Page number.")
	ref := &openapi3.ParameterRef{Ref: "#/components/parameters/page", Value: component.Value}
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"page": component}},
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{ref}, Responses: openapi3.NewResponses()},
	})
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Errorf("expected 0 violations for $ref'd inline parameter, got %d", len(vs))
	}
}

func TestCheckRule51_LocalRefOutsideComponentsIsChecked(t *testing.T) {
	// A fragment-only ref whose target is not one of this file's
	// components.parameters (e.g. carried in from an external path item) is
	// checked through its resolved value rather than skipped.
	ref := paramRef("page", "query", "")
	ref.Ref = "#/components/parameters/page"
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	doc.Paths.Set("/api/items", &openapi3.PathItem{
		Get: &openapi3.Operation{Parameters: openapi3.Parameters{ref}, Responses: openapi3.NewResponses()},
	})
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 1 {
		t.Fatalf("expected 1 violation for a local ref with no matching component, got %d", len(vs))
	}
}

func TestCheckRule51_CookieParamExcluded(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"session": paramRef("session", "cookie", "")}},
	}
	if vs := checkRule51("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Errorf("expected cookie parameters to be out of scope, got %d violations", len(vs))
	}
}

func TestCheckRule51_StrictIsBlocking(t *testing.T) {
	doc := &openapi3.T{
		OpenAPI:    "3.0.0",
		Info:       &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:      openapi3.NewPaths(),
		Components: &openapi3.Components{Parameters: openapi3.ParametersMap{"tokenId": paramRef("tokenId", "path", "")}},
	}
	vs := checkRule51("api.yml", doc, AuditOptions{Strict: true})
	if len(vs) != 1 || vs[0].Severity != SeverityBlocking {
		t.Fatalf("expected 1 blocking violation in strict mode, got %d", len(vs))
	}
}

func TestCheckRule51_NilDoc(t *testing.T) {
	if vs := checkRule51("api.yml", nil, AuditOptions{}); len(vs) != 0 {
		t.Errorf("expected 0 violations for nil doc, got %d", len(vs))
	}
}

// Rule 23's 404 requirement yields to x-not-found-status for an operation that
// answers an unknown resource with a uniform refusal instead (the support case
// status read and package upload answer 403 so a caller cannot learn whether a
// case exists).
func TestCheckRule23_NotFoundStatus(t *testing.T) {
	findings := func(doc *openapi3.T, path string) []string {
		var out []string
		for _, v := range checkRule23(supportSpecPath, doc, AuditOptions{}) {
			if strings.Contains(v.Message, " "+path+" ") {
				out = append(out, v.Message)
			}
		}
		return out
	}
	const statusPath = "/api/support/cases/{caseId}"

	doc := loadSpec(t, supportSpecPath)
	if got := findings(doc, statusPath); len(got) != 0 {
		t.Errorf("status read declares x-not-found-status 403 and a 403; got %v", got)
	}

	op := doc.Paths.Value(statusPath).Get
	op.Responses.Delete("403")
	want := "GET /api/support/cases/{caseId} — x-not-found-status names `403`, which is not a declared response."
	if got := findings(doc, statusPath); len(got) != 1 || got[0] != want {
		t.Errorf("with its 403 removed, got %v, want [%s]", got, want)
	}

	doc = loadSpec(t, supportSpecPath)
	op = doc.Paths.Value(statusPath).Get
	delete(op.Extensions, "x-not-found-status")
	want = "GET /api/support/cases/{caseId} — missing `404` (Not Found) response."
	if got := findings(doc, statusPath); len(got) != 1 || got[0] != want {
		t.Errorf("without the extension, got %v, want [%s]", got, want)
	}

	op.Extensions["x-not-found-status"] = "forbidden"
	if got := findings(doc, statusPath); len(got) != 1 || got[0] != want {
		t.Errorf("with a value that is not a status code, got %v, want [%s]", got, want)
	}

	// The status read declares a 200; naming it must not stand in for the 404.
	op.Extensions["x-not-found-status"] = "200"
	if got := findings(doc, statusPath); len(got) != 1 || got[0] != want {
		t.Errorf("with a success code named, got %v, want [%s]", got, want)
	}

	doc = loadSpec(t, supportSpecPath)
	op = doc.Paths.Value(statusPath).Get
	op.Responses.Delete("403")
	op.Responses.Set("404", op.Responses.Value("500"))
	want = "GET /api/support/cases/{caseId} — x-not-found-status names `403`, which is not a declared response."
	if got := findings(doc, statusPath); len(got) != 1 || got[0] != want {
		t.Errorf("with a 404 declared and the named 403 removed, got %v, want [%s]", got, want)
	}
}

// ---------------------------------------------------------------------------
// Rule 54: 4xx/5xx responses must use MeshkitError
// ---------------------------------------------------------------------------

// rule54Doc builds a spec with one GET operation that has a single response.
func rule54Doc(code string, resp *openapi3.ResponseRef) *openapi3.T {
	doc := &openapi3.T{
		OpenAPI: "3.0.0",
		Info:    &openapi3.Info{Title: "Test", Version: "v1"},
		Paths:   openapi3.NewPaths(),
	}
	responses := openapi3.NewResponses()
	responses.Set(code, resp)
	doc.Paths.Set("/api/test", &openapi3.PathItem{
		Get: &openapi3.Operation{Responses: responses},
	})
	return doc
}

// rule54Response builds a response with one body schema.
func rule54Response(ref string, schema *openapi3.SchemaRef) *openapi3.ResponseRef {
	desc := "Error"
	return &openapi3.ResponseRef{
		Ref: ref,
		Value: &openapi3.Response{
			Description: &desc,
			Content: openapi3.Content{
				"application/json": &openapi3.MediaType{Schema: schema},
			},
		},
	}
}

func TestCheckRule54_PlainErrorFlagged(t *testing.T) {
	plain := &openapi3.SchemaRef{Value: openapi3.NewStringSchema()}
	doc := rule54Doc("404", rule54Response("", plain))

	vs := checkRule54("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation, got %d", len(vs))
	}
	if vs[0].RuleNumber != 54 {
		t.Errorf("expected rule number 54, got %d", vs[0].RuleNumber)
	}
}

func TestCheckRule54_SharedMeshkitErrorResponseOK(t *testing.T) {
	body := &openapi3.SchemaRef{Ref: "../../v1beta2/core/api.yml#/components/schemas/MeshkitError"}
	ref := "../core/api.yml#/components/responses/MeshkitError404"
	doc := rule54Doc("404", rule54Response(ref, body))

	if vs := checkRule54("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Fatalf("expected 0 violations, got %d", len(vs))
	}
}

func TestCheckRule54_MeshkitErrorRefNameWithPlainBodyFlagged(t *testing.T) {
	plain := &openapi3.SchemaRef{Value: openapi3.NewStringSchema()}
	ref := "../core/api.yml#/components/responses/MeshkitError404"
	doc := rule54Doc("404", rule54Response(ref, plain))

	vs := checkRule54("api.yml", doc, AuditOptions{})
	if len(vs) != 1 {
		t.Fatalf("expected 1 violation, got %d", len(vs))
	}
	if vs[0].RuleNumber != 54 {
		t.Errorf("expected rule number 54, got %d", vs[0].RuleNumber)
	}
}

func TestCheckRule54_MeshkitErrorBodyOK(t *testing.T) {
	body := &openapi3.SchemaRef{Ref: "#/components/schemas/MeshkitError"}
	doc := rule54Doc("404", rule54Response("#/components/responses/404", body))

	if vs := checkRule54("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Fatalf("expected 0 violations, got %d", len(vs))
	}
}

func TestCheckRule54_SchemaExtendingMeshkitErrorOK(t *testing.T) {
	extended := &openapi3.SchemaRef{Value: &openapi3.Schema{
		AllOf: openapi3.SchemaRefs{{Ref: "../core/api.yml#/components/schemas/MeshkitError"}},
	}}
	doc := rule54Doc("409", rule54Response("", extended))

	if vs := checkRule54("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Fatalf("expected 0 violations, got %d", len(vs))
	}
}

func TestCheckRule54_SuccessResponseIgnored(t *testing.T) {
	plain := &openapi3.SchemaRef{Value: openapi3.NewStringSchema()}
	doc := rule54Doc("200", rule54Response("", plain))

	if vs := checkRule54("api.yml", doc, AuditOptions{}); len(vs) != 0 {
		t.Fatalf("expected 0 violations, got %d", len(vs))
	}
}
