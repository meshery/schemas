package validation

import (
	"testing"

	"github.com/getkin/kin-openapi/openapi3"
)

const (
	organizationV1beta2Spec = "schemas/constructs/v1beta2/organization/api.yml"
	userV1beta2ApiSpec      = "schemas/constructs/v1beta2/user/api.yml"
)

func requiredList(t *testing.T, node any) []string {
	t.Helper()
	raw, _ := mustValue(node, "required").([]any)
	out := []string{}
	for _, v := range raw {
		out = append(out, v.(string))
	}
	return out
}

// Blowhorn authors destination metadata as url and userId and no more is
// required of a connection that carries other keys.
func TestDestinationConnectionMetadataContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, repoRootDir(t)+"/"+connectionV1beta3Spec)
	meta := mustLookup(t, doc, "components", "schemas", "DestinationConnectionMetadata")
	if got := mustValue(meta, "additionalProperties"); got != true {
		t.Errorf("additionalProperties = %v, want true (other keys may be present)", got)
	}
	if req := requiredList(t, meta); len(req) != 0 {
		t.Errorf("required = %v, want none", req)
	}
	url := mustLookup(t, meta, "properties", "url")
	if got := mustValue(url, "maxLength"); got != 2048 {
		t.Errorf("url maxLength = %v, want 2048", got)
	}
	uid := mustLookup(t, meta, "properties", "userId")
	if mustValue(uid, "type") != "string" || mustValue(uid, "minLength") != 1 || mustValue(uid, "maxLength") != 512 {
		t.Errorf("userId must be a string of 1..512 characters, got %v", uid)
	}
}

// A destination connection records when the sign-in it holds ends, so a
// client that discovers a signed-in session keeps that session's expiry.
// Every metadata shape that carries an expiresAt shares one definition,
// SignInExpiresAt, so the meaning is stated once. docs/platform-session-contract.md
// and docs/blowhorn-desktop-contract.md carry the prose.
func TestDestinationConnectionMetadataExpiresAt(t *testing.T) {
	doc := loadOpenAPIDocument(t, repoRootDir(t)+"/"+connectionV1beta3Spec)
	if ref := mustLookup(t, doc, "components", "schemas", "DestinationConnectionMetadata", "properties", "expiresAt", "$ref"); ref != "#/components/schemas/SignInExpiresAt" {
		t.Errorf("DestinationConnectionMetadata.expiresAt.$ref = %v, want the shared SignInExpiresAt", ref)
	}
	desktop := loadOpenAPIDocument(t, repoRootDir(t)+"/schemas/constructs/v1beta3/blowhorn_desktop/api.yml")
	if ref := mustLookup(t, desktop, "components", "schemas", "BlowhornDesktopAccountMetadata", "properties", "expiresAt", "$ref"); ref != "../connection/api.yml#/components/schemas/SignInExpiresAt" {
		t.Errorf("BlowhornDesktopAccountMetadata.expiresAt.$ref = %v, want the shared SignInExpiresAt", ref)
	}

	// A Chrome profile's LinkedIn session whose earliest login cookie ends
	// 2027-01-18; the same account with no known expiry; one already signed out.
	meta := schemaOf(t, loadSpec(t, connectionV1beta3Spec), "DestinationConnectionMetadata")
	account := schemaOf(t, loadSpec(t, "schemas/constructs/v1beta3/blowhorn_desktop/api.yml"), "BlowhornDesktopAccountMetadata")
	base := map[string]any{"url": "https://www.linkedin.com/in/example", "userId": "urn:li:person:8675309"}
	with := func(v any) map[string]any {
		out := map[string]any{"url": base["url"], "userId": base["userId"]}
		if v != nil {
			out["expiresAt"] = v
		}
		return out
	}
	for name, schema := range map[string]*openapi3.Schema{"DestinationConnectionMetadata": meta, "BlowhornDesktopAccountMetadata": account} {
		t.Run(name, func(t *testing.T) {
			for _, ok := range []map[string]any{with("2027-01-18T09:30:00Z"), with(nil), with("2025-06-01T00:00:00-05:00")} {
				if err := schema.VisitJSON(ok); err != nil {
					t.Errorf("VisitJSON(%v) refused: %v", ok, err)
				}
			}
			for _, bad := range []any{"next week", "2027-01-18", float64(1800000000), ""} {
				if err := schema.VisitJSON(with(bad)); err == nil {
					t.Errorf("expiresAt %#v accepted, want an RFC 3339 date-time only", bad)
				}
			}
		})
	}
}

