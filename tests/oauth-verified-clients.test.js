const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");

const {
  loadOAuthVerifiedClients,
  validateOAuthVerifiedClients,
  oauthVerifiedRedirectUriViolations,
  generateGoFile,
  generateTypeScriptFile,
} = require("../build/lib/permissions");

const root = path.join(__dirname, "..");
const file = path.join(root, "build/oauth-verified-clients.json");
const raw = JSON.parse(fs.readFileSync(file, "utf-8"));
const clients = loadOAuthVerifiedClients();

const entry = (over = {}) => ({
  name: "Example",
  redirectUris: ["https://example.com/oauth/callback"],
  sources: ["https://example.com/docs"],
  ...over,
});
const list = (...c) => ({ clients: c });

test("the verified-client file is the list the loader returns", () => {
  assert.deepEqual(clients, raw.clients);
  assert.equal(typeof raw.$comment, "string");
  assert.ok(clients.length > 0);
});

test("the validator accepts a well-formed list", () => {
  assert.deepEqual(validateOAuthVerifiedClients({ $comment: "x", ...list(entry()) }), [entry()]);
  assert.deepEqual(
    validateOAuthVerifiedClients(list(entry(), entry({ name: "Other", redirectUris: ["https://a.example.org/cb/v1"] }))).length,
    2,
  );
});

test("the validator refuses a malformed list", () => {
  const bad = {
    "not an object": [],
    "unknown top-level key": { clients: [entry()], extra: 1 },
    "no clients": { clients: [] },
    "unknown entry key": list(entry({ verified: true })),
    "empty name": list(entry({ name: "" })),
    "name over 64 characters": list(entry({ name: "x".repeat(65) })),
    "duplicate name": list(entry(), entry({ redirectUris: ["https://b.example.com/cb"] })),
    "no redirect URI": list(entry({ redirectUris: [] })),
    "no source": list(entry({ sources: [] })),
    "http source": list(entry({ sources: ["http://example.com/docs"] })),
    "duplicate URI across entries": list(entry(), entry({ name: "Other" })),
    "duplicate URI in an entry": list(entry({ redirectUris: ["https://example.com/cb", "https://example.com/cb"] })),
  };
  for (const [why, input] of Object.entries(bad)) {
    assert.throws(() => validateOAuthVerifiedClients(input), Error, why);
  }
});

test("the redirect URI rules accept a plain https callback", () => {
  for (const ok of [
    "https://example.com/oauth/callback",
    "https://www.cursor.com/agents/mcp/oauth/callback",
    "https://example.com/connector_platform_oauth_redirect",
    "https://example.com",
  ]) {
    assert.deepEqual(oauthVerifiedRedirectUriViolations(ok), [], ok);
  }
});

test("the redirect URI rules refuse what they must", () => {
  for (const bad of [
    "http://example.com/cb",
    "cursor://anysphere.cursor-retrieval/oauth",
    "vscode://vscode.github-authentication/did-authenticate",
    "/relative",
    "example.com/cb",
    "https://example.com:8443/cb",
    "https://example.com:/cb",
    "https://user@example.com/cb",
    "https://user:pw@example.com/cb",
    "https://example.com/cb?x=1",
    "https://example.com?x=1",
    "https://example.com/cb#f",
    "https://*.example.com/cb",
    "https://example.com/*",
    "https://Example.com/cb",
    "https://example.com./cb",
    "https://exämple.com/cb",
    "https://localhost/cb",
    "https://app.localhost/cb",
    "https://127.0.0.1/cb",
    "https://127.1.2.3/cb",
    "https://0x7f.0.0.1/cb",
    "https://0x7f000001/cb",
    "https://2130706433/cb",
    "https://017700000001/cb",
    "https://[::1]/cb",
    "https://[2001:db8::1]/cb",
    "https://example.com/a%2e%2e/b",
    "https://example.com/a/../b",
    "https://example.com/a\\b",
  ]) {
    assert.notDeepEqual(oauthVerifiedRedirectUriViolations(bad), [], bad);
  }
});

test("the loader throws on an invalid file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oauth-vc-"));
  try {
    const f = path.join(dir, "list.json");
    fs.writeFileSync(f, JSON.stringify(list(entry({ redirectUris: ["https://localhost/cb"] }))));
    assert.throws(() => loadOAuthVerifiedClients(f), /loopback name/);
    fs.writeFileSync(f, JSON.stringify(list(entry())));
    assert.deepEqual(loadOAuthVerifiedClients(f), [entry()]);
    assert.throws(() => loadOAuthVerifiedClients(path.join(dir, "missing.json")), /not found/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the committed file passes the validator", () => {
  assert.doesNotThrow(() => validateOAuthVerifiedClients(raw));
});

// Evaluate a generated TypeScript list (`export const X = [...] as const;`).
function evalTsList(src) {
  const m = /export const OAuthVerifiedClients = (\[[\s\S]*?\n\]) as const;/.exec(src);
  assert.ok(m, "generated TypeScript declares OAuthVerifiedClients");
  // Round-trip through JSON so the arrays share this realm's prototypes.
  return JSON.parse(JSON.stringify(vm.runInNewContext(`(${m[1]})`)));
}

// Evaluate a generated Go list by reading the quoted strings of each entry.
function parseGoList(src) {
  const m = /var OAuthVerifiedClients = \[\]OAuthVerifiedClient\{([\s\S]*?)\n\}\n/.exec(src);
  assert.ok(m, "generated Go declares OAuthVerifiedClients");
  const out = [];
  for (const e of m[1].split(/\n\t\{\n/).slice(1)) {
    const name = JSON.parse(/Name:\s+("(?:[^"\\]|\\.)*"),/.exec(e)[1]);
    const block = /RedirectURIs:\s+\[\]string\{\n([\s\S]*?)\n\t\t\},/.exec(e)[1];
    const redirectUris = block.split("\n").map((l) => JSON.parse(l.trim().replace(/,$/, "")));
    out.push({ name, redirectUris });
  }
  return out;
}

const outputsWant = clients.map(({ name, redirectUris }) => ({ name, redirectUris }));

test("the generated TypeScript list deep-equals the file", () => {
  assert.deepEqual(evalTsList(generateTypeScriptFile([], "x", [], clients)), outputsWant);
});

test("the generated Go list deep-equals the file", () => {
  assert.deepEqual(parseGoList(generateGoFile([], "x", [], clients)), outputsWant);
  assert.equal(generateGoFile([], "x").includes("OAuthVerifiedClient"), false, "no list, no declarations");
});

test("the committed generated files deep-equal the file", () => {
  const go = fs.readFileSync(path.join(root, "models/permissions/permissions.go"), "utf-8");
  const ts = fs.readFileSync(path.join(root, "typescript/permissions.ts"), "utf-8");
  assert.deepEqual(evalTsList(ts), outputsWant);
  assert.deepEqual(parseGoList(go), outputsWant);
});

test("the generated headers name both sources", () => {
  for (const src of [generateGoFile([], "x", [], clients), generateTypeScriptFile([], "x", [], clients)]) {
    const head = src.slice(0, 400);
    assert.ok(head.includes("permissions.csv") && head.includes("build/oauth-verified-clients.json"), head);
  }
});
