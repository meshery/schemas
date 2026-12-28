package validation

import (
	"bytes"
	"encoding/json"
	"net/url"
	"os"
	"path/filepath"
	"reflect"
	"regexp"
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
	Comment string                `json:"$comment"`
	Clients []verifiedClientEntry `json:"clients"`
}

func readVerifiedClients(t *testing.T) []verifiedClientEntry {
	t.Helper()
	data, err := os.ReadFile(filepath.Join(repoRootDir(t), "build/oauth-verified-clients.json"))
	if err != nil {
		t.Fatalf("read oauth-verified-clients.json: %v", err)
	}
	var f verifiedClientFile
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.DisallowUnknownFields() // only name, redirectUris, sources per entry; $comment and clients at top level
	if err := dec.Decode(&f); err != nil {
		t.Fatalf("parse oauth-verified-clients.json: %v", err)
	}
	if len(f.Clients) == 0 {
		t.Fatal("oauth-verified-clients.json lists no clients")
	}
	return f.Clients
}

// verifiedRedirectURIViolations lists every rule a listed redirect URI breaks.
// It mirrors oauthVerifiedRedirectUriViolations in build/lib/permissions.js,
// which enforces the rules at generation; keep the two in step.
func verifiedRedirectURIViolations(raw string) []string {
	m := regexp.MustCompile(`^https://([^/?#]*)(.*)$`).FindStringSubmatch(raw)
	if m == nil {
		return []string{"not an absolute https URL"}
	}
	authority, rest := m[1], m[2]
	var v []string
	if strings.Contains(raw, "*") {
		v = append(v, "wildcard")
	}
	host := authority
	if i := strings.LastIndex(authority, "@"); i >= 0 {
		v = append(v, "userinfo")
		host = authority[i+1:]
	}
	if strings.HasPrefix(host, "[") {
		v = append(v, "IPv6 literal")
	} else if strings.Contains(host, ":") {
		v = append(v, "port")
	}
	if i := strings.Index(host, ":"); i >= 0 && !strings.HasPrefix(host, "[") {
		host = host[:i]
	}
	if host == "" {
		v = append(v, "no host")
	}
	for _, r := range host {
		if r < 0x21 || r > 0x7e {
			v = append(v, "host is not ASCII")
			break
		}
	}
	if host != strings.ToLower(host) {
		v = append(v, "host is not lowercase")
	}
	if strings.HasSuffix(host, ".") {
		v = append(v, "host has a trailing dot")
	}
	lower := strings.ToLower(host)
	if lower == "localhost" || strings.HasSuffix(lower, ".localhost") {
		v = append(v, "loopback name")
	}
	allNumeric := host != ""
	numeric := regexp.MustCompile(`^(0x[0-9a-f]*|[0-9]+)$`)
	for _, l := range strings.Split(lower, ".") {
		if !numeric.MatchString(l) {
			allNumeric = false
		}
	}
	if allNumeric {
		v = append(v, "IP literal")
	}
	if strings.Contains(rest, "?") {
		v = append(v, "query")
	}
	if strings.Contains(rest, "#") {
		v = append(v, "fragment")
	}
	pathOnly := rest
	if i := strings.IndexAny(pathOnly, "?#"); i >= 0 {
		pathOnly = pathOnly[:i]
	}
	if strings.Contains(pathOnly, "%") {
		v = append(v, "percent-escape in path")
	}
	if strings.Contains(pathOnly, "\\") {
		v = append(v, "backslash in path")
	}
	for _, seg := range strings.Split(pathOnly, "/") {
		if seg == ".." {
			v = append(v, "dot-dot segment in path")
			break
		}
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
		"https://[2001:db8::1]/cb",
		"https://0x7f.0.0.1/cb",
		"https://0x7f000001/cb",
		"https://2130706433/cb",
		"https://017700000001/cb",
		"https://Example.com/cb",
		"https://example.com./cb",
		"https://exämple.com/cb",
		"https://example.com/a%2e%2e/b",
		"https://example.com/a/../b",
		"https://example.com/a\\b",
		"https://example.com?x=1",
		"vscode://vscode.github-authentication/did-authenticate",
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
