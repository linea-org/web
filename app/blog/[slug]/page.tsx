import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorLink } from "@/components/blog/author-link";
import { Contents } from "@/components/blog/contents";
import { Cover } from "@/components/blog/cover";
import { PostBodyContent } from "@/components/blog/portable-text";
import { PostRows } from "@/components/blog/post-rows";
import { JsonLd } from "@/components/seo/json-ld";
import { LinkRows } from "@/components/site/link-rows";
import { Paint } from "@/components/site/paint";
import { SitePage } from "@/components/site/site-page";
import { HEADING, More } from "@/components/site/words";
import { formatPostDate, getPost, listPosts, relatedPosts } from "@/lib/blog";
import { contentsOf } from "@/lib/blog-contents";
import { faqFromBody } from "@/lib/blog-faq";
import { getProduct, PRODUCTS, type ProductSlug } from "@/lib/product";
import { articleGraph, breadcrumbGraph, faqGraph } from "@/lib/schema";
import { ogImageUrl, pageMeta } from "@/lib/seo";

/** Posts are about the runtime, so an untagged one still points at that page. */
const FALLBACK_PRODUCT: ProductSlug = "runtime";

/** The product pages a post's tags name, in the order the tags are given. */
function productsFor(tags: readonly string[]) {
  const slugs = tags
    .map((tag) => PRODUCTS.find((product) => product.name.toLowerCase() === tag.toLowerCase())?.slug)
    .filter((slug): slug is ProductSlug => slug !== undefined);

  return [...new Set(slugs.length > 0 ? slugs : [FALLBACK_PRODUCT])].map(
    (slug) => {
      const product = getProduct(slug);

      return {
        href: product.href,
        title: product.name,
        copy: product.hint,
      };
    },
  );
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
  const related = await relatedPosts(slug, meta.tags);

  const contents = contentsOf(body);
  const products = productsFor(meta.tags);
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
          {contents.length > 2 ? <Contents items={contents} /> : null}
          <div className="article-body">
            <Cover
              src={meta.image}
              alt={meta.imageAlt}
              width={meta.imageWidth || undefined}
              height={meta.imageHeight || undefined}
              eager
              sizes="(min-width: 46rem) 44rem, 100vw"
              className="article-cover"
            />
            <PostBodyContent value={body} contents={contents} />
          </div>
        </article>

        <section id="product" data-cta-placement="article_product" data-ga-location="article_product" className="part part-in column">
          <div data-arrive="" className="bend">
            <div aria-hidden className="bend-sky scenery">
              <Paint name="bend" widths={[480, 960]} phone="0rem" least={480} />
            </div>
            <div>
              <h2 className={HEADING}>Where this lives in Linea.</h2>
              <LinkRows items={products} />
            </div>
          </div>
        </section>

        {related.length > 0 ? (
          <section id="more" data-cta-placement="article_more" className="part part-in column">
            <div className="catalog-top">
              <h2 className={HEADING}>Keep reading</h2>
              <More href="/blog">All posts</More>
            </div>
            <PostRows posts={related.slice(0, 3)} />
          </section>
        ) : null}
      </main>
    </SitePage>
  );
}
