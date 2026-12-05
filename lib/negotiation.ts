/**
 * Content negotiation for `Accept: text/markdown` (https://acceptmarkdown.com, RFC 9110 section 12.5.1).
 *
 * A client gets Markdown only when it asks for it more strongly than HTML: a higher q-value, or the same q-value from
 * a more specific range, or the same from equally specific ranges with Markdown listed first. A bare wildcard
 * (`*` / `*`, which is what curl, fetch and most crawlers send) stays on HTML.
 */

/** Where the Markdown renditions are served from. Never linked: the same URL with `Accept: text/markdown` is the public one. */
export const MARKDOWN_PREFIX = "/md";

type MediaRange = { type: string; subtype: string; q: number; index: number };

const MARKDOWN = { type: "text", subtype: "markdown" } as const;
const HTML = { type: "text", subtype: "html" } as const;

function parseQuality(value: string | undefined): number {
  if (value === undefined) return 1;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(1, Math.max(0, parsed));
}

export function parseAccept(header: string | null | undefined): MediaRange[] {
  if (!header) return [];
  const ranges: MediaRange[] = [];
  header.split(",").forEach((part, index) => {
    const [range, ...params] = part.split(";").map((piece) => piece.trim());
    const [type, subtype, ...rest] = (range ?? "").toLowerCase().split("/");
    if (!type || !subtype || rest.length > 0) return;
    const q = params
      .map((param) => /^q=(.+)$/i.exec(param)?.[1])
      .find((value) => value !== undefined);
    ranges.push({ type, subtype, q: parseQuality(q), index });
  });
  return ranges;
}

/** 2 for an exact match, 1 for `type/*`, 0 for `*` / `*`, -1 for no match. */
function specificity(range: MediaRange, target: { type: string; subtype: string }) {
  if (range.type === target.type && range.subtype === target.subtype) return 2;
  if (range.type === target.type && range.subtype === "*") return 1;
  if (range.type === "*" && range.subtype === "*") return 0;
  return -1;
}

/** The most specific range that covers the target decides its quality. */
function rank(ranges: MediaRange[], target: { type: string; subtype: string }) {
  let best: { q: number; specificity: number; index: number } | null = null;
  for (const range of ranges) {
    const level = specificity(range, target);
    if (level < 0) continue;
    if (!best || level > best.specificity) {
      best = { q: range.q, specificity: level, index: range.index };
    }
  }
  return best;
}

export function prefersMarkdown(header: string | null | undefined): boolean {
  const ranges = parseAccept(header);
  const markdown = rank(ranges, MARKDOWN);
  if (!markdown || markdown.q <= 0) return false;
  const html = rank(ranges, HTML);
  if (!html || html.q <= 0) return true;
  if (markdown.q !== html.q) return markdown.q > html.q;
  if (markdown.specificity !== html.specificity) {
    return markdown.specificity > html.specificity;
  }
  // Equally specific and equally wanted: the order the client wrote them in.
  return markdown.index < html.index;
}
