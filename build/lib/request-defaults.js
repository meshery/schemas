/**
 * request-defaults.js - keep defaulted request properties optional in the
 * generated TypeScript types.
 *
 * openapi-typescript's `defaultNonNullable` (on by default) emits a property
 * that carries a `default` as non-optional, reading the default as a promise
 * that the field is always present. That holds for a response, where the server
 * fills the default in. It does not hold for a request: a client may leave the
 * field out and the server applies the default. openapi-typescript exempts
 * properties under an inline `requestBody`, but the named component a request
 * body uses (`SchedulePayload` and every schema beneath it) is emitted from
 * `components.schemas`, where the exemption never reaches, so a client typing
 * a write against the component is forced to send fields the contract lets it
 * omit.
 *
 * markRequestDefaults() returns a copy of the spec in which, under every
 * component schema a request body uses, each property that has its own
 * `default` and is not in its object's `required` list carries a mark.
 * optionalRequestDefault() is openapi-typescript's `transformProperty` hook: it
 * adds `?` to a marked property.
 *
 * Which components a request body uses is decided by object identity, so the
 * input must be the in-memory result of json-schema-ref-parser, whose
 * dereference reuses one object for every `$ref` to the same target. The marks
 * go on a JSON copy, where every place a schema is inlined is its own object:
 * the copy of a shared schema inlined in a response stays unmarked, so response
 * types keep openapi-typescript's reading of a default. The one type that
 * changes for a shared schema is its own component, which a write has to fit.
 */

const ts = require("typescript");

// Internal to the TypeScript generator. It is set only on the copy handed to
// openapi-typescript and never reaches a published artifact: the bundled JSON
// and the `*Schema.ts` exports are written from the bundler's own output.
const REQUEST_DEFAULT_MARK = "x-ts-request-default";

const HTTP_METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"];

// Keywords whose values are schemas openapi-typescript turns into types.
// Walking only these keeps a `properties` map (whose keys are field names,
// possibly "properties" or "items") from being mistaken for a schema.
// These are exactly the subschema keywords openapi-typescript 7 reads. It
// renders no type from `not`, `contains`, `if`/`then`/`else`,
// `dependentSchemas`, `unevaluatedProperties` or `propertyNames`, so a
// property under one of them has no `?` to add. Extend these lists when an
// openapi-typescript upgrade starts rendering another keyword.
const SCHEMA_KEYWORDS = ["items", "additionalProperties"];
const SCHEMA_LIST_KEYWORDS = ["allOf", "anyOf", "oneOf", "prefixItems"];
const SCHEMA_MAP_KEYWORDS = ["properties", "patternProperties", "$defs"];

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function childSchemas(node) {
  const children = [];
  for (const key of SCHEMA_KEYWORDS) {
    if (isObject(node[key])) children.push(node[key]);
  }
  for (const key of SCHEMA_LIST_KEYWORDS) {
    if (Array.isArray(node[key])) children.push(...node[key]);
  }
  for (const key of SCHEMA_MAP_KEYWORDS) {
    if (isObject(node[key])) children.push(...Object.values(node[key]));
  }
  return children;
}

/**
 * Resolve a local JSON pointer (`#/components/schemas/X`). Specs bundled with
 * $RefParser.bundle() keep such references; dereferenced specs have none.
 */
function resolveLocalRef(spec, ref) {
  if (typeof ref !== "string" || !ref.startsWith("#/")) {
    return undefined;
  }
  return ref
    .slice(2)
    .split("/")
    .map((part) => part.replace(/~1/g, "/").replace(/~0/g, "~"))
    .reduce((node, part) => (isObject(node) || Array.isArray(node) ? node[part] : undefined), spec);
}

function follow(spec, node) {
  const seen = new Set();
  let current = node;
  while (isObject(current) && typeof current.$ref === "string" && !seen.has(current)) {
    seen.add(current);
    current = resolveLocalRef(spec, current.$ref);
  }
  return current;
}

