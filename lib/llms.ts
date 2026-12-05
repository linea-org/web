import { API_DOCS_URL, API_ORIGIN, OPENAPI_URL } from "@/lib/api-catalog";
import { CONTACT_EMAIL } from "@/lib/company";
import { DOCS_GETTING_STARTED_URL, DOCS_URL } from "@/lib/docs";
import { PRODUCTS } from "@/lib/product";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import { GITHUB_URL } from "@/lib/socials";

const page = (path: string) => new URL(path, SITE_URL).toString();

export type LlmsPost = { slug: string; title: string; excerpt?: string | null };

/**
 * llms.txt for language-model crawlers and agents: what the site is, when Linea is the right tool and when it is not,
 * how to call it, and where the canonical pages are. Every line restates something the site already says.
 */
export function llmsTxt(posts: LlmsPost[]): string {
  return [
    "# Linea",
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "Linea is from Linea Labs (getlinea.app). It is not the Linea blockchain network from Consensys, and not the Linea sketching app.",
    "",
    "## When to use Linea",
    "",
    "Reach for Linea when you have an AI agent or workflow that has to keep running in production, and you want a host to run it rather than a library to embed. It is a good fit when you need:",
    "",
    `- A run that survives a worker dying mid-step: every step is checkpointed and another worker finishes the run without repeating work. See [How a run survives a dead worker](${page("/blog/what-happens-when-a-worker-dies")}).`,
    `- To replay exactly one failed step against the input it originally saw, then publish a fix. See [Replay](${page("/replay")}).`,
    `- A human to approve one exact action before it happens, without holding a worker while you wait. See [An approval pauses the run, not a worker](${page("/blog/approvals-pause-the-run-not-a-worker")}).`,
    `- Agent memory that has a key, a subject, a namespace and an expiry, kept by the host. See [Memory](${page("/memory")}).`,
    `- To start runs of a published workflow from your own backend or from a browser, with a different credential for each. See [SDK](${page("/sdk")}).`,
    "",
    "Linea is probably not what you need if you only want to connect apps with simple triggers and actions (see [Linea Labs vs n8n and Zapier](" +
      page("/blog/linea-labs-vs-n8n-zapier-agent-runtime") +
      ")), or if you want a framework for the agent loop and will host it yourself (see [Linea Labs vs LangGraph](" +
      page("/blog/linea-labs-vs-langgraph-agent-runtime") +
      ")).",
    "",
    "## How to call Linea",
    "",
    `- The public API is versioned under /v1 and described by an [OpenAPI 3.1 document](${OPENAPI_URL}), also listed in the [API catalog](${page("/.well-known/api-catalog")}). Every operation has an operationId, a description and typed parameters and responses.`,
    "- Errors are JSON: `{ \"error\": { \"code\": \"...\", \"message\": \"...\" } }`, with codes defined by the protocol (for example `resource_not_found`, `authentication_failed`, `rate_limited`).",
    "- Four kinds of credential exist: a Workspace key (a trusted operator backend acting for one workspace), a Workspace session (an operator signed in as a workspace administrator), an Environment key (starting production runs) and an End-User session (a browser). [Which Linea client to use, and which key goes where](" +
      page("/blog/which-linea-client-and-which-key") +
      ") explains the choice.",
    `- Early access: the hosted API at ${API_ORIGIN} is not generally available yet, so there is nothing to call there today. The SDKs are built from source in the [GitHub repository](${GITHUB_URL}) and are not on npm yet.`,
    `- Any page on this site answers \`Accept: text/markdown\` with Markdown. Errors on \`/api\` are JSON.`,
    "",
    "## Product",
    "",
    ...PRODUCTS.map((p) => `- [${p.name}](${page(p.href)}): ${p.hint}`),
    `- [SDK](${page("/sdk")}): Start runs from TypeScript.`,
    `- [Architecture](${page("/architecture")}): API, workers, checkpoints.`,
    `- [Pricing](${page("/pricing")}): Free during early access; usage-based pricing will be published before any paid plan.`,
    `- [FAQ](${page("/faq")}): Common questions.`,
    "",
    "## Docs",
    "",
    `- [Linea documentation](${DOCS_URL}/docs): Architecture, APIs and security boundaries.`,
    `- [Getting started](${DOCS_GETTING_STARTED_URL}): Build the SDKs, run the examples, and find your way around the docs.`,
    `- [Linea API overview](${API_DOCS_URL}): The public /v1 operations and the credential each surface takes.`,
    `- [OpenAPI document](${OPENAPI_URL}): The same operations, machine-readable.`,
    `- [Developers](${page("/developers")}): Where the API, SDK, source and docs are.`,
    `- [All docs pages, in llms.txt form](${DOCS_URL}/llms.txt)`,
    "",
    "## Writing",
    "",
    ...posts.map(
      (post) =>
        `- [${post.title}](${page(`/blog/${post.slug}`)})${post.excerpt ? `: ${post.excerpt}` : ""}`,
    ),
    "",
    "## Company",
    "",
    `- [About](${page("/about")}): Who Linea Labs is and what it is building.`,
    `- [Contact](${page("/contact")}): ${CONTACT_EMAIL}.`,
    `- [Privacy policy](${page("/privacy")}): What the site collects.`,
    `- [Terms of use](${page("/terms")}): The terms for using the site and early access.`,
    "",
    "## Source",
    "",
    `- [GitHub](${GITHUB_URL}): The SDKs, the public protocol and the docs.`,
    "",
  ].join("\n");
}
