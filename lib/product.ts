export type ProductSlug = "runtime" | "replay" | "memory";

export type Product = {
  slug: ProductSlug;
  href: `/${ProductSlug}`;
  name: string;
  hint: string;
  title: string;
  description: string;
  excerpt: string;
  image: string;
};

export const PRODUCTS: Product[] = [
  {
    slug: "runtime",
    href: "/runtime",
    name: "Runtime",
    hint: "The host that runs the graph",
    title: "The host that runs the agent graph.",
    description:
      "Linea is an AI agent runtime. It runs the workflow behind your agent: checkpoints on every step, retries, and recovery. You ship the agent. We run the graph.",
    excerpt:
      "Draw the graph in the builder. Start an execution manually, from your app, a webhook, or a schedule. The host writes a checkpoint after every node.",
    image: "/linea/linea-approved-run.png",
  },
  {
    slug: "replay",
    href: "/replay",
    name: "Replay",
    hint: "One step, original input",
    title: "Replay the step that failed.",
    description:
      "Because Linea executed the graph, it holds the checkpoint. Replay one node against the exact input it saw, with no deploy and no full re-run.",
    excerpt:
      "Tools that record beside your agent can replay the calls they captured. Linea replays from the checkpoint the runtime already writes at each step, the record that also resumes a run after its worker dies.",
    image: "/linea/linea-failed-step.png",
  },
  {
    slug: "memory",
    href: "/memory",
    name: "Memory",
    hint: "Facts that survive the run",
    title: "Memory that survives the run.",
    description:
      "Memory nodes store keyed facts on the host. The next execution can read what the last one learned, without a store you operate.",
    excerpt:
      "A memory node writes a keyed value. A later run reads it back. Facts are scoped to your end user and a namespace, and every fact expires: 90 days by default, one year at most.",
    image: "/linea/linea-memory-step.png",
  },
];

export function getProduct<S extends ProductSlug>(slug: S): Product & { slug: S } {
  const product = PRODUCTS.find((item): item is Product & { slug: S } => item.slug === slug);
  if (!product) {
    throw new Error(`Unknown product: ${slug}`);
  }

  return product;
}
