import { FIXED_REPLY, MESSAGE, ORIGINAL_REPLY } from "@/lib/replay-demo";

/**
 * The first screen's story and its data, in one place; the look is in scene.css. `sceneAt(t)` is a pure function of
 * the clock, so pausing, jumping to a chapter and handing over to the visitor are all a matter of which `t` is asked for.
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
  /** Acme support's own notification of that answer. Linea itself sends none to a computer, only to its iPhone app. */
  notice: boolean;
  /** The step whose details are open. */
  open: StepId | null;
  editing: boolean;
  /** The words the named cursor has highlighted in the prompt. */
  selected: boolean;
  /** The step's config as the editor shows it: JSON, with the prompt in it. */
  config: string;
  /** The console sends the replay, closes the details, waits for the new step, then opens it. */
  replay: "idle" | "sending" | "waiting" | "done";
  replayOutput: string;
  /** The page has been scrolled down, so the open step is in full view. */
  lowered: boolean;
  /** The step's input is folded away, which brings its output up. */
  folded: boolean;
  /** How many characters of the new reply the named cursor has selected. */
  marked: number;
  /** What the named cursor is pressing right now. */
  press: StepId | "replay-button" | "run-button" | "input-fold" | null;
  /** The iPhone beside the desktop: the list of active runs, then this run's own screen. */
  phone: "list" | "run";
  /** The phone's list only has active runs, so this one leaves it once the run has ended and the list is read again. */
  listed: boolean;
  /** A thumb is on the run in the phone's list. */
  tap: boolean;
  lens: (typeof LENS)[number]["on"];
  /** The last result fades out, so the loop starts on a clean screen. */
  ending: boolean;
};

const MODEL_ID = "claude-sonnet-5";
export const PROMPT = "Reply to the customer.";
export const PROMPT_START = "Reply ";
const PROMPT_TAIL = "to the customer";
const PROMPT_FIX = "using the saved facts";
export const FIXED_PROMPT = `${PROMPT_START}${PROMPT_FIX}.`;

/** The editor's text before and after the words that change. */
export const CONFIG_HEAD = `{\n  "model": "${MODEL_ID}",\n  "prompt": "${PROMPT_START}`;
export const CONFIG_TAIL = `."\n}`;
export const configWith = (prompt: string) => JSON.stringify({ model: MODEL_ID, prompt }, null, 2);

export const FOLLOW_UP = "That doesn’t answer my question.";

/** When each thing happens, in milliseconds. One take: each action starts while the last one is still landing. */
const AT = {
  asked: 120,
  start: 420,
  facts: 500,
  draft: 800,
  send: 1700,
  finished: 1950,
  reply: 2000,
  followUp: 2850,
  notice: 2950,
  noticeGone: 5200,
  openDraft: 4250,
  lower: 4300,
  openEditor: 5100,
  select: 5750,
  type: 5930,
  typed: 6650,
  run: 7750,
  waiting: 7950,
  replayed: 8700,
  fold: 9100,
  mark: 9550,
  marked: 10000,
  ending: 12900,
  tapRun: 1900,
  openRun: 2000,
  backToList: 8000,
} as const;

export const STORY_MS = 13250;

export const CHAPTERS = [
  { label: "Agent runs", at: 0, still: 1980 },
  { label: "Wrong reply", at: 1980, still: 3750 },
  { label: "Edit the prompt", at: 3950, still: 7650 },
  { label: "Replay one step", at: 7700, still: 12250 },
] as const;

/** Where the camera looks: small moves over the computer's screen, never over the page or the phone. */
const LENS = [
  { at: 0, on: "screen" },
  { at: 2000, on: "chat" },
  { at: 4000, on: "step" },
  { at: 11050, on: "screen" },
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
    notice: t >= AT.notice && t < AT.noticeGone,
    open: t >= AT.openDraft && t < AT.waiting ? "draft" : t >= AT.replayed ? "replay" : null,
    editing: t >= AT.openEditor && t < AT.waiting,
    selected: t >= AT.select && t < AT.type,
    config: configWith(`${PROMPT_START}${words}.`),
    replay: t < AT.run ? "idle" : t < AT.waiting ? "sending" : t < AT.replayed ? "waiting" : "done",
    replayOutput: FIXED_REPLY,
    lowered: t >= AT.lower,
    folded: t >= AT.fold,
    marked:
      t < AT.mark ? 0 : Math.min(FIXED_REPLY.length, Math.ceil(((t - AT.mark) / (AT.marked - AT.mark)) * FIXED_REPLY.length)),
    phone: t >= AT.openRun && t < AT.backToList ? "run" : "list",
    listed: t >= AT.start && t < AT.backToList,
    tap: t >= AT.tapRun && t < AT.openRun + 60,
    lens: LENS.findLast(({ at }) => t >= at)?.on ?? "screen",
    ending: t >= AT.ending,
    press: pressed(t, AT.openDraft)
      ? "draft"
      : pressed(t, AT.openEditor)
        ? "replay-button"
        : pressed(t, AT.run)
          ? "run-button"
          : pressed(t, AT.fold)
            ? "input-fold"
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
    notice: false,
    selected: false,
    open: story.replay === "waiting" ? "replay" : story.open,
    editing: story.editing && story.replay === "idle",
    replay: story.replay === "idle" ? "idle" : "done",
    marked: 0,
    press: null,
    tap: false,
    ending: false,
  };
}

