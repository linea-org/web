"use client";

import { useRef, useState } from "react";
import { Cat } from "@/components/landing/cat";
import { Button } from "@/components/landing/button";
import { CustomerMessage, RunLine, type RunLineStep } from "@/components/landing/run-line";
import { SceneButton, StartOver } from "@/components/landing/scene-button";
import { ArrowLink } from "@/components/landing/section";
import { prefersReducedMotion, useDemoEvents, useFocusAfter, useTimer } from "@/components/landing/use-demo";
import { trackEvent } from "@/lib/analytics";
import { PLATFORM_URL } from "@/lib/docs";
import { DEMO_PROMPTS, DEMO_STEPS, FAILED_STEP_ID, FIXED_REPLY, MESSAGE, ORIGINAL_REPLY, REPLAY_DEMO_ID } from "@/lib/replay-demo";

const PLACEMENT = "home_demo";
/** Long enough to read as one step running. Skipped with reduced motion. */
const RUN_MS = 1100;
const [OLD_PROMPT, NEW_PROMPT] = DEMO_PROMPTS;

const SIMULATED = "Simulated example";

type Phase = "failed" | "running" | "fixed";

const STATE = { failed: "failed", running: "rerunning", fixed: "recovered" } as const;
/** Two states in one cell. Only leaving delays `visibility`: an arriving state must take focus at once. */
const CELL = "col-start-1 row-start-1 duration-300";
const SHOWN = `${CELL} transition-opacity`;
const HIDDEN = `${CELL} invisible opacity-0 transition-[opacity,visibility]`;

/** Light behind the whole first screen, so the page itself turns from rust to blue with the step. */
function StateGlow({ fixed }: { fixed: boolean }) {
  const layer = "absolute inset-0 transition-opacity duration-1000";
  const wash = (color: string) =>
    `radial-gradient(ellipse 42% 46% at 62% 66%, rgb(${color} / 0.5), transparent 72%), radial-gradient(ellipse 60% 30% at 30% 100%, rgb(${color} / 0.2), transparent 75%)`;

  return (
    <div aria-hidden className="pointer-events-none absolute -top-14 left-1/2 -z-10 h-[calc(100%+3.5rem)] w-screen -translate-x-1/2 overflow-hidden">
      <div className={`${layer} ${fixed ? "opacity-0" : ""}`} style={{ background: wash("196 92 50") }} />
      <div className={`${layer} ${fixed ? "" : "opacity-0"}`} style={{ background: wash("110 150 205") }} />
      <div className="lp-noise absolute inset-0" style={{ opacity: 0.07 }} />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" />
    </div>
  );
}

