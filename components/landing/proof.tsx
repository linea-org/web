import { Band } from "@/components/landing/frame";
import { CardText, HOME_CARD, HOME_GROUP_Y } from "@/components/landing/home-card";
import { ArrowLink, FLUSH_LINK } from "@/components/landing/section";
import { SWIPE_ITEM, SWIPE_ROW } from "@/components/landing/ui";
import { PlatformShot } from "@/components/media/platform-shot";
import { AUDIENCE, type AudienceIcon } from "@/lib/audience";
import { SHOTS } from "@/lib/shots";

const SURFACES = [
  { card: "lp-surface-sky", tile: "bg-white/50 ring-black/10" },
  { card: "lp-surface-mist", tile: "bg-white/50 ring-black/10" },
  { card: "lp-surface-floor", tile: "bg-white/15 ring-white/30" },
] as const;

function audienceIconPath(icon: AudienceIcon) {
  switch (icon) {
    case "stack":
      return <path d="M8 2 14 5 8 8 2 5ZM2 8l6 3 6-3M2 11l6 3 6-3" />;
    case "replay":
      return <path d="M12.5 8A4.5 4.5 0 1 1 11 4.6M11.5 2v3h-3" />;
    case "host":
      return (
        <>
          <rect x="2.5" y="2.5" width="11" height="4.5" rx="1" />
          <rect x="2.5" y="9" width="11" height="4.5" rx="1" />
          <path d="M5 4.75h.01M5 11.25h.01" />
        </>
      );
    default: {
      const exhaustive: never = icon;
      return exhaustive;
    }
  }
}

export function AudienceCards() {
  return (
    <div className={SWIPE_ROW}>
      {AUDIENCE.map((item, index) => {
        const surface = SURFACES[index] ?? SURFACES[1];

        return (
          <article key={item.label} className={`flex flex-col ${SWIPE_ITEM}`}>
            <div
              className={`lp-surface flex-1 rounded-[10px] px-5 py-6 sm:px-6 ${surface.card}`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex size-8 shrink-0 items-center justify-center rounded-md ring-1 ${surface.tile}`}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 16 16"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {audienceIconPath(item.icon)}
                  </svg>
                </span>
                <p className="text-sm text-muted">{item.label}</p>
              </div>
              <h2 className="mt-2 text-lg font-medium tracking-tight">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                {item.copy}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function Proof() {
  return (
    <Band rule={false} className="lp-defer">
      <section id="audience" className={`${HOME_GROUP_Y} pt-0! sm:pt-0!`}>
        {/* Text on the left, the builder running off the right and bottom edges. */}
        <div className={`lp-reveal overflow-hidden ${HOME_CARD} lg:grid lg:h-[20rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10`}>
          <CardText
            title="Built for the people who operate the run."
            lead={
              <>
                You write the agent. <span className="block">We run it and keep the records.</span>
              </>
            }
          >
            <ArrowLink href="/audience" className={`mt-1 ${FLUSH_LINK}`}>
              Who it is for
            </ArrowLink>
          </CardText>
          {/* Zoomed onto the graph: the whole canvas would be too small to read here. */}
          <div className="relative mt-5 -mr-5 -mb-5 aspect-[4/3] overflow-hidden rounded-tl-[12px] border-t border-l border-white/15 sm:-mr-8 sm:-mb-8 sm:aspect-[2/1] lg:mt-0 lg:aspect-auto [&_img]:origin-[50%_38%] [&_img]:scale-[1.9] sm:[&_img]:scale-[1.7] lg:[&_img]:origin-[50%_57%]">
            <div className="absolute inset-0">
              <PlatformShot
                src={SHOTS.builder}
                alt="The Linea builder with a refund workflow: a memory read, an approval, and a branch on the decision"
                sizes="(min-width: 64rem) 64rem, (min-width: 40rem) 135vw, 200vw"
                fill
                fit="cover"
              />
            </div>
          </div>
        </div>
      </section>
    </Band>
  );
}
