import { PostCards } from "@/components/blog/post-card";
import { CodeBlock } from "@/components/product/code-block";
import { Demo } from "@/components/scene/room";
import { RuntimeScene } from "@/components/scene/runtime-scene";
import { JsonLd } from "@/components/seo/json-ld";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { listPosts } from "@/lib/blog";
import { faqsFor } from "@/lib/faq";
import { getProduct } from "@/lib/product";
import { READING, RUNTIME_GRAPH, WHO_DOES_WHAT } from "@/lib/runtime-page";
import { breadcrumbGraph } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

const product = getProduct("runtime");

export const metadata = pageMeta({
  title: "AI agent runtime with checkpoints",
  description: product.description,
  path: product.href,
});

/** What a runtime is, one run of it from graph to record, who does what, and the graph itself. */
export default async function RuntimePage() {
  const posts = await listPosts();
  const reading = READING.map((slug) => posts.find((post) => post.slug === slug)).filter((post) => post !== undefined);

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
              Keep your prompts, models, tools and business logic. These are the parts you no longer build or operate.
            </Words>
          </div>
          <ul data-arrive="" className="who part-in">
            {WHO_DOES_WHAT.map(({ what, own, linea }) => (
              <li key={what}>
                <h3 className="font-serif">{what}</h3>
                <p>{linea}</p>
                <small>Instead of {own}</small>
              </li>
            ))}
          </ul>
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
          <Questions items={faqsFor("What is Linea?", "Is this a workflow-automation tool?", "How is this different from LangGraph?")} />
        </section>

        {reading.length > 0 ? (
          <section data-cta-placement="runtime_reading" data-ga-location="runtime_reading" className="part part-in">
            <div data-arrive="" className="part-head">
              <h2 className={HEADING}>Read more</h2>
            </div>
            <PostCards posts={reading} />
          </section>
        ) : null}

        <NextStep placement="runtime_next" title="Bring the agent you already have.">
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
