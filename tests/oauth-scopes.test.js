const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  parsePermissions,
  parseKeychains,
  resolveOAuthScopes,
  forbiddenScopeKeyReason,
  generateGoFile,
  generateTypeScriptFile,
  buildIndex,
} = require("../build/lib/permissions");

const root = path.join(__dirname, "..");
const csv = fs.readFileSync(path.join(root, "build/permissions.csv"), "utf-8");
const scopeFile = JSON.parse(fs.readFileSync(path.join(root, "build/oauth-scopes.json"), "utf-8"));

const permissions = parsePermissions(csv);
const keychains = parseKeychains(csv);

test("every scope in build/oauth-scopes.json resolves to one keychain and existing keys", () => {
  const scopes = resolveOAuthScopes(scopeFile, permissions, keychains);
  assert.deepEqual(
    scopes.map((s) => s.scope),
    [
      "content:read",
      "content:write",
      "schedule:read",
      "schedule:write",
      "connections:read",
      "events:read",
      "account:read",
      "profiles:read",
      "profiles:write",
      "approvals:read",
      "analytics:read",
      "controls:write",
      "platforms:read",
    ],
  );
  assert.equal(new Set(scopes.map((s) => s.keychain)).size, scopes.length);
  for (const s of scopes) {
    assert.match(s.keychainId, /^[0-9a-f-]{36}$/);
    assert.ok(s.keys.length > 0, `${s.scope} carries at least one key`);
  }
  const keysOf = (scope) => scopes.find((s) => s.scope === scope).keys.map((k) => k.name);
  // The organization-wide pause and stop are their own scope; per-schedule
  // writes never reach them.
  assert.deepEqual(keysOf("controls:write"), ["WorkflowManagementPauseSchedules", "WorkflowManagementStopSchedules"]);
  assert.equal(keysOf("schedule:write").includes("WorkflowManagementPauseSchedules"), false);
  assert.ok(keysOf("schedule:write").includes("WorkflowManagementCancelSchedule"));
  assert.ok(keysOf("content:write").includes("CatalogManagementRetractContentItem"));
  // One key decides whether Reddit is read, for every caller. A key added to
  // this keychain widens every existing grant, so it needs its own decision.
  assert.deepEqual(keysOf("platforms:read"), ["WorkflowManagementReadReddit"]);
  const platformRead = scopes.find((s) => s.scope === "platforms:read");
  assert.equal(platformRead.keychain, "Platform Read");
  assert.equal(platformRead.keychainId, "98cd7cf3-98b1-42b0-ad15-280fec13037b");
  assert.equal(platformRead.keys[0].uuid, "926744e0-bbe7-4b48-bcba-b6a3dd6d4576");
  // Listing workspaces and listing their profiles are one read scope: the
  // workspace routes check View Workspace, the profile routes View Profiles.
  assert.deepEqual(keysOf("profiles:read"), ["WorkspaceManagementViewProfiles", "WorkspaceManagementViewWorkspace"]);
});

test("no scope keychain in build/oauth-scopes.json carries a delete, remove or decide key", () => {
  const byName = new Map(permissions.map((p) => [p.name, p]));
  for (const [scope, entry] of Object.entries(scopeFile.scopes)) {
    for (const name of entry.keys) {
      assert.equal(forbiddenScopeKeyReason(byName.get(name)), "", `${scope} carries ${name}`);
    }
  }
});

for (const [name, verb] of [
  ["CatalogManagementDeleteContentItem", "delete"],
  ["WorkflowManagementDeleteSchedule", "delete"],
  ["WorkspaceManagementDeleteProfile", "delete"],
  ["WorkspaceManagementRemoveProfileFromWorkspace", "remove"],
  ["CatalogManagementDecideContentItemApprovals", "decide"],
  ["CatalogManagementApproveCatalogRequest", "approve"],
  ["CatalogManagementDenyCatalogRequest", "deny"],
  ["IdentityAccessManagementAcceptAccessRequest", "accept"],
]) {
  test(`a scope keychain that carries ${name} is refused`, () => {
    const broken = {
      scopes: { "content:write": { keychain: "Content Edit", keys: ["CatalogManagementEditContentItem", name] } },
    };
    assert.throws(
      () => resolveOAuthScopes(broken, permissions, keychains),
      new RegExp(`lists permission key "${name}": its function .* names the verb "${verb}"`),
    );
  });
}

test("retract and cancel are state changes, not deletes, so a scope may carry them", () => {
  const byName = new Map(permissions.map((p) => [p.name, p]));
  for (const name of ["CatalogManagementRetractContentItem", "WorkflowManagementCancelSchedule", "WorkflowManagementStopSchedules"]) {
    assert.ok(byName.has(name), `${name} is in the permissions source`);
    assert.equal(forbiddenScopeKeyReason(byName.get(name)), "", name);
  }
});

test("a scope that names an undefined keychain is refused", () => {
  const broken = { scopes: { "content:read": { keychain: "No Such Keychain", keys: [] } } };
  assert.throws(() => resolveOAuthScopes(broken, permissions, keychains), /not defined in the permissions source/);
});

test("a scope that lists an undefined key is refused", () => {
  const broken = { scopes: { "content:read": { keychain: "Content View", keys: ["NoSuchKey"] } } };
  assert.throws(() => resolveOAuthScopes(broken, permissions, keychains), /not in the permissions source/);
});

test("two scopes cannot share a keychain", () => {
  const broken = {
    scopes: {
      "content:read": { keychain: "Content View", keys: [] },
      "content:write": { keychain: "Content View", keys: [] },
    },
  };
  assert.throws(() => resolveOAuthScopes(broken, permissions, keychains), /exactly one keychain/);
});

test("a scope string must be resource:action in lowercase", () => {
  const broken = { scopes: { "Content-Read": { keychain: "Content View", keys: [] } } };
  assert.throws(() => resolveOAuthScopes(broken, permissions, keychains), /must be lowercase/);
});

test("the Go and TypeScript outputs carry the scope map", () => {
  const scopes = resolveOAuthScopes(scopeFile, permissions, keychains);
  const index = buildIndex(permissions);
  const go = generateGoFile(index.items, index.id, scopes);
  assert.match(go, /OAuthScopeContentRead OAuthScope = "content:read"/);
  assert.match(go, /var OAuthScopeGrants = map\[OAuthScope\]OAuthScopeGrant\{/);
  assert.match(go, /Keychain:\s+"Schedule Edit"/);
  assert.match(go, /Keychain:\s+"Control Edit"/);
  assert.match(go, /WorkflowManagementPauseSchedules,/);
  const ts = generateTypeScriptFile(index.items, index.id, scopes);
  assert.match(ts, /export const OAuthScopes = \{/);
  assert.match(ts, /"account:read": \{/);
  assert.match(ts, /export type OAuthScope = keyof typeof OAuthScopes;/);
  assert.equal(generateGoFile(index.items, index.id).includes("OAuthScope"), false, "no scopes, no scope declarations");
});

test("no scope or keychain carries a product name", () => {
  const scopes = resolveOAuthScopes(scopeFile, permissions, keychains);
  for (const s of scopes) {
    for (const value of [s.scope, s.keychain, ...s.keys.map((k) => k.name)]) {
      assert.doesNotMatch(value, /meshery|layer5|kanvas/i, value);
    }
  }
});
