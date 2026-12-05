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

/** Temporary failures must not be cached: a shared cache would keep serving the error after the page recovers. */
const CACHEABLE = `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=86400`;

function markdownResponse(body: string, status: number, canonical?: string) {
  return new Response(body, {
    status,
    headers: {
      ...MARKDOWN_HEADERS,
      "Cache-Control": status >= 500 ? "no-store" : CACHEABLE,
      ...(canonical ? { Link: `<${canonical}>; rel="canonical"` } : {}),
    },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const { path = [] } = await params;
  // Route parameters arrive decoded, so a segment can hold a slash or a whole host ("/md/%2Fexample.com"). Encoding
  // each segment keeps it a path segment, and the origin check refuses anything that still escapes.
  const pathname = `/${path.map(encodeURIComponent).join("/")}`;
  const target = new URL(pathname, request.url);
  if (target.origin !== new URL(request.url).origin) {
    return markdownResponse(
      notFoundMarkdown(pathname, SITE_URL, `${DOCS_URL}/docs`),
      404
    );
  }
  const canonical = new URL(pathname, SITE_URL).toString();

  let upstream: Response;
  try {
    upstream = await fetch(target, {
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
