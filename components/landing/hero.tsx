import { Band } from "@/components/landing/frame";
import { ReplayScene } from "@/components/landing/replay-scene";
import { HOME_H1, HOME_TEXT } from "@/components/landing/section";

export function Hero() {
  return (
    <Band rule={false} className="isolate">
      {/* Not `relative`: the scene's glow spreads over the whole band. */}
      <div data-ga-location="hero" data-cta-placement="hero" className="px-5 pt-5 pb-12 text-center sm:px-8 sm:pt-10 lg:pt-8">
        <p className="text-sm font-medium tracking-tight text-[#d4d4d8]">AI agent runtime</p>
        <h1 className={`mt-2 ${HOME_H1} min-[80rem]:text-[4.25rem]!`}>
          Run AI agents in production.
          <br />
          <em className="italic">Replay the step that failed.</em>
        </h1>
        <p className={`mt-3 ${HOME_TEXT} text-base! leading-6! sm:text-lg! lg:text-xl!`}>
          Linea runs your agent, saves every step, and lets you rerun just the
          one that went wrong.
        </p>
        <div id="replay" className="mt-6 scroll-mt-20 sm:mt-10 lg:mt-12">
          <ReplayScene />
        </div>
      </div>
    </Band>
  );
}
