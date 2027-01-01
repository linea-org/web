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
  | "twins";

/** Posts with a drawing of their own. Any other post gets one from what it is about, so publishing needs no extra step. */
const OWN: Readonly<Record<string, Drawing>> = {
  "ai-agent-replay-debugging-tools-compared": "compare-replay",
  "linea-labs-vs-n8n-zapier-agent-runtime": "plug",
  "which-linea-client-and-which-key": "key",
  "memory-namespaces-and-expiry": "hourglass",
  "linea-labs-vs-langgraph-agent-runtime": "twins",
  "every-execution-is-pinned-to-a-version": "pinned",
  "the-half-frameworks-do-not-ship": "half",
  "sandbox-the-code-node": "sandbox",
  "triggers-are-not-the-product": "trigger",
};

/** What a post's address says it is about, the most particular first. */
const SUBJECTS: readonly (readonly [RegExp, Drawing])[] = [
  [/approv|human/, "approvals"],
  [/dies|crash|recover|resume/, "recovery"],
  [/consensys|company|team/, "company"],
  [/-vs-|compar/, "comparison"],
  [/memory/, "memory"],
  [/replay|checkpoint/, "replay"],
  [/builder|graph|workflow|version/, "builder"],
  [/sdk|client|code|api/, "sdk"],
];

const TOPICS: Readonly<Record<string, Drawing>> = {
  runtime: "runtime",
  replay: "replay",
  memory: "memory",
  builder: "builder",
  sdk: "sdk",
  comparison: "comparison",
  company: "company",
  ops: "recovery",
};

type Subject = Pick<BlogMeta, "slug" | "tags">;

/** The drawings that suit a post, best first. */
function suited({ slug, tags }: Subject): Drawing[] {
  const own = OWN[slug];
  const subjects = SUBJECTS.filter(([words]) => words.test(slug)).map(([, drawing]) => drawing);
  const topics = tags.map((tag) => TOPICS[tag.toLowerCase()]).filter((drawing) => drawing !== undefined);
  return [...new Set([...(own ? [own] : []), ...subjects, ...topics, "runtime" as const])];
}

/** One drawing per post, in order. A post takes its next best when its best was used just before it, or is in `taken`. */
export function drawingsFor(posts: readonly Subject[], taken: readonly Drawing[] = []): Drawing[] {
  const used: Drawing[] = [...taken];
  return posts.map((post) => {
    const choices = suited(post);
    const near = used.slice(-3);
    const drawing = choices.find((choice) => !near.includes(choice)) ?? choices[0];
    used.push(drawing);
    return drawing;
  });
}
