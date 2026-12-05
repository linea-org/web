import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const html = (body: string) =>
  `<html><head><title>T | Linea</title></head><body><main>${body}</main></body></html>`;

function call(path: string[] | undefined, upstream: () => Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn(upstream));
  const url = `https://www.getlinea.app/md/${(path ?? []).join("/")}`;
  return GET(new Request(url), { params: Promise.resolve({ path }) });
}

afterEach(() => vi.unstubAllGlobals());

describe("Markdown route", () => {
  it("answers a page with 200 Markdown, varying by Accept", async () => {
    const response = await call(["about"], async () => new Response(html("<h1>About</h1><p>Hello</p>"), { status: 200 }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("vary")).toBe("Accept");
    expect(response.headers.get("link")).toBe('<https://www.getlinea.app/about>; rel="canonical"');
    const body = await response.text();
    expect(body).toContain("# About");
    expect(body).toContain("Hello");
  });

  it("asks the page for its HTML, so the proxy does not send it back here", async () => {
    await call(["about"], async () => new Response(html("<p>x</p>")));
    const fetchMock = vi.mocked(fetch);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe("https://www.getlinea.app/about");
    expect((init as RequestInit).headers).toEqual({ Accept: "text/html" });
  });

  it("serves the homepage for the bare route", async () => {
    await call(undefined, async () => new Response(html("<p>x</p>")));
    expect(String(vi.mocked(fetch).mock.calls[0]![0])).toBe("https://www.getlinea.app/");
  });

  it("answers a missing page with a 404 Markdown body that links where to go", async () => {
    const response = await call(["__nope"], async () => new Response("<html>not found</html>", { status: 404 }));
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("vary")).toBe("Accept");
    const body = await response.text();
    expect(body).toContain("404");
    expect(body).toContain("/__nope");
    expect(body).toContain("/llms.txt");
    expect(body).toContain("/sitemap.xml");
    expect(body).toContain("https://docs.getlinea.app/docs");
  });

  it("passes a redirect on instead of rendering it", async () => {
    const response = await call(["docs"], async () => new Response(null, { status: 308, headers: { Location: "https://docs.getlinea.app/" } }));
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("https://docs.getlinea.app/");
  });

  it("keeps a decoded slash or host in a segment from choosing where the page is fetched", async () => {
    for (const segment of ["/example.com", "//example.com", "\\example.com", "@example.com"]) {
      vi.unstubAllGlobals();
      await call([segment], async () => new Response(html("<p>x</p>")));
      const requested = new URL(String(vi.mocked(fetch).mock.calls[0]![0]));
      expect(requested.origin, segment).toBe("https://www.getlinea.app");
    }
    await call(["/example.com"], async () => new Response(html("<p>x</p>")));
    expect(String(vi.mocked(fetch).mock.calls[0]![0])).toBe("https://www.getlinea.app/%2Fexample.com");
  });

  it("caches pages but never caches a temporary failure", async () => {
    const page = await call(["about"], async () => new Response(html("<p>x</p>")));
    expect(page.headers.get("cache-control")).toContain("s-maxage=3600");
    const failed = await call(["about"], async () => new Response("boom", { status: 500 }));
    expect(failed.headers.get("cache-control")).toBe("no-store");
    const unreachable = await call(["about"], async () => {
      throw new Error("down");
    });
    expect(unreachable.headers.get("cache-control")).toBe("no-store");
  });

  it("says so in Markdown when the page cannot be rendered", async () => {
    const failed = await call(["about"], async () => new Response("boom", { status: 500 }));
    expect(failed.status).toBe(502);
    expect(failed.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    const unreachable = await call(["about"], async () => {
      throw new Error("connect ECONNREFUSED");
    });
    expect(unreachable.status).toBe(503);
    expect(unreachable.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
  });
});
