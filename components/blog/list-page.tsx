import type { ComponentProps } from "react";
import { BlogCatalog } from "@/components/blog/catalog";
import { PageHero } from "@/components/landing/section";
import { SiteChrome } from "@/components/landing/site-chrome";

/** A later page of the blog, or a page of one topic: a short top, then the list. */
export function ListPage({ title, ...catalog }: { title: string } & ComponentProps<typeof BlogCatalog>) {
  return (
    <SiteChrome cta={false}>
      <main>
        <PageHero eyebrow="Blog" title={title}>
          <div data-cta-placement="blog_list">
            <BlogCatalog {...catalog} />
          </div>
        </PageHero>
      </main>
    </SiteChrome>
  );
}
