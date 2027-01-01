/**
 * The runs the page shows, in one place: a workflow at Acme Studio that reviews every pull request. Every value is made
 * up, and every screen shows only what Linea records for a run like it. The pull request arrives by webhook, its diff
 * in the request, and the review goes back to it with an HTTP step.
 */

export type Value = string | number | boolean | { readonly [key: string]: Value };
export type Fields = { readonly [key: string]: Value };

export type Step = {
  id: string;
  title: string;
  /** The console leaves the type out when the name already says it. */
  type: string | null;
  detail: string;
  /** The step's raw name, which is what the iPhone app lists. */
  raw: string;
  icon: "play" | "brain" | "sparkles" | "globe" | "approve";
  tone: "trigger" | "data" | "ai" | "integration" | "logic";
  duration: string;
  facts: string;
  cost: string;
  input: Fields;
  /** Values the step's prompt took from earlier steps. Only a model step has them. */
  references?: Fields;
  output: Fields;
};

export type PullRequest = { title: string; file: string; lines: readonly string[] };

export const PULL_REQUEST: PullRequest = {
  title: "Clean up old tables",
  file: "clean_up.sql",
  lines: ["-- Old tables we no longer use", "DROP TABLE customers;"],
};
export const NEXT_PULL_REQUEST: PullRequest = {
  title: "Remove unused columns",
  file: "columns.sql",
  lines: ["ALTER TABLE customers", "  DROP COLUMN card_id;"],
};

export const WRONG_REVIEW = "Looks good. The style is clean.";
export const RIGHT_REVIEW = "Do not merge. Line 2 deletes the customers table.";
export const NEXT_REVIEW = "Do not merge. This column holds billing data.";
/** What a teammate tells the agent, and what a later review reads. */
export const RULE = "The customers table holds billing data.";

const MODEL = "claude-sonnet-5";
const TEAM = "storefront";
const diff = ({ lines }: PullRequest) => lines.map((line) => `+ ${line}`).join("\n");
const request = (pull: PullRequest) => ({ team: TEAM, title: pull.title, diff: diff(pull) });
const references = (pull: PullRequest) => ({ "steps.start.data.diff": diff(pull) });
const posted = { status: 201, headers: { "content-type": "application/json" }, body: { id: 5108 } };
const facts = (duration: string, at: string, tokens = "0 in / 0 out tokens") => `${duration} · started at ${at} · — · ${tokens} · attempt 1`;

const FIRST_TOKENS = "214 in / 10 out tokens";
const TOKENS = "216 in / 14 out tokens";
const written = (text: string, tokensInput = 216, tokensOutput = 14) => ({ text, tokensInput, tokensOutput });
const rules = { found: true, value: "Keep table names lowercase." };

const START: Step = {
  id: "start", title: "Start", type: null, detail: "Start · start", raw: "start", icon: "play", tone: "trigger",
  duration: "12ms", facts: facts("12ms", "0ms"), cost: "$0.0000", input: request(PULL_REQUEST), output: request(PULL_REQUEST),
};
const LOAD: Step = {
  id: "load", title: "Load team rules", type: "Memory", detail: "Memory · load_rules", raw: "memory", icon: "brain", tone: "data",
  duration: "38ms", facts: facts("38ms", "14ms"), cost: "$0.0000", input: request(PULL_REQUEST), output: rules,
};
const FIRST_REVIEW: Step = {
  id: "review", title: "Review change", type: "Generate text", detail: `Generate text · review_change · anthropic · ${MODEL}`, raw: "ai", icon: "sparkles", tone: "ai",
  duration: "1.6s", facts: facts("1.6s", "52ms", FIRST_TOKENS), cost: "$0.0008",
  input: rules, references: references(PULL_REQUEST), output: written(WRONG_REVIEW, 214, 10),
};
const POST: Step = {
  id: "post", title: "Post comment", type: "HTTP request", detail: "HTTP request · post_comment", raw: "http", icon: "globe", tone: "integration",
  duration: "240ms", facts: facts("240ms", "1.7s"), cost: "$0.0000", input: written(WRONG_REVIEW, 214, 10), output: posted,
};

/** ---------- Time, as the console draws it ---------- */

/** One step on the time axis. `left` and `width` are shares of the whole, in per cent. */
export type Bar = { step: Step; left: number; width: number };
type Tick = readonly [label: string, at: number];
/** Two sets of ticks: a few while a step's details are open or the page is narrow, more when the axis is wide. */
export type Axis = { few: readonly Tick[]; many: readonly Tick[] };
/** A long wait takes a fixed share of the axis, whatever its real length. */
export type Fold = { from: number; to: number; label: string };

const FOLDED = 9 / 109;

