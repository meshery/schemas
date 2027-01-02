import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBaseQueryResponse } from "./responseHandler.ts";

test("parseBaseQueryResponse parses a JSON body", async () => {
  const result = await parseBaseQueryResponse(
    new Response(JSON.stringify({ error: "boom", code: "meshery-server-1" })),
  );
  assert.deepEqual(result, { error: "boom", code: "meshery-server-1" });
});

test("parseBaseQueryResponse rejects a non-JSON success body", async () => {
  await assert.rejects(
    parseBaseQueryResponse(new Response("upstream connect error")),
    SyntaxError,
  );
});

test("parseBaseQueryResponse preserves a non-JSON error body as text", async () => {
  const result = await parseBaseQueryResponse(
    new Response("upstream connect error", { status: 502 }),
  );
  assert.equal(result, "upstream connect error");
});

test("parseBaseQueryResponse returns null for an empty body", async () => {
  const result = await parseBaseQueryResponse(new Response(null));
  assert.equal(result, null);
});