/** No model is called. A prompt that points at the saved facts gets the saved good answer; any other gets the old one. */
export function simulateReply(config: string) {
  return /fact|memory|invoice|plan|account|billing/i.test(config) ? FIXED_REPLY : ORIGINAL_REPLY;
}

/**
 * The named cursor. Each move ends on an element marked `data-cursor`, at a fraction of its width and height,
 * so the path follows the layout at every size. `bow` bends the path the way a wrist does.
 */
export type Move = { from: number; to: number; target: string; x: number; y: number; bow: number };

export const MOVES: readonly Move[] = [
  { from: 0, to: 0, target: "app", x: 0.62, y: 0.93, bow: 0 },
  { from: 2850, to: 4150, target: "draft", x: 0.3, y: 0.55, bow: 0.14 },
  { from: 4370, to: 5010, target: "replay-button", x: 0.5, y: 0.6, bow: -0.1 },
  { from: 5150, to: 5510, target: "prompt-start", x: 0, y: 0.6, bow: 0.12 },
  { from: 5510, to: 5850, target: "prompt-end", x: 1, y: 0.62, bow: 0.01 },
  { from: 6010, to: 7650, target: "run-button", x: 0.55, y: 0.62, bow: 0.16 },
  { from: 8050, to: 9020, target: "input-fold", x: 0.55, y: 0.6, bow: -0.12 },
  { from: 9180, to: 9550, target: "output-start", x: 0, y: 0.6, bow: 0.12 },
  { from: 9550, to: 10000, target: "output-end", x: 1, y: 0.62, bow: 0.02 },
  { from: 11050, to: 12050, target: "app", x: 0.62, y: 0.93, bow: 0.1 },
];

export const CURSOR_SHOWN = { from: 2800, to: 11750 } as const;
export const CLICKS: readonly number[] = [AT.openDraft, AT.openEditor, AT.run, AT.fold];

/** ---------- The run ---------- */

export type Value = string | number | boolean | { readonly [key: string]: Value };
type Fields = { readonly [key: string]: Value };

export type Step = {
  id: StepId;
  title: string;
  /** The console leaves the type out when the name already says it. */
  type: string | null;
  detail: string;
  /** The step's raw name, which is what the iPhone app lists. */
  raw: string;
  icon: "play" | "brain" | "sparkles" | "globe";
  tone: "trigger" | "data" | "ai" | "integration";
  /** Milliseconds of run time. */
  from: number;
  to: number;
  duration: string;
  facts: string;
  /** How long the bar takes to draw in the story. */
  draw: number;
  cost: string;
  input: Fields;
  output: Fields;
};

const ASKED = { customer: "cust_8891", message: MESSAGE };
const FACTS = { plan: "annual", last_invoice: "failed" };
const DRAFT_INPUT = { ...ASKED, facts: FACTS };
const DRAFT_DETAIL = `Generate text · draft_reply · anthropic · ${MODEL_ID}`;

export const RUN_MS = 1895;

export const STEPS: readonly Step[] = [
  {
    id: "start", title: "Start", type: null, detail: "Start · start", raw: "start", icon: "play", tone: "trigger",
    from: 0, to: 12, duration: "12ms", facts: "12ms · started at 0ms · — · attempt 1", draw: 80, cost: "$0.0000",
    input: ASKED, output: ASKED,
  },
  {
    id: "facts", title: "Load customer facts", type: "Memory", detail: "Memory · load_facts", raw: "memory", icon: "brain", tone: "data",
    from: 14, to: 52, duration: "38ms", facts: "38ms · started at 14ms · — · attempt 1", draw: 300, cost: "$0.0000",
    input: ASKED, output: { found: true, value: FACTS },
  },
  {
    id: "draft", title: "Draft reply", type: "Generate text", detail: DRAFT_DETAIL, raw: "ai", icon: "sparkles", tone: "ai",
    from: 52, to: 1652, duration: "1.6s", facts: "1.6s · started at 52ms · — · 412 in / 38 out tokens · attempt 1", draw: 800, cost: "$0.0018",
    input: DRAFT_INPUT, output: { text: ORIGINAL_REPLY, tokensInput: 412, tokensOutput: 38 },
  },
  {
    id: "send", title: "Send", type: "HTTP request", detail: "HTTP request · send_reply", raw: "http", icon: "globe", tone: "integration",
    from: 1655, to: 1895, duration: "240ms", facts: "240ms · started at 1.7s · — · attempt 1", draw: 250, cost: "$0.0000",
    input: { text: ORIGINAL_REPLY }, output: { status: 200, body: { sent: true } },
  },
];

