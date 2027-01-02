import type { ReactNode } from "react";
import { Frame } from "@/components/landing/frame";
import { SitePage } from "@/components/site/site-page";

/** The frame of the blog's list pages: the shared header and footer, around a wide column. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <SitePage page="page">
      <Frame>{children}</Frame>
    </SitePage>
  );
}
