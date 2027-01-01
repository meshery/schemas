package validation

import (
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gopkg.in/yaml.v3"
)

func parseTestEntitySchema(t *testing.T, yamlContent string) *entitySchema {
	t.Helper()
	var entity entitySchema
	require.NoError(t, yaml.Unmarshal([]byte(yamlContent), &entity))
	var raw map[string]any
	require.NoError(t, yaml.Unmarshal([]byte(yamlContent), &raw))
	entity.raw = raw
	return &entity
}

func TestCheckRule54ForEntity(t *testing.T) {
	t.Run("accepts core.NullTime", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    type: string
    format: date-time
    nullable: true
    x-go-type: core.NullTime
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		assert.Empty(t, vs)
	})

	t.Run("accepts gorm.DeletedAt with json dash", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    type: string
    format: date-time
    nullable: true
    x-go-type: gorm.DeletedAt
    x-oapi-codegen-extra-tags:
      gorm: "index"
      json: "-"
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		assert.Empty(t, vs)
	})

	t.Run("rejects gorm.DeletedAt without json dash", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    type: string
    format: date-time
    nullable: true
    x-go-type: gorm.DeletedAt
    x-oapi-codegen-extra-tags:
      gorm: "index"
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
		assert.Contains(t, vs[0].Message, `json: "-"`)
	})

	t.Run("accepts core deleted_at $ref", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    $ref: "../../v1alpha1/core/api.yml#/components/schemas/deleted_at"
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		assert.Empty(t, vs)
	})

	t.Run("rejects unannotated nested row.deletedAt", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  row:
    type: object
    properties:
      deletedAt:
        type: string
        format: date-time
        nullable: true
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
		assert.Contains(t, vs[0].Message, "missing x-go-type: core.NullTime")
	})

	t.Run("rejects unannotated deletedAt on new construct", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    type: string
    format: date-time
    nullable: true
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
		assert.Contains(t, vs[0].Message, "missing x-go-type: core.NullTime")
	})

	t.Run("rejects sql.NullTime on new construct", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    type: string
    format: date-time
    nullable: true
    x-go-type: sql.NullTime
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
		assert.Contains(t, vs[0].Message, "sql.NullTime")
	})

	t.Run("rejects SqlNullTime $ref on new construct", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    $ref: "../../v1beta2/core/api.yml#/components/schemas/SqlNullTime"
`)
		vs := checkRule54ForEntity("schemas/constructs/v1beta3/example/example.yaml", entity, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
	})

	t.Run("defers legacy exempted constructs", func(t *testing.T) {
		entity := parseTestEntitySchema(t, `
type: object
properties:
  deletedAt:
    type: string
    format: date-time
    nullable: true
`)
		for _, path := range []string{
			"schemas/constructs/v1beta3/connection/connection.yaml",
			"schemas/constructs/v1beta3/event/event.yaml",
			"schemas/constructs/v1beta3/subscription/subscription.yaml",
		} {
			vs := checkRule54ForEntity(path, entity, AuditOptions{})
			assert.Empty(t, vs, "expected %s to be deferred", path)
		}
	})
}

func TestCheckRule54ForAPI(t *testing.T) {
	makeDoc := func(prop *openapi3.SchemaRef) *openapi3.T {
		return &openapi3.T{
			Components: &openapi3.Components{
				Schemas: openapi3.Schemas{
					"Example": &openapi3.SchemaRef{
						Value: &openapi3.Schema{
							Properties: openapi3.Schemas{
								"deletedAt": prop,
								"createdAt": &openapi3.SchemaRef{
									Value: &openapi3.Schema{Type: &openapi3.Types{"string"}},
								},
							},
						},
					},
				},
			},
		}
	}

	t.Run("accepts *core.NullTime in API schema", func(t *testing.T) {
		doc := makeDoc(&openapi3.SchemaRef{
			Value: &openapi3.Schema{
				Type:       &openapi3.Types{"string"},
				Extensions: map[string]any{"x-go-type": "*core.NullTime"},
			},
		})
		vs := checkRule54ForAPI("schemas/constructs/v1beta3/example/api.yml", doc, AuditOptions{})
		assert.Empty(t, vs)
	})

	t.Run("accepts gorm.DeletedAt with json dash in API schema", func(t *testing.T) {
		doc := makeDoc(&openapi3.SchemaRef{
			Value: &openapi3.Schema{
				Type: &openapi3.Types{"string"},
				Extensions: map[string]any{
					"x-go-type":                 "gorm.DeletedAt",
					"x-oapi-codegen-extra-tags": map[string]any{"json": "-"},
				},
			},
		})
		vs := checkRule54ForAPI("schemas/constructs/v1beta3/example/api.yml", doc, AuditOptions{})
		assert.Empty(t, vs)
	})

	t.Run("rejects gorm.DeletedAt without json dash in API schema", func(t *testing.T) {
		doc := makeDoc(&openapi3.SchemaRef{
			Value: &openapi3.Schema{
				Type:       &openapi3.Types{"string"},
				Extensions: map[string]any{"x-go-type": "gorm.DeletedAt"},
			},
		})
		vs := checkRule54ForAPI("schemas/constructs/v1beta3/example/api.yml", doc, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
	})

	t.Run("rejects unannotated deletedAt in API schema", func(t *testing.T) {
		doc := makeDoc(&openapi3.SchemaRef{
			Value: &openapi3.Schema{
				Type:   &openapi3.Types{"string"},
				Format: "date-time",
			},
		})
		vs := checkRule54ForAPI("schemas/constructs/v1beta3/example/api.yml", doc, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
	})

	t.Run("rejects unannotated local NullTime ref in API schema", func(t *testing.T) {
		doc := makeDoc(&openapi3.SchemaRef{
			Ref: "#/components/schemas/NullTime",
			Value: &openapi3.Schema{
				Type:   &openapi3.Types{"string"},
				Format: "date-time",
			},
		})
		vs := checkRule54ForAPI("schemas/constructs/v1beta3/example/api.yml", doc, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
	})

	t.Run("rejects unannotated deletedAt inside allOf composition", func(t *testing.T) {
		doc := &openapi3.T{
			Components: &openapi3.Components{
				Schemas: openapi3.Schemas{
					"ComposedExample": &openapi3.SchemaRef{
						Value: &openapi3.Schema{
							AllOf: openapi3.SchemaRefs{
								{
									Value: &openapi3.Schema{
										Type: &openapi3.Types{"object"},
										Properties: openapi3.Schemas{
											"deletedAt": {
												Value: &openapi3.Schema{
													Type:   &openapi3.Types{"string"},
													Format: "date-time",
												},
											},
										},
									},
								},
							},
						},
					},
				},
			},
		}
		vs := checkRule54ForAPI("schemas/constructs/v1beta3/example/api.yml", doc, AuditOptions{})
		require.Len(t, vs, 1)
		assert.Equal(t, SeverityBlocking, vs[0].Severity)
		assert.Equal(t, 54, vs[0].RuleNumber)
	})

	t.Run("defers legacy API schemas", func(t *testing.T) {
		doc := makeDoc(&openapi3.SchemaRef{
			Value: &openapi3.Schema{
				Type:       &openapi3.Types{"string"},
				Extensions: map[string]any{"x-go-type": "sql.NullTime"},
			},
		})
		for _, path := range []string{
			"schemas/constructs/v1beta2/organization/api.yml",
			"schemas/constructs/v1beta1/subscription/api.yml",
		} {
			vs := checkRule54ForAPI(path, doc, AuditOptions{})
			assert.Empty(t, vs, "expected %s to be deferred", path)
		}
	})
}
