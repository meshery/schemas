package validation

import (
	"fmt"
	"path/filepath"
	"reflect"
	"regexp"
	"sort"
	"strings"
	"testing"
)

// The scope map (build/oauth-scopes.json) says what each OAuth scope grants: one
// keychain and the permission keys that keychain carries. The sheet that
// build/permissions.csv is generated from can be refreshed, and a refresh that
// changes a keychain name or ID, or a key, would change what a token can do
// without any other check failing. The grants below are written out literally,
// copied from the map and the sheet. To change a grant, change this table in
// the same change.

type oauthScopeKeyPin struct {
	name string
	id   string
}

type oauthScopePin struct {
	keychain   string
	keychainID string
	keys       []oauthScopeKeyPin
}

var oauthScopePins = map[string]oauthScopePin{
	"content:read": {
		keychain:   "Content View",
		keychainID: "8108fb73-4fb2-4b57-87e7-6e18cb540b4b",
		keys: []oauthScopeKeyPin{
			{"CatalogManagementViewContentItems", "5cd87dc9-02c6-44a0-a019-281f7295ad08"},
		},
	},
	"content:write": {
		keychain:   "Content Edit",
		keychainID: "f6f0a84a-29f5-4dd4-ba0c-b9c300429406",
		keys: []oauthScopeKeyPin{
			{"CatalogManagementCreateContentItem", "5fb97ae1-49ed-490c-b17a-377bf5558585"},
			{"CatalogManagementEditContentItem", "06858261-c7eb-464a-a4b7-e29792a7ae54"},
			{"CatalogManagementRetractContentItem", "02e10946-c369-47f5-84dc-50eded927c67"},
		},
	},
	"schedule:read": {
		keychain:   "Schedule View",
		keychainID: "e3d90ac5-2bfa-4e5d-b7e8-356d3a258698",
		keys: []oauthScopeKeyPin{
			{"WorkflowManagementViewSchedules", "9eba0b6a-08d1-42a2-a2fa-dd5fc5aeb542"},
		},
	},
	"schedule:write": {
		keychain:   "Schedule Edit",
		keychainID: "7d41ff30-4224-4724-a944-9f9b9d7bbe68",
		keys: []oauthScopeKeyPin{
			{"WorkflowManagementCreateSchedule", "135c39f9-0a98-4db6-a7cd-42e903ab9d32"},
			{"WorkflowManagementEditSchedule", "6767b9a0-d138-4672-a8ba-26ce6e217c48"},
			{"WorkflowManagementCancelSchedule", "926d8a28-1bb4-475a-aeee-dcf4b22141db"},
		},
	},
	"connections:read": {
		keychain:   "Connection View",
		keychainID: "2c6d7797-aff8-431c-90aa-36971b871e88",
		keys: []oauthScopeKeyPin{
			{"WorkspaceManagementViewConnections", "b35c9ce0-e787-4de6-8560-631007b0b947"},
		},
	},
	"events:read": {
		keychain:   "Event View",
		keychainID: "25b6fbbb-6f83-43f9-a2d6-d5b722113665",
		keys: []oauthScopeKeyPin{
			{"EventsManagementViewEvents", "4fe3e6b9-3363-4e9d-bfd4-9cd5bd168e5a"},
		},
	},
	"account:read": {
		keychain:   "Account View",
		keychainID: "d33444c0-59b2-42e2-9f14-e9ce9ead9206",
		keys: []oauthScopeKeyPin{
			{"AccountManagementViewProfile", "fa7de118-2d08-4b07-b9d7-3e0baead6d04"},
			{"AccountManagementViewPlans", "1907bd7a-5055-4e9b-98f6-7e8b720af887"},
		},
	},
	"profiles:read": {
		keychain:   "Profile View",
		keychainID: "1181c826-4de3-4356-a3d2-80710d73afce",
		keys: []oauthScopeKeyPin{
			{"WorkspaceManagementViewProfiles", "77f8a444-f9ac-4cb5-bb26-832b53addf01"},
			{"WorkspaceManagementViewWorkspace", "bc9379e8-dc18-4655-b53c-c641271c4ba3"},
		},
	},
	"profiles:write": {
		keychain:   "Profile Edit",
		keychainID: "90b3317a-2ab7-4680-944c-2b70fc7c3513",
		keys: []oauthScopeKeyPin{
			{"WorkspaceManagementCreateProfile", "b71221e9-3247-4510-9175-14b9de4fb06e"},
			{"WorkspaceManagementEditProfile", "b8f0c75c-39f6-488f-92c0-ab6add761266"},
		},
	},
	"approvals:read": {
		keychain:   "Request View",
		keychainID: "50935dbb-be86-4d4e-9c11-26edfa9263ab",
		keys: []oauthScopeKeyPin{
			{"WorkflowManagementViewRequests", "471f38b7-c09a-4ff8-9620-0e5f5fdc822a"},
		},
	},
	"analytics:read": {
		keychain:   "Analytics View",
		keychainID: "1c6ab8f1-afae-4fb8-baec-ca6fb15e0118",
		keys: []oauthScopeKeyPin{
			{"WorkflowManagementViewLedgerEntries", "a8eb690d-9e91-4735-85ca-79d82d276c5c"},
		},
	},
	"controls:write": {
		keychain:   "Control Edit",
		keychainID: "b026c428-9bfa-4610-9b02-6103b9044d14",
		keys: []oauthScopeKeyPin{
			{"WorkflowManagementPauseSchedules", "652c24f7-7fce-47c8-8bef-785ea4e788c4"},
			{"WorkflowManagementStopSchedules", "67643bd8-c6d0-4407-8147-e5106ae877b4"},
		},
	},
	"platforms:read": {
		keychain:   "Platform Read",
		keychainID: "98cd7cf3-98b1-42b0-ad15-280fec13037b",
		keys: []oauthScopeKeyPin{
			{"WorkflowManagementReadReddit", "926744e0-bbe7-4b48-bcba-b6a3dd6d4576"},
		},
	},
}

