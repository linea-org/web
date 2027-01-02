import type { BlogMeta } from "@/lib/blog-meta";

/** The drawings in `public/linea/drawings`: one idea each. */
export type Drawing =
  | "runtime"
  | "replay"
  | "memory"
  | "approvals"
  | "recovery"
  | "builder"
  | "sdk"
  | "comparison"
  | "company"
  | "compare-replay"
  | "plug"
  | "key"
  | "hourglass"
  | "pinned"
  | "half"
  | "sandbox"
  | "trigger"
  | "twins"
  | "pause"
  | "versions"
  | "lifebuoy"
  | "checkpoint"
  | "signpost"
  | "toolbox"
  | "blueprint";

/** Posts with a drawing of their own. Any other post gets one from what it is about, so publishing needs no extra step. */
const OWN: Readonly<Record<string, Drawing>> = {
  "ai-agent-replay-debugging-tools-compared": "compare-replay",
  "agent-harness-vs-agent-runtime": "comparison",
  "linea-labs-vs-n8n-zapier-agent-runtime": "plug",
  "which-linea-client-and-which-key": "key",
  "memory-namespaces-and-expiry": "hourglass",
  "approvals-pause-the-run-not-a-worker": "pause",
  "linea-labs-vs-langgraph-agent-runtime": "twins",
  "every-execution-is-pinned-to-a-version": "versions",
  "what-happens-when-a-worker-dies": "lifebuoy",
  "linea-labs-is-not-consensys-linea": "company",
  "what-is-an-ai-agent-runtime": "runtime",
  "why-replay-needs-the-checkpoint": "checkpoint",
  "builder-and-sdk-are-the-same-graph": "builder",
  "the-half-frameworks-do-not-ship": "half",
  "memory-is-not-a-side-quest": "signpost",
  "sandbox-the-code-node": "sandbox",
  "triggers-are-not-the-product": "trigger",
};

/** What a post's address says it is about, the most particular first. */
const SUBJECTS: readonly (readonly [RegExp, Drawing])[] = [
  [/approv|human|pause/, "pause"],
  [/dies|crash|recover|resume|retr/, "lifebuoy"],
  [/consensys|company|team/, "company"],
  [/-vs-|compar/, "comparison"],
  [/memory/, "signpost"],
  [/expir|time|schedul/, "hourglass"],
  [/replay|checkpoint/, "checkpoint"],
  [/version|publish/, "versions"],
  [/trigger|webhook/, "trigger"],
  [/key|secret|auth|secur/, "key"],
  [/builder|graph|workflow/, "builder"],
  [/sdk|client|code|api/, "builder"],
];

const TOPICS: Readonly<Record<string, Drawing>> = {
  runtime: "runtime",
  replay: "checkpoint",
  memory: "signpost",
  builder: "builder",
  sdk: "builder",
  comparison: "comparison",
  company: "company",
  ops: "lifebuoy",
};

/** A post's own drawing, the same wherever the post is shown. */
export function drawingOf({ slug, tags }: Pick<BlogMeta, "slug" | "tags">): Drawing {
  const topic = tags.map((tag) => TOPICS[tag.toLowerCase()]).find((drawing) => drawing !== undefined);
  return OWN[slug] ?? SUBJECTS.find(([words]) => words.test(slug))?.[1] ?? topic ?? "runtime";
}
