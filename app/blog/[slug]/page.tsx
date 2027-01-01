import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorLink } from "@/components/blog/author-link";
import { Contents } from "@/components/blog/contents";
import { Cover } from "@/components/blog/cover";
import { Card, PostCard } from "@/components/blog/post-card";
import { PostBodyContent } from "@/components/blog/portable-text";
import { JsonLd } from "@/components/seo/json-ld";
import { SitePage } from "@/components/site/site-page";
import { More } from "@/components/site/words";
import { formatPostDate, getPost, listPosts, relatedPosts } from "@/lib/blog";
import { contentsOf } from "@/lib/blog-contents";
import { faqFromBody } from "@/lib/blog-faq";
import { drawingsFor } from "@/lib/drawings";
import { getProduct, PRODUCTS, type ProductSlug } from "@/lib/product";
import { articleGraph, breadcrumbGraph, faqGraph } from "@/lib/schema";
import { ogImageUrl, pageMeta } from "@/lib/seo";

/** Posts are about the runtime, so an untagged one still points at that page. */
const FALLBACK_PRODUCT: ProductSlug = "runtime";

/** What a product page's card says at the end of a post. */
const ONWARD: Record<ProductSlug, { title: string; copy: string; label: string }> = {
  runtime: {
    title: "Linea runs your agent and saves every step",
    copy: "If a worker stops, another one takes over, and finished steps stay finished.",
    label: "See how the runtime works",
  },
  replay: {
    title: "Linea replays the step that failed",
    copy: "Run one step again with the exact input it saw, without running the rest.",
    label: "See how replay works",
  },
  memory: {
    title: "Linea remembers between runs",
    copy: "One run saves a fact, and a later run reads it back.",
    label: "See how memory works",
  },
};

/** The product pages a post's tags name, in the order the tags are given. */
function productsFor(tags: readonly string[]) {
  const slugs = tags
    .map((tag) => PRODUCTS.find((product) => product.name.toLowerCase() === tag.toLowerCase())?.slug)
    .filter((slug): slug is ProductSlug => slug !== undefined);

  return [...new Set(slugs.length > 0 ? slugs : [FALLBACK_PRODUCT])].map(getProduct);
}

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return (await listPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    return pageMeta({
      title: "Note",
      description: "A note from Linea Labs.",
      path: `/blog/${slug}`,
      index: false,
    });
  }

  const { meta } = post;
  const path = `/blog/${slug}`;
  const base = pageMeta({
    title: meta.title,
    // A post may carry its own title tag (brand last); otherwise the headline plus the site suffix.
    fullTitle: meta.seoTitle || undefined,
    description: meta.excerpt,
    path,
    type: "article",
  });

  return {
    ...base,
    authors: [{ name: meta.author }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: meta.date,
      modifiedTime: meta.updated,
      authors: [meta.author],
      tags: meta.tags,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    notFound();
  }

  const { meta, body } = post;
  const related = (await relatedPosts(slug, meta.tags)).slice(0, 2);

  const contents = contentsOf(body);
  const [product, ...others] = productsFor(meta.tags);
  const drawings = drawingsFor(related, [product.slug]);
  const faq = faqFromBody(body);

  return (
    <SitePage page="article">
      <JsonLd
        data={articleGraph({
          title: meta.title,
          description: meta.excerpt,
          path: `/blog/${slug}`,
          date: meta.date,
          modified: meta.updated,
          author: meta.author,
          image: ogImageUrl(`/blog/${slug}`),
        })}
      />
      <JsonLd
        data={breadcrumbGraph([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: meta.title, path: `/blog/${slug}` },
        ])}
      />
      {faq.length > 0 ? <JsonLd data={faqGraph(faq)} /> : null}
      <main className="page">
        <article className="article part-in">
          <header className="article-top">
            <p className="top-eyebrow">{meta.tags.join(" · ") || "Blog"}</p>
            <h1 className="font-serif leading-[1.03] font-normal tracking-[-0.03em] text-balance">{meta.title}</h1>
            {meta.excerpt ? <p className="article-lead">{meta.excerpt}</p> : null}
            <div className="article-by">
              <AuthorLink name={meta.author} showIcon />
              <time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
            </div>
          </header>
          <Cover
            src={meta.image}
            alt={meta.imageAlt}
            eager
            sizes="(min-width: 48rem) 54rem, 100vw"
            className={`article-cover ${meta.imageWidth * 9 < meta.imageHeight * 16 ? "is-shot" : ""}`}
          />
          {contents.length > 2 ? <Contents items={contents} /> : null}
          <div className="article-body">
            <PostBodyContent value={body} contents={contents} />
          </div>
        </article>

        <section aria-labelledby="onward" className="onward part-in">
          <h2 id="onward" className="font-serif">
            Keep going
          </h2>
          <div className="cards">
            <div id="product" data-cta-placement="article_product" data-ga-location="article_product" className="contents">
              <Card href={product.href} kind="Product" drawing={product.slug} size={related.length === 2 ? "wide" : "full"} {...ONWARD[product.slug]}>
                {others.length > 0 ? (
                  <p className="card-also">
                    Also:{" "}
                    {others.map(({ href, name }) => (
                      <Link key={href} href={href} className="text-link">
                        {name}
                      </Link>
                    ))}
                  </p>
                ) : null}
              </Card>
            </div>
            <div id="more" data-cta-placement="article_more" className="contents">
              {related.length === 2 ? related.map((post, i) => <PostCard key={post.slug} post={post} drawing={drawings[i]} size="narrow" />) : null}
            </div>
          </div>
          <More href="/blog" className="mt-6">
            All posts
          </More>
        </section>
      </main>
    </SitePage>
  );
}
