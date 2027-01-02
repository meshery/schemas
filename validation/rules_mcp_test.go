package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// Rule 48 fails an operation that carries x-mcp unless a hosted MCP tool can
// be generated from it. Each test below builds a small spec around one
// operation, so a failure case differs from the passing case by one thing.

var testMcpScopes = map[string]bool{"content:read": true, "content:write": true}

// mcpSpec renders a spec with one operation. Each argument replaces a part of
// the passing operation; "" keeps the part as it is in the passing case.
type mcpOp struct {
	method      string
	operationID string
	xmcp        string
	responses   string
	parameters  string
	// components is rendered at the top level as components.schemas, at
	// four spaces per entry; "" renders none.
	components string
}

func passingMcpOp() mcpOp {
	return mcpOp{
		method:      "get",
		operationID: "operationId: listThings",
		xmcp: `x-mcp:
        expose: true
        title: List things
        scope: content:read`,
		responses: `"200":
          description: Things
          content:
            application/json:
              schema:
                type: object`,
		parameters: `parameters:
        - name: X-Current-Orgid
          in: header
          required: false
          schema:
            type: string`,
	}
}

func loadMcpSpec(t *testing.T, op mcpOp) *openapi3.T {
	t.Helper()
	var lines []string
	lines = append(lines, "openapi: 3.0.0", "info:", "  title: Things", "  version: v1beta3", "paths:", "  /api/things:")
	lines = append(lines, "    "+op.method+":", "      x-internal: [\"cloud\"]")
	for _, part := range []string{op.operationID, op.xmcp, op.parameters} {
		if part != "" {
			lines = append(lines, "      "+part)
		}
	}
	lines = append(lines, "      responses:")
	if op.responses != "" {
		lines = append(lines, "        "+op.responses)
	} else {
		lines = append(lines, "        \"204\":", "          description: none")
	}
	if op.components != "" {
		lines = append(lines, "components:", "  schemas:", "    "+op.components)
	}
	loader := openapi3.NewLoader()
	doc, err := loader.LoadFromData([]byte(strings.Join(lines, "\n") + "\n"))
	if err != nil {
		t.Fatalf("load spec: %v\n%s", err, strings.Join(lines, "\n"))
	}
	return doc
}

func lintMcpOp(t *testing.T, op mcpOp) []Violation {
	t.Helper()
	return lintMcpOperations("things/api.yml", loadMcpSpec(t, op), testMcpScopes)
}

func requireMcpViolation(t *testing.T, vs []Violation, want string) {
	t.Helper()
	if len(vs) == 0 {
		t.Fatalf("expected a violation mentioning %q, got none", want)
	}
	for _, v := range vs {
		if v.RuleNumber != 48 || v.Severity != SeverityBlocking {
			t.Errorf("violation must be blocking Rule 48, got rule %d severity %v: %s", v.RuleNumber, v.Severity, v.Message)
		}
		if strings.Contains(v.Message, want) {
			return
		}
	}
	t.Fatalf("no violation mentions %q; got %v", want, vs)
}

func TestRule48_PassingOperation(t *testing.T) {
	if vs := lintMcpOp(t, passingMcpOp()); len(vs) != 0 {
		t.Fatalf("a complete x-mcp operation must pass, got %v", vs)
	}
}

func TestRule48_OperationWithoutXMcpIsIgnored(t *testing.T) {
	op := passingMcpOp()
	op.xmcp, op.operationID, op.parameters, op.responses = "", "", "", ""
	if vs := lintMcpOp(t, op); len(vs) != 0 {
		t.Fatalf("Rule 48 applies only to operations that carry x-mcp, got %v", vs)
	}
}

func TestRule48_MissingOperationID(t *testing.T) {
	op := passingMcpOp()
	op.operationID = ""
	requireMcpViolation(t, lintMcpOp(t, op), "no operationId")
}

func TestRule48_NoSuccessResponseWithJSONSchema(t *testing.T) {
	cases := map[string]string{
		"only a 204": `"204":
          description: Nothing`,
		"a 2xx that is not JSON": `"200":
          description: Text
          content:
            text/plain:
              schema:
                type: string`,
		"a JSON 2xx with no schema": `"200":
          description: No schema
          content:
            application/json: {}`,
		"a JSON schema only on a 4xx": `"400":
          description: Bad
          content:
            application/json:
              schema:
                type: object`,
	}
	for name, responses := range cases {
		t.Run(name, func(t *testing.T) {
			op := passingMcpOp()
			op.responses = responses
			requireMcpViolation(t, lintMcpOp(t, op), "no 2xx response with an application/json schema")
		})
	}
}

