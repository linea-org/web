import { JsonLd } from "@/components/seo/json-ld";
import { PageTop } from "@/components/site/page-top";
import { Questions } from "@/components/site/questions";
import { SitePage } from "@/components/site/site-page";
import { FAQS } from "@/lib/faq";
import { faqGraph } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "FAQ",
  description:
    "What Linea is, how it differs from LangGraph and n8n, why it is not the Linea blockchain, and how the host, checkpoint, and fix loop work.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <SitePage page="faq">
      <JsonLd data={faqGraph()} />
      <main className="page">
        <PageTop eyebrow="FAQ" title="Everything you need to know." />
        <div data-cta-placement="faq_questions" data-ga-location="faq_questions" className="part-in column mt-10">
          <Questions items={FAQS} heading="h2" />
        </div>
      </main>
    </SitePage>
  );
}