/** Places run time on the axis, in per cent, around one folded wait. */
function scaleTo(end: number, wait?: { from: number; to: number }) {
  if (!wait) return (ms: number) => (ms / end) * 100;
  const k = (100 * (1 - FOLDED)) / (end - (wait.to - wait.from));
  return (ms: number) => (ms <= wait.from ? ms * k : wait.from * k + 100 * FOLDED + (ms - wait.to) * k);
}

const ticks = (at: (ms: number) => number, list: readonly (readonly [string, number])[]) => list.map(([label, ms]) => [label, at(ms)] as const);
const every = (step: number, upTo: number, digits = 1) =>
  Array.from({ length: Math.floor(upTo / step) + 1 }, (_, i) => [i ? `${((i * step) / 1000).toFixed(digits)}s` : "0s", i * step] as const);

type Timeline = { bars: readonly Bar[]; axis: Axis; fold: Fold | null; total: string };
type Times = readonly (readonly [Step, from: number, to: number])[];

function timeline(times: Times, total: string, few: readonly (readonly [string, number])[], many = few, wait?: { from: number; to: number; label: string }): Timeline {
  const at = scaleTo(times.reduce((end, [, , to]) => Math.max(end, to), 0), wait);
  return {
    bars: times.map(([step, from, to]) => ({ step, left: at(from), width: at(to) - at(from) })),
    axis: { few: ticks(at, few), many: ticks(at, many) },
    fold: wait ? { from: at(wait.from), to: at(wait.to), label: wait.label } : null,
    total,
  };
}

/** ---------- 1. The run on the first screen: its model wrote the wrong review ---------- */

export const FIRST = timeline(
  [[START, 0, 12], [LOAD, 14, 52], [FIRST_REVIEW, 52, 1652], [POST, 1655, 1895]],
  "1.9s",
  every(500, 1895),
  every(200, 1895),
);

/** The replay was asked for 39.1 seconds after the run ended. */
const REPLAY: Step = {
  ...FIRST_REVIEW, id: "replay", title: "Replay of Review change", duration: "1.4s", facts: facts("1.4s", "41.0s", TOKENS), cost: "$0.0009",
  output: written(RIGHT_REVIEW),
};
export const REPLAYED = timeline(
  [[START, 0, 12], [LOAD, 14, 52], [FIRST_REVIEW, 52, 1652], [REPLAY, 41000, 42400], [POST, 1655, 1895]],
  "42.4s",
  [["0s", 0], ["1s", 1000], ["42s", 42000]],
  [["0s", 0], ["0.5s", 500], ["1.0s", 1000], ["1.5s", 1500], ["41.5s", 41500], ["42.0s", 42000]],
  { from: 1895, to: 41000, label: "39.1s" },
);

/** ---------- 2. A worker stops in the middle of Review change ---------- */

const REVIEW: Step = { ...FIRST_REVIEW, facts: facts("1.6s", "52ms", TOKENS), cost: "$0.0009", output: written(RIGHT_REVIEW) };
const POST_RIGHT: Step = { ...POST, input: written(RIGHT_REVIEW) };

/** When the second worker started Review change again, in milliseconds after the run began. */
export const TAKEN_OVER = 66100;

export const RECOVERED = timeline(
  [[START, 0, 12], [LOAD, 14, 52], [REVIEW, TAKEN_OVER, TAKEN_OVER + 1600], [POST_RIGHT, TAKEN_OVER + 1603, TAKEN_OVER + 1843]],
  "1m08s",
  [["1m07s", 67000]],
  [["1m06.5s", 66500], ["1m07.0s", 67000], ["1m07.5s", 67500]],
  { from: 52, to: TAKEN_OVER, label: "1m06s" },
);

/** ---------- The run on the runtime page: the same version, with nothing in its way ---------- */

export const WHOLE = timeline(
  [[START, 0, 12], [LOAD, 14, 52], [REVIEW, 52, 1652], [POST_RIGHT, 1655, 1895]],
  "1.9s",
  every(500, 1895),
  every(200, 1895),
);

const STRIDES = [200, 500, 1000, 2000, 5000, 10000, 20000, 30000];

/** The same run while Review change still counts as running: the axis grows with it, and its bar reaches the end. */
export function stillRunning(elapsed: number): Timeline {
  const stride = STRIDES.find((ms) => elapsed / ms <= 7) ?? 30000;
  const list = every(stride, elapsed * 0.96, stride < 1000 ? 1 : 0).map(([label, ms]) => [ms >= 60000 ? "1m00s" : label, ms] as const);
  const time = elapsed >= 60000 ? `1m${String(Math.floor(elapsed / 1000) - 60).padStart(2, "0")}s` : `${(elapsed / 1000).toFixed(1)}s`;
  return timeline([[START, 0, 12], [LOAD, 14, 52], [{ ...REVIEW, duration: time }, 52, elapsed]], time, list);
}

/** ---------- 3. The same workflow, which now asks a person before it posts ---------- */

