import type { ReactNode } from "react";
import { Icon } from "@/components/scene/icon";
import { PageTop } from "@/components/site/page-top";
import { SitePage } from "@/components/site/site-page";
import "./legal-page.css";

export type LegalBlock = {
  heading: string;
  paragraphs?: ReactNode[];
  items?: ReactNode[];
};

/** "Analytics and cookies" becomes "analytics-and-cookies", so a page can link straight to a block. */
export function blockId(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function Mail({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} className="text-link">
      {address}
    </a>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-link">
      {children}
    </a>
  );
}

/** What is on the page: beside the text where there is a margin for it, folded above it where there is not. */
function Contents({ blocks }: { blocks: LegalBlock[] }) {
  const list = (
    <ol>
      {blocks.map(({ heading }) => (
        <li key={heading}>
          <a href={`#${blockId(heading)}`}>{heading}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav aria-label="On this page" className="toc toc-wide">
        <p>On this page</p>
        {list}
      </nav>
      <details data-twice className="toc toc-phone">
        <summary>
          On this page
          <Icon name="plus" className="size-4" />
        </summary>
        {list}
      </details>
    </>
  );
}

/** The privacy policy and the terms: laid out as an article is, with what is in them in the margin. */
export function LegalPage({
  page,
  eyebrow,
  title,
  lead,
  updated,
  blocks,
}: {
  /** Names the page in analytics. */
  page: string;
  eyebrow: string;
  title: string;
  lead: string;
  updated: string;
  blocks: LegalBlock[];
}) {
  return (
    <SitePage page={page}>
      <main className="page">
        <PageTop eyebrow={eyebrow} title={title}>
          {lead}
        </PageTop>
        <div data-cta-placement={`${page}_text`} data-ga-location={`${page}_text`} className="article legal part-in">
          <Contents blocks={blocks} />
          <div className="article-body">
            <p className="legal-date">Last updated {updated}.</p>
            {blocks.map(({ heading, paragraphs, items }) => (
              <section key={heading} id={blockId(heading)} className="legal-block">
                <h2 className="font-serif">{heading}</h2>
                {paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                {items ? (
                  <ul>
                    {items.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </div>
      </main>
    </SitePage>
  );
}
