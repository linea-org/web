import { describe, expect, it } from "vitest";
import * as route from "./route";

describe("/api", () => {
  it.each(["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"] as const)(
    "answers %s with the JSON error envelope, not HTML",
    async (method) => {
      const response = route[method]();
      expect(response.status).toBe(404);
      expect(response.headers.get("content-type")).toContain("application/json");
      expect(response.headers.get("cache-control")).toBe("no-store");
    },
  );

  it("uses the protocol's strict envelope with a protocol error code", async () => {
    const body = await route.GET().json();
    expect(Object.keys(body)).toEqual(["error"]);
    expect(Object.keys(body.error).sort()).toEqual(["code", "message"]);
    expect(body.error.code).toBe("resource_not_found");
  });

  it("says what happened and where to look, in the message", async () => {
    const { error } = await route.GET().json();
    expect(error.message).toContain("not generally available");
    expect(error.message).toContain("/openapi.json");
    expect(error.message).toContain("https://docs.getlinea.app/docs/reference/api");
  });

  it("points machine readers at the API description and documentation", () => {
    const link = route.GET().headers.get("link") ?? "";
    expect(link).toContain('</openapi.json>; rel="service-desc"');
    expect(link).toContain('<https://docs.getlinea.app/docs/reference/api>; rel="service-doc"');
  });
});
