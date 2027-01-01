"use client";

import { useRef, useState } from "react";
import { RunLine } from "@/components/landing/run-line";
import { SceneButton, StartOver } from "@/components/landing/scene-button";
import { prefersReducedMotion, useDemoEvents, useFocusAfter, useTimer } from "@/components/landing/use-demo";
import { trackEvent } from "@/lib/analytics";
import { CRASH_TIMELINE, crashSteps, type CrashPhase } from "@/lib/home-run";

const PLACEMENT = "home_crash";

const STATUS: Record<CrashPhase, string> = {
  running: "",
  crashed: "Waiting for its claim on the run to end (shortened here).",
  recovering: "Worker 2 starts Draft reply over.",
  sending: "Worker 2 starts Draft reply over.",
  finished: "Only the interrupted step started over.",
};

/** Bars sit under the run from `lg` and beside it on phones; each covers the steps its worker ran. */
const BAR = "absolute rounded-full transition-[scale,opacity,background-color] duration-700 ease-in-out motion-reduce:transition-none";
const NAME = "absolute text-sm max-[374px]:text-xs whitespace-nowrap transition-[opacity,color] duration-300";

function Workers({ phase }: { phase: CrashPhase }) {
  const crashed = phase !== "running";
  const second = phase === "recovering" || phase === "sending" || phase === "finished";
  const reach = phase === "recovering" ? "scale-y-[0.3] lg:scale-y-100 lg:scale-x-[0.3]" : second ? "" : "scale-y-0 lg:scale-y-100 lg:scale-x-0";

  return (
    <div className="absolute inset-y-0 right-0 w-28 max-[374px]:w-[4.5rem] sm:right-auto sm:left-64 lg:relative lg:left-0 lg:mt-6 lg:h-12 lg:w-full">
      <span className={`${BAR} top-5 left-0 h-28 w-[3px] lg:top-0 lg:left-[12.5%] lg:h-[3px] lg:w-1/2 ${crashed ? "bg-[#c45c32]" : "bg-white/50"}`} />
      <span className={`${NAME} top-3 left-4 max-[374px]:left-2.5 lg:top-3 lg:left-[12.5%] ${crashed ? "text-[#f0a27f]" : "text-[#d4d4d8]"}`}>
        Worker 1{crashed ? <span className="block lg:inline"> stopped</span> : null}
      </span>
      <span
        className={`${BAR} top-[8.25rem] left-0 h-14 w-[3px] origin-top bg-[#9dbde4] lg:top-0 lg:left-[62.5%] lg:ml-2 lg:h-[3px] lg:w-[calc(25%-0.5rem)] lg:origin-left ${reach} ${second ? "" : "opacity-0"}`}
      />
      <span className={`${NAME} top-[8.25rem] left-4 max-[374px]:left-2.5 text-[#9dbde4] lg:top-3 lg:left-[62.5%] lg:ml-2 ${second ? "" : "opacity-0"}`}>Worker 2</span>
    </div>
  );
}

/** Scene 2: the same run, partway through. The visitor stops its worker and a second one carries on. */
export function CrashScene() {
  const [phase, setPhase] = useState<CrashPhase>("running");
  const button = useRef<HTMLButtonElement>(null);
  const reset = useRef<HTMLButtonElement>(null);
  const once = useDemoEvents(PLACEMENT);
  const timer = useTimer();
  const focusAfter = useFocusAfter(phase);
  const resting = phase === "running";

  function play(index: number) {
    const entry = CRASH_TIMELINE[index];
    if (!entry) {
      setPhase("finished");
      once("demo_complete");
      return;
    }
    setPhase(entry.phase);
    timer.wait(entry.ms, () => play(index + 1));
  }

  function crash() {
    once("demo_start");
    trackEvent("demo_crash", { placement: PLACEMENT });
    focusAfter(reset);
    play(prefersReducedMotion() ? CRASH_TIMELINE.length : 0);
  }

  function startOver() {
    timer.clear();
    focusAfter(button);
    setPhase("running");
  }

  return (
    <div data-cta-placement={PLACEMENT} data-ga-location={PLACEMENT} className="mx-auto w-full max-w-5xl">
      <div className="relative">
        <RunLine label="The same run, partway through" steps={crashSteps(phase)} />
        <Workers phase={phase} />
      </div>
      <div className="mt-6 flex min-h-24 flex-col items-start lg:mt-4 lg:min-h-11 lg:flex-row lg:items-center lg:justify-center">
        {resting ? (
          <SceneButton ref={button} onClick={crash}>
            Crash the worker
          </SceneButton>
        ) : null}
        <p role="status" className="text-base leading-6 text-pretty lg:text-lg">
          {phase === "crashed" ? <span className="sr-only">Worker 1 stopped. </span> : null}
          {STATUS[phase]}
        </p>
        {resting ? null : (
          <div className="lg:ml-5">
            <StartOver ref={reset} onClick={startOver} />
          </div>
        )}
      </div>
    </div>
  );
}
