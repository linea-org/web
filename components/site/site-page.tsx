import type { ReactNode } from "react";
import { Search } from "@/components/landing/search";
import { Arrivals } from "@/components/site/arrivals";
import { Evening } from "@/components/site/evening";
import { SceneFooter } from "@/components/site/footer";
import { SceneHeader } from "@/components/site/header";
import { listPosts } from "@/lib/blog";
import { getSearchEntries } from "@/lib/search-entries";
import "./site.css";

/**
 * The frame of every page: the header, the page's own `<main>`, the newsletter and the footer. `page` names it in
 * analytics. The home page has its own ending.
 */
export async function SitePage({ page, ending = true, children }: { page: string; ending?: boolean; children: ReactNode }) {
  const covers = Object.fromEntries((await listPosts()).map(({ slug, image }) => [`/blog/${slug}`, image]));
  return (
    <div id="top" className="scene relative isolate flex min-h-dvh flex-col overflow-clip">
      <SceneHeader search={<Search entries={await getSearchEntries()} />} covers={covers} />
      {children}
      {ending ? <Evening page={page} /> : null}
      <SceneFooter />
      <Arrivals />
    </div>
  );
}
