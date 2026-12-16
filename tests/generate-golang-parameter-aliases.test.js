// Source: the Go generator must give every parameter taken from a shared
// package the construct's own name for it, and must leave the construct's other
// aliases alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { restoreSharedParameterAliases } = require("../build/generate-golang");

const CORE_REF = "../../v1beta2/core/api.yml";
const CORE_IMPORT = "github.com/meshery/schemas/models/core";

// Runs the alias step on `go`, an excerpt of what oapi-codegen emits, and
// returns the type declarations that come out.
function restoreAliases({ parameters, go }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "schemas-parameter-aliases-"));
  const goPath = path.join(dir, "sample.go");
  const schemaPath = path.join(dir, "api.yml");
  try {
    fs.writeFileSync(goPath, go, "utf-8");
    fs.writeFileSync(schemaPath, JSON.stringify({ components: { parameters } }), "utf-8");
    restoreSharedParameterAliases(goPath, schemaPath, { [CORE_REF]: CORE_IMPORT });
    return fs
      .readFileSync(goPath, "utf-8")
      .split("\n")
      .filter((line) => line.startsWith("type "));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const shared = (name) => ({ $ref: `${CORE_REF}#/components/parameters/${name}` });
const local = (name) => ({ name, in: "query", schema: { type: "string" } });

test("v1beta3 event keeps feedPagesize beside the shared pagesize", () => {
  const types = restoreAliases({
    parameters: { pagesize: shared("pagesize"), feedPagesize: local("pagesize") },
    go: `package event

import (
	externalRef0 "github.com/meshery/schemas/models/core"
)

// FeedPagesize defines model for feedPagesize.
type FeedPagesize = int

// ExternalRef0Pagesize defines model for pagesize.
type ExternalRef0Pagesize = int
`,
  });

  assert.deepEqual(types, ["type FeedPagesize = int", "type Pagesize = int"]);
});

test("v1beta1 feature keeps its schema alias and the type of its own orgId", () => {
  const types = restoreAliases({
    parameters: {
      currentOrgId: shared("currentOrgId"),
      orgId: local("orgId"),
      page: shared("page"),
    },
    go: `package feature

import (
	externalRef0 "github.com/meshery/schemas/models/core"
)

// FeaturesPage List of features.
type FeaturesPage = []Feature

// ExternalRef0CurrentOrgId defines model for currentOrgId.
type ExternalRef0CurrentOrgId = string

// OrgId A Universally Unique Identifier.
type OrgId = externalRef0.Uuid

// ExternalRef0Page defines model for page.
type ExternalRef0Page = string
`,
  });

  assert.deepEqual(types, [
    "type FeaturesPage = []Feature",
    "type CurrentOrgId = string",
    "type OrgId = externalRef0.Uuid",
    "type Page = string",
  ]);
});

test("v1beta2 event gets both names when two parameters share one definition", () => {
  const types = restoreAliases({
    parameters: { filter: shared("filter"), eventsFilter: shared("filter") },
    go: `package event

import (
	externalRef0 "github.com/meshery/schemas/models/core"
)

// ExternalRef0Filter defines model for eventsFilter.
type ExternalRef0Filter = string
`,
  });

  assert.deepEqual(types, ["type Filter = string", "type EventsFilter = string"]);
});

test("a construct that names the shared package only in x-go-type keeps its parameter name", () => {
  // oapi-codegen drops its own unused import, so only the plain one is left and
  // nothing in the file says which package ExternalRef0 was.
  const types = restoreAliases({
    parameters: { page: shared("page") },
    go: `package sample

import (
	core "github.com/meshery/schemas/models/core"
)

// Sample defines model for Sample.
type Sample struct {
	Config core.Map
}

// ExternalRef0Page defines model for page.
type ExternalRef0Page = int
`,
  });

  assert.deepEqual(types, ["type Sample struct {", "type Page = int"]);
});

test("a shared parameter with no generated alias fails the generator", () => {
  assert.throws(
    () => restoreAliases({ parameters: { page: shared("page") }, go: "package sample\n" }),
    /No generated Go alias found for shared parameter 'page'/,
  );
});
