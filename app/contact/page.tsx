import { TextLink } from "@/components/landing/legal-page";
import { LinkRows } from "@/components/site/link-rows";
import { PageTop } from "@/components/site/page-top";
import { Paint } from "@/components/site/paint";
import { SitePage } from "@/components/site/site-page";
import { HEADING } from "@/components/site/words";
import { CONTACT_EMAIL } from "@/lib/company";
import { pageMeta } from "@/lib/seo";
import { DISCORD_URL, GITHUB_URL, LINKEDIN_URL, TWITTER_URL } from "@/lib/socials";
import "./page.css";

export const metadata = pageMeta({
  title: "Contact",
  fullTitle: "Contact Linea Labs: email, community and security reports",
  description:
    "How to reach Linea Labs: one email address for questions, early access, press and security reports, plus the community and source links.",
  path: "/contact",
});

const BEFORE = [
  {
    title: "Security",
    copy: "Put “Security” in the subject, and say what you found and how to reproduce it. Please keep the details private until we have had a chance to respond.",
  },
  {
    title: "Privacy",
    copy: (
      <>
        The <TextLink href="/privacy">privacy policy</TextLink> says what we hold and how to ask us to change or delete it.
      </>
    ),
  },
  {
    title: "Careers",
    copy: (
      <>
        There are no open roles today. When there are, they are posted on the <TextLink href="/careers">careers page</TextLink>.
      </>
    ),
  },
] as const;

const ELSEWHERE = [
  { href: DISCORD_URL, title: "Discord", copy: "Often the quickest place for product questions." },
  { href: GITHUB_URL, title: "GitHub", copy: "Source for the SDKs, the public protocol and the documentation." },
  { href: TWITTER_URL, title: "Twitter" },
  { href: LINKEDIN_URL, title: "LinkedIn" },
] as const;

/** One address, what to know before writing to it, and where else we are. */
export default function ContactPage() {
  return (
    <SitePage page="contact">
      <main className="page">
        <PageTop eyebrow="Contact" title="Talk to the people building Linea.">
          One address reaches the whole team. We read everything that comes in and reply as soon as we can.
        </PageTop>

        <section id="email" data-ga-location="contact_email" className="part-in column">
          <div className="contact-card">
            <div aria-hidden className="contact-sky scenery">
              <Paint name="band" widths={[1200, 2400]} phone="39.99rem" least={1120} first />
            </div>
            <h2 className="contact-label">Email</h2>
            <p className="contact-address font-serif">
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-link">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="contact-note">Ask about Linea, early access, press, partnerships or speaking.</p>
          </div>
        </section>

        <section id="before-you-write" data-ga-location="contact_about" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Before you write</h2>
          </div>
          <dl data-arrive="" className="contact-lines">
            {BEFORE.map(({ title, copy }) => (
              <div key={title}>
                <dt className="font-serif">{title}</dt>
                <dd>{copy}</dd>
              </div>
            ))}
          </dl>
          <p className="contact-post">We do not publish a postal address or a phone number yet.</p>
        </section>

        <section id="elsewhere" data-ga-location="contact_elsewhere" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Elsewhere</h2>
          </div>
          <LinkRows items={ELSEWHERE} />
        </section>
      </main>
    </SitePage>
  );
}
