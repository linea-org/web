import type { BlogMeta } from "@/lib/blog-meta";
import { drawingOf, type Drawing } from "@/lib/drawings";

/**
 * Where a post leads at its end: one page about the product and two more posts. Both are worked out for all posts at once,
 * so that no drawing and no post keeps coming back, and a new post finds its place by itself.
 */

/** The product card: a page, and what this post's reader finds there. */
export type Lead = { href: "/runtime" | "/replay" | "/memory" | "/architecture" | "/sdk"; title: string; copy: string; label: string; drawing: Drawing };

const LABELS = {
  "/runtime": "See how the runtime works",
  "/replay": "See how replay works",
  "/memory": "See how memory works",
  "/architecture": "See the architecture",
  "/sdk": "See the SDK",
} as const;

const lead = (href: Lead["href"], drawing: Drawing, title: string, copy: string): Lead => ({ href, drawing, title, copy, label: LABELS[href] });

const LEADS: Readonly<Record<string, Lead>> = {
  "ai-agent-replay-debugging-tools-compared": lead("/replay", "replay", "Linea replays the step that failed", "Run one step again with the exact input it saw, without running the rest."),
  "agent-harness-vs-agent-runtime": lead("/runtime", "half", "Linea is the runtime half", "It runs each step, saves it, and picks the run up again if a worker stops."),
  "linea-labs-vs-n8n-zapier-agent-runtime": lead("/runtime", "runtime", "For runs that have to finish", "Every step is saved, so a run goes on after a crash and does not start over."),
  "which-linea-client-and-which-key": lead("/sdk", "sdk", "Start a run from your own code", "Send the input with a few lines of TypeScript, then read back every step."),
  "memory-namespaces-and-expiry": lead("/memory", "memory", "Linea remembers between runs", "One run saves a fact, and a later run reads it back."),
  "approvals-pause-the-run-not-a-worker": lead("/architecture", "approvals", "A wait holds the checkpoint", "See where a run stops for a person, and why no worker waits with it."),
  "linea-labs-vs-langgraph-agent-runtime": lead("/runtime", "toolbox", "What you would not have to build", "Workers, retries, recovery and approvals, run by Linea around your graph."),
  "every-execution-is-pinned-to-a-version": lead("/architecture", "pinned", "One published graph", "Publishing freezes the graph as a version, and a run follows exactly that one."),
  "what-happens-when-a-worker-dies": lead("/runtime", "recovery", "Another worker takes over", "Finished steps stay finished, and only the interrupted one starts again."),
  "linea-labs-is-not-consensys-linea": lead("/runtime", "runtime", "What Linea Labs does make", "A runtime for AI agents that runs each step and keeps a record of it."),
  "what-is-an-ai-agent-runtime": lead("/architecture", "blueprint", "See what one is made of", "A published graph, a queue, workers and a checkpoint for each finished step."),
  "why-replay-needs-the-checkpoint": lead("/replay", "replay", "Go back to one step", "Change its prompt, model or configuration, and run it on the input that was saved."),
  "builder-and-sdk-are-the-same-graph": lead("/sdk", "sdk", "The same graph, from your code", "Start a published workflow from your app and read what each step saw."),
  "the-half-frameworks-do-not-ship": lead("/runtime", "toolbox", "The other half, already running", "Crash recovery, step records, approvals and memory around the agent you write."),
  "memory-is-not-a-side-quest": lead("/memory", "memory", "Give each customer a memory", "Save a fact under a key, choose how long it lasts, and read it in the next run."),
  "sandbox-the-code-node": lead("/architecture", "blueprint", "See where a step runs", "A worker takes the run, finishes one step and saves it before the next."),
  "triggers-are-not-the-product": lead("/runtime", "recovery", "What comes after the trigger", "Each step is saved, and a run whose worker stops is picked up again."),
};

/** For a post with no line of its own: what its address or a tag says, the most particular first. */
const BY_SUBJECT: readonly (readonly [RegExp, readonly Lead[]])[] = [
  [/approv|human|pause/, [LEADS["approvals-pause-the-run-not-a-worker"]]],
  [/dies|crash|recover|resume|retr/, [LEADS["what-happens-when-a-worker-dies"]]],
  [/replay|debug/, [LEADS["ai-agent-replay-debugging-tools-compared"]]],
  [/memory/, [LEADS["memory-namespaces-and-expiry"]]],
  [/version|publish/, [LEADS["every-execution-is-pinned-to-a-version"]]],
  [/sdk|client|code|api|builder|graph/, [LEADS["builder-and-sdk-are-the-same-graph"]]],
  [/-vs-|compar|framework/, [LEADS["linea-labs-vs-langgraph-agent-runtime"]]],
  [/./, [LEADS["what-is-an-ai-agent-runtime"], LEADS["linea-labs-vs-n8n-zapier-agent-runtime"], LEADS["agent-harness-vs-agent-runtime"]]],
];

