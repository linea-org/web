import { Band } from "@/components/landing/frame";
import { ArrowLink } from "@/components/landing/section";
import { Button, HEADING_GAP, SECTION_Y } from "@/components/landing/ui";
import { DOCS_URL, PLATFORM_URL } from "@/lib/docs";

/** Docs pages people search for, linked from the landing page. */
const DOCS_LINKS = [
  { href: `${DOCS_URL}/docs/architecture`, label: "Architecture overview" },
  { href: `${DOCS_URL}/docs/api`, label: "Public API overview" },
  { href: `${DOCS_URL}/docs/contributing`, label: "Contributing" },
] as const;

export function Close() {
  return (
    <Band rule={false} className="lp-defer">
      <section id="start" data-ga-location="closing_cta" className={`px-5 sm:px-8 ${SECTION_Y}`}>
        <h2 className="text-center text-4xl leading-[1.05] font-medium tracking-[-0.04em] sm:text-5xl">
          Ready to build with Linea?
        </h2>
        <p className="mt-5 text-center text-base leading-7 text-muted">
          Free during early access.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button href={PLATFORM_URL} shortcut="s" externalIcon={false}>
            Join the waitlist
          </Button>
          <Button href={DOCS_URL} variant="secondary" shortcut="d">
            Read the docs
          </Button>
        </div>
        <ul
          data-cta-placement="docs_cards"
          className={`${HEADING_GAP} flex flex-wrap justify-center gap-x-4 gap-y-1`}
        >
          {DOCS_LINKS.map((link) => (
            <li key={link.href}>
              <ArrowLink href={link.href}>{link.label}</ArrowLink>
            </li>
          ))}
        </ul>
      </section>
    </Band>
  );
}