func TestRule48_ScopeMapping(t *testing.T) {
	t.Run("scope missing", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true`
		requireMcpViolation(t, lintMcpOp(t, op), "no scope mapping")
	})
	t.Run("scope not defined", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true
        scope: content:admin`
		requireMcpViolation(t, lintMcpOp(t, op), "scope content:admin is not a defined scope")
	})
	t.Run("scope not a string", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true
        scope: 7`
		requireMcpViolation(t, lintMcpOp(t, op), "is not a defined scope")
	})
	t.Run("the message names the operation", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true`
		requireMcpViolation(t, lintMcpOp(t, op), "listThings")
	})
}

func TestRule48_ApproveAndDenyAreNeverTools(t *testing.T) {
	for _, id := range []string{"approveRequest", "denyRequest"} {
		t.Run(id, func(t *testing.T) {
			op := passingMcpOp()
			op.method = "post"
			op.operationID = "operationId: " + id
			requireMcpViolation(t, lintMcpOp(t, op), id+" must not carry x-mcp")
		})
	}
	t.Run("even when exposed false", func(t *testing.T) {
		op := passingMcpOp()
		op.method = "post"
		op.operationID = "operationId: approveRequest"
		op.xmcp = `x-mcp:
        expose: false
        scope: content:write`
		requireMcpViolation(t, lintMcpOp(t, op), "approveRequest must not carry x-mcp")
	})
	t.Run("a sibling mutation is allowed", func(t *testing.T) {
		op := passingMcpOp()
		op.method = "post"
		op.operationID = "operationId: insertThing"
		if vs := lintMcpOp(t, op); len(vs) != 0 {
			t.Fatalf("a POST create is a valid tool, got %v", vs)
		}
	})
}

func TestRule48_DeleteIsNeverATool(t *testing.T) {
	op := passingMcpOp()
	op.method = "delete"
	op.operationID = "operationId: deleteThing"
	requireMcpViolation(t, lintMcpOp(t, op), "DELETE operation must not carry x-mcp")
}

func TestRule48_OrganizationSelector(t *testing.T) {
	t.Run("absent", func(t *testing.T) {
		op := passingMcpOp()
		op.parameters = ""
		requireMcpViolation(t, lintMcpOp(t, op), "X-Current-Orgid")
	})
	t.Run("required", func(t *testing.T) {
		op := passingMcpOp()
		op.parameters = `parameters:
        - name: X-Current-Orgid
          in: header
          required: true
          schema:
            type: string`
		requireMcpViolation(t, lintMcpOp(t, op), "X-Current-Orgid")
	})
	t.Run("a query parameter of the same name does not count", func(t *testing.T) {
		op := passingMcpOp()
		op.parameters = `parameters:
        - name: X-Current-Orgid
          in: query
          schema:
            type: string`
		requireMcpViolation(t, lintMcpOp(t, op), "X-Current-Orgid")
	})
}

// acceptsOptionalHeader must let an operation-level declaration override the
// path-level one, the way OpenAPI does for a parameter with the same name and
// location.
func TestRule48_OrganizationSelectorOverride(t *testing.T) {
	const optionalPathLevel = `  /api/things:
    parameters:
      - name: X-Current-Orgid
        in: header
        required: false
        schema:
          type: string
    get:
      x-internal: ["cloud"]
      operationId: listThings
      responses:
        "204":
          description: none
`
	cases := []struct {
		name string
		spec string
		want bool
	}{
		{
			name: "path-level optional, operation-level required is not optional",
			spec: `  /api/things:
    parameters:
      - name: X-Current-Orgid
        in: header
        required: false
        schema:
          type: string
    get:
      x-internal: ["cloud"]
      operationId: listThings
      parameters:
        - name: X-Current-Orgid
          in: header
          required: true
          schema:
            type: string
      responses:
        "204":
          description: none
`,
			want: false,
		},
		{
			name: "path-level optional only is optional",
			spec: optionalPathLevel,
			want: true,
		},
		{
			name: "operation-level optional is optional",
			spec: `  /api/things:
    get:
      x-internal: ["cloud"]
      operationId: listThings
      parameters:
        - name: X-Current-Orgid
          in: header
          required: false
          schema:
            type: string
      responses:
        "204":
          description: none
`,
			want: true,
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			doc := "openapi: 3.0.0\ninfo:\n  title: Things\n  version: v1beta3\npaths:\n" + tc.spec
			loaded, err := openapi3.NewLoader().LoadFromData([]byte(doc))
			if err != nil {
				t.Fatalf("load spec: %v\n%s", err, doc)
			}
			item := loaded.Paths.Find("/api/things")
			if got := acceptsOptionalHeader(item, item.Get, mcpOrganizationField); got != tc.want {
				t.Errorf("acceptsOptionalHeader = %v, want %v", got, tc.want)
			}
		})
	}
}

