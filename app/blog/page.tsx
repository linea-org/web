import { BlogCatalog } from "@/components/blog/catalog";
import { LatestPosts } from "@/components/blog/latest-posts";
import { PageHero, Section } from "@/components/landing/section";
import { SiteChrome } from "@/components/landing/site-chrome";
import { HEADING_GAP } from "@/components/landing/ui";
import { listPosts } from "@/lib/blog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Blog",
  fullTitle: "Blog: AI agent runtime notes and checkpoints | Linea Labs",
  description:
    "Notes from the Linea Labs team on running an AI agent runtime in production: executing the graph, holding the checkpoint, and replaying a failed step.",
  path: "/blog",
});

export default async function BlogPage() {
  const posts = await listPosts();
  const featured = posts.slice(0, 3);
  const rest = posts.slice(3);

  return (
    <SiteChrome cta={false}>
      <main>
        <PageHero
          eyebrow="Blog"
          title="From the Linea team."
          lead="Notes on the host, the checkpoint, and the loop after a failure."
        >
          <LatestPosts posts={featured} />
        </PageHero>
        {rest.length > 0 ? (
          <Section id="latest">
            <h2 className="text-center font-serif text-4xl tracking-tight sm:text-5xl">Read the latest</h2>
            <div className={HEADING_GAP}>
              <BlogCatalog posts={rest} />
            </div>
          </Section>
        ) : null}
      </main>
    </SiteChrome>
  );
}
