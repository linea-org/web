import { FIRST, REPLAYED, RIGHT_REVIEW, RUNS, WORKFLOW, type Run, type Step, type Axis, type Bar, type Fold } from "@/components/scene/runs";

/**
 * The first screen's story, as a pure function of the clock. It stays inside what Linea's replay does: the run has
 * finished, the replayed step is a plain model call, and nothing after it runs again. The pull request therefore never
 * gets the corrected review here.
 */

/** What the console shows of a run. Every demo on the page draws its console from one of these. */
export type RunView = {
  run: Run;
  status: "Running" | "Paused" | "Succeeded";
  /** The bars recorded so far. The last one is still running unless `settled`. */
  bars: readonly Bar[];
  settled: boolean;
  axis: Axis;
  fold: Fold | null;
  total: string;
  /** How long the running bar takes to draw, in milliseconds. 0 when its place already follows the clock. */
  draw?: number;
  /** There is a replay in the trace, which the console shows as a tree. */
  replayed?: boolean;
  /** The time another worker carried on. */
  resumed?: string;
  /** Who has to decide before the run can go on. */
  waitingOn?: string;
  /** The step whose details are open. */
  open: Step | null;
  /** The step the pointer rests on: a wide console shows a card with what it returned. */
  resting?: string | null;
  /** The row or button that is being pressed. */
  press: string | null;
  editor?: { words: string; selected: boolean; sending: boolean } | null;
  /** The console has sent the replay and waits for its step. */
  awaiting?: boolean;
  /** The page has been scrolled down, so the open step is in full view. */
  lowered?: boolean;
  /** In the narrow layout the step's input is folded away, which brings its output up. */
  folded?: boolean;
  /** In the narrow layout, how much of a value in the details is highlighted. */
  mark?: { in: "Input" | "Output"; key: string; letters: number };
};

type Story = {
  view: RunView;
  /** The agent's comment on the pull request. */
  comment: "none" | "writing" | "posted";
  /** A teammate's answer to it, which is also the desktop's one notification. */
  answer: boolean;
  notice: boolean;
  /** The iPhone beside the desktop: the list of active runs, then this run's own screen. */
  phone: "list" | "run";
  /** The phone's list only has active runs, so this one leaves it once the run has ended and the list is read again. */
  listed: boolean;
  /** A thumb is on the run in the phone's list. */
  tap: boolean;
  /** The last result fades out, so the loop starts on a clean screen. */
  ending: boolean;
};

/** The step's config as the editor shows it: JSON, with the prompt in it. */
export const CONFIG_HEAD = `{\n  "model": "claude-sonnet-5",\n  "prompt": "`;
export const CONFIG_TAIL = ` {{input.value}} {{steps.start.data.diff}}"\n}`;
export const PROMPT = "Check the code style of this change.";
export const FIXED_PROMPT = "Flag anything in this change that deletes data.";

export const ANSWER = "This deletes the customers table!";

/** When each thing happens, in milliseconds. One take: each action starts while the last one is still landing. */
const AT = {
  start: 420,
  facts: 500,
  review: 800,
  post: 1700,
  finished: 1950,
  comment: 2000,
  answer: 2550,
  notice: 2650,
  noticeGone: 5100,
  rest: 3600,
  openReview: 4450,
  lower: 4500,
  openEditor: 5100,
  select: 5750,
  type: 5930,
  typed: 7350,
  run: 7750,
  waiting: 7950,
  replayed: 8700,
  fold: 9100,
  mark: 9550,
  marked: 10000,
  restAgain: 9700,
  ending: 12900,
  tapRun: 1900,
  openRun: 2000,
  backToList: 8000,
} as const;

export const STORY_MS = 13250;

export const PARTS = [
  { label: "Agent runs", at: 0 },
  { label: "Wrong review", at: 1980 },
  { label: "Edit the prompt", at: 3950 },
  { label: "Replay one step", at: 7700 },
] as const;

const STARTS = [AT.start, AT.facts, AT.review, AT.post, AT.finished];

const PRESSES = [
  { at: AT.openReview, on: "review" },
  { at: AT.openEditor, on: "replay-button" },
  { at: AT.run, on: "run-button" },
  { at: AT.fold, on: "input-fold" },
] as const;

/** How many letters of `text` have been reached between two moments. */
export const lettersAt = (t: number, from: number, to: number, text: string) =>
  Math.min(text.length, Math.max(0, Math.ceil(((t - from) / (to - from)) * text.length)));

/** The bars that have started by `t`. */
export function barsAt(bars: readonly Bar[], starts: readonly number[], t: number) {
  const begun = bars.filter((_, i) => t >= starts[i]);
  return { bars: begun, settled: t >= starts[bars.length], draw: begun.length ? starts[begun.length] - starts[begun.length - 1] : 0 };
}

