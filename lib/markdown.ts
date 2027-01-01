import { NodeHtmlMarkdown } from "node-html-markdown";

const converter = new NodeHtmlMarkdown({
  bulletMarker: "-",
  codeFence: "```",
  useInlineLinks: true,
  maxConsecutiveNewlines: 2,
});

const NOISE = [
  /<script\b[\s\S]*?<\/script>/gi,
  /<style\b[\s\S]*?<\/style>/gi,
  /<noscript\b[\s\S]*?<\/noscript>/gi,
  /<template\b[\s\S]*?<\/template>/gi,
  /<svg\b[\s\S]*?<\/svg>/gi,
  /<iframe\b[\s\S]*?<\/iframe>/gi,
  /<canvas\b[\s\S]*?<\/canvas>/gi,
  /<!--[\s\S]*?-->/g,
];

function decode(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");
}

/** The page title as the page gives it. */
export function titleOf(html: string): string | null {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = match?.[1]?.trim();
  return title ? decode(title) : null;
}

/** What a reader sees: the content of `<main>`, or the body when a page has none. */
function contentOf(html: string): string {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/i.exec(html);
  if (main?.[1]) return main[1];
  const body = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html);
  return body?.[1] ?? html;
}

/**
 * Drops each element, with all it holds, that carries `inert` (a demo nobody can use, which has words of its own next to
 * it) or `data-twice` (a second copy for another screen size).
 */
function withoutCopies(html: string): string {
  const open = /<(\w+)\b[^>]*?\s(?:inert|data-twice)(?:=""|="true")?(?=[\s>])[^>]*>/i;
  for (let found = open.exec(html); found; found = open.exec(html)) {
    const tags = new RegExp(`<(/?)${found[1]}\\b[^>]*>`, "gi");
    tags.lastIndex = found.index;
    let depth = 0;
    let end = html.length;
    for (let tag = tags.exec(html); tag; tag = tags.exec(html)) {
      depth += tag[1] ? -1 : 1;
      if (depth === 0) {
        end = tags.lastIndex;
        break;
      }
    }
    html = html.slice(0, found.index) + html.slice(end);
  }
  return html;
}

/** Links on the page are root-relative; an agent reading Markdown has no base URL to resolve them against. */
function absolutizeLinks(markdown: string, origin: string): string {
  return markdown.replace(/\]\((\/(?!\/)[^)\s]*)\)/g, (_, path: string) => `](${origin}${path})`);
}

/** Next serves images through `/_next/image?url=<encoded path>`; the path is what a reader wants. */
function originalImagePath(src: string): string {
  if (!src.startsWith("/_next/image")) return src;
  const url = new URL(src.replace(/&amp;/g, "&"), "http://x");
  return url.searchParams.get("url") ?? src;
}

/** Shapes the markup so what Markdown flattens (cards, buttons, decorative images) still reads as separate things. */
function tidy(content: string): string {
  return content
    .replace(/<img\b[^>]*\balt=(""|'')[^>]*>/gi, "")
    .replace(/(<img\b[^>]*\bsrc=")([^"]*)(")/gi, (_, a: string, src: string, b: string) => `${a}${originalImagePath(src)}${b}`)
    .replace(/<\/a>\s*(?=<a\b)/gi, "</a>\n")
    .replace(/<(h[1-6]|p|div|li|button)\b/gi, " <$1")
    .replace(/<\/(h[1-6]|p|div|li|button)>(?=\s*<)/gi, "</$1> ")
    // Layout is CSS here, so two sibling spans are two things, not one word.
    .replace(/<\/span>(?=<span\b)/gi, "</span> ");
}

export function htmlToMarkdown(html: string, origin: string): string {
  let content = contentOf(html);
  for (const pattern of NOISE) content = content.replace(pattern, "");
  content = tidy(withoutCopies(content));
  const title = titleOf(html);
  const body = absolutizeLinks(converter.translate(content), origin).trim();
  const heading = title && !/^#\s/.test(body) ? `# ${title}\n\n` : "";
  return `${heading}${body}\n`;
}

/** A Markdown error body for an agent: what happened, and where the useful pages are. */
export function notFoundMarkdown(path: string, origin: string, docsUrl: string): string {
  return [
    "# 404: page not found",
    "",
    `There is no page at \`${path}\` on ${new URL(origin).host}. It may have moved, or it may never have existed.`,
    "",
    "Where to go instead:",
    "",
    `- [llms.txt](${origin}/llms.txt): what Linea is and where its pages are`,
    `- [Sitemap](${origin}/sitemap.xml): every page on the site`,
    `- [Documentation](${docsUrl}): architecture, the public API and security boundaries`,
    `- [Home](${origin}/)`,
    "",
  ].join("\n");
}

export function unavailableMarkdown(origin: string): string {
  return [
    "# Page temporarily unavailable",
    "",
    "The page could not be rendered just now. Try again in a moment.",
    "",
    `- [llms.txt](${origin}/llms.txt)`,
    `- [Sitemap](${origin}/sitemap.xml)`,
    "",
  ].join("\n");
}
