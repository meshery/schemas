const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { loadOAuthVerifiedClients, generateGoFile, generateTypeScriptFile } = require("../build/lib/permissions");

const root = path.join(__dirname, "..");
const file = path.join(root, "build/oauth-verified-clients.json");
const raw = JSON.parse(fs.readFileSync(file, "utf-8"));
const clients = loadOAuthVerifiedClients();

function violations(uri) {
  const out = [];
  let u;
  try {
    u = new URL(uri);
  } catch {
    return ["not an absolute URL"];
  }
  if (u.protocol !== "https:") out.push("not https");
  if (!u.hostname) out.push("no host");
  if (u.username || u.password || /^https:\/\/[^/]*@/.test(uri)) out.push("userinfo");
  if (u.search || uri.includes("?")) out.push("query");
  if (u.hash || uri.includes("#")) out.push("fragment");
  if (uri.includes("*")) out.push("wildcard");
  if (u.port || /^https:\/\/[^/]*:\d*(\/|$)/.test(uri)) out.push("port");
  const host = u.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost")) out.push("loopback name");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) out.push("IPv4 literal");
  if (host.startsWith("[") || host.includes(":")) out.push("IPv6 literal");
  return out;
}

test("the verified-client file is the list the loader returns", () => {
  assert.deepEqual(clients, raw.clients);
  assert.equal(typeof raw.$comment, "string");
  assert.ok(clients.length > 0);
});

test("every entry has a name, redirect URIs and https sources", () => {
  for (const c of clients) {
    assert.ok(typeof c.name === "string" && c.name.length > 0 && c.name.length <= 64, `name of ${c.name}`);
    assert.ok(Array.isArray(c.redirectUris) && c.redirectUris.length > 0, `${c.name} has redirect URIs`);
    assert.ok(Array.isArray(c.sources) && c.sources.length > 0, `${c.name} cites a source`);
    for (const s of c.sources) assert.match(s, /^https:\/\/[^\s]+$/, `${c.name} source ${s}`);
  }
});

test("every redirect URI is a plain, non-loopback https URL", () => {
  for (const c of clients) {
    for (const uri of c.redirectUris) {
      assert.deepEqual(violations(uri), [], `${c.name}: ${uri}`);
    }
  }
});

test("the rules refuse what they must", () => {
  for (const bad of [
    "http://example.com/cb",
    "cursor://anysphere.cursor-retrieval/oauth",
    "https://example.com:8443/cb",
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
  ]) {
    assert.notDeepEqual(violations(bad), [], bad);
  }
});

test("no redirect URI or name is listed twice", () => {
  const uris = clients.flatMap((c) => c.redirectUris);
  assert.equal(new Set(uris).size, uris.length, "a redirect URI appears under two entries or twice");
  const names = clients.map((c) => c.name);
  assert.equal(new Set(names).size, names.length, "names are unique");
});

test("the Go and TypeScript outputs equal the file", () => {
  const go = generateGoFile([], "x", [], clients);
  const ts = generateTypeScriptFile([], "x", [], clients);
  for (const c of clients) {
    assert.ok(go.includes(`Name: ${JSON.stringify(c.name)},`), `Go carries ${c.name}`);
    for (const u of c.redirectUris) {
      assert.ok(go.includes(`${JSON.stringify(u)},`), `Go carries ${u}`);
      assert.ok(ts.includes(`${JSON.stringify(u)},`), `TS carries ${u}`);
    }
    assert.ok(ts.includes(`name: ${JSON.stringify(c.name)},`), `TS carries ${c.name}`);
  }
  assert.match(go, /var OAuthVerifiedClients = \[\]OAuthVerifiedClient\{/);
  assert.match(ts, /export const OAuthVerifiedClients = \[/);
  assert.equal(generateGoFile([], "x").includes("OAuthVerifiedClient"), false, "no list, no declarations");
});

test("the committed generated files equal the file", () => {
  const go = fs.readFileSync(path.join(root, "models/permissions/permissions.go"), "utf-8");
  const ts = fs.readFileSync(path.join(root, "typescript/permissions.ts"), "utf-8");
  const tail = (src, marker) => src.slice(src.indexOf(marker));
  const wantTs = generateTypeScriptFile([], "x", [], clients);
  assert.equal(tail(ts, "/**\n * The canonical verified-client list"), tail(wantTs, "/**\n * The canonical verified-client list"));
  const wantGo = generateGoFile([], "x", [], clients);
  assert.equal(
    tail(go, "// OAuthVerifiedClient is one entry").replace(/\s+/g, " "),
    tail(wantGo, "// OAuthVerifiedClient is one entry").replace(/\s+/g, " "),
  );
});
