import {
  APPROVED, QUESTION, RECALLED, RECOVERED, RULE, RUNS, SAVED, TAKEN_OVER, WAITING, stillRunning,
  type Bar, type Run, type Step,
} from "@/components/scene/runs";
import { barsAt, lettersAt, type RunView } from "@/components/scene/story";
import type { CursorPath } from "@/components/scene/use-cursor";

/** The stories below the first screen. Each is a pure function of its clock, in milliseconds, like the first one. */

const between = (t: number, from: number, to: number) => t >= from && t < to;
const pressed = (t: number, at: number) => Math.abs(t - at) < 90;
const stepOf = (bars: readonly Bar[], id: string): Step | null => bars.find(({ step }) => step.id === id)?.step ?? null;
type Line = Pick<RunView, "axis" | "fold" | "total"> & { bars: readonly Bar[] };
const view = (run: Run, { axis, fold, total }: Line, rest: Pick<RunView, "status" | "bars" | "settled"> & Partial<RunView>): RunView => ({
  run, axis, fold, total, open: null, press: null, ...rest,
});

/** ---------- 1. Crash recovery ---------- */

/*
 * The worker stops a second into Review change. Nobody else may take the run until its 30-second claim has run out, and
 * the console goes on saying Running meanwhile, so the minute it lost stays in the trace as a folded wait.
 */
const CRASH = { stop: 2400, taken: 5600, post: 7000, finished: 7400 } as const;
export const CRASH_MS = 12000;
export const CRASH_PARTS = [
  { label: "Worker 1 runs it", at: 0 },
  { label: "Worker 1 stops", at: CRASH.stop },
  { label: "Worker 2 takes over", at: CRASH.taken },
] as const;

/** How long the run has been going, as the console would count it: it is under way at the start, and the wait is played fast. */
function elapsedAt(t: number) {
  if (t < CRASH.stop) return 300 + (t / CRASH.stop) * 700;
  const p = (t - CRASH.stop) / (CRASH.taken - CRASH.stop);
  return 1000 + (TAKEN_OVER - 1000) * p ** 2.2;
}

export function crashAt(t: number): RunView {
  if (t < CRASH.taken) {
    // Ten pictures a second are plenty for a clock, and keep the page light.
    const elapsed = elapsedAt(Math.floor(t / 50) * 50);
    const line = stillRunning(elapsed);
    return view(RUNS.crash, line, { status: "Running", bars: line.bars, settled: false });
  }
  const { bars, settled, draw } = barsAt(RECOVERED.bars, [0, 0, CRASH.taken, CRASH.post, CRASH.finished], t);
  return view(RUNS.crash, RECOVERED, {
    status: settled ? "Succeeded" : "Running",
    bars,
    settled,
    draw,
    resumed: t < CRASH.post ? "12/31/2026, 9:18:38 AM" : undefined,
  });
}

/** ---------- 2. Approvals ---------- */

const ASK = { tap: 2900, open: 3050, approve: 6500, sending: 6600, approved: 7400, going: 7800, finished: 9300 } as const;
export const APPROVAL_MS = 12800;
export const APPROVAL_PARTS = [
  { label: "Run waits", at: 0 },
  { label: "You approve", at: ASK.open },
  { label: "Run continues", at: ASK.approved },
] as const;

export type Decision = {
  question: string;
  /** The decision is open in the app. */
  open: boolean;
  state: "asking" | "sending" | "approved";
  /** What a thumb is on. */
  tap: "notice" | "approve" | null;
};

export function approvalAt(t: number): { view: RunView; phone: Decision } {
  const going = t >= ASK.going;
  const done = t >= ASK.finished;
  return {
    view: going
      ? view(RUNS.approval, APPROVED, { status: done ? "Succeeded" : "Running", bars: APPROVED.bars, settled: done, draw: ASK.finished - ASK.going })
      : view(RUNS.approval, WAITING, { status: "Paused", bars: WAITING.bars, settled: true, waitingOn: "sam@acme.example" }),
    phone: {
      question: QUESTION,
      open: t >= ASK.open,
      state: t >= ASK.approved ? "approved" : t >= ASK.sending ? "sending" : "asking",
      tap: between(t, ASK.tap - 250, ASK.tap + 120) ? "notice" : between(t, ASK.approve - 250, ASK.approve + 120) ? "approve" : null,
    },
  };
}

/** ---------- 3. Memory ---------- */

const RECALL = { openSaved: 1150, markSaved: 1700, next: 2900, facts: 3050, review: 3300, post: 4700, finished: 5000, openRead: 6200, markRead: 6850 } as const;
const MARKING_MS = 450;
export const MEMORY_MS = 12400;
export const MEMORY_PARTS = [
  { label: "Rule saved", at: 0 },
  { label: "Next review", at: RECALL.next },
] as const;

const markAt = (t: number, at: number) => (t < at ? 0 : lettersAt(t, at, at + MARKING_MS, RULE));

export function memoryAt(t: number): { saved: RunView; recalled: RunView; next: boolean } {
  const { bars, settled, draw } = barsAt(RECALLED.bars, [RECALL.next, RECALL.facts, RECALL.review, RECALL.post, RECALL.finished], t);
  return {
    saved: view(RUNS.saved, SAVED, {
      status: "Succeeded", bars: SAVED.bars, settled: true,
      open: t >= RECALL.openSaved ? stepOf(SAVED.bars, "save") : null,
      press: pressed(t, RECALL.openSaved) ? "save" : null,
      mark: { in: "Input", key: "rule", letters: markAt(t, RECALL.markSaved) },
    }),
    recalled: view(RUNS.recalled, RECALLED, {
      status: settled ? "Succeeded" : bars.length ? "Running" : "Queued", bars, settled, draw,
      open: t >= RECALL.openRead ? stepOf(RECALLED.bars, "load") : null,
      press: pressed(t, RECALL.openRead) ? "load" : null,
      folded: t >= RECALL.openRead ? ["Input"] : [],
      mark: { in: "Output", key: "value", letters: markAt(t, RECALL.markRead) },
    }),
    next: t >= RECALL.next,
  };
}

export const MEMORY_CURSOR = {
  moves: [
    { from: 0, to: 0, target: "saved", x: 0.7, y: 0.9, bow: 0 },
    { from: 300, to: 1050, target: "save", x: 0.3, y: 0.5, bow: 0.12 },
    { from: 1250, to: 1700, target: "mark-start", x: 0, y: 0.6, bow: -0.1 },
    { from: 1700, to: 2150, target: "mark-end", x: 1, y: 0.62, bow: 0.02 },
    { from: 5050, to: 6100, target: "load", x: 0.3, y: 0.5, bow: 0.12 },
    { from: 6300, to: 6850, target: "recalled mark-start", x: 0, y: 0.6, bow: -0.1 },
    { from: 6850, to: 7300, target: "recalled mark-end", x: 1, y: 0.62, bow: 0.02 },
  ],
  shown: [
    { from: 250, to: 2800 },
    { from: 5050, to: 8900 },
  ],
  clicks: [RECALL.openSaved, RECALL.openRead],
} satisfies CursorPath;
