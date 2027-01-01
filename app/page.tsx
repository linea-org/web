import { Blog } from "@/components/landing/blog";
import { Close } from "@/components/landing/close";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { Proof } from "@/components/landing/proof";
import { SiteChrome } from "@/components/landing/site-chrome";
import { JsonLd } from "@/components/seo/json-ld";
import { faqGraph } from "@/lib/schema";

export default function Home() {
  return (
    <SiteChrome cta={false} announcement={false}>
      <JsonLd data={faqGraph()} />
      <main>
        <Hero />
        {/* data-cta-placement names a section for GA4's cta_click (lib/analytics.ts). */}
        <div data-cta-placement="features">
          <Features />
        </div>
        <div data-cta-placement="audience">
          <Proof />
        </div>
        <div data-cta-placement="blog">
          <Blog />
        </div>
        <Faq />
        <div data-cta-placement="closing">
          <Close />
        </div>
      </main>
    </SiteChrome>
  );
}
