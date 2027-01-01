import type { ReactNode } from "react";
import { ArrowLink, HOME_H2, HOME_TEXT } from "@/components/landing/section";

/** One scene of the home page's run: a centered heading, then the run straight on the page background. */
export function Scene({
  id,
  title,
  lead,
  link,
  children,
}: {
  id: string;
  title: string;
  lead: string;
  link: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-14 px-5 py-12 sm:px-8 lg:py-16">
      <div className="lp-reveal flex flex-col items-start lg:items-center lg:text-center">
        <h2 className={HOME_H2}>{title}</h2>
        <p className={`mt-3 ${HOME_TEXT}`}>{lead}</p>
      </div>
      <div className="mt-8 lg:mt-12">{children}</div>
      <div className="mt-4 flex lg:mt-6 lg:justify-center">
        <ArrowLink href={link.href} className="-ml-3 text-base! lg:ml-0">
          {link.label}
        </ArrowLink>
      </div>
    </section>
  );
}

/** Questions and posts: the heading on the left, plain rows on the right. */
export function ListSection({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-14 px-5 py-10 sm:px-8 lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-8 lg:py-14">
      <div className="flex items-end justify-between gap-4 lg:flex-col lg:items-start lg:justify-start lg:gap-2">
        <h2 className={HOME_H2}>{title}</h2>
        {action}
      </div>
      <div className="mt-4 lg:mt-0">{children}</div>
    </section>
  );
}
