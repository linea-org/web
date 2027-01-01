import Image from "next/image";
import Link from "next/link";
import { ExternalIcon } from "@/components/landing/external-icon";
import { Logo } from "@/components/landing/logo";
import { SocialIcon } from "@/components/landing/social-icon";
import { CookieSettingsButton } from "@/components/seo/cookie-banner";
import { DOCS_GETTING_STARTED_URL, DOCS_URL } from "@/lib/docs";
import { SOCIAL_LINKS } from "@/lib/socials";
import cat from "@/public/linea/scene/cat.webp";

/** The same links as the live footer, on paper. */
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

const LINK = "foot-link inline-flex min-h-10 items-center gap-1.5 text-sm sm:min-h-8";

/** The preview page's footer. The cat from the first screen sits on its edge. */
export function SceneFooter() {
  return (
    <footer data-ga-location="footer" data-cta-placement="footer" className="foot">
      <div className="foot-in">
        <span aria-hidden className="foot-cat">
          <Image src={cat} alt="" fill sizes="120px" />
        </span>
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div>
            <Link href="/" className="inline-flex min-h-10 items-center gap-2">
              <Logo size={26} />
              <span className="text-xl font-medium tracking-tight">Linea</span>
            </Link>
            <p className="mt-1 max-w-[17rem] text-sm leading-6 text-(--scene-sentence)">The runtime and control plane for production agents.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:gap-x-16">
            {COLUMNS.map(({ title, links }) => (
              <div key={title} className={title === "Product" ? "row-span-2 sm:row-span-1" : ""}>
                <p className="text-sm font-semibold">{title}</p>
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
                          {soon ? <span className="text-xs">(soon)</span> : null}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col-reverse gap-3 border-t border-[#1f1813]/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-4 text-sm text-(--scene-sentence)">
            <span>© 2026 Linea Labs. All rights reserved.</span>
            <CookieSettingsButton className={`${LINK} underline underline-offset-4`} />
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
      </div>
    </footer>
  );
}
