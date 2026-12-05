import { API_ORIGIN, apiCatalog } from "@/lib/api-catalog";

/**
 * The API catalog of RFC 9727: a linkset (RFC 9264) that points a client from this host to the API's description and
 * documentation.
 */
const HEADERS = {
  "Content-Type":
    'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=3600",
} as const;

export function GET() {
  return new Response(JSON.stringify(apiCatalog(), null, 2), {
    headers: { ...HEADERS, Link: `<${API_ORIGIN}/v1>; rel="item"` },
  });
}

export { GET as HEAD };
