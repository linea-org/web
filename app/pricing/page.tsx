import { LinkCards } from "@/components/landing/blocks";
import { Faq } from "@/components/landing/faq";
import { Section, SectionHeading } from "@/components/landing/section";
import { Story } from "@/components/landing/story";
import { SiteChrome } from "@/components/landing/site-chrome";
import { Button, HEADING_GAP, SparseMain } from "@/components/landing/ui";
import { JsonLd } from "@/components/seo/json-ld";
import { TrackView } from "@/components/seo/track-view";
import { DOCS_GETTING_STARTED_URL, DOCS_URL, PLATFORM_URL } from "@/lib/docs";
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

/* Both answers restate what this page and the homepage already say; no plan or price is promised here. */
const PRICING_FAQ = [
  {
    q: "Is Linea free?",
    a: "Yes. Linea is free to use during early access.",
  },
  {
    q: "What will Linea cost?",
    a: "Usage-based pricing is planned. We will publish clear pricing before introducing paid plans.",
  },
] as const;

/* Linea is waitlist-only, so these are things to read, not an invitation to build today. */
const NEXT = [
  {
    href: "/runtime",
    title: "How the runtime works",
    copy: "Checkpoints, recovery and approvals.",
    icon: "runtime",
  },
  {
    href: DOCS_GETTING_STARTED_URL,
    title: "Getting started",
    copy: "The steps to run your first agent once you have access.",
    icon: "start",
  },
  {
    href: GITHUB_URL,
    title: "GitHub",
    copy: "Source for the SDKs and the protocol.",
    icon: "github",
  },
] as const;

export default function PricingPage() {
  return (
    <SiteChrome cta={false}>
      {/* GA4 view_pricing: fired once per view, on top of the automatic page_view. */}
      <TrackView event="view_pricing" />
      <JsonLd data={pricingGraph()} />
      <JsonLd data={faqGraph(PRICING_FAQ)} />
      <JsonLd
        data={breadcrumbGraph([
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ])}
      />
      <SparseMain title="Simple pricing is on the way.">
        <p className="mt-5 max-w-xl text-sm leading-6 text-muted sm:text-base">
          Linea is free to use during early access. We will publish clear,
          usage-based pricing before introducing paid plans.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={PLATFORM_URL} shortcut="s" externalIcon={false}>
            Join the waitlist
          </Button>
          <Button href={DOCS_URL} variant="secondary" shortcut="d">
            Read the docs
          </Button>
        </div>
      </SparseMain>
      <Faq items={PRICING_FAQ} title="Pricing, answered." align="center" />
      <Section id="next" gaLocation="pricing_next" className="pt-0!">
        <SectionHeading
          eyebrow="Where to go next"
          title="See what you would be running."
          lead="Linea is waitlist-only for now. While you wait, you can read how it works and look through the open-source SDKs."
        />
        <div className={HEADING_GAP}>
          <LinkCards items={NEXT} />
        </div>
      </Section>
      <Story />
    </SiteChrome>
  );
}
