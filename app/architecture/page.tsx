import { PostCards } from "@/components/blog/post-card";
import Crash from "@/components/scene/crash";
import { Demo } from "@/components/scene/room";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { relatedPosts } from "@/lib/blog";
import { DOCS_URL } from "@/lib/docs";
import { faqsFor } from "@/lib/faq";
import { pageMeta } from "@/lib/seo";
import { Pieces, Wait } from "./diagram";
import "@/components/scene/scene.css";
import "./page.css";

export const metadata = pageMeta({
  title: "Architecture",
  fullTitle: "Architecture: API, workers, leases, checkpoints | Linea Labs",
  description:
    "How Linea runs an agent: one published graph, an API that starts the run, queue-backed workers on a 30-second lease, and a checkpoint after every node.",
  path: "/architecture",
});

/** The four pieces that run an agent, and what they do when a worker stops or a person has to decide. */
export default async function ArchitecturePage() {
  const reading = await relatedPosts("", ["Runtime", "Ops"], 3);

  return (
    <SitePage page="architecture">
      <main className="page">
        <div data-cta-placement="architecture_top" data-ga-location="architecture_top">
          <PageTop eyebrow="Architecture" title="The host is the graph, the worker, and the checkpoint." action={<Waitlist />}>
            Linea runs the version you published, so the checkpoint belongs to the host.
          </PageTop>
          <div className="part-in architecture-sheet">
            <Pieces />
            <p className="architecture-note">
              Four pieces, one data model: the same node ids are on the canvas, in the checkpoint and in the replay target. The{" "}
              <a href={DOCS_URL} target="_blank" rel="noreferrer" className="text-link">
                docs
              </a>{" "}
              go deeper.
            </p>
          </div>
        </div>

        <section data-cta-placement="architecture_crash" className="part part-in">
          <Words title="A crash resumes the run." href="/runtime" link="See the runtime">
            Another worker starts from the last checkpoint. Finished steps stay finished, and the interrupted step runs again.
          </Words>
          <Demo
            name="crash"
            says="A worker stops in the middle of the run’s third step, Review change. About a minute later another worker takes the run over, keeps the two finished steps, starts Review change again and finishes the run."
          >
            <Crash placement="architecture_crash" />
          </Demo>
        </section>

        <section data-cta-placement="architecture_wait" className="part part-in">
          <Words title="A wait holds the checkpoint." href="/blog/approvals-pause-the-run-not-a-worker" link="How approvals work">
            An approval or a timer pauses the run there. It then continues from that step and doesn’t start over.
          </Words>
          <div data-arrive="">
            <Wait />
          </div>
        </section>

        {reading.length > 0 ? (
          <section data-cta-placement="architecture_reading" data-ga-location="architecture_reading" className="part part-in">
            <div data-arrive="" className="part-head">
              <h2 className={HEADING}>Read more</h2>
            </div>
            <PostCards posts={reading} />
          </section>
        ) : null}

        <section data-cta-placement="architecture_questions" data-ga-location="architecture_questions" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Questions</h2>
          </div>
          <Questions items={faqsFor("How is this different from LangGraph?", "What is Linea?")} />
        </section>

        <NextStep placement="architecture_next" title="Give your graph a host.">
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
