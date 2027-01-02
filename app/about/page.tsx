import Link from "next/link";
import { RuntimeScene } from "@/components/scene/runtime-scene";
import { Demo } from "@/components/scene/room";
import { LinkRows } from "@/components/site/link-rows";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { relatedPosts } from "@/lib/blog";
import { faqsFor } from "@/lib/faq";
import { PRODUCTS } from "@/lib/product";
import { pageMeta } from "@/lib/seo";
import "./page.css";

export const metadata = pageMeta({
  title: "About Linea Labs",
  fullTitle: "About us and the AI agent runtime we build | Linea Labs",
  description:
    "Linea Labs builds Linea, an AI agent runtime and control plane for production agents. Meet the team and see how the host, checkpoint, and fix loop fit together.",
  path: "/about",
});

const BELIEFS = [
  {
    title: "We execute the graph",
    copy: "We do not only observe it. Because Linea runs the workflow, it holds the checkpoint, the signal, and the case you freeze from a failure.",
  },
  {
    title: "The fix loop is on the host",
    copy: "Replay the failing step against the input it saw, then publish a version. The suite checks the fix.",
  },
  {
    title: "One versioned graph",
    copy: "Every publish freezes the graph as a version. The host runs that exact version, so what you reviewed is what runs.",
  },
] as const;

/** Who makes Linea, what they hold to, and what they ship. */
export default async function AboutPage() {
  const posts = await relatedPosts("", ["Principles"], 3);

  return (
    <SitePage page="about">
      <main className="page">
        <div data-cta-placement="about_top" data-ga-location="about_top">
          <PageTop eyebrow="About" title="We are building the runtime and control plane for production agents." action={<Waitlist />}>
            You ship the agent. Linea executes the graph behind it and keeps the records around the run.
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

        <section id="company" data-cta-placement="about_company" data-ga-location="about_company" className="part part-in column">
          <Words title="Linea Labs is a small team." href="/careers" link="Careers">
            We build what production agents need: durable execution, memory, human approval, and a fix loop that sits on the same data model.
          </Words>
        </section>

        <section id="beliefs" className="part">
          <div data-arrive="" className="part-head part-in column">
            <h2 className={HEADING}>Three things we will not trade away.</h2>
          </div>
          <ul data-arrive="" className="who part-in">
            {BELIEFS.map(({ title, copy }) => (
              <li key={title}>
                <h3 className="font-serif">{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="product" data-cta-placement="about_product" data-ga-location="about_product" className="part part-in">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Runtime, replay, and memory.</h2>
          </div>
          <ul data-arrive="" className="about-ship">
            {PRODUCTS.map(({ slug, href, name, hint }) => (
              <li key={slug}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/linea/drawings/${slug}.svg`} alt="" width={160} height={160} loading="lazy" decoding="async" draggable={false} />
                <h3 className="font-serif">
                  <Link href={href} className="text-link">
                    {name}
                  </Link>
                </h3>
                <p>{hint}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" data-cta-placement="about_questions" data-ga-location="about_questions" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Questions</h2>
          </div>
          <Questions items={faqsFor("Is Linea the same as Consensys Linea?", "What is Linea?", "Is this a workflow-automation tool?")} />
        </section>

        {posts.length > 0 ? (
          <section id="reading" data-cta-placement="about_reading" data-ga-location="about_reading" className="part part-in column">
            <div data-arrive="" className="part-head">
              <h2 className={HEADING}>Keep reading</h2>
            </div>
            <LinkRows items={posts.map(({ slug, title }) => ({ href: `/blog/${slug}`, title }))} />
          </section>
        ) : null}

        <NextStep placement="about_next" title="You write the agent. We execute the graph.">
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
