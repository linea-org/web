import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drawingOf } from "./drawings";
import { onwardOf } from "./onward";
import { READING } from "./reading";
import published from "./onward.posts.json";

/** Counts how often each thing is there, the most frequent first. */
const tally = (list: readonly string[]) => [...list.reduce((seen, item) => seen.set(item, (seen.get(item) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);

const rows = (posts: typeof published) => onwardOf(posts).map(({ lead, more }, i) => ({ post: posts[i], own: drawingOf(posts[i]), lead, more: more.map((to) => posts[to]), drawings: [lead.drawing, ...more.map((to) => drawingOf(posts[to]))] }));

describe("Read more on the product pages", () => {
  it("names published posts, with no drawing twice in a row of cards and no post on more than two pages", () => {
    const pages = Object.values(READING);
    for (const slugs of pages) {
      const posts = slugs.map((slug) => published.find((post) => post.slug === slug)!);
      expect(new Set(posts.map(drawingOf)).size).toBe(3);
    }
    expect(tally(pages.flat())[0][1]).toBeLessThanOrEqual(2);
  });
});

describe("the end of every post", () => {
  const all = rows(published);

  it("shows three different drawings, none of them the post's own, and all of them on disk", () => {
    for (const { post, own, drawings } of all) {
      expect(new Set([own, ...drawings]).size, post.slug).toBe(4);
      for (const drawing of drawings) expect(existsSync(`public/linea/drawings/${drawing}.svg`), drawing).toBe(true);
    }
  });

  it("repeats no drawing on more than four posts", () => {
    expect(tally(all.flatMap(({ drawings }) => drawings))[0][1]).toBeLessThanOrEqual(4);
  });

  it("recommends every post, and none under more than four others", () => {
    const times = tally(all.flatMap(({ more }) => more.map(({ slug }) => slug)));
    expect(times).toHaveLength(published.length);
    expect(times[0][1]).toBeLessThanOrEqual(4);
  });

  it("gives each post a product card with words of its own", () => {
    expect(new Set(all.map(({ lead }) => lead.title)).size).toBe(published.length);
  });

  it("finds a place for new posts by itself", () => {
    const fresh = [
      { slug: "retry-a-step-that-failed", title: "Retry a step that failed", excerpt: "When to retry a step and when to stop the run.", tags: ["Runtime", "Ops"] },
      { slug: "remember-a-team", title: "Remember a team", excerpt: "Keep a team's rules in memory between runs.", tags: ["Memory"] },
      { slug: "a-note", title: "A note", excerpt: "", tags: [] },
    ];
    const more = rows([...fresh, ...published]);
    expect(more.slice(0, 3).map(({ lead }) => lead.href)).toEqual(["/runtime", "/memory", "/architecture"]);
    for (const { own, drawings } of more) expect(new Set([own, ...drawings]).size).toBe(4);
    expect(tally(more.flatMap(({ drawings }) => drawings))[0][1]).toBeLessThanOrEqual(5);
  });

  it("needs no other post to work", () => {
    expect(onwardOf(published.slice(0, 1))[0].more).toEqual([]);
    expect(onwardOf([])).toEqual([]);
  });
});