// The keys added with the scopes and the request construct.
// WorkflowManagementPauseSchedules and WorkflowManagementStopSchedules are
// granted by controls:write, WorkflowManagementViewRequests by approvals:read,
// WorkflowManagementCancelSchedule by schedule:write,
// CatalogManagementRetractContentItem by content:write and
// WorkflowManagementViewLedgerEntries by analytics:read and
// WorkflowManagementReadReddit by platforms:read. The deciding key is
// granted by no scope: TestNoScopeCarriesDeleteOrDecideKey refuses it.
var oauthNewKeyPins = []oauthScopeKeyPin{
	{"WorkflowManagementPauseSchedules", "652c24f7-7fce-47c8-8bef-785ea4e788c4"},
	{"WorkflowManagementStopSchedules", "67643bd8-c6d0-4407-8147-e5106ae877b4"},
	{"WorkflowManagementViewRequests", "471f38b7-c09a-4ff8-9620-0e5f5fdc822a"},
	{"WorkflowManagementCancelSchedule", "926d8a28-1bb4-475a-aeee-dcf4b22141db"},
	{"CatalogManagementRetractContentItem", "02e10946-c369-47f5-84dc-50eded927c67"},
	{"WorkflowManagementViewLedgerEntries", "a8eb690d-9e91-4735-85ca-79d82d276c5c"},
	{"WorkflowManagementReadReddit", "926744e0-bbe7-4b48-bcba-b6a3dd6d4576"},
	{"CatalogManagementDecideContentItemApprovals", "c7bbef80-dd16-4396-b028-152f1f85f080"},
}

