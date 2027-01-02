import { ProductPage } from "@/components/product/product-page";
import { ReplayScene } from "@/components/scene/replay-scene";
import { Demo } from "@/components/scene/room";
import { getProduct } from "@/lib/product";
import { pageMeta } from "@/lib/seo";

const product = getProduct("replay");

export const metadata = pageMeta({
  title: "Step-level replay for AI agents",
  description: product.description,
  path: product.href,
});

const NOTES = [
  { what: "What runs", linea: "Only the step you choose", small: "Instead of every step again" },
  { what: "Its input", linea: "Exactly what it received, with the memory and tool results it had then", small: "Instead of new context from a new run" },
  { what: "The steps before it", linea: "Kept as they were", small: "Instead of repeating finished work" },
  { what: "What you can change", linea: "The step’s prompt, model or configuration", small: "Instead of a new deploy" },
  { what: "The result", linea: "A new output to compare with the original", small: "Instead of two runs that started differently" },
  { what: "After the fix", linea: "Keep the step as a regression case", small: "Instead of finding the same mistake again" },
] as const;

const SAVED_INPUT = `{
  "nodeId": "review_change",
  "input": {
    "found": true,
    "value": "Keep table names lowercase."
  },
  "references": {
    "steps.start.data.diff":
      "+ -- Old tables we no longer use\\n+ DROP TABLE customers;"
  }
}`;

export default function ReplayPage() {
  return (
    <ProductPage
      product={product}
      says="Step-level replay runs one step of your agent again with the exact input it had. No deploy, and no full re-run."
      demo={
        <Demo
          name="replay"
          says="A finished run in Linea’s console reviewed a pull request and missed that it deletes the customers table. Its Review change step is opened, the prompt is changed to flag anything that deletes data, and only that step runs again. It now answers: do not merge."
        >
          <ReplayScene />
        </Demo>
      }
      notes={{
        title: "Fix one step. Keep the rest.",
        copy: "Replay works on a finished run. Run the whole workflow again to test it end to end, and replay a step to get that step right.",
        href: "/runtime",
        link: "See the runtime behind it",
        items: NOTES,
      }}
      example={{
        title: "It starts from what was saved.",
        copy: "Linea saves what each step receives as the run goes. This is what Review change received in the run above, and its replay starts from it.",
        href: "/blog/why-replay-needs-the-checkpoint",
        link: "Why replay needs the checkpoint",
        code: SAVED_INPUT,
      }}
      questions={["What is step-level replay?", "How is this different from LangGraph?", "How is this different from n8n or Zapier?"]}
      read="replay"
      last="Fix the step, not the whole run."
    />
  );
}
