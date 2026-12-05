import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import proxy, { config } from "./proxy";

function request(path: string, accept?: string, method = "GET") {
  return new NextRequest(`https://www.getlinea.app${path}`, {
    method,
    headers: accept ? { accept } : {},
  });
}

describe("proxy", () => {
  it("rewrites a page to its Markdown rendition when Markdown is preferred", () => {
    const response = proxy(request("/about", "text/markdown"));
    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://www.getlinea.app/md/about",
    );
    expect(response.headers.get("vary")).toBe("Accept");
  });

  it("rewrites the homepage to /md", () => {
    const response = proxy(request("/", "text/markdown"));
    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://www.getlinea.app/md",
    );
  });

  it("leaves HTML requests alone", () => {
    for (const accept of [undefined, "*/*", "text/html"]) {
      const response = proxy(request("/about", accept));
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("only rewrites reads", () => {
    const response = proxy(request("/about", "text/markdown", "POST"));
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("keeps the query string on the rewritten URL", () => {
    const response = proxy(request("/blog?tag=runtime", "text/markdown"));
    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://www.getlinea.app/md/blog?tag=runtime",
    );
  });
});

describe("proxy matcher", () => {
  const pattern = new RegExp(`^${config.matcher[0]}$`);

  it.each(["/", "/about", "/blog/a-post", "/__ora-404-probe-uwieh244", "/developers"])(
    "covers the page %s",
    (path) => expect(pattern.test(path)).toBe(true),
  );

  it.each([
    "/_next/static/chunk.js",
    "/api",
    "/api/v1/executions",
    "/md",
    "/md/about",
    "/studio",
    "/studio/structure",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/openapi.json",
    "/.well-known/api-catalog",
    "/linea.svg",
  ])("skips %s", (path) => expect(pattern.test(path)).toBe(false));
});
