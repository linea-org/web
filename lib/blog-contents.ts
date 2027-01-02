import type { PostBody } from "@/lib/blog";

type Block = { _key?: string; style?: string; children?: { text?: string }[] };

export type ContentsItem = { key: string; id: string; text: string };

/** A post's main headings, in order, with an id for each to link to. Two headings with the same words get two ids. */
export function contentsOf(body: PostBody): ContentsItem[] {
  const used = new Map<string, number>();
  return ((Array.isArray(body) ? body : []) as Block[])
    .filter((block) => block.style === "h2" && block._key)
    .map((block) => {
      const text = (block.children ?? []).map((child) => child.text ?? "").join("").replace(/\s+/g, " ").trim();
      const slug = text.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
      const count = (used.get(slug) ?? 0) + 1;
      used.set(slug, count);
      return { key: block._key as string, id: count > 1 ? `${slug}-${count}` : slug, text };
    })
    .filter((item) => item.text);
}
