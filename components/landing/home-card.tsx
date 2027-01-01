import type { ReactNode } from "react";
import { HOME_H2, HOME_TEXT } from "@/components/landing/section";

/** One card style for the whole home page, so text always sits in the same frame as its visual. */
export const HOME_CARD = "rounded-[18px] border border-white/10 bg-white/[0.04] p-5 sm:p-8";
/** Space above and below each group of cards: 64 / 80px between groups. */
export const HOME_GROUP_Y = "px-5 py-8 sm:px-8 sm:py-10";

/** Heading, line and link, always stacked on the card's left edge. */
export function CardText({ title, lead, children }: { title: ReactNode; lead: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-start">
      <h2 className={HOME_H2}>{title}</h2>
      <p className={`mt-3 ${HOME_TEXT}`}>{lead}</p>
      {children}
    </div>
  );
}