func TestRule48_ValueShape(t *testing.T) {
	t.Run("expose missing", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        scope: content:read`
		requireMcpViolation(t, lintMcpOp(t, op), "expose is required")
	})
	t.Run("expose not a boolean", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: "yes"
        scope: content:read`
		requireMcpViolation(t, lintMcpOp(t, op), "expose must be a boolean")
	})
	t.Run("a hand-written read-only flag or an unknown key is refused", func(t *testing.T) {
		for _, key := range []string{"readOnly", "annotations", "outputProjection"} {
			op := passingMcpOp()
			op.xmcp = "x-mcp:\n        expose: true\n        scope: content:read\n        " + key + ": true"
			requireMcpViolation(t, lintMcpOp(t, op), `unknown key "`+key+`"`)
		}
	})
	t.Run("description is allowed", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true
        scope: content:read
        description: "Read-only. Lists things."`
		if v := lintMcpOp(t, op); len(v) != 0 {
			t.Errorf("a Read-only description must pass, got %v", v)
		}
	})
	t.Run("empty description", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true
        scope: content:read
        description: ""`
		requireMcpViolation(t, lintMcpOp(t, op), "description must be a non-empty string")
	})
	// passingMcpOp is a GET; a GET description must start with "Read-only."
	t.Run("description without the Read-only prefix", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true
        scope: content:read
        description: "Lists things."`
		requireMcpViolation(t, lintMcpOp(t, op), "description must start with")
	})
	t.Run("description length counts characters, not bytes", func(t *testing.T) {
		descriptionOp := func(desc string) mcpOp {
			op := passingMcpOp()
			op.xmcp = "x-mcp:\n        expose: true\n        scope: content:read\n        description: \"" + desc + "\""
			return op
		}
		atLimit := "Read-only." + strings.Repeat("é", mcpDescriptionMaxLength-len("Read-only."))
		if vs := lintMcpOp(t, descriptionOp(atLimit)); len(vs) != 0 {
			t.Errorf("a %d-character description must pass, got %v", mcpDescriptionMaxLength, vs)
		}
		requireMcpViolation(t, lintMcpOp(t, descriptionOp(atLimit+"é")), "description must be at most")
	})
	t.Run("a write description needs no Read-only prefix", func(t *testing.T) {
		for _, method := range []string{"post", "put", "patch"} {
			op := passingMcpOp()
			op.method = method
			op.operationID = "operationId: changeThing"
			op.xmcp = `x-mcp:
        expose: true
        scope: content:read
        description: "Changes a thing."`
			if vs := lintMcpOp(t, op); len(vs) != 0 {
				t.Errorf("%s: a write description without the Read-only prefix must pass, got %v", method, vs)
			}
		}
	})
	t.Run("not an object", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp: true`
		requireMcpViolation(t, lintMcpOp(t, op), "the value must be an object")
	})
	t.Run("empty title", func(t *testing.T) {
		op := passingMcpOp()
		op.xmcp = `x-mcp:
        expose: true
        title: ""
        scope: content:read`
		requireMcpViolation(t, lintMcpOp(t, op), "title must be a non-empty string")
	})
}

// writeMcpOp is the passing operation as a write of the given method, with
// extra lines appended to its x-mcp value and, for a POST, the
// Idempotency-Key header when idempotencyKey is set.
func writeMcpOp(method string, idempotencyKey bool, extra ...string) mcpOp {
	op := passingMcpOp()
	op.method = method
	op.operationID = "operationId: changeThing"
	op.xmcp = "x-mcp:\n        expose: true\n        scope: content:write"
	for _, line := range extra {
		op.xmcp += "\n        " + line
	}
	if idempotencyKey {
		op.parameters += `
        - name: Idempotency-Key
          in: header
          required: false
          schema:
            type: string`
	}
	return op
}

