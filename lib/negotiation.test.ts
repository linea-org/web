import { describe, expect, it } from "vitest";
import { parseAccept, prefersMarkdown } from "./negotiation";

describe("parseAccept", () => {
  it("reads media ranges with their q-values and positions", () => {
    expect(parseAccept("text/markdown, text/html;q=0.5")).toEqual([
      { type: "text", subtype: "markdown", q: 1, index: 0 },
      { type: "text", subtype: "html", q: 0.5, index: 1 },
    ]);
  });

  it("ignores malformed ranges, clamps q and defaults a bad q to 1", () => {
    expect(parseAccept("nonsense, text/markdown;q=7, text/html;q=abc, a/b/c")).toEqual([
      { type: "text", subtype: "markdown", q: 1, index: 1 },
      { type: "text", subtype: "html", q: 1, index: 2 },
    ]);
  });

  it("is empty without a header", () => {
    expect(parseAccept(null)).toEqual([]);
    expect(parseAccept("")).toEqual([]);
  });
});

describe("prefersMarkdown", () => {
  it.each([
    ["text/markdown"],
    ["text/markdown, text/html;q=0.9"],
    ["text/markdown;q=0.9, text/html;q=0.5"],
    ["text/markdown, */*"],
    ["text/markdown, text/html"],
    ["TEXT/Markdown"],
    ["text/*;q=0.1, text/markdown"],
  ])("serves Markdown for %s", (accept) => {
    expect(prefersMarkdown(accept)).toBe(true);
  });

  it.each([
    [null],
    [""],
    ["*/*"],
    ["text/html"],
    ["text/html, text/markdown;q=0.5"],
    ["text/html, text/markdown"],
    ["text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"],
    ["text/markdown;q=0"],
    ["application/json"],
    ["text/plain"],
    ["text/*"],
    ["*/*;q=0.8, text/html"],
  ])("keeps HTML for %s", (accept) => {
    expect(prefersMarkdown(accept)).toBe(false);
  });

  it("prefers an explicit Markdown request over a bare wildcard for HTML", () => {
    expect(prefersMarkdown("*/*, text/markdown")).toBe(true);
  });
});
