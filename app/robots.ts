import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /md is how the Markdown version of a page is served; the public address is the page itself.
      disallow: ["/studio", "/md"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
