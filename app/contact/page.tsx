import { LegalPage, Mail, TextLink } from "@/components/landing/legal-page";
import { CONTACT_EMAIL } from "@/lib/company";
import { SOCIAL_LINKS } from "@/lib/socials";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact",
  fullTitle: "Contact Linea Labs: email, community and security reports",
  description:
    "How to reach Linea Labs: one email address for questions, early access, press and security reports, plus the community and source links.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <LegalPage
      eyebrow="Contact"
      title="Talk to the people building Linea."
      lead="One address reaches the whole team. We read everything that comes in and reply as soon as we can."
      blocks={[
        {
          heading: "Email",
          paragraphs: [
            <>
              Write to <Mail address={CONTACT_EMAIL} />. It is the best way to
              reach Linea Labs about anything below. We do not publish a postal
              address or a phone number yet.
            </>,
          ],
        },
        {
          heading: "What to write to us about",
          items: [
            "Questions about Linea, how the runtime works, or whether it fits the agent you are building.",
            "Early access, and what is and is not available today.",
            "Press, partnerships and speaking requests.",
            "Privacy requests: see the privacy policy for what we hold and how to ask us to change or delete it.",
            "Security reports: put “Security” in the subject and describe what you found and how to reproduce it. Please keep the details private until we have had a chance to respond.",
          ],
        },
        {
          heading: "Elsewhere",
          paragraphs: [
            "Product questions and discussion are often quicker in the community. The source for the SDKs, the public protocol and the documentation is on GitHub.",
          ],
          items: SOCIAL_LINKS.map((link) => (
            <TextLink key={link.href} href={link.href}>
              {link.label}
            </TextLink>
          )),
        },
        {
          heading: "Careers",
          paragraphs: [
            <>
              There are no open roles today. When there are, they are posted on
              the <TextLink href="/careers">careers page</TextLink>.
            </>,
          ],
        },
      ]}
    />
  );
}
