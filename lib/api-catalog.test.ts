import { describe, expect, it } from "vitest";
import { GET, HEAD } from "../app/.well-known/api-catalog/route";
import { API_DOCS_URL, API_ORIGIN, OPENAPI_URL, apiCatalog } from "./api-catalog";

describe("API catalog (RFC 9727)", () => {
  it("is a linkset whose first entry anchors the catalog and lists the API", () => {
    const [self, api] = apiCatalog().linkset;
    expect(self!.anchor).toBe("https://www.getlinea.app/.well-known/api-catalog");
    expect(self!.item).toEqual([{ href: `${API_ORIGIN}/v1` }]);
    expect(api!.anchor).toBe(`${API_ORIGIN}/v1`);
  });

  it("describes the API with service-desc (OpenAPI) and service-doc", () => {
    const api = apiCatalog().linkset[1]!;
    expect(api["service-desc"]).toEqual([{ href: OPENAPI_URL, type: "application/json" }]);
    expect(api["service-doc"]).toEqual([{ href: API_DOCS_URL, type: "text/html" }]);
  });

  it("is served with the RFC 9727 media type and profile", async () => {
    const response = GET();
    expect(response.headers.get("content-type")).toBe(
      'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
    );
    expect(response.headers.get("link")).toBe(`<${API_ORIGIN}/v1>; rel="item"`);
    expect(await response.json()).toEqual(apiCatalog());
  });

  it("answers HEAD like GET", () => {
    expect(HEAD).toBe(GET);
  });
});
