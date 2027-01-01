import type { CSSProperties } from "react";
import { Button } from "@/components/landing/button";
import { SiteHeader } from "@/components/landing/site-header";
import { Desktop } from "@/components/scene/desktop";
import { PLATFORM_URL } from "@/lib/docs";
import "./scene.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The first screen: words on plain paper, then a computer with Linea running on it. The one button is the waitlist,
 * because the console below already plays the demo and has its own Replay button.
 */
export function ScenePage() {
  return (
    <div id="top" className="scene scene-light relative isolate flex min-h-dvh flex-col overflow-clip">
      <div className="sticky top-0 z-40 mx-auto w-full max-w-[80rem]">
        <SiteHeader />
      </div>
      <main className="relative flex-1 pb-12">
        <div className="scene-words px-5 text-center sm:px-8">
          <h1 className="scene-rise font-serif leading-[1.04] font-normal tracking-[-0.03em] text-balance" style={{ ...order(0), "--from": 1 } as CSSProperties}>
            Run AI agents in production.
            <br />
            <em className="italic">Replay the step that failed.</em>
          </h1>
          <p
            className="scene-rise scene-sentence mx-auto max-w-[24rem] text-base leading-6 text-balance sm:max-w-none text-(--scene-sentence) sm:text-lg sm:leading-7"
            style={order(1)}
          >
            Linea runs your agent, saves every step, and lets you rerun just the one that went wrong.
          </p>
          <div className="scene-rise scene-button flex justify-center" style={order(2)}>
            <Button href={PLATFORM_URL} externalIcon={false} className="h-10! px-4!">
              Join the waitlist
            </Button>
          </div>
        </div>
        <div className="scene-rise scene-desk" style={{ ...order(3), "--rise": "28px" } as CSSProperties}>
          <Desktop />
        </div>
      </main>
    </div>
  );
}
