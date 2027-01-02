import { LegalPage, Mail, TextLink } from "@/components/landing/legal-page";
import { COMPANY_NAME, CONTACT_EMAIL } from "@/lib/company";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Terms of use",
  fullTitle: "Terms of use for getlinea.app and early access | Linea Labs",
  description:
    "The terms for using the Linea Labs website and its early-access materials: what you may do, what we do not promise, and how to reach us.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      page="terms"
      eyebrow="Terms"
      title="The terms for using this site."
      lead="Plain terms for reading the site and trying Linea while it is in early access. If something here is unclear, ask us."
      updated="December 5, 2026"
      blocks={[
        {
          heading: "Who these terms are with",
          paragraphs: [
            `These terms are between you and ${COMPANY_NAME} (“we”, “us”). They cover the website at www.getlinea.app, its documentation and blog, the newsletter, and the early-access materials we publish, such as the public API description and the source code on GitHub. By using them you agree to these terms. If you do not agree, please do not use them.`,
            "The Linea platform at platform.getlinea.app is an account-based service. If it needs terms of its own, they are shown when you sign up and apply to it in addition to these.",
          ],
        },
        {
          heading: "Early access",
          paragraphs: [
            "Linea is in early access. Things are incomplete, change without notice, and can break. The hosted API at api.getlinea.app is not generally available yet, and the SDKs are built from source rather than installed from a package registry.",
            "Early access is free today. We will publish usage-based pricing before any paid plan starts, and we will not charge you for anything you have not agreed to. We may limit, pause or end early access for anyone, and we may change what it includes.",
          ],
        },
        {
          heading: "Using the site",
          paragraphs: [
            "You may read, share links to and quote the site for any lawful purpose. Automated tools, including AI agents and crawlers, are welcome to read it at a reasonable rate. The site publishes llms.txt, a sitemap and Markdown versions of its pages to make that easy.",
          ],
          items: [
            "Do not break the law, or help anyone else to, through the site or anything we provide.",
            "Do not try to disrupt the site, overload it, or get around its limits or security.",
            "Do not probe, scan or test our systems for weaknesses without our permission. If you find a security problem, tell us at the address below and give us time to respond before you publish it.",
            "Do not use the site to send spam or to impersonate us or anyone else.",
          ],
        },
        {
          heading: "Our content and open source",
          paragraphs: [
            "The text, design, logo and images on this site belong to us or our licensors. You may quote short extracts with a link back. For anything more, ask first.",
            "Source code we publish on GitHub is licensed under the licence in each repository. That licence, not these terms, governs your use of that code. The Linea name and logo are ours and the licence does not grant them to you.",
          ],
        },
        {
          heading: "Your feedback",
          paragraphs: [
            "If you send us ideas, bug reports or other feedback, we may use them to improve Linea without owing you anything. We will not publish your name with it unless you ask us to.",
          ],
        },
        {
          heading: "Links to other sites",
          paragraphs: [
            "The site links to other sites, including GitHub, our community channels and the documentation. We do not control them and are not responsible for them. Their own terms and privacy policies apply there.",
          ],
        },
        {
          heading: "No warranty",
          paragraphs: [
            "We work to keep the site accurate and available, but it and everything we provide in early access is offered as it is and as available. We do not promise that it is complete, current, uninterrupted or fit for a particular purpose. Do not rely on early-access features for anything you cannot afford to lose.",
          ],
        },
        {
          heading: "Limit of our liability",
          paragraphs: [
            "To the fullest extent the law allows, we are not liable for indirect or consequential loss, lost profit or lost data arising from your use of the site or early access, and our total liability to you for any claim is limited to what you paid us in the twelve months before it, which for early access is nothing. Nothing in these terms limits liability that cannot be limited by law, such as for fraud or for death or personal injury caused by negligence, and nothing here takes away rights you have as a consumer.",
          ],
        },
        {
          heading: "Privacy and cookies",
          paragraphs: [
            <>
              How we handle personal information, and the cookie choice we ask
              you to make, is described in our{" "}
              <TextLink href="/privacy">privacy policy</TextLink>.
            </>,
          ],
        },
        {
          heading: "Changes to these terms",
          paragraphs: [
            "We may change these terms as Linea changes. When we do, we update this page and its date. If you keep using the site after a change, you accept the new terms. For a material change we will also say so on the site or in the newsletter.",
          ],
        },
        {
          heading: "Questions and disputes",
          paragraphs: [
            `These terms are an agreement between you and ${COMPANY_NAME}. If something goes wrong or you disagree with how we have applied them, please contact us first: most problems are quicker to settle by talking.`,
          ],
        },
        {
          heading: "Contact",
          paragraphs: [
            <>
              Questions about these terms, and security reports, go to{" "}
              <Mail address={CONTACT_EMAIL} />. Our{" "}
              <TextLink href="/contact">contact page</TextLink> lists the other
              ways to reach us.
            </>,
          ],
        },
      ]}
    />
  );
}
