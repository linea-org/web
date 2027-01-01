"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { GLASS_FRAME, GLASS_INNER } from "@/components/landing/framed-shot";
import { ArrowLink, CheckIcon } from "@/components/landing/section";
import { Button } from "@/components/landing/button";
import { trackEvent } from "@/lib/analytics";
import { PLATFORM_URL } from "@/lib/docs";
import {
  DEMO_PROMPTS,
  DEMO_RUN_ID,
  DEMO_STEPS,
  FAILED_STEP_ID,
  ORIGINAL_REPLY,
  REPLAY_DEMO_ID,
  type DemoPromptId,
  type DemoStep,
} from "@/lib/replay-demo";

/** Long enough to read as a step running; skipped for visitors who prefer reduced motion. */
const RUN_MS = 700;

type Phase = "idle" | "running" | "done";

const FOCUS_RING = "outline-none focus-visible:ring-2 focus-visible:ring-[#9dbde4]";
const NEW_REPLY = "New reply";
const LABEL = "text-xs font-medium tracking-tight text-muted";

function statusText(step: DemoStep, phase: Phase, fixed: boolean): string {
  if (step.id === FAILED_STEP_ID) {
    if (phase === "running") return "Replaying";
    if (phase === "done") return fixed ? "Fixed" : "Still wrong";
    return "Wrong reply";
  }
  return phase === "idle" ? "Done" : "Not run again";
}

