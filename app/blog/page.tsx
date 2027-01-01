import { BlogCatalog } from "@/components/blog/catalog";
import { PageTop } from "@/components/site/page-top";
import { SitePage } from "@/components/site/site-page";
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
  return (
    <SitePage page="blog">
      <main className="page">
        <PageTop
          eyebrow="Blog"
          title={
            <>
              From the <em>Linea team.</em>
            </>
          }
        >
          Notes on the host, the checkpoint, and the loop after a failure.
        </PageTop>
        <div data-cta-placement="blog_posts" data-ga-location="blog_posts" className="part-in">
          <BlogCatalog posts={await listPosts()} />
        </div>
      </main>
    </SitePage>
  );
}