type Post = Pick<BlogMeta, "slug" | "title" | "excerpt" | "tags">;

function leadFor(post: Post, used: Map<Drawing, number>): Lead {
  const own = LEADS[post.slug];
  if (own) return own;
  const about = `${post.slug} ${post.tags.join(" ").toLowerCase()}`;
  const fits = BY_SUBJECT.filter(([words]) => words.test(about)).flatMap(([, leads]) => leads).filter(({ drawing }) => drawing !== drawingOf(post));
  // The nearest subject, unless its drawing is on many posts already.
  return fits.find(({ drawing }) => (used.get(drawing) ?? 0) < MOST) ?? fits[0];
}

/** The most posts one drawing or one recommendation should be found under. */
const MOST = 3;

const COMMON = new Set("a an the and or of to in on is are it its for with your you what when which how why not that this from by one each does do can linea labs ai agent agents run runs here need needs give gives choose choosing pick right use".split(" "));
const wordsOf = ({ slug, title, excerpt, tags }: Post) => {
  // A title says more about a post than its summary, and its tags say the most.
  const parts: [string, number][] = [[excerpt, 1], [title, 2], [slug.replaceAll("-", " "), 1], [tags.join(" "), 5], [tags[0] ?? "", 2]];
  const words = new Map<string, number>();
  for (const [text, weight] of parts) {
    for (const word of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
      const stem = word.replace(/(ies|es|s|ed|ing)$/, "");
      if (!COMMON.has(word) && stem.length > 1) words.set(stem, (words.get(stem) ?? 0) + weight);
    }
  }
  return words;
};

/** How near every two posts are, from 0 to 1: the words they share, where a rare word counts for more. */
function nearness(posts: readonly Post[]): (a: number, b: number) => number {
  const words = posts.map(wordsOf);
  const found = new Map<string, number>();
  for (const list of words) for (const word of list.keys()) found.set(word, (found.get(word) ?? 0) + 1);
  const vectors = words.map((list) => new Map([...list].map(([word, count]) => [word, (1 + Math.log(count)) * Math.log((posts.length + 1) / found.get(word)!)])));
  const lengths = vectors.map((vector) => Math.hypot(...vector.values()) || 1);
  return (a, b) => [...vectors[a]].reduce((sum, [word, value]) => sum + value * (vectors[b].get(word) ?? 0), 0) / (lengths[a] * lengths[b]);
}

export type Onward = { lead: Lead; more: number[] };

/** For every post, in order: its product card, and the two posts to go on to, as their places in `posts`. */
export function onwardOf(posts: readonly Post[]): Onward[] {
  const near = nearness(posts);
  const own = posts.map(drawingOf);
  const used = new Map<Drawing, number>();
  const count = (drawing: Drawing) => used.set(drawing, (used.get(drawing) ?? 0) + 1);

  const all = posts.map((post): Onward => {
    const found = leadFor(post, used);
    count(found.drawing);
    return { lead: found, more: [] };
  });

  const times = posts.map(() => 0);
  const fits = (from: number, to: number, strict: boolean) => {
    const { lead: card, more } = all[from];
    if (from === to || more.length === 2 || more.includes(to)) return false;
    const row = [own[from], card.drawing, ...more.map((i) => own[i])];
    return !strict || (!row.includes(own[to]) && times[to] < MOST && (used.get(own[to]) ?? 0) <= MOST);
  };

  // The nearest pair first. Each time a post is recommended it has to be nearer to be chosen again.
  for (const strict of [true, false]) {
    for (;;) {
      let best: { from: number; to: number; score: number } | null = null;
      for (let from = 0; from < posts.length; from++) {
        for (let to = 0; to < posts.length; to++) {
          if (!fits(from, to, strict)) continue;
          const score = near(from, to) - times[to] * 0.08;
          if (!best || score > best.score) best = { from, to, score };
        }
      }
      if (!best) break;
      all[best.from].more.push(best.to);
      times[best.to]++;
      count(own[best.to]);
    }
  }
  return all;
}
