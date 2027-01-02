import { Card, PostCards } from "@/components/blog/post-card";
import { Demo } from "@/components/scene/room";
import { RuntimeScene } from "@/components/scene/runtime-scene";
import { LinkRows } from "@/components/site/link-rows";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { AUDIENCE } from "@/lib/audience";
import { relatedPosts } from "@/lib/blog";
import { cardSizes } from "@/lib/card-rows";
import { faqsFor } from "@/lib/faq";
import { pageMeta } from "@/lib/seo";
import "./page.css";

export const metadata = pageMeta({
  title: "Who it is for",
  fullTitle: "Who Linea is for: teams running AI agents | Linea Labs",
  description:
    "Linea is for technical builders who would otherwise assemble the ops layer themselves: runtime, replay, memory, and the records around the run.",
  path: "/audience",
});

const FIT = [
  { title: "Draw it, publish it, run it", copy: "Each published version is the exact graph the host runs, and your app starts runs through the API." },
  { title: "Bring the agent logic", copy: "Prompts, tools and business logic stay yours. Linea runs the graph and holds the checkpoint." },
  { title: "Publish into the fix loop", copy: "Replay a failing step, freeze the case, publish again, and check what used to pass still does." },
] as const;

/** Who should look elsewhere, as llms.txt says it, each with the comparison that explains it. */
const NOT_FOR = [
  {
    href: "/blog/linea-labs-vs-n8n-zapier-agent-runtime",
    title: "You only want to connect apps",
    copy: "For simple triggers and actions, read how Linea compares with n8n and Zapier.",
  },
  {
    href: "/blog/linea-labs-vs-langgraph-agent-runtime",
    title: "You want a framework to host yourself",
    copy: "If running it is a job you want to keep, read how Linea compares with LangGraph.",
  },
] as const;

/** Three readers, each with the page for them, how they work with Linea, and who it does not suit. */
export default async function AudiencePage() {
  const reading = await relatedPosts("", ["Principles", "Builder"], 3);
  const sizes = cardSizes(AUDIENCE.length);

  return (
    <SitePage page="audience">
      <main className="page">
        <div data-cta-placement="audience_top" data-ga-location="audience_top">
          <PageTop eyebrow="Who it is for" title="For people who would otherwise operate this layer themselves." action={<Waitlist />}>
            You ship the agent, and we execute the graph. Your users meet your agent, not Linea.
          </PageTop>
          <div className="part-in mt-10">
            <div className="cards audience-cards">
              {AUDIENCE.map(({ label, title, copy, href, link, drawing }, i) => (
                <Card key={label} href={href} kind={label} title={title} copy={copy} label={link} drawing={drawing} size={sizes[i]} heading="h2" />
              ))}
            </div>
          </div>
        </div>

        <section data-cta-placement="audience_fit" className="part">
          <div className="part-in">
            <Words title="Keep the logic. Give us the host.">Linea is the control plane under the agent, not a rewrite of it.</Words>
            <Demo
              name="runtime"
              says="Linea’s builder shows a workflow as a graph: Start, Load team rules, Review change, Post comment. A pull request starts a run of it. The run’s steps appear under the graph as they finish, and opening Review change shows the input it received and the review it wrote."
            >
              <RuntimeScene placement="audience_runtime" />
            </Demo>
          </div>
          <ul data-arrive="" className="who audience-three part-in">
            {FIT.map(({ title, copy }) => (
              <li key={title}>
                <h3 className="font-serif">{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ul>
        </section>

        <section data-cta-placement="audience_not" data-ga-location="audience_not" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Who it is not for</h2>
          </div>
          <LinkRows items={NOT_FOR} />
        </section>

        {reading.length > 0 ? (
          <section data-cta-placement="audience_reading" data-ga-location="audience_reading" className="part part-in">
            <div data-arrive="" className="part-head">
              <h2 className={HEADING}>Read more</h2>
            </div>
            <PostCards posts={reading} />
          </section>
        ) : null}

        <section data-cta-placement="audience_questions" data-ga-location="audience_questions" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Questions</h2>
          </div>
          <Questions
            items={faqsFor("How is this different from n8n or Zapier?", "How is this different from LangGraph?", "Is this a workflow-automation tool?")}
          />
        </section>

        <NextStep placement="audience_next" title="You ship the agent. We run it.">
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
