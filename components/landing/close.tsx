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
      className={`lp-reveal flex scroll-mt-20 flex-col lg:min-h-[32rem] ${HOME_CARD}`}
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
      {/* Level with the last three questions beside it. The card has a fixed height, so opening an
          answer does not move these links. */}
      <ul data-cta-placement="docs_cards" className="mt-8 -mb-3 divide-y divide-white/10 border-t border-white/10 lg:mt-auto">
        {DOCS_LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="lp-press group flex h-14 items-center justify-between text-base font-medium tracking-tight outline-none hover:text-[#c9dcf5] focus-visible:ring-2 focus-visible:ring-white/40"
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
