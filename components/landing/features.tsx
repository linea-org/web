import Link from "next/link";
import type { ReactNode } from "react";
import { Band } from "@/components/landing/frame";
import { RunGraph } from "@/components/landing/run-graph";
import { MemoryNotes } from "@/components/landing/scenes";
import { ArrowIcon, PageLabel } from "@/components/landing/section";
import { SECTION_Y } from "@/components/landing/ui";

const ROWS: {
  id: string;
  eyebrow: string;
  title: [string, string];
  lead: string;
  link: { href: string; label: string };
  visual: ReactNode;
}[] = [
  {
    id: "product",
    eyebrow: "Runtime",
    title: ["The host", "runs the graph."],
    lead: "A crashed run picks up from the last step that finished.",
    link: { href: "/architecture", label: "See the architecture" },
    visual: <RunGraph />,
  },
  {
    id: "memory",
    eyebrow: "Memory",
    title: ["Memory that", "survives the run."],
    lead: "The next run reads what the last one learned.",
    link: { href: "/memory", label: "Explore memory" },
    visual: <MemoryNotes />,
  },
];

export function Features() {
  return (
    <Band rule={false} className="lp-defer">
      {/* Tighter than SECTION_GAP on phones: 96px between stacked rows read as empty. */}
      <div className={`flex flex-col gap-20 px-5 sm:gap-28 sm:px-8 lg:gap-32 ${SECTION_Y}`}>
        {ROWS.map((row, index) => {
          const flip = index % 2 === 1;

          return (
            <article
              key={row.id}
              id={row.id}
              className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
            >
              <div className={`lp-reveal ${flip ? "lg:order-2 lg:pl-8" : ""}`}>
                <PageLabel>{row.eyebrow}</PageLabel>
                {/* Natural, balanced wrap while stacked; the two-line break only beside the visual. */}
                <h2 className="mt-4 text-[2rem] leading-[1.08] font-medium tracking-[-0.04em] text-balance sm:text-5xl sm:leading-[1.05]">
                  {row.title[0]} <br className="hidden lg:inline" />
                  {row.title[1]}
                </h2>
                <p className="mt-5 text-base leading-7 text-muted lg:max-w-md">
                  {row.lead}
                </p>
                <Link
                  href={row.link.href}
                  className="lp-press group mt-4 inline-flex h-10 items-center lg:mt-6 gap-1.5 rounded-md px-3 text-sm leading-none font-medium tracking-tight text-foreground outline-none hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  {row.link.label}
                  <ArrowIcon />
                </Link>
              </div>
              <div className={`lp-reveal ${flip ? "lg:order-1" : ""}`}>{row.visual}</div>
            </article>
          );
        })}
      </div>
    </Band>
  );
}
