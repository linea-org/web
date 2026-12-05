import { describe, expect, it } from "vitest";
import { llmsTxt } from "./llms";

const text = llmsTxt([{ slug: "a-post", title: "A post", excerpt: "About a thing." }]);

describe("llms.txt", () => {
  it("follows the llms.txt shape: an H1, a blockquote summary, then H2 sections of links", () => {
    const lines = text.split("\n");
    expect(lines[0]).toBe("# Linea");
    expect(lines[2]).toMatch(/^> .+/);
    expect(text).toMatch(/^## /m);
    expect(text.endsWith("\n")).toBe(true);
  });

  it("tells an agent when to use Linea and when not to", () => {
    expect(text).toContain("## When to use Linea");
    expect(text).toContain("Linea is probably not what you need");
  });

  it("says how to call the API and links the machine-readable description", () => {
    expect(text).toContain("## How to call Linea");
    expect(text).toContain("(https://www.getlinea.app/openapi.json)");
    expect(text).toContain("/.well-known/api-catalog");
    expect(text).toContain("https://api.getlinea.app");
    expect(text).toContain("not generally available");
  });

  it("lists the trust pages and developer resources", () => {
    for (const path of ["/about", "/contact", "/privacy", "/terms", "/developers"]) {
      expect(text).toContain(`(https://www.getlinea.app${path})`);
    }
    expect(text).toContain("contact@getlinea.app");
  });

  it("lists posts with their excerpts", () => {
    expect(text).toContain("- [A post](https://www.getlinea.app/blog/a-post): About a thing.");
  });

  it("uses only absolute links", () => {
    const targets = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]!);
    expect(targets.length).toBeGreaterThan(20);
    for (const target of targets) expect(target).toMatch(/^https:\/\//);
  });
});
