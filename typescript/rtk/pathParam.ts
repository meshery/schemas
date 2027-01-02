/**
 * Encodes one path parameter for a generated RTK client.
 *
 * `encodeURIComponent` keeps reserved characters (`/`, `?`, `#`, `%`, spaces)
 * inside their own path segment, but leaves a standalone `.` or `..` unchanged.
 * URL parsers resolve those segments away, so the request could address a
 * different route. Reject them before a request is built.
 *
 * Callers must pass raw values. Passing an already-encoded value such as
 * `a%2Fb` encodes the percent sign again (`a%252Fb`).
 */
export function encodePathParam(value: unknown): string {
  const text = String(value);
  if (text === "." || text === "..") {
    throw new Error(`Invalid path parameter "${text}": standalone dot segments are not allowed`);
  }
  return encodeURIComponent(text);
}