// Each scope grants exactly its pinned keychain (by name and ID) and exactly its
// pinned keys (by name and ID), and each of those exists in build/permissions.csv
// with the pinned ID.
func TestOAuthScopeGrantsArePinned(t *testing.T) {
	root := repoRootDir(t)
	sf := readScopeFile(t, root)
	keys, keychains := readPermissionsCSV(t, root)

	var pinned, mapped []string
	for scope := range oauthScopePins {
		pinned = append(pinned, scope)
	}
	for scope := range sf.Scopes {
		mapped = append(mapped, scope)
	}
	sort.Strings(pinned)
	sort.Strings(mapped)
	if !reflect.DeepEqual(pinned, mapped) {
		t.Fatalf("scopes in build/oauth-scopes.json = %v, pinned = %v", mapped, pinned)
	}

	for _, scope := range pinned {
		want := oauthScopePins[scope]
		entry := sf.Scopes[scope]
		if entry.Keychain != want.keychain {
			t.Errorf("scope %s names keychain %q, pinned %q", scope, entry.Keychain, want.keychain)
		}
		if got, ok := keychains[want.keychain]; !ok {
			t.Errorf("scope %s: keychain %q is missing from build/permissions.csv", scope, want.keychain)
		} else if strings.TrimSpace(got) != want.keychainID {
			t.Errorf("scope %s: keychain %q has ID %s in build/permissions.csv, pinned %s", scope, want.keychain, got, want.keychainID)
		}

		var wantNames, gotNames []string
		for _, k := range want.keys {
			wantNames = append(wantNames, k.name)
			row, ok := keys[k.name]
			if !ok {
				t.Errorf("scope %s: key %s is missing from build/permissions.csv", scope, k.name)
				continue
			}
			if strings.TrimSpace(row.id) != k.id {
				t.Errorf("scope %s: key %s has ID %s in build/permissions.csv, pinned %s", scope, k.name, row.id, k.id)
			}
		}
		gotNames = append(gotNames, entry.Keys...)
		sort.Strings(wantNames)
		sort.Strings(gotNames)
		if !reflect.DeepEqual(gotNames, wantNames) {
			t.Errorf("scope %s grants keys %v, pinned %v", scope, gotNames, wantNames)
		}
	}

	for _, k := range oauthNewKeyPins {
		row, ok := keys[k.name]
		if !ok {
			t.Errorf("new key %s is missing from build/permissions.csv", k.name)
			continue
		}
		if strings.TrimSpace(row.id) != k.id {
			t.Errorf("new key %s has ID %s in build/permissions.csv, pinned %s", k.name, row.id, k.id)
		}
	}

	// A scope is exactly one keychain: no two scopes share one.
	seen := map[string]string{}
	for _, scope := range pinned {
		name := oauthScopePins[scope].keychain
		if other, dup := seen[name]; dup {
			t.Errorf("scopes %s and %s are pinned to keychain %q", other, scope, name)
		}
		seen[name] = scope
	}
}

// scopeKeyForbiddenVerb is the rule that keeps destruction and decisions out
// of every OAuth scope: a key whose Function names one of these verbs never
// sits in a scope keychain. It is FORBIDDEN_SCOPE_KEY_VERBS in
// build/lib/permissions.js, which refuses such a key at generation time;
// tests/oauth-scopes.test.js covers that side.
var scopeKeyForbiddenVerb = regexp.MustCompile(`(?i)\b(delete|deletes|remove|removes|destroy|destroys|purge|purges|erase|erases|revoke|revokes|approve|approves|deny|denies|reject|rejects|decide|decides|accept|accepts)\b`)

// scopeKeyViolations lists every key of every scope that deletes, removes or
// decides: by the verb of its Function, or because a request kind names it
// as its deciding key (x-decision-key), whatever its Function says.
func scopeKeyViolations(sf scopeFile, keys map[string]permissionRow, decisionKeys map[string]string) []string {
	var out []string
	scopes := make([]string, 0, len(sf.Scopes))
	for scope := range sf.Scopes {
		scopes = append(scopes, scope)
	}
	sort.Strings(scopes)
	for _, scope := range scopes {
		for _, name := range sf.Scopes[scope].Keys {
			if kind, decides := decisionKeys[name]; decides {
				out = append(out, fmt.Sprintf("scope %s carries %s, the deciding key of request kind %s", scope, name, kind))
				continue
			}
			row, ok := keys[name]
			if !ok {
				continue // TestScopeKeychainKeyMap reports an undefined key.
			}
			if verb := scopeKeyForbiddenVerb.FindString(row.function); verb != "" {
				out = append(out, fmt.Sprintf("scope %s carries %s, whose function %q names the verb %q", scope, name, row.function, strings.ToLower(verb)))
			}
		}
	}
	return out
}

// requestDecisionKeys maps each deciding key named by RequestKind
// x-decision-key to its kind.
func requestDecisionKeys(t *testing.T, root string) map[string]string {
	t.Helper()
	doc := loadOpenAPIDocument(t, filepath.Join(root, "schemas/constructs/v1beta3/request/api.yml"))
	decision := mustLookup(t, doc, "components", "schemas", "RequestKind", "x-decision-key").(map[string]any)
	out := map[string]string{}
	for kind, key := range decision {
		name, ok := key.(string)
		if !ok || name == "" {
			t.Fatalf("request kind %s names no deciding key", kind)
		}
		out[name] = kind
	}
	return out
}

