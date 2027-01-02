import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { build } from "tsup";
import ts from "typescript";

/**
 * Packaging guard for meshery/schemas#1154: a root export of a construct
 * document must name the construct version it resolves to. Reading the wrong
 * edition fails silently, because lookups of renamed fields return undefined.
 *
 * The guard bundles and loads the real package root, so it sees what a consumer
 * imports however the export is written. Each generated document is replaced
 * with a marker holding its path, and the generated constants with an empty
 * module. Generated output is therefore never loaded, and may be stale or
 * missing on a pull request (docs/schema-tooling.md).
 */

type DocumentMarker = { constructDocument: string };

const root = path.resolve(import.meta.dirname, "..");
const entry = path.join(root, "typescript/index.ts");

/**
 * Deprecated exports that predate the naming rule, with the document each must
 * keep resolving to and its versioned replacement. Only remove entries, when
 * the alias itself is removed.
 */
const DEPRECATED_ALIASES: Record<string, { document: string; replacement: string }> = {
  BadgeSchema: {
    document: "v1beta1/badge/BadgeSchema",
    replacement: "BadgeDefinitionV1Beta2OpenApiSchema",
  },
  InvitationSchema: {
    document: "v1beta1/invitation/InvitationSchema",
    replacement: "InvitationDefinitionV1Beta3OpenApiSchema",
  },
};

let outDir: string;
/** Root export name -> generated document path, e.g. "v1beta2/badge/BadgeSchema". */
let documents: Map<string, string>;

before(async () => {
  // Inside the repo so that the bundle can resolve node_modules.
  outDir = fs.mkdtempSync(path.join(root, "node_modules", ".root-exports-"));
  await build({
    config: false,
    entry: { index: entry },
    outDir,
    format: ["cjs"],
    outExtension: () => ({ js: ".cjs" }),
    dts: false,
    clean: false,
    silent: true,
    esbuildPlugins: [
      {
        name: "replace-generated-modules",
        setup(pluginBuild) {
          pluginBuild.onResolve({ filter: /\/generated\/.+Schema(\.[cm]?[jt]s)?$/ }, (args) => ({
            path: args.path.split("/generated/")[1].replace(/\.[cm]?[jt]s$/, ""),
            namespace: "construct-document",
          }));
          pluginBuild.onLoad({ filter: /.*/, namespace: "construct-document" }, (args) => ({
            contents: `export const constructDocument = ${JSON.stringify(args.path)};
              export default { constructDocument };`,
            loader: "js",
          }));
          pluginBuild.onResolve({ filter: /^\.\/constants(\/|$)/ }, (args) =>
            args.importer === entry
              ? { path: args.path, namespace: "generated-constants" }
              : undefined,
          );
          pluginBuild.onLoad({ filter: /.*/, namespace: "generated-constants" }, () => ({
            contents: "export {};",
            loader: "js",
          }));
        },
      },
    ],
  });

  const exported: Record<string, unknown> = createRequire(import.meta.url)(
    path.join(outDir, "index.cjs"),
  );
  documents = new Map(
    Object.entries(exported)
      .filter((pair): pair is [string, DocumentMarker] => isDocumentMarker(pair[1]))
      .map(([name, marker]) => [name, marker.constructDocument]),
  );
});

after(() => {
  if (outDir) fs.rmSync(outDir, { recursive: true, force: true });
});

function isDocumentMarker(value: unknown): value is DocumentMarker {
  return typeof value === "object" && value !== null && "constructDocument" in value;
}

/** "v1beta2/badge/BadgeSchema" -> "V1Beta2", as spelled in export names. */
function versionToken(document: string): string {
  return document.split("/")[0].replace(/[a-z]+/g, (word) => word[0].toUpperCase() + word.slice(1));
}

test("every root construct-document export names the version it resolves to", () => {
  assert.ok(documents.size > 0, "no construct documents found among the root exports");

  const ambiguous = [...documents]
    .filter(([name]) => !Object.hasOwn(DEPRECATED_ALIASES, name))
    // Not followed by a digit, so V1Beta1 does not match V1Beta10.
    .filter(([name, document]) => !new RegExp(`${versionToken(document)}(?!\\d)`).test(name))
    .map(([name, document]) => `${name} -> ${document} (expected ${versionToken(document)})`);

  assert.deepEqual(ambiguous, [], "root exports that do not name their construct version");
});

test("badge and invitation documents are exported under versioned names", () => {
  const expected = {
    BadgeDefinitionV1Beta1OpenApiSchema: "v1beta1/badge/BadgeSchema",
    BadgeDefinitionV1Beta2OpenApiSchema: "v1beta2/badge/BadgeSchema",
    InvitationDefinitionV1Beta1OpenApiSchema: "v1beta1/invitation/InvitationSchema",
    InvitationDefinitionV1Beta2OpenApiSchema: "v1beta2/invitation/InvitationSchema",
    InvitationDefinitionV1Beta3OpenApiSchema: "v1beta3/invitation/InvitationSchema",
  };
  for (const [name, document] of Object.entries(expected)) {
    assert.equal(documents.get(name), document, name);
  }
});

test("deprecated aliases still resolve to their original documents", () => {
  for (const [alias, { document }] of Object.entries(DEPRECATED_ALIASES)) {
    assert.equal(documents.get(alias), document, alias);
  }
});

test("deprecated aliases, and only they, carry a @deprecated tag naming the replacement", () => {
  // noResolve: only this file's own declarations are needed. The tag must sit
  // on the declaration: tsup drops JSDoc attached to an export specifier when
  // it flattens the export list into dist/index.d.ts.
  const program = ts.createProgram([entry], { noResolve: true, noLib: true, types: [] });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  assert.ok(source, "index.ts should be part of the program");
  const moduleSymbol = checker.getSymbolAtLocation(source);
  assert.ok(moduleSymbol, "index.ts should be a module");

  const deprecations = new Map<string, string>();
  for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
    if (!documents.has(symbol.name)) continue;
    const declared =
      symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const tag = declared.getJsDocTags(checker).find(({ name }) => name === "deprecated");
    if (tag) deprecations.set(symbol.name, ts.displayPartsToString(tag.text));
  }

  assert.deepEqual([...deprecations.keys()].sort(), Object.keys(DEPRECATED_ALIASES).sort());
  for (const [alias, { replacement }] of Object.entries(DEPRECATED_ALIASES)) {
    assert.ok(documents.has(replacement), `${replacement} should be exported`);
    assert.ok(
      deprecations.get(alias)?.includes(replacement),
      `${alias} should point consumers at ${replacement}`,
    );
  }
});