export function sceneAt(t: number): Story {
  const replayed = t >= AT.replayed;
  const { bars, settled, draw } = replayed ? { bars: REPLAYED.bars, settled: true, draw: 0 } : barsAt(FIRST.bars, STARTS, t);
  const line = replayed ? REPLAYED : FIRST;
  const open = replayed ? "replay" : t >= AT.openReview && t < AT.waiting ? "review" : null;

  return {
    view: {
      run: RUNS.first,
      status: settled ? "Succeeded" : "Running",
      bars,
      settled,
      draw,
      axis: line.axis,
      fold: line.fold,
      total: line.total,
      replayed,
      open: line.bars.find(({ step }) => step.id === open)?.step ?? null,
      resting: t >= AT.rest && t < AT.openReview ? "review" : t >= AT.restAgain ? "replay" : null,
      press: PRESSES.find(({ at }) => Math.abs(t - at) < 90)?.on ?? null,
      editor:
        t >= AT.openEditor && t < AT.waiting
          ? { words: t < AT.type ? PROMPT : FIXED_PROMPT.slice(0, lettersAt(t, AT.type, AT.typed, FIXED_PROMPT)), selected: t >= AT.select && t < AT.type, sending: t >= AT.run }
          : null,
      awaiting: t >= AT.waiting && !replayed,
      lowered: t >= AT.lower,
      folded: t >= AT.fold,
      mark: { in: "Output", key: "text", letters: t < AT.mark ? 0 : lettersAt(t, AT.mark, AT.marked, RIGHT_REVIEW) },
    },
    comment: t >= AT.comment ? "posted" : t >= AT.review ? "writing" : "none",
    answer: t >= AT.answer,
    notice: t >= AT.notice && t < AT.noticeGone,
    phone: t >= AT.openRun && t < AT.backToList ? "run" : "list",
    listed: t >= AT.start && t < AT.backToList,
    tap: t >= AT.tapRun && t < AT.openRun + 60,
    ending: t >= AT.ending,
  };
}

/**
 * The named cursor. Each move ends on an element marked `data-cursor`, at a fraction of its width and height,
 * so the path follows the layout at every size. `bow` bends the path the way a wrist does.
 */
type Move = { from: number; to: number; target: string; x: number; y: number; bow: number };
type Path = { moves: readonly Move[]; clicks: readonly number[]; from: number; to: number };

const SHARED: readonly Move[] = [
  { from: 0, to: 0, target: "app", x: 0.62, y: 0.93, bow: 0 },
  { from: 2600, to: 3250, target: "review", x: 0.45, y: 0.55, bow: 0.14 },
  { from: 4570, to: 5010, target: "replay-button", x: 0.5, y: 0.6, bow: -0.1 },
  { from: 5150, to: 5510, target: "prompt-start", x: 0, y: 0.6, bow: 0.12 },
  { from: 5510, to: 5850, target: "prompt-end", x: 1, y: 0.62, bow: 0.01 },
  { from: 6010, to: 7650, target: "run-button", x: 0.55, y: 0.62, bow: 0.16 },
];
const CLICKS = PRESSES.map(({ at }) => at);

/** In the wide layout she ends resting on the replay, which shows its result. In the narrow one she folds the input away. */
export const PATHS: { wide: Path; narrow: Path } = {
  wide: {
    moves: [...SHARED, { from: 8740, to: 9420, target: "replay", x: 0.93, y: 0.55, bow: 0.12 }],
    clicks: CLICKS.slice(0, -1),
    from: 2500,
    to: AT.ending,
  },
  narrow: {
    moves: [
      ...SHARED,
      { from: 8050, to: 9020, target: "input-fold", x: 0.55, y: 0.6, bow: -0.12 },
      { from: 9180, to: 9550, target: "mark-start", x: 0, y: 0.6, bow: 0.12 },
      { from: 9550, to: 10000, target: "mark-end", x: 1, y: 0.62, bow: 0.02 },
      { from: 11050, to: 12050, target: "app", x: 0.62, y: 0.93, bow: 0.1 },
    ],
    clicks: CLICKS,
    from: 2500,
    to: 11750,
  },
};

/** ---------- The iPhone app's list: made-up runs around this one ---------- */

export type PhoneRun = {
  id: string;
  name: string;
  trigger: string;
  /** Left out while the run is paused: a run that waits for a person has no duration to show. */
  duration?: string;
  cost: string;
  status: "Running" | "Paused" | "Failed" | "Succeeded";
};

export const THIS_RUN = {
  id: `${RUNS.first.id}-1c9e-4b7a-9d52-7be04a61c0f3`,
  name: WORKFLOW,
  trigger: "Webhook",
  duration: "1.9s",
  cost: "$0.0008",
  status: "Succeeded",
  steps: FIRST.bars.map(({ step }) => ({ name: step.raw, meta: `${step.duration} · ${step.cost}` })),
} as const;

export const OTHER_RUNS: readonly PhoneRun[] = [
  { id: "a1c07e52", name: "Bug report triage", trigger: "Schedule", cost: "$0.0042", status: "Paused" },
  { id: "b83f1d09", name: "Flaky test report", trigger: "API", duration: "6.4s", cost: "$0.02", status: "Failed" },
  { id: "c25e904b", name: "Release notes", trigger: "Schedule", duration: "Running…", cost: "$0.0009", status: "Running" },
  { id: "d94a6c17", name: "Dependency updates", trigger: "Webhook", cost: "$0.0021", status: "Paused" },
  { id: "e07b35f8", name: "Docs check", trigger: "Webhook", duration: "2.1s", cost: "$0.0013", status: "Failed" },
  { id: "f61d82ae", name: "Incident summary", trigger: "API", duration: "8.8s", cost: "$0.02", status: "Failed" },
  { id: "0a7c49e3", name: "Access requests", trigger: "Schedule", cost: "$0.0031", status: "Paused" },
  { id: "1be8f026", name: "Changelog draft", trigger: "Webhook", duration: "1.7s", cost: "$0.0008", status: "Failed" },
  { id: "2cf91b74", name: "Security scan", trigger: "Manual", cost: "$0.06", status: "Paused" },
];
