import { DOCS_URL } from "@/lib/docs";
import {
  htmlToMarkdown,
  notFoundMarkdown,
  unavailableMarkdown,
} from "@/lib/markdown";
import { SITE_URL } from "@/lib/site";

/** The Markdown rendition of a page, reached by the proxy for `Accept: text/markdown`. Rendered from the page's own HTML so the two cannot drift. */
const MARKDOWN_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept",
} as const;

const REVALIDATE_SECONDS = 3600;

function markdownResponse(body: string, status: number, canonical?: string) {
  return new Response(body, {
    status,
    headers: {
      ...MARKDOWN_HEADERS,
      "Cache-Control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=86400`,
      ...(canonical ? { Link: `<${canonical}>; rel="canonical"` } : {}),
    },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const { path = [] } = await params;
  const pathname = `/${path.join("/")}`;
  const canonical = new URL(pathname, SITE_URL).toString();

  let upstream: Response;
  try {
    upstream = await fetch(new URL(pathname, request.url), {
      headers: { Accept: "text/html" },
      redirect: "manual",
      next: { revalidate: REVALIDATE_SECONDS },
    });
  } catch {
    return markdownResponse(unavailableMarkdown(SITE_URL), 503);
  }

  if (upstream.status >= 300 && upstream.status < 400) {
    const location = upstream.headers.get("location");
    return new Response(null, {
      status: upstream.status,
      headers: { ...(location ? { Location: location } : {}), Vary: "Accept" },
    });
  }
  if (upstream.status === 404) {
    return markdownResponse(
      notFoundMarkdown(pathname, SITE_URL, `${DOCS_URL}/docs`),
      404
    );
  }
  if (!upstream.ok) {
    return markdownResponse(unavailableMarkdown(SITE_URL), 502);
  }

  const html = await upstream.text();
  return markdownResponse(htmlToMarkdown(html, SITE_URL), 200, canonical);
}

export { GET as HEAD };
