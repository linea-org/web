import { FIXED_REPLY, MESSAGE, ORIGINAL_REPLY } from "@/lib/replay-demo";

/**
 * The fourteen-second story the product window plays. `sceneAt(t)` is a pure function of the clock, so pausing,
 * jumping to a chapter and handing over to the visitor are all just a matter of which `t` is asked for.
 *
 * It stays inside what Linea's replay does: the run has finished, the replayed step is a plain model call, and
 * nothing after it runs again. The customer therefore never receives the corrected reply here.
 */

export type StepId = "start" | "facts" | "draft" | "send" | "replay";
type StepState = "idle" | "running" | "done";

export type Story = {
  asked: boolean;
  steps: Record<Exclude<StepId, "replay">, StepState>;
  reply: "none" | "typing" | "sent";
  followUp: boolean;
  /** The step whose details are open. */
  open: StepId | null;
  editing: boolean;
  /** The words the named cursor has highlighted in the prompt. */
  selected: boolean;
  prompt: string;
  replay: StepState;
  replayOutput: string;
  /** What the named cursor is pressing right now. */
  press: StepId | "replay-button" | "run-button" | null;
};

export const PROMPT = "Reply to the customer.";
export const PROMPT_START = "Reply ";
const PROMPT_TAIL = "to the customer";
const PROMPT_FIX = "using the saved facts";
export const FIXED_PROMPT = `${PROMPT_START}${PROMPT_FIX}.`;

export const FOLLOW_UP = "That doesn’t answer my question.";

/** When each thing happens, in milliseconds. */
const AT = {
  asked: 300,
  start: 900,
  facts: 1050,
  draft: 1650,
  send: 3150,
  finished: 3600,
  reply: 3750,
  followUp: 4700,
  openDraft: 6050,
  openEditor: 7250,
  select: 8050,
  type: 8350,
  typed: 9600,
  run: 10250,
  replayed: 11700,
  leave: 13750,
} as const;

export const STORY_MS = 14300;

export const CHAPTERS = [
  { label: "Agent runs", at: 0, still: 3650 },
  { label: "Wrong reply", at: 3600, still: 5000 },
  { label: "Edit the prompt", at: 5100, still: 9900 },
  { label: "Replay one step", at: 10100, still: 12800 },
] as const;

export function chapterAt(t: number) {
  return CHAPTERS.findLastIndex((chapter) => t >= chapter.at);
}

const between = (t: number, from: number, to: number): StepState =>
  t < from ? "idle" : t < to ? "running" : "done";

const pressed = (t: number, at: number) => t >= at - 90 && t < at + 90;

export function sceneAt(t: number): Story {
  const typed = Math.ceil(((t - AT.type) / (AT.typed - AT.type)) * PROMPT_FIX.length);
  const words = t < AT.type ? PROMPT_TAIL : PROMPT_FIX.slice(0, Math.max(0, typed));
  const replay = between(t, AT.run, AT.replayed);

  return {
    asked: t >= AT.asked,
    steps: {
      start: between(t, AT.start, AT.facts),
      facts: between(t, AT.facts, AT.draft),
      draft: between(t, AT.draft, AT.send),
      send: between(t, AT.send, AT.finished),
    },
    reply: t >= AT.reply ? "sent" : t >= AT.draft ? "typing" : "none",
    followUp: t >= AT.followUp,
    open: t < AT.openDraft || t >= AT.leave ? null : t < AT.run ? "draft" : "replay",
    editing: t >= AT.openEditor && t < AT.run,
    selected: t >= AT.select && t < AT.type,
    prompt: `${PROMPT_START}${words}.`,
    replay,
    replayOutput: FIXED_REPLY,
    press: pressed(t, AT.openDraft)
      ? "draft"
      : pressed(t, AT.openEditor)
        ? "replay-button"
        : pressed(t, AT.run)
          ? "run-button"
          : null,
  };
}

/** The story as the visitor finds it when they take over: the run is finished and nothing is mid-way. */
export function settle(story: Story): Story {
  return {
    ...story,
    asked: true,
    steps: { start: "done", facts: "done", draft: "done", send: "done" },
    reply: "sent",
    followUp: true,
    selected: false,
    replay: story.replay === "idle" ? "idle" : "done",
    press: null,
  };
}

