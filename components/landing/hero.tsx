import { Cat } from "@/components/landing/cat";
import { Band } from "@/components/landing/frame";
import { HeroGlow } from "@/components/landing/hero-glow";
import { ReplayDemo } from "@/components/landing/replay-demo";
import { ArrowLink, PageLabel } from "@/components/landing/section";
import { Button, Container, SECTION_PB } from "@/components/landing/ui";
import { PLATFORM_URL } from "@/lib/docs";
import { REPLAY_DEMO_ID } from "@/lib/replay-demo";

export function Hero() {
  return (
    <Band rule={false} className="relative">
      <HeroGlow />
      <Container gaLocation="hero" ctaPlacement="hero" className={`relative z-10 flex flex-col items-center pt-10 text-center sm:pt-12 lg:pt-14 ${SECTION_PB}`}>
        <PageLabel>AI agent runtime</PageLabel>
        <h1 className="mx-auto mt-5 font-serif text-[2.25rem] leading-[1.05] font-normal tracking-[-0.03em] text-balance sm:text-6xl lg:text-[4.5rem]">
          Run AI agents in production.
          <br />
          <em className="text-[#c9dcf5] italic">Replay the step that failed.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-balance text-muted">
          Linea runs your agent, saves every step, and lets you rerun just the
          one that went wrong.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button href={`#${REPLAY_DEMO_ID}`} ctaId="replay_demo">
            Replay a failed run
          </Button>
          <Button href={PLATFORM_URL} variant="secondary" externalIcon={false}>
            Join the waitlist
          </Button>
        </div>
        <div className="mt-3 text-sm text-muted">
          <ArrowLink href="/runtime">How the runtime works</ArrowLink>
        </div>
        <Cat
          priority
          sizes="6rem"
          className="mt-6 w-16 drop-shadow-[0_10px_16px_rgba(255,255,255,0.16)] lg:w-20"
        />
        {/* The demo is the page's replay section, so `#replay` lands here too. */}
        <div id="replay" className="-mt-px w-full scroll-mt-20">
          <ReplayDemo placement="home_demo" next={{ href: "/replay", label: "See how replay works" }} />
        </div>
      </Container>
    </Band>
  );
}
