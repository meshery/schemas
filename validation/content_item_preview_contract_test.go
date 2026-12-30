package validation

import (
	"strings"
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

// Activity Preview shapes live as components of the existing content_item
// construct (decided 7 Dec 2026). They are computed API shapes, never stored,
// and add no endpoint. ContentItemPreview is the Rendition of one content item
// for one destination; ContentItemLinkPreview is the unfurl result of one link.

const contentItemPreviewSpec = "schemas/constructs/v1beta3/content_item/api.yml"

func TestContentItemPreviewComponentsDeclared(t *testing.T) {
	doc := loadSpec(t, contentItemPreviewSpec)
	previewRefs := map[string]bool{}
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
		previewRefs["#/components/schemas/"+name] = true
	}

	raw, err := doc.MarshalJSON()
	if err != nil {
		t.Fatalf("marshal spec: %v", err)
	}
	root := decodeExample(t, string(raw))
	followed := map[string]bool{}
	var walk func(path string, node any)
	walk = func(path string, node any) {
		switch value := node.(type) {
		case []any:
			for _, child := range value {
				walk(path, child)
			}
		case map[string]any:
			if ref, ok := value["$ref"].(string); ok && !followed[ref] {
				followed[ref] = true
				if previewRefs[ref] {
					t.Errorf("preview shapes add no Cloud endpoint, but %s reaches %s", path, ref)
				}
				if pointer, local := strings.CutPrefix(ref, "#/"); local {
					target := any(root)
					for _, key := range strings.Split(pointer, "/") {
						object, _ := target.(map[string]any)
						target = object[key]
					}
					walk(path, target)
				}
			}
			for _, child := range value {
				walk(path, child)
			}
		}
	}
	paths, _ := root["paths"].(map[string]any)
	if len(paths) == 0 {
		t.Fatal("spec declares no paths to check")
	}
	for path, item := range paths {
		walk(path, item)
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
