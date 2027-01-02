import { LinkRows } from "@/components/site/link-rows";
import { PageTop } from "@/components/site/page-top";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { DOCS_URL } from "@/lib/docs";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Careers",
  fullTitle: "Careers: no open roles yet, and what comes next | Linea Labs",
  description: "Linea Labs has no open roles today. Read what we are building and how future roles will be posted, with clear ownership, scope, and expectations.",
  path: "/careers",
});

/* What a person who wants to work here would want to read first. */
const NEXT = [
  { href: "/about", title: "About Linea Labs", copy: "What we are building, and what we will not trade away." },
  { href: "/runtime", title: "How the runtime works", copy: "Checkpoints, recovery and approvals." },
  { href: DOCS_URL, title: "Read the docs", copy: "Architecture, the public API and the security boundaries." },
] as const;

export default function CareersPage() {
  return (
    <SitePage page="careers">
      <main className="page">
        <div data-cta-placement="careers_top" data-ga-location="careers_top">
          <PageTop eyebrow="Careers" title="We are building the first team." action={<Waitlist />}>
            There are no open roles today. As Linea grows, we will post new ones here with clear ownership, scope, and expectations.
          </PageTop>
        </div>
        <div data-cta-placement="careers_next" data-ga-location="careers_next" className="part-in column mt-6">
          <LinkRows items={NEXT} />
        </div>
      </main>
    </SitePage>
  );
}
