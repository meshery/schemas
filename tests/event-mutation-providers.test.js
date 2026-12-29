const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { generateEndpoints } = require("@rtk-query/codegen-openapi");
const { bundleConstructSpec, mergeOpenapiSpec } = require("../build/bundle-openapi");
const { filterOpenapiByTag } = require("../build/filterOpenapiByTag");

const root = path.join(__dirname, "..");
// These are Cloud contracts. Meshery Server instead serves /api/system/events,
// with different bulk-delete semantics and empty delete/status responses.
// See #1134 and meshery/meshery server/router/server.go.
const mutations = [
  ["createEvent", "/api/events", "post"],
  ["deleteEvent", "/api/events/{eventId}", "delete"],
  ["bulkDeleteEvents", "/api/events/delete", "post"],
  ["updateEventStatus", "/api/events/{eventId}/status", "put"],
  ["bulkUpdateEventStatus", "/api/events/status", "put"],
];

async function eventBundle(target) {
  const construct = await bundleConstructSpec(
    path.join(root, "schemas/constructs/v1beta3/event/api.yml"),
    { version: "v1beta3", dirName: "event" },
  );
  const base = {
    openapi: "3.0.0",
    info: { title: "Event provider regression", version: "1.0.0" },
    paths: {},
    components: {},
  };
  return filterOpenapiByTag(mergeOpenapiSpec(base, construct), target, base);
}

test("Meshery bundle excludes the five unsupported Cloud event mutations", async () => {
  const spec = await eventBundle("meshery");
  const exposed = mutations.filter(([, route, method]) => spec.paths[route]?.[method]);
  assert.deepEqual(exposed.map(([name]) => name), []);
  assert.equal(spec.paths["/api/events/mark-all-read"]?.post?.operationId, "markAllEventsRead");
});

test("Cloud bundle retains event mutation request and response contracts", async () => {
  const spec = await eventBundle("cloud");
  for (const [name, route, method] of mutations) {
    assert.equal(spec.paths[route]?.[method]?.operationId, name);
  }
  assert.ok(spec.paths["/api/events"].post.responses["201"].content["application/json"]);
  assert.ok(spec.paths["/api/events/{eventId}"].delete.responses["204"]);
  assert.ok(spec.paths["/api/events/status"].put.responses["200"].content["application/json"]);
});

for (const target of ["cloud", "meshery"]) {
  test(`complete ${target} bundle does not reintroduce mutations from older event versions`, () => {
    // make test-rtk produces the full provider bundles before running this file.
    const yaml = require("js-yaml");
    const bundlePath = path.join(root, "_openapi_build", `${target}_openapi.yml`);
    assert.ok(fs.existsSync(bundlePath), `run 'make bundle-openapi' first, missing ${bundlePath}`);
    const spec = yaml.load(fs.readFileSync(bundlePath, "utf8"));
    const names = new Set(mutations.map(([name]) => name));
    const exposed = Object.values(spec.paths).flatMap((item) =>
      Object.values(item)
        .filter((operation) => names.has(operation?.operationId))
        .map((operation) => operation.operationId),
    );
    assert.deepEqual(exposed.sort(), target === "cloud" ? [...names].sort() : []);
    for (const [name, route, method] of mutations) {
      const operation = spec.paths[route]?.[method];
      if (target === "cloud") {
        assert.equal(operation?.operationId, name);
      } else {
        assert.equal(operation, undefined, `${method.toUpperCase()} ${route}`);
      }
    }
    assert.equal(spec.paths["/api/events/mark-all-read"]?.post?.operationId, "markAllEventsRead");
  });

  test(`generated ${target} client exposes event mutations only for the right provider`, async () => {
    const configPath = path.join(root, "typescript", "rtk", `${target}-rtk-config.ts`);
    const configDirectory = path.dirname(configPath);
    const configExports = {};
    const configJavaScript = ts.transpileModule(fs.readFileSync(configPath, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
      fileName: configPath,
    }).outputText;
    vm.runInNewContext(configJavaScript, { exports: configExports }, { filename: configPath });
    const config = configExports.default;
    const schemaFile = path.resolve(configDirectory, config.schemaFile);
    const outputFile = path.resolve(configDirectory, config.outputFile);
    const expectedOutputFile = path.resolve(root, "typescript", "rtk", `${target}.ts`);
    const expectedBaseApi = path.resolve(root, "typescript/rtk/api.ts");
    assert.ok(fs.existsSync(schemaFile), `run 'make bundle-openapi' first, missing ${schemaFile}`);
    assert.equal(outputFile, expectedOutputFile, `unexpected RTK output file: ${outputFile}`);
    const generated = await generateEndpoints({
      ...config,
      schemaFile,
      outputFile: undefined,
    });
    let definitions;
    const api = {
      enhanceEndpoints: () => api,
      injectEndpoints: ({ endpoints }) => {
        definitions = endpoints({
          query: (definition) => ({ kind: "query", definition }),
          mutation: (definition) => ({ kind: "mutation", definition }),
        });
        return api;
      },
    };
    const javascript = ts.transpileModule(generated, {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText;
    // Capture the generated endpoint definitions at the RTK boundary;
    // execute their query builders without network requests or credentials.
    const generatedExports = {};
    vm.runInNewContext(javascript, {
      exports: generatedExports,
      require: (moduleName) => {
        assert.ok(
          moduleName.startsWith("./") || moduleName.startsWith("../"),
          `generated API import must be relative, got: ${moduleName}`,
        );
        const importedApi = path.resolve(path.dirname(outputFile), `${moduleName}.ts`);
        assert.equal(importedApi, expectedBaseApi, "generated API import");
        assert.ok(fs.statSync(importedApi).isFile(), `missing generated API import: ${importedApi}`);
        return { [`${target}BaseApi`]: api };
      },
    });
    assert.equal(generatedExports[`${target}Api`], api);
    for (const [name] of mutations) {
      if (target === "cloud") {
        assert.equal(definitions[name]?.kind, "mutation", name);
      } else {
        assert.equal(definitions[name], undefined, name);
      }
    }
    assert.equal(definitions.markAllEventsRead?.kind, "mutation", "markAllEventsRead");
    assert.deepEqual(JSON.parse(JSON.stringify(definitions.markAllEventsRead.definition.query())), {
      url: "/api/events/mark-all-read",
      method: "POST",
    });
    if (target === "cloud") {
      assert.deepEqual(
        JSON.parse(JSON.stringify(definitions.deleteEvent.definition.query({ eventId: "fixture-id" }))),
        {
          url: "/api/events/fixture-id",
          method: "DELETE",
        },
      );
    }
  });
}
