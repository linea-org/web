import { ProductPage } from "@/components/product/product-page";
import Memory from "@/components/scene/memory";
import { Demo } from "@/components/scene/room";
import { getProduct } from "@/lib/product";
import { pageMeta } from "@/lib/seo";

const product = getProduct("memory");

export const metadata = pageMeta({
  title: "Agent memory that survives the run",
  description:
    "Agent memory on the host: memory nodes store keyed facts that persist across runs, so the next execution reads what the last one learned.",
  path: product.href,
});

const NOTES = [
  { what: "Where facts live", linea: "In a store Linea runs for your workspace", small: "Instead of a database and schema you maintain" },
  { what: "How a step uses them", linea: "A memory node reads or writes by key", small: "Instead of an integration for each graph" },
  { what: "Whose they are", linea: "Each fact belongs to the end user named in the run", small: "Instead of scoping you enforce in every query" },
  { what: "When they end", linea: "After 90 days, or a time you set, up to one year", small: "Instead of cleanup jobs you schedule" },
  { what: "Who can share them", linea: "Workflows that use the same namespace", small: "Leave it empty to keep facts in one workflow" },
  { what: "What you can see", linea: "Each read and write, recorded like any other step", small: "AI nodes can also pull recent facts into their prompt" },
] as const;

const MEMORY_NODE = `{
  "id": "remember-plan",
  "type": "memory",
  "config": {
    "operation": "write",
    "subjectPath": "customer.id",
    "namespace": "billing",
    "key": "plan",
    "valuePath": "customer.plan",
    "ttlSeconds": 2592000
  }
}`;

export default function MemoryPage() {
  return (
    <ProductPage
      product={product}
      says="A memory node saves a fact under a key, and a later run reads it back. So your agent knows today what it learned last week."
      demo={
        <Demo
          name="memory"
          says="One run saves a team’s rule: the customers table holds billing data. Two days later a review for the same team loads that rule before it reads the change."
        >
          <Memory placement="memory_run" />
        </Demo>
      }
      notes={{
        title: "You choose the facts. Linea keeps them.",
        copy: "Your workflow decides what to save, when to read it, and which workflows share it.",
        href: "/blog/memory-namespaces-and-expiry",
        link: "How sharing and expiry work",
        items: NOTES,
      }}
      example={{
        title: "Memory is a step in the graph.",
        copy: "You set it up in the builder. This one saves a customer’s plan for 30 days in the billing namespace.",
        href: "/runtime",
        link: "See how the graph runs",
        code: MEMORY_NODE,
      }}
      questions={["What is Linea?", "Do I have to use the visual builder?", "Is this a workflow-automation tool?"]}
      tags={["Memory"]}
      last="Give your agent a memory."
    />
  );
}
