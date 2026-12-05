import { NextResponse, type NextRequest } from "next/server";
import { MARKDOWN_PREFIX, prefersMarkdown } from "@/lib/negotiation";

/**
 * Serves a page as Markdown when the client asks for `text/markdown`; every other request goes on to the HTML page.
 * The Markdown response carries `Vary: Accept`. (Next sets its own Vary list on prerendered pages and ignores one added here
 * or in next.config.ts. This proxy runs before the edge cache on Vercel, so the two renditions are cached under different keys.)
 */
export default function proxy(request: NextRequest) {
  const readOnly = request.method === "GET" || request.method === "HEAD";
  if (readOnly && prefersMarkdown(request.headers.get("accept"))) {
    const url = request.nextUrl.clone();
    url.pathname = `${MARKDOWN_PREFIX}${url.pathname === "/" ? "" : url.pathname}`;
    return NextResponse.rewrite(url, { headers: { Vary: "Accept" } });
  }
  return NextResponse.next();
}

export const config = {
  // Pages only: not Next's own files, the JSON error namespace, the studio, or anything with a file extension
  // (robots.txt, sitemap.xml, llms.txt, openapi.json, images).
  matcher: ["/((?!_next/|api/|api$|md/|md$|studio|.*\\..*).*)"],
};
