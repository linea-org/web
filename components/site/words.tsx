import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/scene/icon";

/** One link onward: underlined words and an arrow. */
export function More({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const outside = /^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {};
  return (
    <Link href={href} {...outside} className={`part-link inline-flex min-h-11 items-center gap-1.5 text-base font-medium ${className}`}>
      <span className="underline decoration-1 underline-offset-[5px]">{children}</span>
      <Icon name="forward" className="size-4" />
    </Link>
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
          <More href={href} className="mt-3">
            {link}
          </More>
        ) : null}
      </div>
    </div>
  );
}
