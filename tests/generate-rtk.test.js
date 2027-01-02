const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ts = require("typescript");

const {
  findOptionalRequestBodyOperations,
  findUnguardedQueryParamAccesses,
  groupInjectedEndpoints,
  guardOptionalQueryParams,
  markOptionalRequestBodies,
  useDotSafePathEncoder,
} = require("../build/generate-rtk");

function withFixtureCopy(fixtureName, run) {
  const fixturePath = path.join(__dirname, "fixtures", fixtureName);
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "guard-optional-query-params-"));
  const workingPath = path.join(tempDir, "generated.ts");
  fs.copyFileSync(fixturePath, workingPath);

  try {
    return run(workingPath);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

test("guardOptionalQueryParams guards dot and bracket query params without touching path/body access", () => {
  withFixtureCopy("guard-optional-query-params.fixture.ts", (workingPath) => {
    const rewriteCount = guardOptionalQueryParams(workingPath);
    const output = fs.readFileSync(workingPath, "utf8");

    assert.equal(rewriteCount, 4);
    assert.match(output, /page:\s*queryArg\?\.page/);
    assert.match(output, /type:\s*queryArg\?\.\["type"\]/);
    assert.match(output, /filter:\s*queryArg\?\.filter/);
    assert.match(output, /class:\s*queryArg\?\.\["class"\]/);
    assert.match(output, /url: `\/api\/designs\/\$\{queryArg\.itemId\}`/);
    assert.match(output, /body: queryArg\.body/);
    assert.deepEqual(findUnguardedQueryParamAccesses(output), []);
  });
});

test("guardOptionalQueryParams fails loudly when a params block still contains a bare queryArg access", () => {
  withFixtureCopy("guard-optional-query-params-unguarded.fixture.ts", (workingPath) => {
    assert.throws(
      () => guardOptionalQueryParams(workingPath),
      /unguarded queryArg access\(es\) remain/,
    );
  });
});

test("RTK configs encode every path parameter, including reserved characters", async () => {
  const { generateEndpoints } = require("@rtk-query/codegen-openapi");
  const { pathToFileURL } = require("node:url");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rtk-encode-path-"));
  const specPath = path.join(dir, "spec.json");
  fs.writeFileSync(
    specPath,
    JSON.stringify({
      openapi: "3.0.0",
      info: { title: "path-encoding", version: "1" },
      paths: {
        "/api/registry/models/{model}/components/{name}": {
          get: {
            operationId: "getRegistryComponentsByModelAndName",
            parameters: [
              { name: "model", in: "path", required: true, schema: { type: "string" } },
              { name: "name", in: "path", required: true, schema: { type: "string" } },
            ],
            responses: {
              200: { description: "ok", content: { "application/json": { schema: { type: "object" } } } },
            },
          },
        },
      },
    }),
  );

  try {
    for (const configName of ["meshery-rtk-config.ts", "cloud-rtk-config.ts"]) {
      const configUrl = pathToFileURL(
        path.join(__dirname, "..", "typescript", "rtk", configName),
      ).href;
      const { default: config } = await import(configUrl);
      assert.equal(config.encodePathParams, true, `${configName} must encode path parameters`);

      const generated = useDotSafePathEncoder(
        await generateEndpoints({
          ...config,
          schemaFile: specPath,
          outputFile: false,
        }),
      );
      assert.match(generated, /import \{ encodePathParam \} from "\.\/pathParam";/);
      const { encodePathParam } = await import(
        pathToFileURL(path.join(__dirname, "..", "typescript", "rtk", "pathParam.ts")).href
      );
      const template = generated.match(/url: `([^`]+)`/)[1];
      const buildUrl = (queryArg) =>
        new Function("queryArg", "encodePathParam", `return \`${template}\``)(
          queryArg,
          encodePathParam,
        );

      const encoded = buildUrl({ model: "istio-base", name: "x/../../../users/profile" });
      assert.equal(
        new URL(encoded, "https://example.invalid").pathname,
        "/api/registry/models/istio-base/components/x%2F..%2F..%2F..%2Fusers%2Fprofile",
        configName,
      );

      assert.throws(
        () => buildUrl({ model: "..", name: "ok" }),
        /standalone dot segments/,
        `${configName} must reject a standalone .. segment`,
      );
      assert.throws(
        () => buildUrl({ model: "ok", name: "." }),
        /standalone dot segments/,
        `${configName} must reject a standalone . segment`,
      );
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// Type-check `source` in memory under --strict and return its diagnostics.
function typeCheck(source) {
  const fileName = "consumer.ts";
  const options = { strict: true, noEmit: true, noLib: true, types: [] };
  const host = ts.createCompilerHost(options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (name, languageVersion, ...rest) =>
    name === fileName
      ? ts.createSourceFile(fileName, source, languageVersion)
      : getSourceFile(name, languageVersion, ...rest);
  const program = ts.createProgram([fileName], options, host);
  return ts
    .getPreEmitDiagnostics(program)
    .filter((d) => d.file && d.file.fileName === fileName)
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
}

// Shape emitted by @rtk-query/codegen-openapi, which marks every body required.
const generatedArgs = `export type GenerateTokenApiArg = {
  name: string;
  purpose?: string;
  body: {
    keychainIds?: string[];
    expiresAt?: string | null;
  };
};
export type CreateKeyApiArg = {
  body: {
    name: string;
  };
};
`;

const spec = {
  components: { requestBodies: { tokenCreate: { required: false, content: {} } } },
  paths: {
    "/api/identity/tokens": {
      post: { operationId: "generateToken", requestBody: { $ref: "#/components/requestBodies/tokenCreate" } },
    },
    "/api/keys": {
      post: { operationId: "createKey", requestBody: { required: true, content: {} } },
      get: { operationId: "getKeys" },
    },
  },
};

test("findOptionalRequestBodyOperations lists operations whose resolved requestBody is not required", () => {
  assert.deepEqual(findOptionalRequestBodyOperations(spec), ["generateToken"]);
});

test("markOptionalRequestBodies lets a body-less call type-check only where the body is optional", () => {
  const callers = `
const legacy: GenerateTokenApiArg = { name: "ci", purpose: "automation" };
const scoped: GenerateTokenApiArg = { name: "ci", body: { keychainIds: ["k"] } };
const missingKeyBody: CreateKeyApiArg = {};
`;
  const before = typeCheck(generatedArgs + callers);
  assert.ok(before.some((m) => /'body' is missing.*GenerateTokenApiArg/.test(m)), before.join("\n"));

  const { content, rewrites } = markOptionalRequestBodies(
    generatedArgs,
    findOptionalRequestBodyOperations(spec),
  );
  assert.equal(rewrites, 1);
  const after = typeCheck(content + callers);
  assert.equal(after.length, 1, after.join("\n"));
  assert.match(after[0], /'body' is missing.*CreateKeyApiArg/);

  assert.deepEqual(markOptionalRequestBodies(content, ["generateToken"]), { content, rewrites: 0 });
});

test("markOptionalRequestBodies handles CRLF output from the codegen formatter", () => {
  const crlf = generatedArgs.replace(/\n/g, "\r\n");
  const { content, rewrites } = markOptionalRequestBodies(crlf, ["generateToken"]);
  assert.equal(rewrites, 1);
  assert.deepEqual(typeCheck(`${content}const legacy: GenerateTokenApiArg = { name: "ci" };\n`), []);
});

test("markOptionalRequestBodies fails loudly when the expected ApiArg type is missing", () => {
  assert.throws(
    () => markOptionalRequestBodies(generatedArgs, ["addTeamToOrg"]),
    /AddTeamToOrgApiArg type literal not found/,
  );
});

// The cloud client holds 395+ endpoints in one injectEndpoints call, which made
// the declaration build fail with TS7056; grouping must keep every endpoint and
// hook typed.
function generatedClient(count, eol = "\n") {
  const entries = [];
  for (let i = 1; i <= count; i++) {
    entries.push(
      [
        `      e${i}: build.query<E${i}ApiResponse, E${i}ApiArg>({`,
        `        query: () => ({ url: \`/api/e${i}\` }),`,
        "      }),",
        "",
      ].join(eol)
    );
  }
  const types = Array.from({ length: count }, (_, i) => `export type E${i + 1}ApiResponse = { id${i + 1}: string };\nexport type E${i + 1}ApiArg = void;\n`).join("");
  return [
    'import { fixtureApi as api } from "./api";',
    'export const addTagTypes = ["Tag"] as const;',
    "const injectedRtkApi = api",
    "  .enhanceEndpoints({",
    "    addTagTypes,",
    "  })",
    "  .injectEndpoints({",
    "    endpoints: (build) => ({",
    entries.join(""),
    "    }),",
    "    overrideExisting: false,",
    "  });",
    "export { injectedRtkApi };",
    types,
  ]
    .join(eol)
    .replace(/\n(?=\r?\n)/g, "\n");
}

function withClientDir(source, run) {
  // Inside the repository so @reduxjs/toolkit resolves from its node_modules.
  const dir = fs.mkdtempSync(path.join(__dirname, "grouped-client-"));
  fs.writeFileSync(
    path.join(dir, "api.ts"),
    'import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";\nexport const fixtureApi = createApi({ baseQuery: fetchBaseQuery(), endpoints: () => ({}) });\n'
  );
  const file = path.join(dir, "client.ts");
  fs.writeFileSync(file, source);
  try {
    return run(dir, file);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function typeErrors(rootFiles) {
  const program = ts.createProgram(rootFiles, {
    noEmit: true,
    strict: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
  });
  return ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
}

test("groupInjectedEndpoints splits a client over 100 endpoints into typed groups that keep every endpoint and hook", () => {
  withClientDir(generatedClient(205), (dir, file) => {
    assert.equal(groupInjectedEndpoints(file), 3);
    const probe = path.join(dir, "probe.ts");
    fs.writeFileSync(
      probe,
      [
        'import { injectedRtkApi } from "./client";',
        'import type { E205ApiResponse } from "./client";',
        "export const last = injectedRtkApi.endpoints.e205;",
        "export const hook = injectedRtkApi.useE205Query;",
        "export const first = injectedRtkApi.useE1Query;",
        "export const typed: E205ApiResponse = { id205: \"x\" };",
        "// @ts-expect-error an endpoint the client does not have stays an error",
        "export const missing = injectedRtkApi.endpoints.e999;",
        "",
      ].join("\n")
    );
    assert.deepEqual(typeErrors([file, probe]), []);
  });
});

test("groupInjectedEndpoints leaves a client of 100 endpoints or fewer as generated", () => {
  const source = generatedClient(100);
  withClientDir(source, (_dir, file) => {
    assert.equal(groupInjectedEndpoints(file), 1);
    assert.equal(fs.readFileSync(file, "utf8"), source);
  });
});

test("groupInjectedEndpoints groups a client written with CRLF line endings", () => {
  withClientDir(generatedClient(150, "\r\n"), (_dir, file) => {
    assert.equal(groupInjectedEndpoints(file), 2);
    assert.deepEqual(typeErrors([file]), []);
  });
});

test("groupInjectedEndpoints throws on a client not in the generated shape instead of writing a damaged file", () => {
  const source = "import { fixtureApi as api } from \"./api\";\nconst injectedRtkApi = api.injectEndpoints({ endpoints: () => ({}) });\n";
  withClientDir(source, (_dir, file) => {
    assert.throws(() => groupInjectedEndpoints(file), /not in the expected generated shape/);
    assert.equal(fs.readFileSync(file, "utf8"), source);
  });
});

test("groupInjectedEndpoints throws when the file has no import line to carry the Api type import", () => {
  const source = generatedClient(150).replace(/^import .*\n/, "");
  withClientDir(source, (_dir, file) => {
    assert.throws(() => groupInjectedEndpoints(file), /no import line/);
    assert.equal(fs.readFileSync(file, "utf8").includes("endpointGroup"), false);
  });
});
