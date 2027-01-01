import Link from "next/link";
import { BlogCatalog } from "@/components/blog/catalog";
import { Cover } from "@/components/blog/cover";
import { PostMeta } from "@/components/blog/post-rows";
import { PageTop } from "@/components/site/page-top";
import { SitePage } from "@/components/site/site-page";
import { HEADING } from "@/components/site/words";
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
  const newest = posts[0];

  return (
    <SitePage page="blog">
      <main className="page">
        <PageTop eyebrow="Blog" title="From the Linea team.">
          Notes on the host, the checkpoint, and the loop after a failure.
        </PageTop>
        {newest ? (
          <section data-cta-placement="blog_newest" className="part-in">
            <Link href={`/blog/${newest.slug}`} className="newest">
              <Cover src={newest.image} eager sizes="(min-width: 74rem) 42rem, (min-width: 64rem) 58vw, 100vw" />
              <div>
                <PostMeta post={newest} />
                <h2 className={HEADING}>{newest.title}</h2>
                <p>{newest.excerpt}</p>
              </div>
            </Link>
          </section>
        ) : null}
        {posts.length > 1 ? (
          <section id="latest" data-cta-placement="blog_latest" className="part part-in">
            <BlogCatalog posts={posts} featured={newest.slug} />
          </section>
        ) : null}
      </main>
    </SitePage>
  );
}
