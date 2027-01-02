import type { BlogMeta } from "@/lib/blog-meta";

/** How many posts stand on top of the blog's first page, and how many follow in a list on every page. */
const ON_TOP = 3;
const PER_PAGE = 8;

export const BLOG = "/blog";

const countPages = (listed: number) => Math.max(1, Math.ceil(listed / PER_PAGE));
const listOn = <T,>(listed: readonly T[], page: number) => listed.slice((page - 1) * PER_PAGE, page * PER_PAGE);

/** One numbered page of all posts, newest first, or null when there is no such page. */
export function blogPage<T>(posts: readonly T[], page: number): { top: readonly T[]; list: readonly T[]; pages: number } | null {
  const listed = posts.slice(ON_TOP);
  const pages = countPages(listed.length);
  if (page < 1 || page > pages) return null;
  return { top: page === 1 ? posts.slice(0, ON_TOP) : [], list: listOn(listed, page), pages };
}

export type Topic = { name: string; slug: string; href: string; count: number };

const topicSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Every topic the posts have, by name. */
export function topicsOf(posts: readonly Pick<BlogMeta, "tags">[]): Topic[] {
  const names = [...new Set(posts.flatMap((post) => post.tags))].sort();
  return names.map((name) => ({ name, slug: topicSlug(name), href: `${BLOG}/topic/${topicSlug(name)}`, count: posts.filter((post) => post.tags.includes(name)).length }));
}

/** One numbered page of a topic's posts, or null when there is no such topic or page. */
export function topicPage<T extends Pick<BlogMeta, "tags">>(posts: readonly T[], slug: string, page: number): { topic: Topic; list: readonly T[]; pages: number } | null {
  const topic = topicsOf(posts).find((item) => item.slug === slug);
  if (!topic) return null;
  const listed = posts.filter((post) => post.tags.includes(topic.name));
  const pages = countPages(listed.length);
  if (page < 1 || page > pages) return null;
  return { topic, list: listOn(listed, page), pages };
}

/** The address of a page. The first page is the blog's or the topic's own address. */
export const pageHref = (base: string, page: number) => (page === 1 ? base : `${base}/page/${page}`);

/** The page a part of an address names. The first page has no number, and "02" or "two" name no page. */
export function pageNumber(text: string): number | null {
  return /^[1-9]\d{0,5}$/.test(text) && text !== "1" ? Number(text) : null;
}

/** The pages after the first, as address parts. */
export const laterPages = (pages: number) => Array.from({ length: pages - 1 }, (_, i) => String(i + 2));

/** The numbers to show: all of them up to seven pages, then the ends and the ones around the current page, with gaps between. */
export function pageLinks(current: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  // Seven places whatever the page, so the numbers do not move under the pointer.
  if (current <= 4) return [1, 2, 3, 4, 5, "gap", pages];
  if (current >= pages - 3) return [1, "gap", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "gap", current - 1, current, current + 1, "gap", pages];
}
