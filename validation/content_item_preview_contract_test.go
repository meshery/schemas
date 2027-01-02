package validation

import (
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
	"gopkg.in/yaml.v3"
)

// Activity Preview shapes live as components of the existing content_item
// construct (decided 7 Dec 2026). They are computed API shapes, never stored,
// and add no endpoint. ContentItemPreview is the Rendition of one content item
// for one destination; ContentItemLinkPreview is the unfurl result of one link.

const contentItemPreviewSpec = "schemas/constructs/v1beta3/content_item/api.yml"

func TestContentItemPreviewComponentsDeclared(t *testing.T) {
	doc := loadSpec(t, contentItemPreviewSpec)
	var previewNames []string
	for _, name := range []string{
		"ContentItemPreview",
		"ContentItemPreviewResponse",
		"ContentItemPreviewSurface",
		"ContentItemPreviewSegment",
		"ContentItemPreviewMedia",
		"ContentItemPreviewMediaItem",
		"ContentItemPreviewLinkCard",
		"ContentItemPreviewTarget",
		"ContentItemLinkPreview",
		"ContentItemLinkImage",
		"ContentItemLinkCardType",
		"ContentItemPreviewIssue",
		"ContentItemResolvedCard",
	} {
		schemaOf(t, doc, name)
		previewNames = append(previewNames, name)
	}

	raw, err := doc.MarshalJSON()
	if err != nil {
		t.Fatalf("marshal spec: %v", err)
	}
	root := decodeExample(t, string(raw))
	mainPath := filepath.Join(repoRootDir(t), contentItemPreviewSpec)
	for _, violation := range previewEndpointViolations(t, mainPath, root, previewNames) {
		t.Error(violation)
	}

	for _, name := range []string{
		"ContentItemPreview",
		"ContentItemPreviewResponse",
		"ContentItemPreviewSegment",
		"ContentItemPreviewMedia",
		"ContentItemPreviewMediaItem",
		"ContentItemPreviewLinkCard",
		"ContentItemPreviewTarget",
		"ContentItemLinkPreview",
		"ContentItemLinkImage",
		"ContentItemPreviewIssue",
		"ContentItemResolvedCard",
	} {
		schema := schemaOf(t, doc, name)
		if schema.AdditionalProperties.Has == nil || *schema.AdditionalProperties.Has {
			t.Errorf("%s must be a closed object (additionalProperties: false)", name)
		}
	}
}

// previewEndpointViolations walks every path in the spec at mainPath and
// reports each preview component reachable from an endpoint. It follows
// external $refs (for example ./content_item.yaml, or a fragment into another
// file) as well as local ones, resolving each relative to the file that
// declares it, so a preview reference hidden inside an externally referenced
// body is caught too. A ref that cannot be resolved fails the test rather
// than passing the guard unchecked.
func previewEndpointViolations(t *testing.T, mainPath string, root map[string]any, previewNames []string) []string {
	t.Helper()
	preview := map[string]bool{}
	for _, name := range previewNames {
		preview["/components/schemas/"+name] = true
	}
	w := &previewRefWalker{
		t:        t,
		mainPath: filepath.Clean(mainPath),
		preview:  preview,
		docs:     map[string]any{filepath.Clean(mainPath): root},
		followed: map[string]bool{},
	}
	paths, _ := root["paths"].(map[string]any)
	if len(paths) == 0 {
		t.Fatal("spec declares no paths to check")
	}
	for path, item := range paths {
		w.walk(path, w.mainPath, item)
	}
	return w.violations
}

type previewRefWalker struct {
	t          *testing.T
	mainPath   string
	preview    map[string]bool
	docs       map[string]any
	followed   map[string]bool
	violations []string
}

func (w *previewRefWalker) walk(path, docPath string, node any) {
	switch value := node.(type) {
	case []any:
		for _, child := range value {
			w.walk(path, docPath, child)
		}
	case map[string]any:
		if ref, ok := value["$ref"].(string); ok {
			w.follow(path, docPath, ref)
		}
		for _, child := range value {
			w.walk(path, docPath, child)
		}
	}
}

func (w *previewRefWalker) follow(path, docPath, ref string) {
	file, fragment, _ := strings.Cut(ref, "#")
	targetPath := docPath
	if file != "" {
		if strings.Contains(file, "://") {
			w.t.Errorf("preview endpoint guard cannot follow remote $ref %q from %s", ref, docPath)
			return
		}
		targetPath = filepath.Clean(filepath.Join(filepath.Dir(docPath), filepath.FromSlash(file)))
	}
	key := targetPath + "#" + fragment
	if w.followed[key] {
		return
	}
	w.followed[key] = true
	if targetPath == w.mainPath && w.preview[fragment] {
		w.violations = append(w.violations, fmt.Sprintf(
			"preview shapes add no Cloud endpoint, but %s reaches %s (via %s)", path, fragment, ref))
	}
	target := w.document(targetPath)
	if fragment != "" {
		for _, segment := range strings.Split(strings.TrimPrefix(fragment, "/"), "/") {
			segment = strings.ReplaceAll(strings.ReplaceAll(segment, "~1", "/"), "~0", "~")
			switch node := target.(type) {
			case map[string]any:
				next, exists := node[segment]
				if !exists {
					w.t.Errorf("preview endpoint guard cannot resolve $ref %q from %s: no %q", ref, docPath, segment)
					return
				}
				target = next
			case []any:
				index, err := strconv.Atoi(segment)
				if err != nil || index < 0 || index >= len(node) {
					w.t.Errorf("preview endpoint guard cannot resolve $ref %q from %s: no index %q", ref, docPath, segment)
					return
				}
				target = node[index]
			default:
				w.t.Errorf("preview endpoint guard cannot resolve $ref %q from %s: no %q", ref, docPath, segment)
				return
			}
		}
	}
	w.walk(path, targetPath, target)
}

