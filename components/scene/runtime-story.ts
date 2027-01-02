import { RUNS, WHOLE } from "@/components/scene/runs";
import { barsAt, type RunView } from "@/components/scene/story";
import type { CursorPath } from "@/components/scene/use-cursor";

/**
 * One run, from the graph it follows to the record it leaves, in the builder: the graph on the canvas, the run under it,
 * and a step's details in a sheet. A pure function of its clock, like the other stories.
 */
const AT = { load: 700, review: 1300, post: 3700, finished: 4300, open: 6000, lower: 7300 } as const;
export const RUNTIME_MS = 12500;
export const RUNTIME_PARTS = [
  { label: "A request starts it", at: 0 },
  { label: "Each step is saved", at: AT.review },
  { label: "Open any step", at: 5000 },
] as const;

const review = WHOLE.bars.find(({ step }) => step.id === "review")!.step;

/** `lowered`: the sheet has been scrolled down to the step's output. */
export function runtimeAt(t: number): RunView {
  const { bars, settled, draw } = barsAt(WHOLE.bars, [0, AT.load, AT.review, AT.post, AT.finished], t);
  return {
    run: RUNS.whole,
    axis: WHOLE.axis,
    fold: null,
    total: WHOLE.total,
    status: settled ? "Succeeded" : "Running",
    bars,
    settled,
    draw,
    open: t >= AT.open ? review : null,
    press: Math.abs(t - AT.open) < 90 ? "review" : null,
    lowered: t >= AT.lower,
  };
}

export const RUNTIME_CURSOR = {
  moves: [
    { from: 0, to: 0, target: "canvas", x: 0.62, y: 0.86, bow: 0 },
    { from: 4800, to: 5850, target: "review", x: 0.2, y: 0.5, bow: 0.12 },
    { from: 6300, to: 7200, target: "sheet", x: 0.52, y: 0.6, bow: -0.08 },
  ],
  shown: [{ from: 4700, to: 9400 }],
  clicks: [AT.open],
} satisfies CursorPath;
