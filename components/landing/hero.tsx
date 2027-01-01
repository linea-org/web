import { Cat } from "@/components/landing/cat";
import { Band } from "@/components/landing/frame";
import { HeroGlow } from "@/components/landing/hero-glow";
import { ReplayDemo } from "@/components/landing/replay-demo";
import { ArrowLink, HOME_H1, HOME_TEXT, PageLabel } from "@/components/landing/section";
import { Button, Container } from "@/components/landing/ui";
import { PLATFORM_URL } from "@/lib/docs";
import { REPLAY_DEMO_ID } from "@/lib/replay-demo";

export function Hero() {
  return (
    <Band rule={false} className="relative">
      <HeroGlow />
      <Container gaLocation="hero" ctaPlacement="hero" className="relative z-10 flex flex-col items-center pt-10 pb-8 text-center sm:pt-12 sm:pb-10 lg:pt-6">
        <PageLabel>AI agent runtime</PageLabel>
        {/* One step larger than HOME_H1: on its own center line the title has the full width. */}
        <h1 className={`mt-5 lg:mt-4 ${HOME_H1} min-[80rem]:text-[4.5rem]!`}>
          Run AI agents in production.
          <br />
          <em className="text-[#c9dcf5] italic">Replay the step that failed.</em>
        </h1>
        {/* Wide enough for one line under the title on desktop. */}
        <p className={`mt-5 lg:mt-4 max-w-sm sm:max-w-lg lg:max-w-none lg:text-xl ${HOME_TEXT}`}>
          Linea runs your agent, saves every step, and lets you rerun just the
          one that went wrong.
        </p>
        <div className="mt-6 lg:mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <Button href={`#${REPLAY_DEMO_ID}`} ctaId="replay_demo">
            Replay a failed run
          </Button>
          <Button href={PLATFORM_URL} variant="secondary" externalIcon={false}>
            Join the waitlist
          </Button>
          <ArrowLink href="/runtime" className="text-base!">
            How the runtime works
          </ArrowLink>
        </div>
        <Cat
          priority
          sizes="6rem"
          className="mt-4 w-14 lg:mt-2 drop-shadow-[0_10px_16px_rgba(255,255,255,0.16)] lg:w-20"
        />
        {/* The demo is the page's replay section, so `#replay` lands here too. */}
        <div id="replay" className="-mt-px w-full scroll-mt-20">
          <ReplayDemo placement="home_demo" next={{ href: "/replay", label: "See how replay works" }} />
        </div>
      </Container>
    </Band>
  );
}
