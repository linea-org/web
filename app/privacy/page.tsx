import { LegalPage, Mail, TextLink } from "@/components/landing/legal-page";
import { COMPANY_NAME, CONTACT_EMAIL } from "@/lib/company";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Privacy policy",
  fullTitle: "Privacy policy: what getlinea.app collects and why | Linea Labs",
  description:
    "What the Linea Labs website collects when you read it, subscribe to the newsletter or write to us, who handles it for us, and how to ask us to change or delete it.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      page="privacy"
      eyebrow="Privacy"
      title="What this site collects, and why."
      lead="We collect little. This page lists what, who handles it for us, and how to ask us about it."
      updated="January 2, 2027"
      blocks={[
        {
          heading: "Who this covers",
          paragraphs: [
            `This policy covers the website at www.getlinea.app, run by ${COMPANY_NAME} (“we”, “us”). It covers reading the site, subscribing to the newsletter, joining the waitlist and writing to us. The waitlist is at platform.getlinea.app until Linea opens. The Linea platform itself handles account data separately and is not covered here.`,
          ],
        },
        {
          heading: "What we collect",
          items: [
            "Your email address, if you subscribe to the newsletter. It is the only thing the newsletter form asks for.",
            <>
              Your email address, if you join the waitlist, and who invited you
              if you came through an invite link. We use it to keep your place
              and to tell you when your spot opens. Ask us at{" "}
              <Mail address={CONTACT_EMAIL} /> to delete it.
            </>,
            "Anything you put in an email to us, including your address and name, if you write to us.",
            "Technical data about your visit: the pages you open, your approximate location from your IP address, your browser and device type, and the page you came from. Our hosting and analytics providers record this.",
            "Which links and buttons you click on this site, if you accept Google Analytics, including the part of the page they were in and clicks that leave the site. We also record visits to the pricing page, when you play or pause a demo, and when the newsletter form is sent, which page it was sent from and whether it worked. We never send your email address to Google Analytics.",
          ],
        },
        {
          heading: "Analytics and cookies",
          paragraphs: [
            "We use two analytics tools. Vercel Web Analytics counts visits in aggregate and is described by Vercel as working without cookies, so it runs without asking. Google Analytics 4 uses cookies to tell visits and visitors apart, so it loads only if you choose Accept in the cookie banner, and only on getlinea.app, not on preview or local copies. Until you choose, and if you choose Decline, no Google Analytics script loads and none of its cookies are set.",
            "Your choice is saved in your browser's local storage under the name linea-analytics-consent, not in a cookie, and it never leaves your browser. You can change it at any time with Cookie settings in the footer. Declining deletes any Google Analytics cookies already set for getlinea.app. If your browser blocks local storage, the banner asks again on each visit. The site works the same whichever you choose.",
            "We do not use advertising cookies, we do not run ads, and we do not build profiles of individuals.",
          ],
        },
        {
          heading: "How we use it",
          items: [
            "To send the newsletter to the people who asked for it, and only that.",
            "To answer the messages you send us.",
            "To see which pages are read, so we can fix and write the ones that matter.",
            "To keep the site secure and working.",
          ],
        },
        {
          heading: "Who handles it for us",
          paragraphs: [
            "We do not sell personal information. These providers process data on our behalf, under their own terms and privacy policies:",
          ],
          items: [
            "Vercel hosts the site and provides Vercel Web Analytics. Hosting records request logs, including IP addresses.",
            "Google provides Google Analytics 4.",
            "Resend stores newsletter subscribers and delivers the newsletter.",
            "Upstash stores the waitlist.",
            "Sanity stores the content of our blog and serves its images.",
          ],
        },
        {
          heading: "How long we keep it",
          paragraphs: [
            "We keep a newsletter address until you unsubscribe or ask us to delete it. We keep your waitlist entry until you ask us to delete it. We keep emails you send us for as long as we need to answer them and keep a record of the conversation. Analytics and hosting logs are kept for the periods our providers set in their own settings. Because these providers may process data outside your country, your information may be transferred across borders.",
          ],
        },
        {
          heading: "Your choices",
          items: [
            "Unsubscribe from the newsletter at any time with the link in any issue.",
            <>
              Ask us what we hold about you, or to correct or delete it, by
              emailing <Mail address={CONTACT_EMAIL} />. We will act on the
              request or tell you why we cannot.
            </>,
            "Decline or withdraw Google Analytics cookies in the cookie banner or from Cookie settings in the footer, or block cookies in your browser settings.",
          ],
        },
        {
          heading: "Children",
          paragraphs: [
            "The site is written for developers and is not directed at children. We do not knowingly collect personal information from anyone under 16.",
          ],
        },
        {
          heading: "Changes to this policy",
          paragraphs: [
            "When we change what the site collects, we update this page and its date. Earlier wording is available from us on request.",
          ],
        },
        {
          heading: "Contact",
          paragraphs: [
            <>
              Questions about this policy go to{" "}
              <Mail address={CONTACT_EMAIL} />. Our{" "}
              <TextLink href="/contact">contact page</TextLink> lists the other
              ways to reach us. The <TextLink href="/terms">terms of use</TextLink>{" "}
              cover using the site.
            </>,
          ],
        },
      ]}
    />
  );
}