func (w *previewRefWalker) document(path string) any {
	if doc, ok := w.docs[path]; ok {
		return doc
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		w.t.Fatalf("preview endpoint guard cannot read %s: %v", path, err)
	}
	var decoded any
	if err := yaml.Unmarshal(raw, &decoded); err != nil {
		w.t.Fatalf("preview endpoint guard cannot parse %s: %v", path, err)
	}
	doc := normalizeYAMLKeys(decoded)
	w.docs[path] = doc
	return doc
}

// normalizeYAMLKeys rewrites maps with non-string keys (an unquoted 400
// response key, say) into map[string]any so the walker can descend them.
func normalizeYAMLKeys(node any) any {
	switch value := node.(type) {
	case map[string]any:
		for key, child := range value {
			value[key] = normalizeYAMLKeys(child)
		}
		return value
	case map[any]any:
		out := make(map[string]any, len(value))
		for key, child := range value {
			out[fmt.Sprint(key)] = normalizeYAMLKeys(child)
		}
		return out
	case []any:
		for i, child := range value {
			value[i] = normalizeYAMLKeys(child)
		}
		return value
	default:
		return node
	}
}

// The probe for the external-ref gap: a preview reference that sits inside an
// externally referenced body, reached through a second external file, must
// still fail the guard. A walker that only follows local refs reports no
// violation here.
func TestContentItemPreviewWalkerFollowsExternalRefs(t *testing.T) {
	dir := t.TempDir()
	write := func(name, body string) {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(body), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	write("nested.yaml", "type: object\nproperties:\n  preview:\n    $ref: \"./api.yml#/components/schemas/ContentItemPreview\"\n")
	write("external.yaml", "type: object\nproperties:\n  nested:\n    $ref: \"./nested.yaml\"\n")
	write("clean.yaml", "type: object\nproperties:\n  name:\n    type: string\n")
	write("array.yaml", "allOf:\n  - $ref: \"./api.yml#/components/schemas/ContentItemPreview\"\n  - type: object\n")

	root := map[string]any{"components": map[string]any{"schemas": map[string]any{
		"ContentItemPreview": map[string]any{"type": "object"},
	}}, "paths": map[string]any{
		"/probe": map[string]any{"get": map[string]any{
			"responses": map[string]any{"200": map[string]any{
				"content": map[string]any{"application/json": map[string]any{
					"schema": map[string]any{"$ref": "./external.yaml"},
				}},
			}},
		}},
	}}
	violations := previewEndpointViolations(t, filepath.Join(dir, "api.yml"), root, []string{"ContentItemPreview"})
	if len(violations) != 1 || !strings.Contains(violations[0], "/probe") ||
		!strings.Contains(violations[0], "ContentItemPreview") {
		t.Errorf("external preview ref not caught: %v", violations)
	}

	clean := map[string]any{"paths": map[string]any{
		"/clean": map[string]any{"get": map[string]any{
			"responses": map[string]any{"200": map[string]any{
				"content": map[string]any{"application/json": map[string]any{
					"schema": map[string]any{"$ref": "./clean.yaml"},
				}},
			}},
		}},
	}}
	if violations := previewEndpointViolations(t, filepath.Join(dir, "api.yml"), clean, []string{"ContentItemPreview"}); len(violations) != 0 {
		t.Errorf("clean external ref flagged: %v", violations)
	}

	// A fragment into an array element (./array.yaml#/allOf/0) is a valid
	// ref and must resolve, not fail the guard as unresolvable.
	viaArray := map[string]any{"paths": map[string]any{
		"/array": map[string]any{"get": map[string]any{
			"responses": map[string]any{"200": map[string]any{
				"content": map[string]any{"application/json": map[string]any{
					"schema": map[string]any{"$ref": "./array.yaml#/allOf/1"},
				}},
			}},
		}},
	}}
	if violations := previewEndpointViolations(t, filepath.Join(dir, "api.yml"), viaArray, []string{"ContentItemPreview"}); len(violations) != 0 {
		t.Errorf("clean array-element ref flagged: %v", violations)
	}
	viaArrayPreview := map[string]any{"components": map[string]any{"schemas": map[string]any{
		"ContentItemPreview": map[string]any{"type": "object"},
	}}, "paths": map[string]any{
		"/array": map[string]any{"get": map[string]any{
			"responses": map[string]any{"200": map[string]any{
				"content": map[string]any{"application/json": map[string]any{
					"schema": map[string]any{"$ref": "./array.yaml#/allOf/0"},
				}},
			}},
		}},
	}}
	if violations := previewEndpointViolations(t, filepath.Join(dir, "api.yml"), viaArrayPreview, []string{"ContentItemPreview"}); len(violations) != 1 {
		t.Errorf("preview ref via array element not caught: %v", violations)
	}
}

func TestContentItemPreviewExamples(t *testing.T) {
	doc := loadSpec(t, contentItemPreviewSpec)
	opts := []openapi3.SchemaValidationOption{openapi3.EnableJSONSchema2020()}

	preview := schemaOf(t, doc, "ContentItemPreview")
	validPreview := `{"platform":"x","surface":"post","profile":"sarah","segments":[{"index":0,"text":"Hello"},{"index":1,"text":"world"}],"title":null,"foldOffset":280,"textLimit":280,"media":{"kind":"none","url":null},"linkCard":{"appears":false,"url":null,"card":null}}`
	if err := preview.VisitJSON(decodeExample(t, validPreview), opts...); err != nil {
		t.Errorf("valid ContentItemPreview refused: %v", err)
	}
	for name, broken := range map[string]string{
		"unknown surface":  `{"platform":"x","surface":"story","segments":[],"media":{"kind":"none"},"linkCard":{"appears":false}}`,
		"unknown platform": `{"platform":"myspace","surface":"post","segments":[],"media":{"kind":"none"},"linkCard":{"appears":false}}`,
		"missing linkCard": `{"platform":"x","surface":"post","segments":[],"media":{"kind":"none"}}`,
		"unknown field":    `{"platform":"x","surface":"post","segments":[],"media":{"kind":"none"},"linkCard":{"appears":false},"theme":"dark"}`,
		"negative fold":    `{"platform":"x","surface":"post","segments":[],"foldOffset":-1,"media":{"kind":"none"},"linkCard":{"appears":false}}`,
	} {
		if err := preview.VisitJSON(decodeExample(t, broken), opts...); err == nil {
			t.Errorf("ContentItemPreview accepted %s: %s", name, broken)
		}
	}

	assetPreview := `{"platform":"x","surface":"post","segments":[],"media":{"kind":"image","url":null,"items":[{"kind":"image","assetId":"0f8fad5b-d9cb-469f-a165-70867728950e"},{"kind":"video","assetId":"7c9e6679-7425-40de-944b-e07fc1f90ae7","url":null}]},"linkCard":{"appears":false}}`
	if err := preview.VisitJSON(decodeExample(t, assetPreview), opts...); err != nil {
		t.Errorf("ContentItemPreview refused two media assets: %v", err)
	}
	unknownPreview := `{"platform":"x","surface":"post","segments":[],"media":{"kind":"unknown","url":null,"items":[{"kind":"unknown","assetId":"0f8fad5b-d9cb-469f-a165-70867728950e"}]},"linkCard":{"appears":false}}`
	if err := preview.VisitJSON(decodeExample(t, unknownPreview), opts...); err != nil {
		t.Errorf("ContentItemPreview refused media of unknown kind: %v", err)
	}

	response := schemaOf(t, doc, "ContentItemPreviewResponse")
	if err := response.VisitJSON(map[string]any{"renditions": []any{decodeExample(t, validPreview)}}, opts...); err != nil {
		t.Errorf("valid ContentItemPreviewResponse refused: %v", err)
	}

	link := schemaOf(t, doc, "ContentItemLinkPreview")
	validLink := `{"url":"https://example.com/post","finalUrl":"https://example.com/post","title":"A post","description":"About the post","domain":"example.com","cardType":"summary_large_image","image":{"url":"https://example.com/card.png","width":1200,"height":630,"contentType":"image/png","bytes":48213},"usedFallbacks":[],"issues":[{"code":"wrong_ratio","severity":"warning","platforms":["linkedin"]}],"cards":[{"platform":"x","cardType":"summary_large_image","title":"A post","truncated":false}]}`
	if err := link.VisitJSON(decodeExample(t, validLink), opts...); err != nil {
		t.Errorf("valid ContentItemLinkPreview refused: %v", err)
	}
	nullRefs := `{"url":"https://example.com/post","cardType":null,"image":null,"cards":[{"platform":"x","cardType":"none","image":null}]}`
	if err := link.VisitJSON(decodeExample(t, nullRefs), opts...); err != nil {
		t.Errorf("ContentItemLinkPreview refused null optional refs: %v", err)
	}

	for name, broken := range map[string]string{
		"missing url":        `{"title":"A post"}`,
		"unknown card type":  `{"url":"https://example.com/post","cardType":"banner"}`,
		"unknown issue code": `{"url":"https://example.com/post","issues":[{"code":"ugly","severity":"warning"}]}`,
		"unknown field":      `{"url":"https://example.com/post","favicon":"x"}`,
	} {
		if err := link.VisitJSON(decodeExample(t, broken), opts...); err == nil {
			t.Errorf("ContentItemLinkPreview accepted %s: %s", name, broken)
		}
	}
}
