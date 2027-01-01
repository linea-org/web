import Link from "next/link";
import { ExternalIcon } from "@/components/landing/external-icon";
import { Logo } from "@/components/landing/logo";
import { SocialIcon } from "@/components/landing/social-icon";
import { CookieSettingsButton } from "@/components/seo/cookie-banner";
import { Cat } from "@/components/scene/cat";
import { Newsletter } from "@/components/scene/newsletter";
import { Paint } from "@/components/scene/paint";
import { DOCS_GETTING_STARTED_URL, DOCS_URL } from "@/lib/docs";
import { SOCIAL_LINKS } from "@/lib/socials";

/** The same links as the live footer. */
const COLUMNS: readonly { title: string; links: readonly { href: string; label: string; soon?: boolean }[] }[] = [
  {
    title: "Product",
    links: [
      { href: "/runtime", label: "Runtime" },
      { href: "/replay", label: "Replay" },
      { href: "/memory", label: "Memory" },
      { href: DOCS_GETTING_STARTED_URL, label: "Getting started" },
      { href: "/sdk", label: "SDK" },
      { href: DOCS_URL, label: "Docs" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/research", label: "Research" },
      { href: "/audience", label: "Who it is for" },
      { href: "/developers", label: "Developers" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/careers", label: "Careers", soon: true },
    ],
  },
];

const LINK = "foot-link inline-flex min-h-10 items-center gap-1.5 text-[15px]";

/**
 * The preview page's footer: the near ledge of the closing picture. The cat sits on it above the sign-up for new posts, and
 * its front goes down into the dark that the links, and the name in the rock, stand on.
 */
export function SceneFooter() {
  return (
    <footer data-ga-location="footer" data-cta-placement="footer" className="foot">
      <div className="foot-ledge">
        <div aria-hidden className="foot-rock scenery">
          <Paint name="ledge" widths={[2880, 5760]} phone="47.99rem" least={2880} />
          <span className="foot-cat">
            <Cat late />
          </span>
        </div>
        <div data-cta-placement="home_closing" data-ga-location="home_closing" className="foot-post">
          <Newsletter />
        </div>
      </div>
      <div className="foot-in">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link href="/" className="foot-link inline-flex min-h-11 items-center gap-2.5">
              <Logo size={30} />
              <span className="text-2xl font-medium tracking-tight">Linea</span>
            </Link>
            <p className="mt-2 max-w-[17rem] text-base leading-6 text-pretty">The runtime and control plane for production agents.</p>
          </div>
          {COLUMNS.map(({ title, links }) => (
            <div key={title} className={title === "Product" ? "row-span-2 sm:row-span-1" : ""}>
              <p className="text-[15px] font-semibold text-[#fff3e6]">{title}</p>
              <ul className="mt-2">
                {links.map(({ href, label, soon }) => (
                  <li key={label}>
                    {href.startsWith("http") ? (
                      <a href={href} target="_blank" rel="noreferrer" className={LINK}>
                        {label}
                        <ExternalIcon />
                      </a>
                    ) : (
                      <Link href={href} className={LINK}>
                        {label}
                        {soon ? <span className="text-[13px]">(soon)</span> : null}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="foot-base">
          <p className="flex flex-wrap items-center gap-x-5 text-sm">
            <span>© {new Date().getFullYear()} Linea Labs. All rights reserved.</span>
            <CookieSettingsButton className="foot-link inline-flex min-h-10 items-center text-sm underline decoration-1 underline-offset-4" />
          </p>
          <ul className="-mx-3 flex">
            {SOCIAL_LINKS.map(({ href, label }) => (
              <li key={href}>
                <a href={href} aria-label={label} target="_blank" rel="noreferrer" className="foot-link grid size-11 place-items-center">
                  <SocialIcon label={label} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p aria-hidden className="foot-name font-serif">
          Linea
        </p>
      </div>
    </footer>
  );
}
