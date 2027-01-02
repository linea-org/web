import { PostCards } from "@/components/blog/post-card";
import { CodeBlock } from "@/components/product/code-block";
import { Choice, Code, Field, NodePanel } from "@/components/product/node-panel";
import { Screen, Tile, Tiles } from "@/components/product/tiles";
import { Demo } from "@/components/scene/room";
import { RuntimeScene } from "@/components/scene/runtime-scene";
import { JsonLd } from "@/components/seo/json-ld";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { faqsFor } from "@/lib/faq";
import { getProduct } from "@/lib/product";
import { RUNTIME_GRAPH } from "@/lib/runtime-page";
import { reading } from "@/lib/reading";
import { breadcrumbGraph } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { RunList } from "./run-list";

const product = getProduct("runtime");

export const metadata = pageMeta({
  title: "AI agent runtime with checkpoints",
  description: product.description,
  path: product.href,
});

const TRIGGERS = ["Manual", "Schedule", "Webhook", "API"] as const;

const RETRY = `{
  "maxAttempts": 3,
  "backoff": {
    "type": "exponential",
    "delayMs": 500
  }
}`;

/** What a runtime is, one run of it from graph to record, who does what, and the graph itself. */
export default async function RuntimePage() {
  const posts = await reading("runtime");

  return (
    <SitePage page="runtime">
      <JsonLd
        data={breadcrumbGraph([
          { name: "Home", path: "/" },
          { name: product.name, path: product.href },
        ])}
      />
      <main className="page">
        <div data-cta-placement="runtime_top" data-ga-location="runtime_top">
          <PageTop eyebrow="Runtime" title="The AI agent runtime that saves every step." action={<Waitlist />}>
            An agent runtime is the system that runs your AI agent in production. Linea starts each run, saves every step, and picks the run up again if a worker stops.
          </PageTop>
          <div className="part-in">
            <Demo
              name="runtime"
              says="Linea’s builder shows a workflow as a graph: Start, Load team rules, Review change, Post comment. A pull request starts a run of it. The run’s steps appear under the graph as they finish, and opening Review change shows the input it received and the review it wrote."
            >
              <RuntimeScene />
            </Demo>
          </div>
        </div>

        <section data-cta-placement="runtime_compare" className="part">
          <div className="part-in column">
            <Words title="You write the agent. Linea runs it.">
              Keep your prompts, models, tools and business logic. We operate the workers: if one stops, another takes over, and finished steps stay finished.
            </Words>
          </div>
          <Tiles shape="bottom">
            <Tile
              tone="rust"
              title="Start it your way"
              line="By hand, on a schedule, by webhook or from your app."
              says={`The Start step’s settings. Its trigger is a choice of ${TRIGGERS.join(", ")}.`}
            >
              <Screen>
                <NodePanel title="Start">
                  <Field label="Trigger">
                    <Choice among={TRIGGERS}>Webhook</Choice>
                  </Field>
                </NodePanel>
              </Screen>
            </Tile>
            <Tile
              tone="sky"
              title="Retry a failed call"
              line="Set it on the step. You write no retry code."
              says="The Post comment step’s settings. Its retry policy allows three attempts, each after a longer wait."
            >
              <Screen>
                <NodePanel title="Post comment">
                  <Field label="Retry policy" info>
                    <Code>{RETRY}</Code>
                  </Field>
                </NodePanel>
              </Screen>
            </Tile>
            <Tile
              tone="sand"
              title="See every run"
              line="Open one for each step’s input, output, tokens and cost."
              says="A list of runs of Review pull requests, each with its status, trigger, duration, cost and time. One is paused: it waits for a person to approve."
            >
              <Screen>
                <RunList />
              </Screen>
            </Tile>
          </Tiles>
        </section>

        <section data-cta-placement="runtime_graph" className="part part-in column">
          <Words title="Every version is a graph." href="/blog/every-execution-is-pinned-to-a-version" link="Why a run keeps its version">
            The builder saves your workflow as JSON. Publishing freezes it as a version, and a run follows exactly the version it started on.
          </Words>
          <div data-arrive="" className="mt-9">
            <CodeBlock code={RUNTIME_GRAPH} lang="json" />
          </div>
        </section>

        <section data-cta-placement="runtime_questions" data-ga-location="runtime_questions" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Questions</h2>
          </div>
          <Questions items={faqsFor("What is Linea?", "What happens to a run when a worker stops?", "Is this a workflow-automation tool?", "How is this different from LangGraph?")} />
        </section>

        {posts.length > 0 ? (
          <section data-cta-placement="runtime_reading" data-ga-location="runtime_reading" className="part part-in">
            <div data-arrive="" className="part-head">
              <h2 className={HEADING}>Read more</h2>
            </div>
            <PostCards posts={posts} />
          </section>
        ) : null}

        <NextStep placement="runtime_next" title="Bring the agent you already have.">
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
