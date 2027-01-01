import type { ReactNode } from "react";
import { Frame } from "@/components/landing/frame";
import { PageCta } from "@/components/landing/page-cta";
import { SitePage } from "@/components/site/site-page";

/** The frame of the pages that still have their first design: the shared header and footer, around the old column. */
export function SiteChrome({ children, cta = true }: { children: ReactNode; cta?: boolean }) {
  return (
    <SitePage page="page">
      <Frame>
        {children}
        {cta ? <PageCta /> : null}
      </Frame>
    </SitePage>
  );
}
