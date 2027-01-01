/**
 * The run the home page follows from top to bottom. It is the same scripted ticket as the replay demo
 * (lib/replay-demo.ts): fixed text, no model, no customer.
 *
 * What each scene shows is what the platform does:
 *  - Replay: the run has finished, the replayed step is a plain model call, and Send does not run again.
 *  - Crash: a worker holds a run for 30 seconds at a time. When it dies, its claim runs out and another
 *    worker continues after the last saved step, so a step that was in progress starts over.
 *  - Memory: a fact saved under a customer in one run can be read by a later run for the same customer.
 */
import type { StepState } from "@/components/landing/run-line";
import { DEMO_STEPS, FAILED_STEP_ID } from "@/lib/replay-demo";

/** `running` is at rest, before the visitor crashes the worker. */
export type CrashPhase = "running" | "crashed" | "recovering" | "sending" | "finished";

/** How long each phase stays on screen. The wait for the old worker's claim is far shorter than the real one. */
export const CRASH_TIMELINE: readonly { phase: CrashPhase; ms: number }[] = [
  { phase: "crashed", ms: 1800 },
  { phase: "recovering", ms: 1400 },
  { phase: "sending", ms: 800 },
];

const DRAFT: Record<CrashPhase, StepState> = {
  running: "running",
  crashed: "stopped",
  recovering: "rerunning",
  sending: "recovered",
  finished: "recovered",
};

const SEND: Record<CrashPhase, StepState> = {
  running: "waiting",
  crashed: "waiting",
  recovering: "waiting",
  sending: "running",
  finished: "done",
};

export function crashSteps(phase: CrashPhase): { id: string; title: string; state: StepState }[] {
  return DEMO_STEPS.map(({ id, title }, index) => {
    if (id === FAILED_STEP_ID) return { id, title, state: DRAFT[phase] };
    if (index === DEMO_STEPS.length - 1) return { id, title, state: SEND[phase] };
    return { id, title, state: "done" };
  });
}

/** The same customer's second ticket. Without the fact saved from the first one, "that" means nothing. */
export const NEXT_TICKET = {
  message: "It still says that. Can you help?",
  fact: "Asked why it says past due",
  reply: "Sorry it still says past due. Let’s sort out that failed invoice.",
} as const;