/** The replay was asked for 39.1 seconds after the run ended, and the console folds that wait. */
export const REPLAY_STEP: Step = {
  id: "replay", title: "Replay of Draft reply", type: "Generate text", detail: DRAFT_DETAIL, raw: "ai", icon: "sparkles", tone: "ai",
  from: 41000, to: 42400, duration: "1.4s", facts: "1.4s · started at 41.0s · — · 418 in / 46 out tokens · attempt 1", draw: 0, cost: "$0.0019",
  input: DRAFT_INPUT, output: { text: FIXED_REPLY, tokensInput: 418, tokensOutput: 46 },
};

/** The output of a replay, with whatever the visitor's prompt produced. */
export const replayStep = (text: string): Step => ({
  ...REPLAY_STEP,
  output: { text, tokensInput: 418, tokensOutput: text === FIXED_REPLY ? 46 : 38 },
});

/** How long the two parts of a replay take when the visitor runs it: sending, then waiting for the step. */
export const REPLAY_MS = { sending: 350, waiting: 1150 } as const;

export const RUN = {
  id: "4f2a8d31",
  name: "Support replies",
  address: "platform.getlinea.app/w/acme/executions/4f2a8d31",
  workspace: "Acme Studio",
  person: "Maya Chen",
  facts: ["Triggered by webhook", "v3 · Production"],
  started: "12/31/2026, 5:42:07 AM",
  queued: "Queued 408ms",
} as const;

/** ---------- The iPhone app's list: made-up runs around this one ---------- */

/** A run that waits for a person has no duration to show, and no row for the step it waits on. */

export type PhoneRun = {
  id: string;
  name: string;
  trigger: string;
  /** Left out while the run is paused. */
  duration?: string;
  cost: string;
  status: "Running" | "Paused" | "Failed" | "Succeeded";
  steps: readonly { name: string; meta: string; status: PhoneRun["status"] }[];
};

const first = { name: "start", meta: "9ms · $0.0000", status: "Succeeded" } as const;
const waits = (cost: string): PhoneRun["steps"] => [
  first,
  { name: "ai", meta: `1.9s · ${cost}`, status: "Succeeded" },
];
const fails = (name: string, meta: string): PhoneRun["steps"] => [first, { name, meta, status: "Failed" }];

export const SUPPORT_RUN: PhoneRun = {
  id: "4f2a8d31-1c9e-4b7a-9d52-7be04a61c0f3",
  name: RUN.name,
  trigger: "Webhook",
  duration: "1.9s",
  cost: "$0.0018",
  status: "Succeeded",
  steps: STEPS.map((step) => ({ name: step.raw, meta: `${step.duration} · ${step.cost}`, status: "Succeeded" })),
};

export const OTHER_RUNS: readonly PhoneRun[] = [
  { id: "a1c07e52-5d3b-4f60-8a19-2b9e6d04c7f1", name: "Invoice reminders", trigger: "Schedule", cost: "$0.0042", status: "Paused", steps: waits("$0.0042") },
  { id: "b83f1d09-7a42-4c8e-9f35-60d1ae72b4c8", name: "Lead research", trigger: "API", duration: "6.4s", cost: "$0.02", status: "Failed", steps: fails("ai", "6.4s · $0.02") },
  { id: "c25e904b-1f86-4d7a-b0c3-94e7f8a13d60", name: "Weekly digest", trigger: "Schedule", duration: "Running…", cost: "$0.0009", status: "Running", steps: [first, { name: "ai", meta: "Running… · $0.0009", status: "Running" }] },
  { id: "d94a6c17-82e5-4b3f-a7d0-15f8c3e96b2a", name: "Refund checks", trigger: "Webhook", cost: "$0.0021", status: "Paused", steps: waits("$0.0021") },
  { id: "e07b35f8-c641-49da-8e2f-a3d90b5c7e14", name: "Ticket triage", trigger: "Webhook", duration: "2.1s", cost: "$0.0013", status: "Failed", steps: fails("http", "2.1s · $0.0013") },
  { id: "f61d82ae-3b97-4e05-9c48-7fa2e6b01d53", name: "Call summaries", trigger: "API", duration: "8.8s", cost: "$0.02", status: "Failed", steps: fails("ai", "8.8s · $0.02") },
  { id: "0a7c49e3-d518-4f2b-b6e1-c80f5d3a9274", name: "Churn alerts", trigger: "Schedule", cost: "$0.0031", status: "Paused", steps: waits("$0.0031") },
  { id: "1be8f026-94d7-4a3c-8f50-3e6b7c12da89", name: "Order updates", trigger: "Webhook", duration: "1.7s", cost: "$0.0008", status: "Failed", steps: fails("http", "1.7s · $0.0008") },
  { id: "2cf91b74-06a8-4de3-9b17-d54e8a0f63c2", name: "Contract review", trigger: "Manual", cost: "$0.06", status: "Paused", steps: waits("$0.06") },
];
