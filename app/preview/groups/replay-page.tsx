import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PostCards } from "@/components/blog/post-card";
import { CodeBlock } from "@/components/product/code-block";
import { ReplayScene } from "@/components/scene/replay-scene";
import { Demo } from "@/components/scene/room";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { faqsFor } from "@/lib/faq";
import { getProduct } from "@/lib/product";
import { reading } from "@/lib/reading";

/** Previews are not in the sitemap and not indexed. */
export const previewMeta = (title: string): Metadata => ({
  title,
  alternates: { canonical: null },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
});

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

const KEEP = {
  q: "What happens after the fix?",
  a: "Publish the new prompt as your workflow’s next version. Keep the step as a regression case, so you do not have to find the same mistake again.",
};

/** The whole Replay page, as it is at /replay, with another picture where its six blocks of text are. */
export async function ReplayPage({ copy, children }: { copy: string; children: ReactNode }) {
  const { name, title } = getProduct("replay");
  return (
    <SitePage page="preview">
      <main className="page">
        <PageTop eyebrow={name} title={title} action={<Waitlist />}>
          Step-level replay runs one step of your agent again with the exact input it had. No deploy, and no full re-run.
        </PageTop>
        <div className="part-in">
          <Demo
            name="replay"
            says="A finished run in Linea’s console reviewed a pull request and missed that it deletes the customers table. Its Review change step is opened, the prompt is changed to flag anything that deletes data, and only that step runs again. It now answers: do not merge."
          >
            <ReplayScene />
          </Demo>
        </div>

        <section className="part">
          <div className="part-in column">
            <Words title="Fix one step. Keep the rest." href="/runtime" link="See the runtime behind it">
              {copy}
            </Words>
          </div>
          <div className="part-in">{children}</div>
        </section>

        <section className="part part-in column">
          <Words title="It starts from what was saved." href="/blog/why-replay-needs-the-checkpoint" link="Why replay needs the checkpoint">
            Linea saves what each step receives as the run goes. This is what Review change received in the run above, and its replay starts from it.
          </Words>
          <div data-arrive="" className="mt-9">
            <CodeBlock code={SAVED_INPUT} lang="json" />
          </div>
        </section>

        <section className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Questions</h2>
          </div>
          <Questions items={[...faqsFor("What is step-level replay?"), KEEP, ...faqsFor("How is this different from LangGraph?", "How is this different from n8n or Zapier?")]} />
        </section>

        <section className="part part-in">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Read more</h2>
          </div>
          <PostCards posts={await reading("replay")} />
        </section>

        <NextStep placement="preview_next" title="Fix the step, not the whole run.">
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
