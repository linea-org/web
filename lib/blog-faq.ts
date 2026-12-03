import type { PostBody } from "@/lib/blog";

type Span = { _type?: string; text?: string };
type Block = { _type?: string; style?: string; children?: Span[] };

function textOf(block: Block): string {
  return (block.children ?? [])
    .map((child) => (child._type === "span" ? (child.text ?? "") : ""))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

const FAQ_HEADINGS = new Set(["faq", "frequently asked questions"]);

/**
 * Question and answer pairs from a post's FAQ section, for FAQPage structured data. The section
 * is an h2 named "FAQ", then one h3 per question with the answer in the paragraphs under it, up
 * to the next h2. Returns an empty list when the post has no section like that, so the page
 * emits nothing it cannot back up with visible text. Answers are plain text; links are kept in
 * the visible page, not in the data.
 */
export function faqFromBody(body: PostBody): { q: string; a: string }[] {
  const blocks = (Array.isArray(body) ? body : []) as Block[];
  const start = blocks.findIndex(
    (block) => block.style === "h2" && FAQ_HEADINGS.has(textOf(block).toLowerCase()),
  );
  if (start === -1) {
    return [];
  }

  const items: { q: string; answer: string[] }[] = [];

  for (const block of blocks.slice(start + 1)) {
    if (block.style === "h2") {
      break;
    }
    if (block.style === "h3") {
      items.push({ q: textOf(block), answer: [] });
    } else if (block.style === "normal" && items.length > 0) {
      const text = textOf(block);
      if (text) {
        items[items.length - 1].answer.push(text);
      }
    }
  }

  return items
    .filter((item) => item.q && item.answer.length > 0)
    .map((item) => ({ q: item.q, a: item.answer.join(" ") }));
}
