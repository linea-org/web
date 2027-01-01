import { JsonLd } from "@/components/seo/json-ld";
import { TrackView } from "@/components/seo/track-view";
import { LinkRows } from "@/components/site/link-rows";
import { PageTop } from "@/components/site/page-top";
import { Paint } from "@/components/site/paint";
import { SitePage } from "@/components/site/site-page";
import { Waitlist } from "@/components/site/waitlist";
import { HEADING, SENTENCE } from "@/components/site/words";
import { DOCS_GETTING_STARTED_URL } from "@/lib/docs";
import { breadcrumbGraph, faqGraph, pricingGraph } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { GITHUB_URL } from "@/lib/socials";

export const metadata = pageMeta({
  title: "Pricing",
  fullTitle: "Pricing: free in early access, then usage-based | Linea Labs",
  description:
    "Linea is free to use during early access. Usage-based pricing is planned, and Linea Labs will publish clear pricing before introducing any paid plan.",
  path: "/pricing",
});

/* The two plans are the two answers: nothing here promises a plan or a price beyond them. */
const PLANS = [
  {
    when: "Now, in early access",
    price: "Free",
    q: "Is Linea free?",
    a: "Yes. Linea is free to use during early access.",
  },
  {
    when: "Planned",
    price: "Usage-based",
    q: "What will Linea cost?",
    a: "Usage-based pricing is planned. We will publish clear pricing before introducing paid plans.",
  },
] as const;

/* Linea is waitlist-only, so these are things to read, not an invitation to build today. */
const NEXT = [
  { href: "/runtime", title: "How the runtime works", copy: "Checkpoints, recovery and approvals." },
  { href: DOCS_GETTING_STARTED_URL, title: "Getting started", copy: "The steps to run your first agent once you have access." },
  { href: GITHUB_URL, title: "GitHub", copy: "Source for the SDKs and the protocol." },
] as const;

export default function PricingPage() {
  return (
    <SitePage page="pricing">
      {/* GA4 view_pricing: fired once per view, on top of the automatic page_view. */}
      <TrackView event="view_pricing" />
      <JsonLd data={pricingGraph()} />
      <JsonLd data={faqGraph(PLANS)} />
      <JsonLd
        data={breadcrumbGraph([
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ])}
      />
      <main className="page">
        <PageTop eyebrow="Pricing" title="Simple pricing is on the way." />

        <div data-cta-placement="pricing_plans" data-ga-location="pricing_plans" className="part-in">
          <div className="plans">
            <div aria-hidden className="plans-sky scenery">
              <Paint name="band" widths={[1200, 2400]} phone="39.99rem" least={1120} first />
            </div>
            {PLANS.map(({ when, price, q, a }, index) => (
              <section key={price} className="plan">
                <p className="plan-when">{when}</p>
                <p className="plan-price font-serif">{price}</p>
                <div className="plan-says">
                  <h2>{q}</h2>
                  <p>{a}</p>
                  {index === 0 ? (
                    <div data-main-cta className="mt-6">
                      <Waitlist />
                    </div>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        </div>

        <section id="next" data-cta-placement="pricing_next" data-ga-location="pricing_next" className="part part-in column">
          <div data-arrive="" className="part-head">
            <p className="top-eyebrow">Where to go next</p>
            <h2 className={HEADING}>See what you would be running.</h2>
            <p className={SENTENCE}>
              Linea is waitlist-only for now. While you wait, you can read how it works and look through the open-source SDKs.
            </p>
          </div>
          <LinkRows items={NEXT} />
        </section>
      </main>
    </SitePage>
  );
}
