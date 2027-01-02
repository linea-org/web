import type { ReactNode } from "react";
import { accentTitle } from "@/components/landing/accent-title";
import { Band } from "@/components/landing/frame";
import {
  Container,
  HEADING_GAP,
  SECTION_Y,
} from "@/components/landing/ui";

const TITLE_GAP = "mt-3";
const LEAD_GAP = "mt-5";

/** The label over a page's title: a tinted pill. */
function PageLabel({ children }: { children: ReactNode }) {
  return (
    <p
      className="inline-flex items-center rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 text-xs leading-none font-medium tracking-tight text-accent"
    >
      {children}
    </p>
  );
}

/** Top of an inner page: centered like the landing hero and the post header. */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Band>
      <Container gaLocation="hero" className={`relative z-10 ${SECTION_Y}`}>
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <PageLabel>{eyebrow}</PageLabel>
          <h1
            className={`${TITLE_GAP} font-serif text-[2.5rem] leading-[1.04] font-normal tracking-[-0.03em] text-balance sm:text-5xl lg:text-[4rem]`}
          >
            {accentTitle(title)}
          </h1>
          {lead ? (
            <p
              className={`${LEAD_GAP} max-w-2xl text-base leading-7 text-pretty text-muted sm:text-lg sm:leading-8`}
            >
              {lead}
            </p>
          ) : null}
        </div>
        {children ? <div className={HEADING_GAP}>{children}</div> : null}
      </Container>
    </Band>
  );
}

/** One section of the page, with the shared space above and below. */
export function Section({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <Band className="lp-defer">
      <section id={id} className={`px-5 sm:px-8 ${SECTION_Y}`}>
        {children}
      </section>
    </Band>
  );
}
