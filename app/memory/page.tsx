import { Choice, Field, NodePanel, Typed } from "@/components/product/node-panel";
import { ProductPage } from "@/components/product/product-page";
import { Screen, StepOutput, Tile, Tiles } from "@/components/product/tiles";
import Memory from "@/components/scene/memory";
import { Demo } from "@/components/scene/room";
import { SAVED } from "@/components/scene/runs";
import { getProduct } from "@/lib/product";
import { pageMeta } from "@/lib/seo";

const product = getProduct("memory");

export const metadata = pageMeta({
  title: "Agent memory that survives the run",
  description:
    "Agent memory on the host: memory nodes store keyed facts that persist across runs, so the next execution reads what the last one learned.",
  path: product.href,
});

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
        copy: "Your workflow decides what to save and when to read it. Each fact belongs to the end user named in the run, and AI steps can pull recent ones into their prompt.",
        href: "/blog/memory-namespaces-and-expiry",
        link: "How sharing and expiry work",
        tiles: (
          <Tiles shape="left">
            <Tile
              tone="rust"
              title="Save a fact"
              line="It lasts 90 days, or up to a year if you set it."
              says="The settings of a Memory step called Save the rule. It writes the value at rule under the key team_rules, for the end user at team, in the namespace reviews. It expires after 7776000 seconds, which is 90 days."
            >
              <Screen>
                <NodePanel title="Save the rule">
                  <Field label="Operation" phone={false}>
                    <Choice>Write</Choice>
                  </Field>
                  <Field label="Subject path" info phone={false}>
                    <Typed>team</Typed>
                  </Field>
                  <Field label="Namespace" info phone={false}>
                    <Typed>reviews</Typed>
                  </Field>
                  <Field label="Key">
                    <Typed>team_rules</Typed>
                  </Field>
                  <Field label="Value path" info phone={false}>
                    <Typed>rule</Typed>
                  </Field>
                  <Field label="Expires after (seconds)" info>
                    <Typed>7776000</Typed>
                  </Field>
                </NodePanel>
              </Screen>
            </Tile>
            <Tile
              tone="sand"
              title="Share it"
              line="Workflows with the same namespace use the same facts."
              says="The settings of a Memory step in another workflow, called Load team rules. Its namespace is reviews too, and its key is team_rules."
            >
              <Screen>
                <NodePanel title="Load team rules">
                  <Field label="Namespace" info>
                    <Typed>reviews</Typed>
                  </Field>
                  <Field label="Key">
                    <Typed>team_rules</Typed>
                  </Field>
                </NodePanel>
              </Screen>
            </Tile>
            <Tile
              tone="sky"
              title="See it on record"
              line="Every read and write is a step of its run."
              says="The Save the rule step of a finished run. Its output has the key, team_rules, and the day the fact expires, March 31, 2027."
            >
              <StepOutput line={SAVED} id="save" className="tile-brief" />
            </Tile>
          </Tiles>
        ),
      }}
      example={{
        title: "Memory is a step in the graph.",
        copy: "You set it up in the builder, and Linea runs the store. This one saves a customer’s plan for 30 days in the billing namespace. Leave that empty, and the fact stays in one workflow.",
        href: "/runtime",
        link: "See how the graph runs",
        code: MEMORY_NODE,
      }}
      questions={["What is Linea?", "Do I have to use the visual builder?", "Is this a workflow-automation tool?"]}
      read="memory"
      last="Give your agent a memory."
    />
  );
}