/** Scene 1: a finished run whose Draft reply step was wrong. The visitor replays that step, and only that step. */
export function ReplayScene() {
  const [phase, setPhase] = useState<Phase>("failed");
  const result = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const once = useDemoEvents(PLACEMENT);
  const timer = useTimer();
  const focusAfter = useFocusAfter(phase);
  const fixed = phase === "fixed";

  function finish() {
    // The button is about to go: keep the keyboard where it was.
    if (document.activeElement === button.current) focusAfter(result);
    setPhase("fixed");
    once("demo_complete");
  }

  function replay() {
    if (phase !== "failed") return;
    once("demo_start");
    trackEvent("demo_replay", { placement: PLACEMENT, prompt: NEW_PROMPT!.id });
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    setPhase("running");
    timer.wait(RUN_MS, finish);
  }

  function startOver() {
    timer.clear();
    focusAfter(button);
    setPhase("failed");
  }

  const content: Record<string, Partial<RunLineStep>> = {
    ticket_received: {
      children: (
        <>
          <CustomerMessage>{MESSAGE}</CustomerMessage>
          <p className="mt-3 hidden text-center text-xs text-muted lg:block">{SIMULATED}</p>
        </>
      ),
    },
    load_facts: {
      children: (
        <p className="text-base leading-6 text-[#d4d4d8] lg:text-center lg:text-lg lg:leading-7">
          Annual plan, <br className="hidden lg:block" />
          last invoice failed
        </p>
      ),
    },
    [FAILED_STEP_ID]: {
      wide: true,
      state: STATE[phase],
      stateText: fixed ? "fixed" : undefined,
      children: (
        <div>
          <div
            className={`grid rounded-[14px] border px-4 py-3 text-base leading-6 transition-[background-color,border-color] duration-300 lg:px-5 lg:py-4 lg:text-lg lg:leading-7 ${fixed ? "border-[#9dbde4]/50 bg-[#101c2c]" : phase === "running" ? "border-white/20 bg-[#111112]" : "border-[#c45c32]/70 bg-[#2a140c]"}`}
          >
            <p className={`self-center ${fixed ? HIDDEN : SHOWN} ${phase === "running" ? "opacity-40" : ""}`}>{ORIGINAL_REPLY}</p>
            <p className={`self-center ${fixed ? SHOWN : HIDDEN}`}>{FIXED_REPLY}</p>
          </div>
          <p className="mt-3 text-sm leading-5 text-[#d4d4d8]">
            Prompt: <del className="text-muted">{OLD_PROMPT!.prompt}</del> <span aria-hidden>→</span>{" "}
            <ins className="no-underline">{NEW_PROMPT!.prompt}</ins>
          </p>
          {/* Both states share one cell, so nothing below moves when the button becomes the result. */}
          <div className="mt-3 grid">
            <div className={`flex flex-wrap items-center gap-x-5 self-start ${fixed ? HIDDEN : SHOWN}`}>
              <SceneButton ref={button} onClick={replay} aria-disabled={phase === "running"}>
                {phase === "running" ? "Replaying…" : "Replay this step"}
              </SceneButton>
              {/* On desktop the header already has the waitlist button. */}
              <a
                href={PLATFORM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center text-sm font-medium text-[#d4d4d8] underline decoration-white/30 underline-offset-4 lg:hidden"
              >
                Join the waitlist
              </a>
            </div>
            <div
              ref={result}
              role="group"
              aria-label="Result"
              tabIndex={-1}
              className={`flex flex-col gap-1 outline-none ${fixed ? SHOWN : HIDDEN}`}
            >
              <div className="flex items-center justify-between gap-x-5 lg:justify-start">
                <p className="text-base font-medium lg:text-lg">Only this step ran again.</p>
                <StartOver onClick={startOver} />
              </div>
              <div className="flex flex-wrap items-center gap-x-1 lg:gap-x-3">
                <Button href={PLATFORM_URL} externalIcon={false}>
                  Join the waitlist
                </Button>
                <ArrowLink href="/replay">How replay works</ArrowLink>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  };

  return (
    <section
      id={REPLAY_DEMO_ID}
      aria-label="Replay a failed step"
      data-cta-placement={PLACEMENT}
      data-ga-location={PLACEMENT}
      className="mx-auto w-full max-w-5xl scroll-mt-20"
    >
      <StateGlow fixed={fixed} />
      <div className="relative">
        <Cat
          priority
          sizes="5rem"
          className={`absolute z-20 right-3 -top-3 w-10 sm:right-auto sm:left-[19rem] lg:top-1 lg:right-auto lg:left-3/4 lg:w-[3.25rem] lg:-translate-x-1/2 ${fixed ? "lp-hop" : ""}`}
        />
        <RunLine
          label="A finished support run"
          steps={DEMO_STEPS.map(({ id, title }) => ({ id, title, state: "done", ...content[id] }))}
        />
      </div>
      <p className="mt-4 text-left text-xs text-muted lg:hidden">{SIMULATED}</p>
      <p role="status" className="sr-only">
        {phase === "running" ? "Replaying Draft reply." : fixed ? `Draft reply is fixed. New reply: ${FIXED_REPLY} Only this step ran again.` : ""}
      </p>
    </section>
  );
}
