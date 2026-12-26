const test = require("node:test");
const assert = require("node:assert/strict");

// Exercise the public entry points that consumers load, including both export conditions.
for (const api of ["cloudApi", "mesheryApi"]) {
  const entry = `@meshery/schemas/${api}`;
  test(`${entry} ships authentication metadata for every endpoint`, async () => {
    const cjs = require(entry);
    const esm = await import(entry);
    for (const client of [cjs, esm]) {
      const flags = client.endpointAuthRequirements;
      assert.ok(flags, "missing endpointAuthRequirements");
      assert.ok(Object.keys(flags).length > 0, "empty endpointAuthRequirements");
      assert.deepEqual(Object.keys(flags).sort(), Object.keys(client[api].endpoints).sort());
      assert.ok(Object.values(flags).every((flag) => typeof flag === "boolean"));
    }
    assert.deepEqual(cjs.endpointAuthRequirements, esm.endpointAuthRequirements);
  });
}
