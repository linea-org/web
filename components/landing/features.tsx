import type { ReactNode } from "react";
import { Band } from "@/components/landing/frame";
import { CardText, HOME_CARD, HOME_GROUP_Y } from "@/components/landing/home-card";
import { RunGraph } from "@/components/landing/run-graph";
import { MemoryNotes } from "@/components/landing/scenes";
import { ArrowLink, FLUSH_LINK } from "@/components/landing/section";

const CARDS: {
  id: string;
  title: string;
  lead: string;
  link: { href: string; label: string };
  visual: ReactNode;
}[] = [
  {
    id: "product",
    title: "A crash doesn\u2019t lose the run.",
    lead: "The next worker starts from the last finished step.",
    link: { href: "/architecture", label: "See the architecture" },
    visual: <RunGraph stack />,
  },
  {
    id: "memory",
    title: "Memory that survives the run.",
    lead: "The next run reads what the last one learned.",
    link: { href: "/memory", label: "Explore memory" },
    visual: <MemoryNotes stack />,
  },
];

export function Features() {
  return (
    <Band rule={false} className="lp-defer">
      {/* pb-3: the audience card follows 12px below, as one group. */}
      <div className={`grid gap-3 lg:grid-cols-2 ${HOME_GROUP_Y} pb-3! sm:pb-3!`}>
        {CARDS.map((card) => (
          <article key={card.id} id={card.id} className={`lp-reveal flex scroll-mt-20 flex-col ${HOME_CARD}`}>
            <CardText title={card.title} lead={card.lead}>
              <ArrowLink href={card.link.href} className={`mt-1 ${FLUSH_LINK}`}>
                {card.link.label}
              </ArrowLink>
            </CardText>
            {/* Both visuals fill the card, so the pair always ends level. */}
            <div className="mt-5 grid flex-1">{card.visual}</div>
          </article>
        ))}
      </div>
    </Band>
  );
}