// The tool hints default from the method; a written hint is a boolean, never
// sits on a GET (except openWorld), and always differs from the default.
func TestRule48_ToolHints(t *testing.T) {
	passing := map[string]mcpOp{
		"a destructive PUT":                     writeMcpOp("put", false, "destructive: true"),
		"a destructive POST":                    writeMcpOp("post", false, "destructive: true"),
		"an idempotent POST without the header": writeMcpOp("post", false, "idempotent: true"),
		"a POST with the header that is not":    writeMcpOp("post", true, "idempotent: false"),
		"a PUT that is not idempotent":          writeMcpOp("put", false, "idempotent: false"),
		"an open-world POST":                    writeMcpOp("post", false, "openWorld: true"),
		"every hint at once":                    writeMcpOp("post", false, "destructive: true", "idempotent: true", "openWorld: true"),
	}
	for name, op := range passing {
		t.Run(name, func(t *testing.T) {
			if vs := lintMcpOp(t, op); len(vs) != 0 {
				t.Fatalf("must pass, got %v", vs)
			}
		})
	}
	requiredKey := writeMcpOp("post", true, "idempotent: true")
	requiredKey.parameters = strings.Replace(requiredKey.parameters, "name: Idempotency-Key\n          in: header\n          required: false", "name: Idempotency-Key\n          in: header\n          required: true", 1)
	requireMcpViolation(t, lintMcpOp(t, requiredKey), "idempotent: true only repeats the default of a POST")
	if vs := lintMcpOp(t, writeMcpOp("patch", false, "idempotent: true")); len(vs) != 0 {
		t.Errorf("a PATCH is not idempotent by default, so idempotent: true carries information; got %v", vs)
	}
	requireMcpViolation(t, lintMcpOp(t, writeMcpOp("patch", false, "idempotent: false")), "idempotent: false only repeats the default of a PATCH")

	openWorldRead := passingMcpOp()
	openWorldRead.xmcp += "\n        openWorld: true"
	if vs := lintMcpOp(t, openWorldRead); len(vs) != 0 {
		t.Errorf("a GET may reach an open world, got %v", vs)
	}

	failing := []struct {
		name string
		op   mcpOp
		want string
	}{
		{"a hint that is not a boolean", writeMcpOp("put", false, `destructive: "yes"`), "destructive must be a boolean"},
		{"destructive false repeats the default", writeMcpOp("put", false, "destructive: false"), "destructive: false only repeats the default of a PUT"},
		{"idempotent true on a PUT repeats the default", writeMcpOp("put", false, "idempotent: true"), "idempotent: true only repeats the default of a PUT"},
		{"idempotent true on a POST with the header repeats the default", writeMcpOp("post", true, "idempotent: true"), "idempotent: true only repeats the default of a POST"},
		{"idempotent false on a POST without the header repeats the default", writeMcpOp("post", false, "idempotent: false"), "idempotent: false only repeats the default of a POST"},
		{"openWorld false repeats the default", writeMcpOp("post", false, "openWorld: false"), "openWorld: false only repeats the default"},
	}
	for _, tc := range failing {
		t.Run(tc.name, func(t *testing.T) {
			requireMcpViolation(t, lintMcpOp(t, tc.op), tc.want)
		})
	}
	for _, hint := range []string{"destructive: true", "idempotent: false", "idempotent: true"} {
		t.Run("a GET states "+hint, func(t *testing.T) {
			op := passingMcpOp()
			op.xmcp += "\n        " + hint
			requireMcpViolation(t, lintMcpOp(t, op), "a GET must not state")
		})
	}
}

// withHeader appends one header parameter to the operation.
func withHeader(op mcpOp, name string, required bool) mcpOp {
	op.parameters += fmt.Sprintf(`
        - name: %s
          in: header
          required: %t
          schema:
            type: string`, name, required)
	return op
}

