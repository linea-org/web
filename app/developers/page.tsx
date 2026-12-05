import { LegalPage, Mail, TextLink } from "@/components/landing/legal-page";
import { API_DOCS_URL, API_ORIGIN } from "@/lib/api-catalog";
import { CONTACT_EMAIL } from "@/lib/company";
import { DOCS_GETTING_STARTED_URL, DOCS_URL } from "@/lib/docs";
import { pageMeta } from "@/lib/seo";
import { GITHUB_URL } from "@/lib/socials";

export const metadata = pageMeta({
  title: "Developers",
  fullTitle: "Linea developers: API, OpenAPI spec, SDK and source | Linea Labs",
  description:
    "Where to find the Linea API, its OpenAPI description, the TypeScript SDK, the source and the documentation, and what is and is not available in early access.",
  path: "/developers",
});

export default function DevelopersPage() {
  return (
    <LegalPage
      eyebrow="Developers"
      title="Build on the Linea API."
      lead="Everything a developer or an agent needs to find: the API description, the documentation, the SDK and the source. Linea is in early access, and this page says what that means."
      blocks={[
        {
          heading: "Linea API",
          paragraphs: [
            <>
              The public API is versioned under <code>/v1</code>. It is
              described by an{" "}
              <TextLink href="/openapi.json">OpenAPI 3.1 document</TextLink>,
              listed in the{" "}
              <TextLink href="/.well-known/api-catalog">API catalog</TextLink>,
              and documented in the{" "}
              <TextLink href={API_DOCS_URL}>Linea API reference</TextLink>.
              Every operation has an operation ID, a description, typed
              parameters and typed responses, and errors come back as JSON with
              a stable error code.
            </>,
            <>
              Early access: the hosted API at <code>{API_ORIGIN}</code> is not
              generally available yet. Until it is, the description tells you
              what it will accept, but there is nothing to call there.
            </>,
          ],
        },
        {
          heading: "Documentation",
          items: [
            <>
              <TextLink href={DOCS_URL}>Linea documentation</TextLink>:
              architecture, the public API and the security boundaries.
            </>,
            <>
              <TextLink href={DOCS_GETTING_STARTED_URL}>Getting started</TextLink>
              : build the SDKs and run the examples.
            </>,
            <>
              <TextLink href="/llms.txt">llms.txt</TextLink>: the site in a
              form made for language models, including when Linea is the right
              tool.
            </>,
          ],
        },
        {
          heading: "SDK and source",
          paragraphs: [
            <>
              The <TextLink href="/sdk">TypeScript SDK</TextLink>, the public
              protocol and the documentation are open source on{" "}
              <TextLink href={GITHUB_URL}>GitHub</TextLink>. The SDK is built
              from source for now and is not published to npm yet.
            </>,
          ],
        },
        {
          heading: "For agents",
          paragraphs: [
            "Every page on this site answers a request with the header Accept: text/markdown with a Markdown version of the page. Anything under /api answers in JSON, never HTML.",
          ],
        },
        {
          heading: "Questions",
          paragraphs: [
            <>
              Write to <Mail address={CONTACT_EMAIL} /> or see the{" "}
              <TextLink href="/contact">contact page</TextLink>.
            </>,
          ],
        },
      ]}
    />
  );
}