// No scope keychain carries a key that deletes or removes, or one that
// decides a request: an AI app can never destroy data or approve its own
// work, whatever scopes it holds.
func TestNoScopeCarriesDeleteOrDecideKey(t *testing.T) {
	root := repoRootDir(t)
	keys, _ := readPermissionsCSV(t, root)
	decisionKeys := requestDecisionKeys(t, root)
	if len(decisionKeys) == 0 {
		t.Fatal("no request kind names a deciding key, so the decide check proved nothing")
	}
	for _, v := range scopeKeyViolations(readScopeFile(t, root), keys, decisionKeys) {
		t.Error(v)
	}
}

// The rule above fails a scope map that carries a delete, remove or decide
// key, and passes one that carries the retract and cancel keys, which change
// state and never delete.
func TestScopeKeyRuleRefusesDeleteAndDecideKeys(t *testing.T) {
	root := repoRootDir(t)
	keys, _ := readPermissionsCSV(t, root)
	decisionKeys := requestDecisionKeys(t, root)
	withKey := func(name string) scopeFile {
		return scopeFile{Scopes: map[string]scopeEntry{
			"content:write": {Keychain: "Content Edit", Keys: []string{"CatalogManagementEditContentItem", name}},
		}}
	}
	for name, want := range map[string]string{
		"CatalogManagementDeleteContentItem":            `names the verb "delete"`,
		"WorkflowManagementDeleteSchedule":              `names the verb "delete"`,
		"WorkspaceManagementDeleteProfile":              `names the verb "delete"`,
		"WorkspaceManagementRemoveProfileFromWorkspace": `names the verb "remove"`,
		"CatalogManagementApproveCatalogRequest":        `names the verb "approve"`,
		"CatalogManagementDenyCatalogRequest":           `names the verb "deny"`,
		"IdentityAccessManagementAcceptAccessRequest":   `names the verb "accept"`,
		"CatalogManagementDecideContentItemApprovals":   "the deciding key of request kind content_item_approval",
	} {
		if _, ok := keys[name]; !ok {
			t.Fatalf("fixture key %s is missing from build/permissions.csv", name)
		}
		got := scopeKeyViolations(withKey(name), keys, decisionKeys)
		if len(got) != 1 || !strings.Contains(got[0], want) {
			t.Errorf("a scope keychain carrying %s: violations = %v, want one mentioning %q", name, got, want)
		}
	}
	for _, name := range []string{"CatalogManagementRetractContentItem", "WorkflowManagementCancelSchedule", "WorkflowManagementPauseSchedules", "WorkflowManagementStopSchedules"} {
		if got := scopeKeyViolations(withKey(name), keys, decisionKeys); len(got) != 0 {
			t.Errorf("%s changes state and never deletes, so a scope may carry it; got %v", name, got)
		}
	}
}

// Each scope's description in build/oauth-scopes.json is the consent line a
// person reads before granting it, and the extension schema's
// x-enumDescriptions entry says the same thing, so a client that reads either
// shows one text.
func TestScopeDescriptionsAgree(t *testing.T) {
	root := repoRootDir(t)
	sf := readScopeFile(t, root)
	ext := loadOpenAPIDocument(t, filepath.Join(root, mcpExtensionSchema))
	enumDescriptions := mustLookup(t, ext, "definitions", "McpScope", "x-enumDescriptions").(map[string]any)
	if len(enumDescriptions) != len(sf.Scopes) {
		t.Errorf("x-enumDescriptions has %d entries, build/oauth-scopes.json %d scopes", len(enumDescriptions), len(sf.Scopes))
	}
	for scope, entry := range sf.Scopes {
		if entry.Description == "" {
			t.Errorf("scope %s has no description; it is the consent line", scope)
			continue
		}
		if got, _ := enumDescriptions[scope].(string); got != entry.Description {
			t.Errorf("scope %s: x-enumDescriptions = %q, build/oauth-scopes.json description = %q", scope, got, entry.Description)
		}
	}
}