// A tool sets only X-Current-Orgid and, on a POST, Idempotency-Key. A PUT may
// also accept an optional If-Match for HTTP clients, which a tool never
// sends. Any other header would be an argument the hosted server cannot
// build.
func TestRule48_HeaderArguments(t *testing.T) {
	passing := map[string]mcpOp{
		"a POST with an optional Idempotency-Key": writeMcpOp("post", true),
		"a PUT with an optional If-Match":         withHeader(writeMcpOp("put", false), "If-Match", false),
	}
	for name, op := range passing {
		t.Run(name, func(t *testing.T) {
			if vs := lintMcpOp(t, op); len(vs) != 0 {
				t.Fatalf("must pass, got %v", vs)
			}
		})
	}
	failing := []struct {
		name string
		op   mcpOp
		want string
	}{
		{"an unknown header on a GET", withHeader(passingMcpOp(), "X-Trace", false), "header X-Trace is not one a tool can send"},
		{"an unknown header on a PUT", withHeader(writeMcpOp("put", false), "Prefer", false), "header Prefer is not one a tool can send"},
		{"Idempotency-Key on a PUT", withHeader(writeMcpOp("put", false), "Idempotency-Key", false), "header Idempotency-Key is a tool argument only on a POST"},
		{"a required Idempotency-Key", withHeader(writeMcpOp("post", false), "Idempotency-Key", true), "header Idempotency-Key must be optional"},
		{"If-Match on a POST", withHeader(writeMcpOp("post", false), "If-Match", false), "header If-Match is accepted only on a PUT"},
		{"If-Match on a GET", withHeader(passingMcpOp(), "If-Match", false), "header If-Match is accepted only on a PUT"},
		{"a required If-Match", withHeader(writeMcpOp("put", false), "If-Match", true), "header If-Match must be optional"},
	}
	for _, tc := range failing {
		t.Run(tc.name, func(t *testing.T) {
			requireMcpViolation(t, lintMcpOp(t, tc.op), tc.want)
		})
	}
}

// outputSchema names a local object schema whose properties the 2xx JSON
// response carries, so the projection only removes fields.
func TestRule48_OutputSchema(t *testing.T) {
	withOutput := func(ref, components, responseSchema string) mcpOp {
		op := passingMcpOp()
		op.xmcp += "\n        outputSchema: \"" + ref + "\""
		op.components = components
		if responseSchema != "" {
			op.responses = `"200":
          description: Things
          content:
            application/json:
              schema:
                ` + responseSchema
		}
		return op
	}
	const full = `$ref: "#/components/schemas/Thing"`
	const thing = `Thing:
      type: object
      properties:
        id:
          type: string
        name:
          type: string
        inviteId:
          type: string
    ThingSummary:
      type: object
      additionalProperties: false
      properties:
        id:
          type: string
        name:
          type: string`

	t.Run("a projection of the response passes", func(t *testing.T) {
		if vs := lintMcpOp(t, withOutput("#/components/schemas/ThingSummary", thing, full)); len(vs) != 0 {
			t.Fatalf("must pass, got %v", vs)
		}
	})
	t.Run("the response schema itself passes", func(t *testing.T) {
		if vs := lintMcpOp(t, withOutput("#/components/schemas/Thing", thing, full)); len(vs) != 0 {
			t.Fatalf("must pass, got %v", vs)
		}
	})
	t.Run("a projection through allOf passes", func(t *testing.T) {
		composed := `allOf:
                  - $ref: "#/components/schemas/Thing"`
		if vs := lintMcpOp(t, withOutput("#/components/schemas/ThingSummary", thing, composed)); len(vs) != 0 {
			t.Fatalf("must pass, got %v", vs)
		}
	})

	failing := []struct {
		name, ref, components, response, want string
	}{
		{"not a local component reference", "./other.yml#/components/schemas/Thing", thing, full, "outputSchema must be a local #/components/schemas/<Name> reference"},
		{"an empty name", "#/components/schemas/", thing, full, "outputSchema must be a local"},
		{"a schema the document does not define", "#/components/schemas/Missing", thing, full, "names no schema of this document"},
		{"a schema that is not an object", "#/components/schemas/Name", thing + "\n    Name:\n      type: string", full, "must be an object schema"},
		{"a property the response does not carry", "#/components/schemas/Wider", thing + "\n    Wider:\n      type: object\n      properties:\n        id:\n          type: string\n        secret:\n          type: string", full, "secret is not in the response"},
		{"a response that is not an object", "#/components/schemas/ThingSummary", thing, "type: array\n                items:\n                  " + full, "needs a 2xx application/json response that is an object"},
		{"a required property the response leaves optional", "#/components/schemas/Stricter", thing + "\n    Stricter:\n      type: object\n      required: [name]\n      properties:\n        name:\n          type: string", full, "name is required in the projection but optional in the response"},
	}
	for _, tc := range failing {
		t.Run(tc.name, func(t *testing.T) {
			requireMcpViolation(t, lintMcpOp(t, withOutput(tc.ref, tc.components, tc.response)), tc.want)
		})
	}
}