function StepMark({ step, phase, fixed }: { step: DemoStep; phase: Phase; fixed: boolean }) {
  const failing = step.id === FAILED_STEP_ID;

  if (failing && phase === "running") {
    return (
      <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full ring-1 ring-[#9dbde4]/50">
        <span className="size-2 rounded-full bg-[#9dbde4] motion-safe:animate-pulse" />
      </span>
    );
  }
  if (failing && !(phase === "done" && fixed)) {
    return (
      <span
        aria-hidden
        className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#c45c32]/20 text-xs font-semibold text-[#f0a27f] ring-1 ring-[#c45c32]"
      >
        !
      </span>
    );
  }
  return <CheckIcon />;
}

function Payload({ children }: { children: string }) {
  return (
    <pre className="mt-1.5 rounded-[8px] bg-white/[0.04] px-3 py-2.5 font-mono text-xs leading-5 break-words whitespace-pre-wrap text-foreground ring-1 ring-white/[0.08]">
      {children}
    </pre>
  );
}

const REPLY_TONES = {
  bad: "border-[#c45c32]/70 bg-[#c45c32]/10",
  good: "border-[#9dbde4]/60 bg-[#9dbde4]/10",
  empty: "border-dashed border-white/15",
} as const;

function Reply({ label, tone, children }: { label: string; tone: keyof typeof REPLY_TONES; children?: ReactNode }) {
  return (
    // The height fits the longest reply, so the controls below do not move when the new one appears.
    <div className={`min-h-48 min-w-0 rounded-[8px] border px-3 py-3 sm:min-h-24 sm:px-4 ${REPLY_TONES[tone]}`}>
      <p className={LABEL}>{label}</p>
      <div role={label === NEW_REPLY ? "status" : undefined} className="mt-1.5 text-sm leading-6">
        {children}
      </div>
    </div>
  );
}

/**
 * A scripted, finished run the visitor can learn from: open any step, pick a prompt, replay only the step
 * that went wrong. Plain HTML with fixed data (lib/replay-demo.ts), so it needs no login, backend or model.
 *
 * GA4 events, sent only after consent: `demo_start` once (a link to the demo, or the first touch inside
 * it), `demo_replay` on every replay, `demo_complete` once, when the fixed reply is shown.
 */
export function ReplayDemo({
  placement,
  next,
}: {
  placement: "home_demo" | "replay_demo";
  /** Where to read more once the demo is done. */
  next: { href: string; label: string };
}) {
  const [selected, setSelected] = useState(FAILED_STEP_ID);
  const [prompt, setPrompt] = useState<DemoPromptId>("original");
  const [phase, setPhase] = useState<Phase>("idle");
  const root = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // Set only once GA has taken the event, so a visitor who accepts cookies midway is still counted.
  const startSent = useRef(false);
  const completeSent = useRef(false);

  const step = DEMO_STEPS.find((item) => item.id === selected) ?? DEMO_STEPS[0]!;
  const choice = DEMO_PROMPTS.find((item) => item.id === prompt) ?? DEMO_PROMPTS[0]!;
  const fixed = choice.id === "saved_facts";

  function start() {
    if (!startSent.current) {
      startSent.current = trackEvent("demo_start", { placement });
    }
  }

  // "Replay a failed run" is a plain link to the demo's id, so it still scrolls here before hydration.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element) || !event.target.closest(`a[href$="#${REPLAY_DEMO_ID}"]`)) {
        return;
      }
      if (!startSent.current) {
        startSent.current = trackEvent("demo_start", { placement });
      }
      setSelected(FAILED_STEP_ID);
      root.current?.focus({ preventScroll: true });
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [placement]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function finish() {
    setPhase("done");
    if (fixed && !completeSent.current) {
      completeSent.current = trackEvent("demo_complete", { placement });
    }
  }

  function replay() {
    if (phase === "running") {
      return;
    }
    start();
    trackEvent("demo_replay", { placement, prompt });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    setPhase("running");
    timer.current = window.setTimeout(finish, RUN_MS);
  }

  return (
    <section
      ref={root}
      id={REPLAY_DEMO_ID}
      tabIndex={-1}
      aria-labelledby={`${REPLAY_DEMO_ID}-title`}
      data-cta-placement={placement}
      data-ga-location={placement}
      className={`w-full scroll-mt-20 text-left ${GLASS_FRAME} ${FOCUS_RING}`}
    >
      <div className={`${GLASS_INNER} bg-[#0a0a0a]`}>
        <div className="flex flex-col gap-1 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
          <h2 id={`${REPLAY_DEMO_ID}-title`} className="text-sm font-medium tracking-tight">
            This support agent sent a useless reply. Fix it.
          </h2>
          <p className="text-xs text-muted">Simulated example</p>
        </div>

        <div className="lg:grid lg:grid-cols-[19rem_minmax(0,1fr)]">
          <div className="border-b border-white/10 p-3 lg:border-r lg:border-b-0">
            <p className={`px-2 pb-2 ${LABEL}`}>
              Finished run <span className="font-mono">{DEMO_RUN_ID}</span>
            </p>
            <ol className="space-y-1">
              {DEMO_STEPS.map((item) => {
                const active = item.id === step.id;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      aria-controls={`${REPLAY_DEMO_ID}-step`}
                      onClick={() => {
                        start();
                        setSelected(item.id);
                      }}
                      className={`flex min-h-12 w-full items-center gap-3 rounded-[8px] px-2 py-1.5 text-left transition-colors motion-reduce:transition-none ${FOCUS_RING} ${active ? "bg-white/[0.08] ring-1 ring-white/10" : "hover:bg-white/[0.04]"}`}
                    >
                      <StepMark step={item} phase={phase} fixed={fixed} />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium tracking-tight">{item.title}</span>
                        <span className="block text-xs text-muted">{statusText(item, phase, fixed)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div id={`${REPLAY_DEMO_ID}-step`} className="p-4 sm:p-5 lg:py-4">
            <p className={LABEL}>{step.kind} step</p>
            <h3 className="mt-1 text-lg font-medium tracking-tight">{step.title}</h3>

            {step.id === FAILED_STEP_ID ? (
              <div className="mt-4 grid grid-cols-2 gap-2 lg:mt-3 sm:gap-3">
                <Reply label="Old reply" tone="bad">{ORIGINAL_REPLY}</Reply>
                <Reply label={NEW_REPLY} tone={phase !== "done" ? "empty" : fixed ? "good" : "bad"}>
                  {phase === "done" ? choice.reply : null}
                </Reply>
              </div>
            ) : (
              <div className="mt-4">
                <p className={LABEL}>Output</p>
                <Payload>{step.output}</Payload>
              </div>
            )}

            {/* Keyed by step, so it is closed again on each one. */}
            <details key={step.id} className="mt-3 lg:mt-2">
              <summary
                onClick={start}
                className={`w-fit cursor-pointer rounded-[4px] py-1 text-xs text-muted transition-colors hover:text-foreground motion-reduce:transition-none ${FOCUS_RING}`}
              >
                See saved input
              </summary>
              <Payload>{step.input}</Payload>
            </details>

            {step.id === FAILED_STEP_ID ? (
              <>
                <fieldset disabled={phase === "running"} className="mt-4 lg:mt-3">
                  <legend className={LABEL}>Choose a prompt</legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {DEMO_PROMPTS.map((item) => (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-white/10 px-3 py-2.5 transition-colors hover:bg-white/[0.04] has-checked:border-[#9dbde4]/60 has-checked:bg-[#9dbde4]/10 has-focus-visible:ring-2 has-focus-visible:ring-[#9dbde4] motion-reduce:transition-none"
                      >
                        <input
                          type="radio"
                          name={`${REPLAY_DEMO_ID}-prompt`}
                          value={item.id}
                          checked={prompt === item.id}
                          onChange={() => {
                            start();
                            setPrompt(item.id);
                            setPhase("idle");
                          }}
                          className="mt-1 accent-[#9dbde4] outline-none"
                        />
                        <span>
                          <span className="block text-xs text-muted">{item.label}</span>
                          <span className="block text-sm">{item.prompt}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <button
                  type="button"
                  onClick={replay}
                  aria-disabled={phase === "running"}
                  className={`lp-btn lp-btn-primary mt-4 lg:mt-3 inline-flex h-10 w-full items-center justify-center rounded-md border border-white bg-white px-4 text-sm font-medium tracking-tight text-black sm:w-auto ${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-black`}
                >
                  {phase === "running" ? "Replaying this step…" : "Replay this step"}
                </button>

                <p role="status" className="mt-4 text-sm leading-6 empty:hidden">
                  {phase === "done" ? (fixed ? "Only this step ran again." : "Same prompt, same reply. Try the fix.") : null}
                </p>

                {phase === "done" && fixed ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button href={PLATFORM_URL} variant="secondary" externalIcon={false}>
                      Join the waitlist
                    </Button>
                    <ArrowLink href={next.href}>{next.label}</ArrowLink>
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
