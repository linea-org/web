import { describe, expect, it } from "vitest";
import { pageMeta } from "./seo";
import { blogPage, laterPages, pageHref, pageLinks, pageNumber, topicPage, topicsOf } from "./blog-pages";

const posts = (count: number, tags: string[] = ["Runtime"]) => Array.from({ length: count }, (_, i) => ({ id: i, tags }));

describe("blogPage", () => {
  it.each([
    [0, [0]],
    [3, [3]],
    [4, [4]],
    [11, [11]],
    [12, [11, 1]],
    [17, [11, 6]],
  ])("puts %i posts on pages of %j, each post once and in order", (count, sizes) => {
    const all = posts(count);
    const pages = sizes.map((_, i) => blogPage(all, i + 1)!);
    expect(pages.map(({ top, list }) => top.length + list.length)).toEqual(sizes);
    expect(pages.flatMap(({ top, list }) => [...top, ...list])).toEqual(all);
    expect(pages.every((page) => page.pages === sizes.length)).toBe(true);
    expect(blogPage(all, sizes.length + 1)).toBeNull();
    expect(blogPage(all, 0)).toBeNull();
  });

  it("has the three latest on top of the first page only", () => {
    expect(blogPage(posts(17), 1)!.top).toHaveLength(3);
    expect(blogPage(posts(17), 2)!.top).toHaveLength(0);
  });
});

describe("topicPage", () => {
  it.each([
    [1, [1]],
    [8, [8]],
    [9, [8, 1]],
  ])("puts a topic's %i posts on pages of %j", (count, sizes) => {
    const all = [...posts(2, ["Other"]), ...posts(count, ["Runtime", "Ops"])];
    const pages = sizes.map((_, i) => topicPage(all, "ops", i + 1)!);
    expect(pages.map(({ list }) => list.length)).toEqual(sizes);
    expect(pages.flatMap(({ list }) => list)).toEqual(all.slice(2));
    expect(topicPage(all, "ops", sizes.length + 1)).toBeNull();
  });

  it("knows a topic by its readable address only", () => {
    const all = posts(1, ["Human approval"]);
    expect(topicsOf(all)).toEqual([{ name: "Human approval", slug: "human-approval", href: "/blog/topic/human-approval", count: 1 }]);
    expect(topicPage(all, "Human approval", 1)).toBeNull();
    expect(topicPage(all, "nothing", 1)).toBeNull();
  });
});

describe("addresses and numbers", () => {
  it("gives the first page no number", () => {
    expect([pageHref("/blog", 1), pageHref("/blog", 2), pageHref("/blog/topic/runtime", 2)]).toEqual(["/blog", "/blog/page/2", "/blog/topic/runtime/page/2"]);
    expect(["1", "0", "02", "-2", "2.0", "two", ""].map(pageNumber)).toEqual(Array(7).fill(null));
    expect(pageNumber("2")).toBe(2);
    expect([laterPages(1), laterPages(3)]).toEqual([[], ["2", "3"]]);
  });

  it("shortens a long row around the current page", () => {
    expect(pageLinks(1, 2)).toEqual([1, 2]);
    expect(pageLinks(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pageLinks(4, 12)).toEqual([1, 2, 3, 4, 5, "gap", 12]);
    expect(pageLinks(6, 12)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
    expect(pageLinks(9, 12)).toEqual([1, "gap", 8, 9, 10, 11, 12]);
  });
});

describe("search", () => {
  it("gives a page kept out of search no canonical address, and every other page its own", () => {
    const meta = { title: "Blog: Memory", description: "", path: "/blog/topic/memory" };
    const hidden = pageMeta({ ...meta, index: false });
    expect(hidden.robots).toEqual({ index: false, follow: true });
    expect(hidden.alternates?.canonical).toBeNull();
    expect(pageMeta({ ...meta, path: "/blog/page/2" }).alternates?.canonical).toBe("https://www.getlinea.app/blog/page/2");
  });
});
