import { Cat } from "@/components/site/cat";
import { LinkRows } from "@/components/site/link-rows";
import { PageTop } from "@/components/site/page-top";
import { SitePage } from "@/components/site/site-page";
import { Button } from "@/components/landing/button";
import { DOCS_URL } from "@/lib/docs";
import "./not-found.css";

const INSTEAD = [
  { href: "/runtime", title: "How the runtime works", copy: "Checkpoints, recovery and approvals." },
  { href: "/blog", title: "Read the blog", copy: "Notes from the Linea team." },
  { href: DOCS_URL, title: "Read the docs", copy: "Architecture, the public API and the security boundaries." },
] as const;

/** Nothing is at this address. The cat sits on the list of what is. */
export default function NotFound() {
  return (
    <SitePage page="not_found">
      <main className="page">
        <PageTop
          eyebrow="404"
          title="This page is not here."
          action={
            <Button href="/" className="h-11! px-5!">
              Back home
            </Button>
          }
        >
          The address moved, or it never existed.
        </PageTop>
        <div data-cta-placement="not_found" data-ga-location="not_found" className="part-in column">
          <div aria-hidden className="missing-cat">
            <Cat />
          </div>
          <LinkRows items={INSTEAD} />
        </div>
      </main>
    </SitePage>
  );
}
