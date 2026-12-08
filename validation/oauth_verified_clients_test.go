package validation

import (
	"encoding/json"
	"net"
	"net/url"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	"github.com/meshery/schemas/models/permissions"
)

// The verified-client list (build/oauth-verified-clients.json) decides which
// dynamically registered OAuth clients get the verified mark on the consent
// page, and the name shown for them (docs/oauth-consent-request-contract.md).
// The list is data, so the tests read it and check the rules every entry must
// meet and that the generated Go equals it.

type verifiedClientEntry struct {
	Name         string   `json:"name"`
	RedirectURIs []string `json:"redirectUris"`
	Sources      []string `json:"sources"`
}

type verifiedClientFile struct {
	Clients []verifiedClientEntry `json:"clients"`
}

func readVerifiedClients(t *testing.T) []verifiedClientEntry {
	t.Helper()
	data, err := os.ReadFile(filepath.Join(repoRootDir(t), "build/oauth-verified-clients.json"))
	if err != nil {
		t.Fatalf("read oauth-verified-clients.json: %v", err)
	}
	var f verifiedClientFile
	if err := json.Unmarshal(data, &f); err != nil {
		t.Fatalf("parse oauth-verified-clients.json: %v", err)
	}
	if len(f.Clients) == 0 {
		t.Fatal("oauth-verified-clients.json lists no clients")
	}
	return f.Clients
}

// verifiedRedirectURIViolations lists every rule a listed redirect URI breaks.
func verifiedRedirectURIViolations(raw string) []string {
	var v []string
	if strings.Contains(raw, "*") {
		v = append(v, "wildcard")
	}
	if strings.Contains(raw, "?") {
		v = append(v, "query")
	}
	if strings.Contains(raw, "#") {
		v = append(v, "fragment")
	}
	u, err := url.Parse(raw)
	if err != nil || !u.IsAbs() {
		return append(v, "not an absolute URL")
	}
	if u.Scheme != "https" {
		v = append(v, "not https")
	}
	host := strings.ToLower(u.Hostname())
	if host == "" {
		v = append(v, "no host")
	}
	if u.User != nil || strings.Contains(u.Host, "@") {
		v = append(v, "userinfo")
	}
	if u.Port() != "" || strings.HasSuffix(u.Host, ":") {
		v = append(v, "port")
	}
	if host == "localhost" || strings.HasSuffix(host, ".localhost") {
		v = append(v, "loopback name")
	}
	if ip := net.ParseIP(host); ip != nil {
		v = append(v, "IP literal")
	}
	return v
}

func TestVerifiedClientEntriesAreWellFormed(t *testing.T) {
	seenURI := map[string]string{}
	seenName := map[string]bool{}
	for _, c := range readVerifiedClients(t) {
		if c.Name == "" || len(c.Name) > 64 {
			t.Errorf("entry name %q must be 1 to 64 characters", c.Name)
		}
		if seenName[c.Name] {
			t.Errorf("name %q is listed twice", c.Name)
		}
		seenName[c.Name] = true
		if len(c.RedirectURIs) == 0 {
			t.Errorf("%s lists no redirect URI", c.Name)
		}
		if len(c.Sources) == 0 {
			t.Errorf("%s cites no source", c.Name)
		}
		for _, s := range c.Sources {
			if u, err := url.Parse(s); err != nil || u.Scheme != "https" || u.Host == "" {
				t.Errorf("%s source %q is not an https URL", c.Name, s)
			}
		}
		for _, uri := range c.RedirectURIs {
			if v := verifiedRedirectURIViolations(uri); len(v) > 0 {
				t.Errorf("%s redirect URI %q: %v", c.Name, uri, v)
			}
			if other, dup := seenURI[uri]; dup {
				t.Errorf("redirect URI %q is listed under both %s and %s", uri, other, c.Name)
			}
			seenURI[uri] = c.Name
		}
	}
}

func TestVerifiedRedirectURIRulesRefuseWhatTheyMust(t *testing.T) {
	for _, bad := range []string{
		"http://example.com/cb",
		"cursor://anysphere.cursor-retrieval/oauth",
		"https://example.com:8443/cb",
		"https://example.com:/cb",
		"https://user@example.com/cb",
		"https://example.com/cb?x=1",
		"https://example.com/cb#f",
		"https://*.example.com/cb",
		"https://localhost/cb",
		"https://app.localhost/cb",
		"https://127.0.0.1/cb",
		"https://127.1.2.3/cb",
		"https://[::1]/cb",
		"/relative",
	} {
		if len(verifiedRedirectURIViolations(bad)) == 0 {
			t.Errorf("%q passed the rules, want a violation", bad)
		}
	}
	if v := verifiedRedirectURIViolations("https://example.com/oauth/callback"); len(v) > 0 {
		t.Errorf("a plain https URL broke the rules: %v", v)
	}
}

// The generated OAuthVerifiedClients equals the file, entry for entry and in
// order, so a stale generated file fails here.
func TestOAuthVerifiedClientsArePinned(t *testing.T) {
	want := readVerifiedClients(t)
	var got []verifiedClientEntry
	for _, c := range permissions.OAuthVerifiedClients {
		got = append(got, verifiedClientEntry{Name: c.Name, RedirectURIs: c.RedirectURIs})
	}
	for i := range want {
		want[i].Sources = nil
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("permissions.OAuthVerifiedClients = %+v, build/oauth-verified-clients.json = %+v; run make generate-permissions", got, want)
	}
}
