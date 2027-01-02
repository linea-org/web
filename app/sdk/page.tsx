import { PostCards } from "@/components/blog/post-card";
import { CodeBlock } from "@/components/product/code-block";
import { Icon } from "@/components/scene/icon";
import { LinkRows } from "@/components/site/link-rows";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, Words } from "@/components/site/words";
import { relatedPosts } from "@/lib/blog";
import { DOCS_GETTING_STARTED_URL, DOCS_URL } from "@/lib/docs";
import { faqsFor } from "@/lib/faq";
import { pageMeta } from "@/lib/seo";
import { GITHUB_URL } from "@/lib/socials";
import { START_AND_READ, STEP_RECORD } from "./code";
import "./page.css";

export const metadata = pageMeta({
  title: "TypeScript SDK",
  fullTitle: "TypeScript SDK to start and read agent runs | Linea Labs",
  description:
    "The Linea SDK is TypeScript. Your app starts executions and reads them back; an admin publishes a version in the dashboard and the host runs that version.",
  path: "/sdk",
});

const HANDOFF = [
  { title: "Name the workflow", copy: "The host runs the version an admin bound to the Environment, so the graph you reviewed is the graph that runs." },
  { title: "Pass the input", copy: "Send the data the first step reads. Prompts, tools and edges stay on the host." },
  { title: "Read the record", copy: "Get each step’s input and output: the same record you see in the console." },
] as const;

const RIGHTS = [
  { what: "Start a run", key: true },
  { what: "Read every step", key: true },
  { what: "Create workflows, drafts and versions", key: true },
  { what: "Publish a version", key: false },
  { what: "Bind a version to an Environment", key: false },
] as const;

const NEXT = [
  { href: "/runtime", title: "Runtime", copy: "Where a worker takes the run and resumes from the last checkpoint." },
  { href: "/replay", title: "Replay", copy: "Rerun one step against the input that execution recorded." },
  { href: DOCS_GETTING_STARTED_URL, title: "Getting started", copy: "The path from a blank canvas to a first run." },
] as const;

function Right({ may }: { may: boolean }) {
  return may ? (
    <td>
      <Icon name="check" className="size-5" />
      <span className="sr-only">Yes</span>
    </td>
  ) : (
    <td className="sdk-no">No</td>
  );
}

/** The code that starts a run and reads it, what crosses to the host, what comes back, and who may publish. */
export default async function SdkPage() {
  const reading = await relatedPosts("", ["Builder"], 3);

  return (
    <SitePage page="sdk">
      <main className="page">
        <div data-cta-placement="sdk_top" data-ga-location="sdk_top">
          <PageTop eyebrow="SDK" title="Start the run from your app." action={<Waitlist />}>
            The TypeScript SDK starts a run of your workflow and reads every step back.
          </PageTop>
          <div className="part-in column mt-10">
            <CodeBlock code={START_AND_READ} lang="ts" />
            <p className="sdk-note">
              The SDK is an early preview. Its source is on{" "}
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="text-link">
                GitHub
              </a>
              , it isn’t on npm yet, and the hosted API is open to early access only. The{" "}
              <a href={DOCS_URL} target="_blank" rel="noreferrer" className="text-link">
                docs
              </a>{" "}
              have the details.
            </p>
          </div>
        </div>

        <section data-cta-placement="sdk_handoff" className="part">
          <div className="part-in column">
            <Words title="Three things cross between your app and the host.">Your app holds a key and a workflow’s ID. The graph itself stays with Linea.</Words>
          </div>
          <ol data-arrive="" className="who sdk-three part-in">
            {HANDOFF.map(({ title, copy }) => (
              <li key={title}>
                <h3 className="font-serif">{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section data-cta-placement="sdk_record" className="part part-in column">
          <Words title="Every step comes back with what it saw.">Here is one step of a run that reviews pull requests, without its IDs and times.</Words>
          <div data-arrive="" className="mt-9">
            <CodeBlock code={STEP_RECORD} lang="json" />
          </div>
        </section>

        <section data-cta-placement="sdk_rights" className="part part-in column">
          <Words title="Your app starts the run. An admin publishes the graph.">A server key can prepare a version, but only a signed-in admin can make it live.</Words>
          <table data-arrive="" className="sdk-rights">
            <thead>
              <tr>
                <td />
                <th scope="col">Your app’s key</th>
                <th scope="col">A signed-in admin</th>
              </tr>
            </thead>
            <tbody>
              {RIGHTS.map(({ what, key }) => (
                <tr key={what}>
                  <th scope="row">{what}</th>
                  <Right may={key} />
                  <Right may />
                </tr>
              ))}
            </tbody>
          </table>
          <p className="sdk-note">The SDK also verifies webhooks. It is TypeScript only: there is no Python client.</p>
        </section>

        {reading.length > 0 ? (
          <section data-cta-placement="sdk_reading" data-ga-location="sdk_reading" className="part part-in">
            <div data-arrive="" className="part-head">
              <h2 className={HEADING}>Read more</h2>
            </div>
            <PostCards posts={reading} />
          </section>
        ) : null}

        <section data-cta-placement="sdk_questions" data-ga-location="sdk_questions" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Questions</h2>
          </div>
          <Questions items={faqsFor("Do I have to use the visual builder?", "What is Linea?")} />
        </section>

        <section data-cta-placement="sdk_next" data-ga-location="sdk_next" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Follow the run</h2>
          </div>
          <LinkRows items={NEXT} />
        </section>

        <NextStep placement="sdk_closing" title="Start a run from your own code.">
          <Waitlist />
        </NextStep>
      </main>
    </SitePage>
  );
}
