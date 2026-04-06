/**
 * Response handler for the RTK base queries in ./api.
 *
 * fetchBaseQuery defaults to a JSON response handler, so a non-JSON error
 * body (a plain-text 500 from a proxy, an HTML error page) surfaces as a
 * PARSING_ERROR and the body is lost. Reading the body as text first and
 * falling back to the raw text preserves it on error.data, while JSON
 * bodies parse exactly as before. An empty body yields null.
 *
 * Kept in its own module, free of the React-coupled RTK runtime ./api pulls
 * in, so it can be unit-tested under Node's native TypeScript test runner
 * (same isolation as ./meshkitError).
 */
export const parseBaseQueryResponse = async (response: Response) => {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};
