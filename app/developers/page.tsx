import { Button } from "@/components/landing/button";
import { CodeBlock } from "@/components/product/code-block";
import { LinkRows } from "@/components/site/link-rows";
import { NextStep } from "@/components/site/next-step";
import { PageTop } from "@/components/site/page-top";
import { SitePage } from "@/components/site/site-page";
import { Words } from "@/components/site/words";
import { API_DOCS_URL, API_ORIGIN } from "@/lib/api-catalog";
import { DOCS_GETTING_STARTED_URL, DOCS_URL } from "@/lib/docs";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { GITHUB_URL } from "@/lib/socials";
import "./page.css";

export const metadata = pageMeta({
  title: "Developers",
  fullTitle: "Linea developers: API, OpenAPI spec, SDK and source | Linea Labs",
  description:
    "Where to find the Linea API, its OpenAPI description, the TypeScript SDK, the source and the documentation, and what is and is not available in early access.",
  path: "/developers",
});

const API = [
  { href: "/openapi.json", title: "OpenAPI 3.1 document", copy: "Every operation, with its ID, typed parameters and typed responses." },
  { href: API_DOCS_URL, title: "Linea API reference", copy: "The same operations, to read." },
  { href: "/.well-known/api-catalog", title: "API catalog", copy: "Where a program finds both." },
] as const;

const MORE = [
  { href: DOCS_URL, title: "Linea documentation", copy: "Architecture, the public API and the security boundaries." },
  { href: DOCS_GETTING_STARTED_URL, title: "Getting started", copy: "Build the SDKs and run the examples." },
  { href: "/sdk", title: "TypeScript SDK", copy: "Start runs, read their results and verify webhooks." },
  { href: GITHUB_URL, title: "GitHub", copy: "The SDKs, the public protocol and the documentation." },
] as const;

const AS_MARKDOWN = `curl ${SITE_URL}/developers \\
  -H "Accept: text/markdown"`;

/** Where the API, the documentation, the SDK and the source are, and what is not open yet. */
export default function DevelopersPage() {
  return (
    <SitePage page="developers">
      <main className="page">
        <PageTop eyebrow="Developers" title="Build on the Linea API.">
          The API description, the documentation, the SDK and the source, for a developer or an agent.
        </PageTop>

        <section id="linea-api" data-cta-placement="developers_api" data-ga-location="developers_api" className="part part-in column developers-first">
          <Words title="Linea API">
            The public API is versioned under <code className="developers-code">/v1</code>, and errors come back as JSON with a stable error code.
          </Words>
          <LinkRows items={API} />
          <p className="developers-note">
            <strong>Early access.</strong> The hosted API at <code className="developers-code">{API_ORIGIN}</code> is not generally available yet. Until it is, the description tells you what it will accept, but there is nothing to call there.
          </p>
        </section>

        <section id="documentation" data-cta-placement="developers_docs" data-ga-location="developers_docs" className="part part-in column">
          <Words title="Documentation, SDK and source.">The code is open source. The SDK is built from source for now and is not published to npm yet.</Words>
          <LinkRows items={MORE} />
        </section>

        <section id="for-agents" data-cta-placement="developers_agents" data-ga-location="developers_agents" className="part part-in column">
          <Words title="For agents" href="/llms.txt" link="Open llms.txt">
            Ask any page here for Markdown and it answers in Markdown. Anything under <code className="developers-code">/api</code> answers in JSON, never HTML. llms.txt tells a language model when Linea is the right tool.
          </Words>
          <div data-arrive="" className="mt-9">
            <CodeBlock code={AS_MARKDOWN} lang="bash" />
          </div>
        </section>

        <div id="questions">
          <NextStep placement="developers_next" title="Questions? Write to us.">
            <Button href="/contact" className="h-11! px-5!">
              Contact us
            </Button>
          </NextStep>
        </div>
      </main>
    </SitePage>
  );
}
