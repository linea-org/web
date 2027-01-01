import type { ReactNode } from "react";
import { Band } from "@/components/landing/frame";
import { PageHero } from "@/components/landing/section";
import { SiteChrome } from "@/components/landing/site-chrome";
import { Container, SECTION_Y } from "@/components/landing/ui";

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

const LINK = "text-foreground underline underline-offset-4 hover:text-accent";

export function Mail({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} className={LINK}>
      {address}
    </a>
  );
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} className={LINK}>
      {children}
    </a>
  );
}

/** A plain reading page: the hero, then headed blocks of text. For pages a person (or an agent) reads top to bottom. */
export function LegalPage({
  eyebrow,
  title,
  lead,
  updated,
  blocks,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  updated?: string;
  blocks: LegalBlock[];
}) {
  return (
    <SiteChrome>
      <main>
        <PageHero eyebrow={eyebrow} title={title} lead={lead} />
        <Band rule={false}>
          <Container className={SECTION_Y}>
            <div className="mx-auto flex max-w-3xl flex-col gap-10">
              {updated ? (
                <p className="text-sm text-muted">Last updated {updated}.</p>
              ) : null}
              {blocks.map((block) => (
                <section
                  key={block.heading}
                  id={blockId(block.heading)}
                  className="flex scroll-mt-24 flex-col gap-3"
                >
                  <h2 className="text-xl font-medium tracking-tight">
                    {block.heading}
                  </h2>
                  {block.paragraphs?.map((paragraph, index) => (
                    <p key={index} className="text-base leading-7 text-muted">
                      {paragraph}
                    </p>
                  ))}
                  {block.items ? (
                    <ul className="flex list-disc flex-col gap-2 pl-5 text-base leading-7 text-muted">
                      {block.items.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
          </Container>
        </Band>
      </main>
    </SiteChrome>
  );
}