const decision = { approved: true, comment: "", respondedBy: "sam@acme.example", respondedAt: "2026-12-31T17:08:11.000Z", timedOut: false };
const ASK: Step = {
  id: "ask", title: "Ask before posting", type: "Approval", detail: "Approval · ask_sam", raw: "approval", icon: "approve", tone: "logic",
  duration: "1m38s", facts: facts("Waited 97.9s", "1.7s"), cost: "$0.0000", input: written(RIGHT_REVIEW), output: decision,
};
export const WAITING = timeline([[START, 0, 12], [LOAD, 14, 52], [REVIEW, 52, 1652]], "1.7s", every(500, 1600), every(200, 1500));
export const APPROVED = timeline(
  [[START, 0, 12], [LOAD, 14, 52], [REVIEW, 52, 1652], [ASK, 1660, 99600], [{ ...POST_RIGHT, input: decision }, 99603, 99843]],
  "1m40s",
  every(500, 1200),
  every(200, 1450),
  { from: 1660, to: 99600, label: "1m38s" },
);
/** What the approval step asks, with the review filled in from the step before. */
export const QUESTION = `Post this review? “${RIGHT_REVIEW}”`;

/** ---------- 4. A teammate's rule is saved by one workflow and read by the next review ---------- */

const told = { team: TEAM, rule: RULE };
const recalled = { found: true, value: RULE };
export const SAVED = timeline(
  [
    [{ ...START, duration: "11ms", facts: facts("11ms", "0ms"), input: told, output: told }, 0, 11],
    [
      {
        ...LOAD, id: "save", title: "Save the rule", detail: "Memory · save_rule", duration: "24ms", facts: facts("24ms", "13ms"),
        input: told, output: { key: "team_rules", expiresAt: "2027-03-31T21:12:39.000Z" },
      },
      13,
      37,
    ],
  ],
  "37ms",
  [["0s", 0], ["0.01s", 10], ["0.02s", 20], ["0.03s", 30]],
  [["0s", 0], ["5ms", 5], ["10ms", 10], ["15ms", 15], ["20ms", 20], ["25ms", 25], ["30ms", 30], ["35ms", 35]],
);
export const RECALLED = timeline(
  [
    [{ ...START, duration: "11ms", input: request(NEXT_PULL_REQUEST), output: request(NEXT_PULL_REQUEST) }, 0, 11],
    [{ ...LOAD, duration: "31ms", facts: facts("31ms", "13ms"), input: request(NEXT_PULL_REQUEST), output: recalled }, 13, 44],
    [{ ...REVIEW, duration: "1.4s", facts: facts("1.4s", "44ms", TOKENS), input: recalled, references: references(NEXT_PULL_REQUEST), output: written(NEXT_REVIEW) }, 44, 1444],
    [{ ...POST, facts: facts("240ms", "1.4s"), input: written(NEXT_REVIEW) }, 1447, 1687],
  ],
  "1.7s",
  every(500, 1687),
  every(200, 1687),
);

/** ---------- What a run's page says about it ---------- */

export type Run = {
  id: string;
  workflow: string;
  version: string;
  started: string;
  queued: string;
  request: Fields;
  /** How long it took, what it cost, and what its model read and wrote. */
  ran: string;
  cost: string;
  tokens: string;
};

export const WORKFLOW = "Review pull requests";
export const WORKSPACE = "Acme Studio";

const shared = { workflow: WORKFLOW, cost: "<$0.01", tokens: TOKENS, request: request(PULL_REQUEST) };
export const RUNS = {
  first: { ...shared, id: "4f2a8d31", version: "v3", started: "12/31/2026, 5:42:07 AM", queued: "Queued 408ms", ran: "1.9s", tokens: FIRST_TOKENS },
  crash: { ...shared, id: "9b61c0e7", version: "v4", started: "12/31/2026, 9:17:32 AM", queued: "Queued 212ms", ran: "67.9s" },
  whole: { ...shared, id: "2d84be10", version: "v4", started: "12/31/2026, 9:03:11 AM", queued: "Queued 198ms", ran: "1.9s" },
  approval: { ...shared, id: "c7d2f4a8", version: "v5", started: "12/31/2026, 12:06:31 PM", queued: "Queued 187ms", ran: "99.8s" },
  saved: { id: "e3805b1d", workflow: "Save team rules", version: "v1", started: "12/31/2026, 4:12:39 PM", queued: "Queued 240ms", request: told, ran: "37ms", cost: "$0.00", tokens: "0 in / 0 out tokens" },
  recalled: { ...shared, id: "f0942ce6", version: "v5", started: "1/2/2027, 4:48:05 PM", queued: "Queued 196ms", request: request(NEXT_PULL_REQUEST), ran: "1.7s" },
} as const satisfies Record<string, Run>;