/** No model is called. A prompt that points at the saved facts gets the saved good answer; any other gets the old one. */
export function simulateReply(prompt: string) {
  return /fact|memory|invoice|plan|account|billing/i.test(prompt) ? FIXED_REPLY : ORIGINAL_REPLY;
}

/**
 * The named cursor. Each move ends on an element marked `data-cursor`, at a fraction of its width and height,
 * so the path follows the layout at every size. `bow` bends the path the way a wrist does.
 */
export type Move = { from: number; to: number; target: string; x: number; y: number; bow: number };

export const MOVES: readonly Move[] = [
  { from: 0, to: 0, target: "window", x: 0.72, y: 1.02, bow: 0 },
  { from: 5150, to: 5950, target: "draft", x: 0.42, y: 0.6, bow: 0.16 },
  { from: 6450, to: 7130, target: "replay-button", x: 0.55, y: 0.6, bow: -0.14 },
  { from: 7480, to: 7860, target: "prompt-start", x: 0, y: 0.6, bow: 0.12 },
  { from: 7890, to: 8230, target: "prompt-end", x: 1, y: 0.62, bow: 0.01 },
  { from: 8420, to: 8900, target: "run-button", x: 2.6, y: 0.4, bow: 0.1 },
  { from: 9650, to: 10130, target: "run-button", x: 0.6, y: 0.62, bow: 0.14 },
  { from: 10750, to: 11500, target: "comparison", x: 0.86, y: 0.66, bow: -0.16 },
  { from: 13500, to: 14200, target: "window", x: 0.86, y: 1.04, bow: 0.1 },
];

export const CURSOR_SHOWN = { from: 5100, to: 13900 } as const;
export const CLICKS: readonly number[] = [AT.openDraft, AT.openEditor, AT.run];

/** Bars on the trace, in milliseconds of run time, and how long each takes to draw in the story. */
export const AXIS_MS = 3500;

export type Step = {
  id: StepId;
  title: string;
  type: string;
  detail: string;
  icon: "play" | "brain" | "sparkles" | "globe";
  tone: "trigger" | "data" | "ai" | "integration";
  offset: number;
  ms: number;
  duration: string;
  draw: number;
  input: readonly (readonly [string, string])[];
  output: string;
};

const MODEL = "Generate text";

export const STEPS: readonly Step[] = [
  {
    id: "start",
    title: "Start",
    type: "Webhook",
    detail: "Webhook · start",
    icon: "play",
    tone: "trigger",
    offset: 0,
    ms: 12,
    duration: "12ms",
    draw: 150,
    input: [["customer", "cust_8891"], ["message", MESSAGE]],
    output: "thread: cust_8891",
  },
  {
    id: "facts",
    title: "Load customer facts",
    type: "Memory",
    detail: "Memory · load_facts",
    icon: "brain",
    tone: "data",
    offset: 14,
    ms: 38,
    duration: "38ms",
    draw: 600,
    input: [["thread", "cust_8891"]],
    output: "Plan is annual. Last invoice failed.",
  },
  {
    id: "draft",
    title: "Draft reply",
    type: MODEL,
    detail: "Generate text · draft_reply · claude-sonnet-5",
    icon: "sparkles",
    tone: "ai",
    offset: 52,
    ms: 1600,
    duration: "1.6s",
    draw: 1500,
    input: [["message", MESSAGE], ["facts", "Plan is annual. Last invoice failed."]],
    output: ORIGINAL_REPLY,
  },
  {
    id: "send",
    title: "Send",
    type: "HTTP request",
    detail: "HTTP request · send_reply",
    icon: "globe",
    tone: "integration",
    offset: 1655,
    ms: 240,
    duration: "240ms",
    draw: 450,
    input: [["reply", ORIGINAL_REPLY]],
    output: "200 OK",
  },
];

export const REPLAY_STEP: Step = {
  id: "replay",
  title: "Replay of Draft reply",
  type: MODEL,
  detail: "Generate text · draft_reply · claude-sonnet-5",
  icon: "sparkles",
  tone: "ai",
  offset: 1940,
  ms: 1400,
  duration: "1.4s",
  draw: 1450,
  input: [["message", MESSAGE], ["facts", "Plan is annual. Last invoice failed."]],
  output: FIXED_REPLY,
};

export const REPLAY_MS = REPLAY_STEP.draw;
