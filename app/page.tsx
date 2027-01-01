import { Blog } from "@/components/landing/blog";
import { Close } from "@/components/landing/close";
import { CrashScene } from "@/components/landing/crash-scene";
import { FaqList } from "@/components/landing/faq";
import { Hero } from "@/components/landing/hero";
import { MemoryScene } from "@/components/landing/memory-scene";
import { Scene } from "@/components/landing/scene";
import { SiteChrome } from "@/components/landing/site-chrome";
import { JsonLd } from "@/components/seo/json-ld";
import { faqGraph } from "@/lib/schema";

/**
 * One support run, followed from top to bottom: fix it, crash it, then let the next ticket use what it saved.
 * `data-cta-placement` names a section for GA4's cta_click (lib/analytics.ts).
 */
export default function Home() {
  return (
    <SiteChrome cta={false} home>
      <JsonLd data={faqGraph()} />
      <main>
        <Hero />
        <div data-cta-placement="features">
          <Scene
            id="product"
            title="A crash doesn’t lose the run."
            lead="Every finished step is saved, so another worker carries on from there."
            link={{ href: "/runtime", label: "How the runtime works" }}
          >
            <CrashScene />
          </Scene>
          <Scene
            id="memory"
            title="Memory that survives the run."
            lead="Save a fact in one run. Read it in the next."
            link={{ href: "/memory", label: "Explore memory" }}
          >
            <MemoryScene />
          </Scene>
        </div>
        <FaqList />
        <div data-cta-placement="blog">
          <Blog />
        </div>
        <div data-cta-placement="closing">
          <Close />
        </div>
      </main>
    </SiteChrome>
  );
}
