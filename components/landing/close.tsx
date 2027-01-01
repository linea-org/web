import Link from "next/link";
import { CardText, HOME_CARD } from "@/components/landing/home-card";
import { ArrowIcon } from "@/components/landing/section";
import { Button } from "@/components/landing/ui";
import { DOCS_URL, PLATFORM_URL } from "@/lib/docs";

/** Docs pages people search for, linked from the landing page. */
const DOCS_LINKS = [
  { href: `${DOCS_URL}/docs/architecture`, label: "Architecture overview" },
  { href: `${DOCS_URL}/docs/api`, label: "Public API overview" },
  { href: `${DOCS_URL}/docs/contributing`, label: "Contributing" },
] as const;

export function Close() {
  return (
    <section
      id="start"
      data-ga-location="closing_cta"
      className={`lp-reveal flex h-full scroll-mt-20 flex-col ${HOME_CARD}`}
    >
      <CardText title="Ready to build with Linea?" lead="Free during early access.">
        <div className="mt-5 flex flex-wrap gap-3">
          <Button href={PLATFORM_URL} shortcut="s" externalIcon={false}>
            Join the waitlist
          </Button>
          <Button href={DOCS_URL} variant="secondary" shortcut="d">
            Read the docs
          </Button>
        </div>
      </CardText>
      {/* The rows share whatever height is left, so this card always ends level with the questions
          beside it, whether or not an answer is open. */}
      <ul data-cta-placement="docs_cards" className="mt-8 -mb-3 flex flex-1 flex-col divide-y divide-white/10 border-t border-white/10">
        {DOCS_LINKS.map((link) => (
          <li key={link.href} className="flex flex-1">
            <Link
              href={link.href}
              className="lp-press group flex min-h-14 w-full items-center justify-between text-base font-medium tracking-tight outline-none hover:text-[#c9dcf5] focus-visible:ring-2 focus-visible:ring-white/40"
            >
              {link.label}
              <ArrowIcon />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
