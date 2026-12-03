package validation

import (
	"encoding/json"
	"path/filepath"
	"strings"
	"testing"
)

// A desktop install reports the Chrome profiles its user registered and
// enabled (reportDesktopChromeProfileMappings) and a hosted MCP tool answers
// "where are Chrome profiles mapped?" (getChromeProfileMappings). Neither
// shape may carry a cookie, a token, a credential or a Google account email.
const chromeProfileMappingSpec = "schemas/constructs/v1beta3/connection/api.yml"

func TestChromeProfileMappingOperations(t *testing.T) {
	root := repoRootDir(t)
	doc := loadOpenAPIDocument(t, filepath.Join(root, chromeProfileMappingSpec))

	put := mustLookup(t, doc, "paths", "/api/integrations/connections/desktop/{installationId}/chrome-profile-mappings", "put")
	if got := mustValue(put, "operationId"); got != "reportDesktopChromeProfileMappings" {
		t.Errorf("report operationId = %v", got)
	}
	if _, ok := mappingValue(put, "x-mcp"); ok {
		t.Error("reportDesktopChromeProfileMappings writes; it must never carry x-mcp")
	}
	for _, code := range []string{"200", "400", "401", "403", "404", "429", "500"} {
		if _, ok := mappingValue(mustLookup(t, put, "responses"), code); !ok {
			t.Errorf("reportDesktopChromeProfileMappings must document a %s response", code)
		}
	}

	get := mustLookup(t, doc, "paths", "/api/integrations/chrome-profile-mappings", "get")
	if got := mustValue(get, "operationId"); got != "getChromeProfileMappings" {
		t.Errorf("read operationId = %v", got)
	}
	mcp := mustLookup(t, get, "x-mcp")
	if got := mustValue(mcp, "scope"); got != "connections:read" {
		t.Errorf("getChromeProfileMappings scope = %v, want connections:read", got)
	}
	for _, code := range []string{"400", "401", "403", "404", "409", "500"} {
		if _, ok := mappingValue(mustLookup(t, get, "responses"), code); !ok {
			t.Errorf("getChromeProfileMappings must document a %s response", code)
		}
	}
	// The only filters are the install and its owner; a filter narrows, and
	// tenancy is Cloud's.
	allowed := map[string]bool{"installationId": true, "ownerUserId": true}
	params, _ := mustValue(get, "parameters").([]any)
	seen := map[string]bool{}
	for _, p := range params {
		if ref, ok := mappingValue(p, "$ref"); ok {
			r := ref.(string)
			if !strings.HasSuffix(r, "/currentOrgId") && !strings.HasSuffix(r, "/page") && !strings.HasSuffix(r, "/pageSize") {
				t.Errorf("getChromeProfileMappings takes an unexpected parameter %v", ref)
			}
			continue
		}
		if name, ok := mappingValue(p, "name"); ok {
			seen[name.(string)] = true
			if !allowed[name.(string)] {
				t.Errorf("getChromeProfileMappings must not take %q", name)
			}
		}
	}
	for name := range allowed {
		if !seen[name] {
			t.Errorf("getChromeProfileMappings must take the %q filter", name)
		}
	}

	meta := mustLookup(t, doc, "components", "schemas", "DesktopConnectionMetadata", "properties")
	for _, name := range []string{"chromeProfileMappings", "chromeProfileMappingsReportedAt"} {
		if _, ok := mappingValue(meta, name); !ok {
			t.Errorf("DesktopConnectionMetadata must define %q", name)
		}
	}
	session := mustLookup(t, doc, "components", "schemas", "PlatformSession", "properties")
	if _, ok := mappingValue(session, "mapping"); !ok {
		t.Error("PlatformSession must define mapping")
	}
}

var chromeProfileMappingShapes = []string{
	"ChromeProfileMappingAppProfile", "ChromeProfileMappingChromeProfile", "ChromeProfileMappingScope",
	"ChromeProfileMapping", "ChromeProfileMappingsReport", "DesktopChromeProfileMappings",
	"ChromeProfileMappingRef", "ChromeProfileMappingInstall", "ChromeProfileMappingInstallPage",
}

