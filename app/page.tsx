import { Blog } from "@/components/landing/blog";
import { Close } from "@/components/landing/close";
import { FaqCard } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { HOME_GROUP_Y } from "@/components/landing/home-card";
import { Proof } from "@/components/landing/proof";
import { SiteChrome } from "@/components/landing/site-chrome";
import { JsonLd } from "@/components/seo/json-ld";
import { faqGraph } from "@/lib/schema";

export default function Home() {
  return (
    <SiteChrome cta={false} home>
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
        <div className={`grid gap-3 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] ${HOME_GROUP_Y}`}>
          <FaqCard />
          <div data-cta-placement="closing">
            <Close />
          </div>
        </div>
      </main>
    </SiteChrome>
  );
}