function requestBodySchemas(spec) {
  const bodies = [];
  for (const item of Object.values(spec.paths || {})) {
    if (!isObject(item)) continue;
    for (const method of HTTP_METHODS) {
      const operation = item[method];
      if (isObject(operation) && operation.requestBody) {
        bodies.push(operation.requestBody);
      }
    }
  }
  bodies.push(...Object.values(spec.components?.requestBodies || {}));

  const schemas = [];
  for (const body of bodies) {
    const resolved = follow(spec, body);
    for (const media of Object.values(resolved?.content || {})) {
      if (isObject(media) && media.schema) {
        schemas.push(media.schema);
      }
    }
  }
  return schemas;
}

/**
 * Every schema object a request body reaches, by identity.
 */
function collectRequestSchemas(spec) {
  const reached = new Set();
  const stack = requestBodySchemas(spec);

  while (stack.length) {
    const node = follow(spec, stack.pop());
    if (!isObject(node) || reached.has(node)) continue;
    reached.add(node);

    stack.push(...childSchemas(node));
  }
  return reached;
}

// root is part of a JSON copy, so it is a tree: no node is reached twice.
// A `$ref` left by $RefParser.bundle() is not followed; its target is a
// component of its own and is marked there if a request body reaches it.
function markSubtree(root, marked, componentName) {
  const stack = [{ node: root, inheritedRequired: [] }];
  while (stack.length) {
    const { node, inheritedRequired } = stack.pop();
    if (!isObject(node)) continue;

    // openapi-typescript renders each inline `allOf` member with the enclosing
    // schema's `required` added to its own, so a name required above an
    // `allOf` member is required inside it too.
    const required = [...inheritedRequired, ...(Array.isArray(node.required) ? node.required : [])];

    if (isObject(node.properties)) {
      for (const [name, property] of Object.entries(node.properties)) {
        // Mirrors openapi-typescript's own test for dropping the `?`: an own
        // `default` that is not undefined, and the name not in `required`.
        if (!isObject(property) || !("default" in property) || property.default === undefined) continue;
        if (required.includes(name)) continue;
        property[REQUEST_DEFAULT_MARK] = true;
        marked.push(`${componentName}: ${name}`);
      }
    }

    const allOf = Array.isArray(node.allOf) ? node.allOf : [];
    for (const child of childSchemas(node)) {
      stack.push({ node: child, inheritedRequired: allOf.includes(child) ? required : [] });
    }
  }
}

/**
 * @param {object} spec - dereferenced (or locally bundled) OpenAPI document;
 *   not modified
 * @returns {{ spec: object, marked: string[] }} a JSON copy with the marks set,
 *   and `Component: property` for each mark, for logging and tests
 */
function markRequestDefaults(spec) {
  const reached = collectRequestSchemas(spec);
  // A recursive schema dereferences to a cycle that JSON cannot hold. The
  // bundle step, which runs first, already serializes this same dereferenced
  // spec with JSON.stringify, so a recursive construct fails there before it
  // reaches this copy.
  const copy = JSON.parse(JSON.stringify(spec));
  const marked = [];

  for (const [name, schema] of Object.entries(spec.components?.schemas || {})) {
    if (reached.has(follow(spec, schema))) {
      markSubtree(copy.components.schemas[name], marked, name);
    }
  }
  return { spec: copy, marked };
}

/**
 * openapi-typescript `transformProperty` hook: make a marked property optional.
 */
function optionalRequestDefault(property, schemaObject) {
  if (!isObject(schemaObject) || schemaObject[REQUEST_DEFAULT_MARK] !== true || property.questionToken) {
    return undefined;
  }
  return ts.factory.updatePropertySignature(
    property,
    property.modifiers,
    property.name,
    ts.factory.createToken(ts.SyntaxKind.QuestionToken),
    property.type,
  );
}

module.exports = {
  markRequestDefaults,
  optionalRequestDefault,
};