func TestChromeProfileMappingShapesCarryNoSecrets(t *testing.T) {
	doc := loadSpec(t, chromeProfileMappingSpec)
	for _, name := range chromeProfileMappingShapes {
		schema := schemaOf(t, doc, name)
		if schema.AdditionalProperties.Has == nil || *schema.AdditionalProperties.Has {
			t.Errorf("%s must set additionalProperties: false so an unnamed key is refused", name)
		}
		for prop := range schema.Properties {
			for _, bad := range platformSessionSecretKeys {
				if strings.Contains(strings.ToLower(prop), bad) {
					t.Errorf("%s defines %q, which could carry a secret or a Google account email", name, prop)
				}
			}
		}
	}
}

func TestChromeProfileDirectoryPattern(t *testing.T) {
	doc := loadSpec(t, chromeProfileMappingSpec)
	dir := schemaOf(t, doc, "ChromeProfileDirectory")
	for _, ok := range []string{"Default", "Profile 3", "Profile 1", ".hidden", "..x", "a.b", "a."} {
		if err := dir.VisitJSON(ok); err != nil {
			t.Errorf("directory %q must validate: %v", ok, err)
		}
	}
	for _, bad := range []string{"", "a/b", `a\b`, "/Users/x", `C:\Users\x`, ".", ".."} {
		if err := dir.VisitJSON(bad); err == nil {
			t.Errorf("directory %q validated; it must be refused", bad)
		}
	}
}

