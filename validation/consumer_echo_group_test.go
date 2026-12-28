package validation

import (
	"go/parser"
	"go/token"
	"testing"
)

// A route registered on a group the router file declares itself is audited at
// the path the group serves, without an entry in echoGroupPrefixes: Layer5
// Cloud's `clientKeyAPI := s.e.Group("/api")` routes were reported as served
// one "/api" prefix away from their declared paths before this.
func TestEchoGroupsDeclaredInTheRouterFileApplyTheirPrefix(t *testing.T) {
	const src = `package router

func (s *Server) routes() {
	clientKeyAPI := s.e.Group("/api")
	clientKeyAPI.POST("/diagnostics/failures", h)
	nested := clientKeyAPI.Group("/v2")
	nested.GET("/things", h)
	var dynamic = s.e.Group(prefix)
	dynamic.GET("/dynamic", h)
	authedAPI.GET("/static", h)
}
`
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "server/router/router.go", src, 0)
	if err != nil {
		t.Fatal(err)
	}
	endpoints, err := extractEchoEndpoints(file, fset, "server/router/router.go")
	if err != nil {
		t.Fatal(err)
	}
	got := map[string]bool{}
	for _, ep := range endpoints {
		got[ep.Method+" "+ep.Path] = true
	}
	for _, want := range []string{
		"POST /api/diagnostics/failures",
		"GET /api/v2/things",
		"GET /api/static",
		// A group whose prefix is not a literal stays unknown and unprefixed.
		"GET /dynamic",
	} {
		if !got[want] {
			t.Errorf("missing %s; got %v", want, got)
		}
	}
	if len(got) != 4 {
		t.Errorf("got %d endpoints, want 4: %v", len(got), got)
	}
}
