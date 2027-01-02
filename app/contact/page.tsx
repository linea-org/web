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

const ABOUT = [
  { title: "Questions", copy: "Linea, how the runtime works, or whether it fits the agent you are building." },
  { title: "Early access", copy: "What is and is not available today." },
  { title: "Press", copy: "Press, partnerships and speaking requests." },
  {
    title: "Privacy",
    copy: (
      <>
        The <TextLink href="/privacy">privacy policy</TextLink> says what we hold and how to ask us to change or delete it.
      </>
    ),
  },
  {
    title: "Security",
    copy: "Put “Security” in the subject, and say what you found and how to reproduce it. Please keep the details private until we have had a chance to respond.",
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

/** One address, what to write to it about, and where else we are. */
export default function ContactPage() {
  return (
    <SitePage page="contact">
      <main className="page">
        <PageTop eyebrow="Contact" title="Talk to the people building Linea.">
          One address reaches the whole team. We read everything that comes in and reply as soon as we can.
        </PageTop>

        <section id="email" data-cta-placement="contact_email" data-ga-location="contact_email" className="part-in column">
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
            <p className="contact-note">We do not publish a postal address or a phone number yet.</p>
          </div>
        </section>

        <section id="what-to-write-to-us-about" data-cta-placement="contact_about" data-ga-location="contact_about" className="part">
          <div data-arrive="" className="part-head part-in column">
            <h2 className={HEADING}>What to write to us about</h2>
          </div>
          <ul data-arrive="" className="who part-in">
            {ABOUT.map(({ title, copy }) => (
              <li key={title}>
                <h3 className="font-serif">{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="elsewhere" data-cta-placement="contact_elsewhere" data-ga-location="contact_elsewhere" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Elsewhere</h2>
          </div>
          <LinkRows items={ELSEWHERE} />
        </section>
      </main>
    </SitePage>
  );
}
