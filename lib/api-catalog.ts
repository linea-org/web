import { DOCS_URL } from "@/lib/docs";
import { SITE_URL } from "@/lib/site";

/** Where the hosted API will be served from. Not live yet; the description says so. */
export const API_ORIGIN = "https://api.getlinea.app";

export const OPENAPI_URL = `${SITE_URL}/openapi.json`;
export const API_DOCS_URL = `${DOCS_URL}/docs/reference/api`;

/** RFC 9727: the catalog is a linkset whose first entry anchors itself and lists each API, followed by one entry per API. */
export function apiCatalog() {
  return {
    linkset: [
      {
        anchor: `${SITE_URL}/.well-known/api-catalog`,
        item: [{ href: `${API_ORIGIN}/v1` }],
      },
      {
        anchor: `${API_ORIGIN}/v1`,
        "service-desc": [{ href: OPENAPI_URL, type: "application/json" }],
        "service-doc": [{ href: API_DOCS_URL, type: "text/html" }],
      },
    ],
  };
}
