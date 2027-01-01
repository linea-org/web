import type { ReactNode } from "react";
import { Button } from "@/components/landing/button";
import { Icon } from "@/components/scene/icon";

/** One way onward, as the quiet button. */
export function More({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Button href={href} variant="secondary" externalIcon={false} className={`h-11! px-4.5! ${className}`}>
      {children}
      <Icon name="forward" className="size-4" />
    </Button>
  );
}

export const HEADING = "font-serif leading-[1.06] font-normal tracking-[-0.025em] text-balance";
export const SENTENCE = "part-sentence text-base leading-6 text-pretty sm:text-lg sm:leading-7";

/** What a section says: a heading, a sentence and, if it leads somewhere, one link. */
export function Words({ title, children, href, link }: { title: string; children: ReactNode; href?: string; link?: string }) {
  return (
    <div data-arrive="" className="part-words">
      <h2 className={HEADING}>{title}</h2>
      <div>
        <p className={SENTENCE}>{children}</p>
        {href ? (
          <More href={href} className="mt-5">
            {link}
          </More>
        ) : null}
      </div>
    </div>
  );
}
