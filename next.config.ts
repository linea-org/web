import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    qualities: [70, 75],
  },
  // The paintings and the cat are for this site's own pages.
  async headers() {
    return [
      {
        source: "/linea/scene/:file(.*\\.avif)",
        headers: [{ key: "Cross-Origin-Resource-Policy", value: "same-origin" }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "getlinea.app" }],
        destination: "https://www.getlinea.app/:path*",
        permanent: true,
      },
      // The blog's first page, and a topic's, have no number.
      { source: "/blog/page/1", destination: "/blog", permanent: true },
      { source: "/blog/topic/:topic/page/1", destination: "/blog/topic/:topic", permanent: true },
      {
        source: "/docs",
        destination: "https://docs.getlinea.app",
        permanent: true,
      },
      {
        source: "/getting-started",
        destination: "https://docs.getlinea.app/docs/getting-started",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
