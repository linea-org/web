import { listPosts, type BlogMeta } from "@/lib/blog";

/** The posts under "Read more" on each page, chosen so that the pages do not all show the same ones. */
export const READING = {
  runtime: ["what-is-an-ai-agent-runtime", "linea-labs-vs-langgraph-agent-runtime", "approvals-pause-the-run-not-a-worker"],
  replay: ["why-replay-needs-the-checkpoint", "ai-agent-replay-debugging-tools-compared", "every-execution-is-pinned-to-a-version"],
  memory: ["memory-namespaces-and-expiry", "memory-is-not-a-side-quest", "the-half-frameworks-do-not-ship"],
  architecture: ["what-happens-when-a-worker-dies", "triggers-are-not-the-product", "every-execution-is-pinned-to-a-version"],
  sdk: ["which-linea-client-and-which-key", "builder-and-sdk-are-the-same-graph", "sandbox-the-code-node"],
  audience: ["agent-harness-vs-agent-runtime", "what-happens-when-a-worker-dies", "builder-and-sdk-are-the-same-graph"],
  about: ["linea-labs-is-not-consensys-linea", "what-is-an-ai-agent-runtime", "the-half-frameworks-do-not-ship"],
} as const;

/** A page's posts. One that is no longer published is left out. */
export async function reading(page: keyof typeof READING): Promise<BlogMeta[]> {
  const posts = await listPosts();
  return READING[page].map((slug) => posts.find((post) => post.slug === slug)).filter((post) => post !== undefined);
}