// The projection rule holds at every depth: a nested object or an array of
// objects in the projection may only drop the fields the response carries at
// the same path, so an invitation id inside a list item cannot be added back
// by a projection, and a projection that keeps the list item's safe fields
// passes.
func TestRule48_OutputSchemaIsCheckedAtEveryDepth(t *testing.T) {
	const page = `Page:
      type: object
      required: [items]
      properties:
        total:
          type: integer
        items:
          type: array
          items:
            $ref: "#/components/schemas/Row"
        owner:
          type: object
          properties:
            id:
              type: string
            email:
              type: string
    Row:
      type: object
      required: [id]
      properties:
        id:
          type: string
        name:
          type: string
        inviteId:
          type: string`
	op := func(projection string) mcpOp {
		o := passingMcpOp()
		o.xmcp += "\n        outputSchema: \"#/components/schemas/Summary\""
		o.components = page + "\n    Summary:\n" + projection
		o.responses = `"200":
          description: Things
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Page"`
		return o
	}
	const safe = `      type: object
      additionalProperties: false
      required: [items]
      properties:
        items:
          type: array
          items:
            type: object
            additionalProperties: false
            required: [id]
            properties:
              id:
                type: string
              name:
                type: string
        owner:
          type: object
          properties:
            id:
              type: string`
	t.Run("a nested projection of the response passes", func(t *testing.T) {
		if vs := lintMcpOp(t, op(safe)); len(vs) != 0 {
			t.Fatalf("must pass, got %v", vs)
		}
	})
	passing := []struct{ name, projection string }{
		{"a requirement the response guarantees, without declared properties", `      type: object
      properties:
        items:
          type: array
          items:
            type: object
            required: [id]`},
		{"a nested object without properties or requirements", `      type: object
      properties:
        owner:
          type: object`},
	}
	for _, tc := range passing {
		t.Run(tc.name, func(t *testing.T) {
			if vs := lintMcpOp(t, op(tc.projection)); len(vs) != 0 {
				t.Fatalf("must pass, got %v", vs)
			}
		})
	}

	failing := []struct{ name, projection, want string }{
		{"an array item property the response does not carry", `      type: object
      properties:
        items:
          type: array
          items:
            type: object
            properties:
              secret:
                type: string`, "items[].secret is not in the response"},
		{"a nested object property the response does not carry", `      type: object
      properties:
        owner:
          type: object
          properties:
            phone:
              type: string`, "owner.phone is not in the response"},
		{"an array where the response has an object", `      type: object
      properties:
        owner:
          type: array
          items:
            type: string`, "owner is an array in the projection but not in the response"},
		{"a nested required property the response leaves optional", `      type: object
      properties:
        items:
          type: array
          items:
            type: object
            required: [name]
            properties:
              name:
                type: string`, "items[].name is required in the projection but optional in the response"},
		{"a nested requirement without declared properties", `      type: object
      properties:
        owner:
          type: object
          required: [id]`, "owner.id is required in the projection but optional in the response"},
		{"the same requirement inside allOf", `      type: object
      properties:
        owner:
          type: object
          allOf:
            - type: object
              required: [id]`, "owner.id is required in the projection but optional in the response"},
		{"an array item requirement without declared properties", `      type: object
      properties:
        items:
          type: array
          items:
            type: object
            required: [name]`, "items[].name is required in the projection but optional in the response"},
		{"a nested requirement the response does not carry", `      type: object
      properties:
        owner:
          type: object
          required: [ghost]`, "owner.ghost is required in the projection but optional in the response"},
	}
	for _, tc := range failing {
		t.Run(tc.name, func(t *testing.T) {
			requireMcpViolation(t, lintMcpOp(t, op(tc.projection)), tc.want)
		})
	}
}

