import type { ReactNode } from "react";
import { PostCards } from "@/components/blog/post-card";
import { CodeBlock } from "@/components/product/code-block";
import { JsonLd } from "@/components/seo/json-ld";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { relatedPosts } from "@/lib/blog";
import { faqsFor } from "@/lib/faq";
import type { Product } from "@/lib/product";
import { breadcrumbGraph } from "@/lib/schema";

type Section = { title: string; copy: string; href: string; link: string };

/** A part of Linea on a page of its own: what it is, a real screen of it at work, what it does for you, its data, and where to go on. */
export async function ProductPage({
  product,
  says,
  demo,
  notes,
  example,
  questions,
  tags,
  last,
}: {
  product: Product;
  says: string;
  demo: ReactNode;
  notes: Section & { items: readonly { what: string; linea: string; small: string }[] };
  example: Section & { code: string };
  questions: string[];
  /** What the posts under "Read more" are about, the subject first. */
  tags: string[];
  last: string;
}) {
  const { slug, name, href, title } = product;
  return (
    <SitePage page={slug}>
      <JsonLd
        data={breadcrumbGraph([
          { name: "Home", path: "/" },
          { name, path: href },
        ])}
      />
      <main className="page">
        <div data-cta-placement={`${slug}_top`} data-ga-location={`${slug}_top`}>
          <PageTop eyebrow={name} title={title} action={<Waitlist />}>
            {says}
          </PageTop>
          <div className="part-in">{demo}</div>
        </div>

        <section data-cta-placement={`${slug}_notes`} data-ga-location={`${slug}_notes`} className="part">
          <div className="part-in column">
            <Words title={notes.title} href={notes.href} link={notes.link}>
              {notes.copy}
            </Words>
          </div>
          <ul data-arrive="" className="who part-in">
            {notes.items.map(({ what, linea, small }) => (
              <li key={what}>
                <h3 className="font-serif">{what}</h3>
                <p>{linea}</p>
                <small>{small}</small>
              </li>
            ))}
          </ul>
        </section>

        <section data-cta-placement={`${slug}_example`} data-ga-location={`${slug}_example`} className="part part-in column">
          <Words title={example.title} href={example.href} link={example.link}>
            {example.copy}
          </Words>
          <div data-arrive="" className="mt-9">
            <CodeBlock code={example.code} lang="json" />
          </div>
        </section>

        <section data-cta-placement={`${slug}_questions`} data-ga-location={`${slug}_questions`} className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Questions</h2>
          </div>
          <Questions items={faqsFor(...questions)} />
        </section>

        <section data-cta-placement={`${slug}_reading`} data-ga-location={`${slug}_reading`} className="part part-in">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Read more</h2>
          </div>
          <PostCards posts={await relatedPosts("", tags, 3)} />
        </section>

        <NextStep placement={`${slug}_next`} title={last}>
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