// RiskDefaults is an organization preference: a Posture per platform,
// server-managed stamps only on the read, a closed payload that carries the
// map alone.
func TestRiskDefaultsContract(t *testing.T) {
	doc := loadOpenAPIDocument(t, repoRootDir(t)+"/"+organizationV1beta2Spec)
	for _, c := range []struct{ name, want string }{
		{"Preferences", "RiskDefaults"},
		{"PreferencesPayload", "RiskDefaultsPayload"},
		{"PreferencesPatchPayload", "RiskDefaultsPayload"},
	} {
		ref := mustLookup(t, doc, "components", "schemas", c.name, "properties", "riskDefaults", "$ref")
		if ref != "#/components/schemas/"+c.want {
			t.Errorf("%s.riskDefaults.$ref = %v, want %s", c.name, ref, c.want)
		}
	}
	for _, name := range []string{"Preferences", "PreferencesPayload"} {
		for _, r := range requiredList(t, mustLookup(t, doc, "components", "schemas", name)) {
			if r == "riskDefaults" {
				t.Errorf("%s must not require riskDefaults: unset means no platform has a choice", name)
			}
		}
	}

	read := mustLookup(t, doc, "components", "schemas", "RiskDefaults")
	payload := mustLookup(t, doc, "components", "schemas", "RiskDefaultsPayload")
	for name, node := range map[string]any{"RiskDefaults": read, "RiskDefaultsPayload": payload} {
		if mustValue(node, "additionalProperties") != false {
			t.Errorf("%s must be closed", name)
		}
		if req := requiredList(t, node); len(req) != 1 || req[0] != "platforms" {
			t.Errorf("%s required = %v, want [platforms]", name, req)
		}
	}
	plat := mustLookup(t, doc, "components", "schemas", "RiskDefaultsPlatforms", "properties").(map[string]any)
	for k, v := range plat {
		if ref := mustValue(v, "$ref"); ref != "../../v1beta3/posture/api.yml#/components/schemas/Posture" {
			t.Errorf("RiskDefaultsPlatforms.%s.$ref = %v, want the Posture component", k, ref)
		}
	}
	rp := mustLookup(t, read, "properties").(map[string]any)
	for _, k := range []string{"updatedAt", "updatedBy"} {
		if _, ok := rp[k]; !ok {
			t.Errorf("RiskDefaults must carry server-managed %s", k)
		}
	}
	pp := mustLookup(t, payload, "properties").(map[string]any)
	if len(pp) != 1 {
		t.Errorf("RiskDefaultsPayload properties = %v, want platforms only (updatedAt and updatedBy are refused)", pp)
	}
}

// Cloud answers SSO members without a last name, so the schema must not
// require one on either the user or the identity the hosted getUser returns.
func TestUserLastNameIsOptional(t *testing.T) {
	doc := loadOpenAPIDocument(t, repoRootDir(t)+"/"+userV1beta2ApiSpec)
	for _, name := range []string{"User", "UserIdentity"} {
		node := mustLookup(t, doc, "components", "schemas", name)
		if name == "User" {
			tags := mustLookup(t, node, "properties", "lastName", "x-oapi-codegen-extra-tags")
			if got := mustValue(tags, "json"); got != "lastName,omitempty" {
				t.Errorf("User.lastName json tag = %v, want lastName,omitempty so an absent name is omitted, never null", got)
			}
		}
		for _, r := range requiredList(t, node) {
			if r == "lastName" {
				t.Errorf("%s requires lastName", name)
			}
		}
		if mustValue(mustLookup(t, node, "properties", "lastName"), "type") != "string" {
			t.Errorf("%s.lastName must stay a string property", name)
		}
	}
}