// The scopes the rule accepts are read from the extension schema, so adding a
// scope there is the only way to define one.
func TestRule48_ScopesComeFromTheExtensionSchema(t *testing.T) {
	scopes, err := loadMcpScopes(repoRootDir(t))
	if err != nil {
		t.Fatalf("load scopes: %v", err)
	}
	want := []string{
		"content:read", "content:write", "schedule:read", "schedule:write", "connections:read", "events:read", "account:read",
		"profiles:read", "profiles:write", "approvals:read", "analytics:read", "controls:write", "platforms:read",
	}
	for _, scope := range want {
		if !scopes[scope] {
			t.Errorf("scope %q is not defined by %s", scope, mcpExtensionSchema)
		}
	}
	if len(scopes) != len(want) {
		t.Errorf("expected the %d generic scopes, got %d: %v", len(want), len(scopes), sortedScopeNames(scopes))
	}
}

// mcpWalkFixture builds a minimal schemas/constructs tree: a good spec, a
// spec that fails to load, and a deprecated spec carrying an x-mcp operation
// that would fail Rule 48 (no scope) if it were checked.
func mcpWalkFixture(t *testing.T) string {
	t.Helper()
	root := t.TempDir()
	write := func(rel, content string) {
		t.Helper()
		path := filepath.Join(root, rel)
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatalf("mkdir %s: %v", path, err)
		}
		if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
			t.Fatalf("write %s: %v", path, err)
		}
	}
	write("schemas/constructs/v1beta3/good/api.yml", `openapi: 3.0.0
info:
  title: Good
  version: v1beta3
paths:
  /api/good:
    get:
      x-internal: ["cloud"]
      operationId: listGood
      responses:
        "200":
          description: Good
          content:
            application/json:
              schema:
                type: object
`)
	write("schemas/constructs/v1beta3/broken/api.yml", `openapi: 3.0.0
info:
  title: Broken
  version: v1beta3
paths:
  /api/broken:
    get: [unclosed
`)
	write("schemas/constructs/v1beta3/old/api.yml", `openapi: 3.0.0
info:
  title: Old
  version: v1beta3
  x-deprecated: true
paths:
  /api/old:
    get:
      x-internal: ["cloud"]
      operationId: oldThing
      x-mcp:
        expose: true
      responses:
        "200":
          description: Old
          content:
            application/json:
              schema:
                type: object
`)
	return root
}

// A spec that fails to load is visited with its load error, not silently
// skipped, while a deprecated spec is still skipped without a word.
func TestWalkBundledConstructDocs_ReportsLoadErrors(t *testing.T) {
	root := mcpWalkFixture(t)
	visited := map[string]bool{}
	var loadErrs []string
	walkBundledConstructDocs(root, func(relPath string, doc *openapi3.T, loadErr error) {
		if loadErr != nil {
			if doc != nil {
				t.Errorf("%s: a failed load must visit with a nil doc", relPath)
			}
			loadErrs = append(loadErrs, relPath)
			return
		}
		visited[relPath] = true
	})
	if len(loadErrs) != 1 || loadErrs[0] != "schemas/constructs/v1beta3/broken/api.yml" {
		t.Fatalf("load errors = %v, want exactly the broken spec", loadErrs)
	}
	if !visited["schemas/constructs/v1beta3/good/api.yml"] {
		t.Errorf("the good spec was not visited: %v", visited)
	}
	if visited["schemas/constructs/v1beta3/old/api.yml"] {
		t.Errorf("a deprecated spec must still be skipped")
	}
}

// auditMcpOperations reports a spec it could not load as a blocking Rule 48
// violation, so the unchecked operations cannot pass silently.
func TestAuditMcpOperations_ReportsLoadErrors(t *testing.T) {
	root := mcpWalkFixture(t)
	var result AuditResult
	auditMcpOperations(AuditOptions{RootDir: root}, map[string]bool{}, &result, nil)
	if len(result.Blocking) != 1 {
		t.Fatalf("blocking violations = %v, want exactly the load failure", result.Blocking)
	}
	v := result.Blocking[0]
	if v.RuleNumber != 48 || v.Severity != SeverityBlocking {
		t.Errorf("violation must be blocking Rule 48, got rule %d severity %v: %s", v.RuleNumber, v.Severity, v.Message)
	}
	if !strings.Contains(v.File, "broken/api.yml") || !strings.Contains(v.Message, "could not be loaded") {
		t.Errorf("violation must name the broken spec and its unchecked operations, got %s %s", v.File, v.Message)
	}
}