func TestChromeProfileMappingSamplesValidate(t *testing.T) {
	doc := loadSpec(t, chromeProfileMappingSpec)
	var report, page, session map[string]any
	if err := json.Unmarshal([]byte(`{
	  "mappings": [
	    {
	      "appProfile": {"id": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "name": "brand"},
	      "chromeProfile": {"directory": "Profile 3", "displayName": "Brand"},
	      "mappedFor": {"isDefault": false, "platforms": ["x", "linkedin"]},
	      "mappedAt": "2026-11-21T15:00:00Z",
	      "updatedAt": "2026-11-21T15:00:00Z"
	    },
	    {
	      "appProfile": {"id": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "name": "brand"},
	      "chromeProfile": {"directory": "Default"},
	      "mappedFor": {"isDefault": true}
	    }
	  ]
	}`), &report); err != nil {
		t.Fatal(err)
	}
	if err := schemaOf(t, doc, "ChromeProfileMappingsReport").VisitJSON(report); err != nil {
		t.Errorf("sample report does not validate: %v", err)
	}
	if err := schemaOf(t, doc, "ChromeProfileMappingsReport").VisitJSON(map[string]any{"mappings": []any{}}); err != nil {
		t.Errorf("an empty report clears and must validate: %v", err)
	}
	if err := json.Unmarshal([]byte(`{
	  "installs": [
	    {
	      "connectionId": "0b9c1f7e-3d4a-4e8b-a6c2-5f7d8e9a1b23",
	      "installationId": "3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
	      "ownerUserId": "7a2b3c4d-5e6f-4a8b-9c0d-1e2f3a4b5c6d",
	      "organizationId": "9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a",
	      "hostname": "MacBook-Air.local",
	      "os": "macos",
	      "status": "connected",
	      "lastSeenAt": "2026-11-21T15:01:10Z",
	      "reportState": "reported",
	      "reportedAt": "2026-11-21T15:00:02Z",
	      "mappings": [{
	        "appProfile": {"id": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "name": "brand"},
	        "chromeProfile": {"directory": "Profile 3", "displayName": "Brand"},
	        "mappedFor": {"isDefault": false, "platforms": ["x"]}
	      }]
	    },
	    {
	      "connectionId": "1b9c1f7e-3d4a-4e8b-a6c2-5f7d8e9a1b23",
	      "installationId": "4f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
	      "ownerUserId": "7a2b3c4d-5e6f-4a8b-9c0d-1e2f3a4b5c6d",
	      "organizationId": "9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a",
	      "status": "disconnected",
	      "reportState": "not_reported",
	      "mappings": []
	    }
	  ],
	  "totalCount": 2, "page": 0, "pageSize": 10
	}`), &page); err != nil {
		t.Fatal(err)
	}
	if err := schemaOf(t, doc, "ChromeProfileMappingInstallPage").VisitJSON(page); err != nil {
		t.Errorf("sample answer does not validate: %v", err)
	}
	if err := json.Unmarshal([]byte(`{
	  "platform": "x", "handle": "brand_ai", "state": "signed_in",
	  "lastVerifiedAt": "2026-11-21T15:00:00Z",
	  "mapping": {"appProfileId": "5c1f0a52-0d3e-4b7a-9a6e-1d2f3a4b5c6d", "directory": "Profile 3"}
	}`), &session); err != nil {
		t.Fatal(err)
	}
	if err := schemaOf(t, doc, "PlatformSession").VisitJSON(session); err != nil {
		t.Errorf("a session that links a mapping does not validate: %v", err)
	}

	validMapping := func() map[string]any {
		return map[string]any{
			"appProfile":    map[string]any{"id": "p1"},
			"chromeProfile": map[string]any{"directory": "Default"},
			"mappedFor":     map[string]any{"isDefault": true},
		}
	}
	mapping := schemaOf(t, doc, "ChromeProfileMapping")
	if err := mapping.VisitJSON(validMapping()); err != nil {
		t.Fatalf("minimal mapping must validate: %v", err)
	}
	for name, mutate := range map[string]func(m map[string]any){
		"extra key":         func(m map[string]any) { m["cookie"] = "x" },
		"google email":      func(m map[string]any) { m["chromeProfile"] = map[string]any{"directory": "Default", "email": "a@b.co"} },
		"email display":     func(m map[string]any) { m["chromeProfile"] = map[string]any{"directory": "Default", "displayName": "a@b.co"} },
		"email app profile": func(m map[string]any) { m["appProfile"] = map[string]any{"id": "p1", "name": "a@b.co"} },
		"path directory":    func(m map[string]any) { m["chromeProfile"] = map[string]any{"directory": "/Users/x"} },
		"missing mappedFor": func(m map[string]any) { delete(m, "mappedFor") },
		"enabled flag":      func(m map[string]any) { m["enabled"] = false },
		"state flag":        func(m map[string]any) { m["state"] = "discovered" },
		"too many platform": func(m map[string]any) {
			ps := make([]any, 33)
			for i := range ps {
				ps[i] = "p" + string(rune('a'+i%26)) + string(rune('a'+i/26))
			}
			m["mappedFor"] = map[string]any{"isDefault": false, "platforms": ps}
		},
		"duplicate platform": func(m map[string]any) {
			m["mappedFor"] = map[string]any{"isDefault": false, "platforms": []any{"x", "x"}}
		},
	} {
		m := validMapping()
		mutate(m)
		if err := mapping.VisitJSON(m); err == nil {
			t.Errorf("a mapping with %s validated; it must be refused", name)
		}
	}
	// The report is bounded.
	many := make([]any, 65)
	for i := range many {
		many[i] = validMapping()
	}
	if err := schemaOf(t, doc, "ChromeProfileMappingsReport").VisitJSON(map[string]any{"mappings": many}); err == nil {
		t.Error("a report of 65 mappings validated; it must be bounded at 64")
	}
	// A stored report is never not_reported.
	if err := schemaOf(t, doc, "DesktopChromeProfileMappings").VisitJSON(map[string]any{
		"installationId": "i", "connectionId": "0b9c1f7e-3d4a-4e8b-a6c2-5f7d8e9a1b23",
		"ownerUserId": "7a2b3c4d-5e6f-4a8b-9c0d-1e2f3a4b5c6d", "organizationId": "9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a",
		"reportState": "not_reported", "reportedAt": "2026-11-21T15:00:02Z", "mappings": []any{},
	}); err == nil {
		t.Error("a stored report with reportState not_reported validated; it must be refused")
	}
}
