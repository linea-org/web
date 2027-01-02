"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/landing/button";
import { ExternalIcon } from "@/components/landing/external-icon";
import { GitHubIcon } from "@/components/landing/github-icon";
import { Logo } from "@/components/landing/logo";
import { NavIcon } from "@/components/landing/nav-icon";
import { PLATFORM_URL } from "@/lib/docs";
import { NAV, type NavMenu, type NavMenuItem } from "@/lib/nav";
import { GITHUB_URL } from "@/lib/socials";
import { pictureAt } from "@/lib/picture";

/** The picture of each blog post, by its address. */
type Covers = Readonly<Record<string, string | undefined>>;

const DESKTOP_QUERY = "(min-width: 64rem)";
/** Long enough to cross the bar without flashing a menu, and to cut a corner on the way down into one. */
const OPEN_MS = 70;
const CLOSE_MS = 160;

const outside = (external?: boolean) => (external ? { target: "_blank", rel: "noreferrer" } : {});

/** Whether the page has left its top, and whether its own waitlist button has scrolled away under the bar. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  const [ctaGone, setCtaGone] = useState(false);

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 16);
    read();
    window.addEventListener("scroll", read, { passive: true });
    const cta = document.querySelector("[data-main-cta]");
    const observer = new IntersectionObserver(([entry]) => setCtaGone(!entry.isIntersecting), { rootMargin: "-68px 0px 9999px" });
    if (cta) observer.observe(cta);
    return () => {
      window.removeEventListener("scroll", read);
      observer.disconnect();
    };
  }, []);

  return { scrolled, ctaGone };
}

function MenuLink({ item, compact = false }: { item: NavMenuItem; compact?: boolean }) {
  return (
    <Link
      href={item.href}
      {...outside(item.external)}
      className={`scene-quiet group/entry flex items-center rounded-lg ${compact ? "min-h-11 gap-2.5 px-2" : "gap-3 p-2.5"}`}
    >
      <span className={`scene-chip grid shrink-0 place-items-center rounded-md ${compact ? "size-7" : "size-9"}`}>
        <NavIcon name={item.icon} className={compact ? "size-3.5" : "size-4"} />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-sm leading-5 font-medium text-(--foreground) min-[22rem]:whitespace-nowrap">
          {item.label}
          {item.external ? <ExternalIcon className="size-2.5 text-(--muted)" /> : null}
        </span>
        {compact ? null : <span className="block truncate text-[13px] leading-[18px] text-(--muted)">{item.hint}</span>}
      </span>
    </Link>
  );
}

function Panel({ menu, cover, id, open }: { menu: NavMenu; cover?: string; id: string; open: boolean }) {
  return (
    <div id={id} data-open={open} inert={!open} className="scene-drop absolute top-full left-1/2 w-[39rem] pt-2">
      <div className="scene-sheet rounded-2xl p-2">
        <ul className="grid grid-flow-col grid-cols-2 grid-rows-3 gap-0.5">
          {menu.items.map((item) => (
            <li key={item.href}>
              <MenuLink item={item} />
            </li>
          ))}
        </ul>
        <div className="mt-2 border-t border-(--border) pt-2">
          <Link href={menu.featured.href} data-cta-id="featured" className="scene-quiet flex items-center gap-3 rounded-lg p-2.5">
            <span className={`scene-chip relative grid h-9 shrink-0 place-items-center overflow-hidden rounded-md ${cover ? "w-[3.75rem]" : "w-9"}`}>
              {cover ? <Image src={pictureAt(cover, 256)} alt="" fill sizes="128px" className="object-cover" /> : <NavIcon name="blog" className="size-4" />}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm leading-5 font-medium text-(--foreground)">{menu.featured.title}</span>
              <span className="block text-[13px] leading-[18px] text-(--muted)">{menu.featured.badge}</span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

const TOP_LINK = "scene-quiet inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[15px] font-medium tracking-tight text-(--scene-sentence)";

function DesktopNav({ covers }: { covers: Covers }) {
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef(0);
  const openedAt = useRef(0);
  const nav = useRef<HTMLElement>(null);
  const id = useId();

  const show = useCallback((label: string | null, wait = 0) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      openedAt.current = performance.now();
      setOpen(label);
    }, wait);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) show(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, show]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, label: string) => {
    const trigger = event.currentTarget.querySelector("button");
    if (event.key === "Escape" && open) {
      show(null);
      trigger?.focus();
    }
    if (event.key === "ArrowDown" && event.target === trigger) {
      event.preventDefault();
      const entry = event.currentTarget;
      show(label);
      window.setTimeout(() => entry.querySelector<HTMLElement>("a")?.focus(), 40);
    }
  };

  return (
    <nav ref={nav} aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
      {NAV.map((item, i) =>
        item.kind === "link" ? (
          <Link key={item.href} href={item.href} {...outside(item.external)} className={TOP_LINK}>
            {item.label}
            {item.external ? <ExternalIcon /> : null}
          </Link>
        ) : (
          <div
            key={item.label}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") show(item.label, open ? 0 : OPEN_MS);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") show(null, CLOSE_MS);
            }}
            onKeyDown={(event) => onKeyDown(event, item.label)}
            onBlur={(event) => {
              if (open === item.label && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) show(null);
            }}
          >
            <button
              type="button"
              aria-expanded={open === item.label}
              aria-controls={`${id}${i}`}
              onClick={() => {
                // A click just after the pointer opened it means "yes, this one", not "close it".
                if (open === item.label && performance.now() - openedAt.current < 400) return;
                show(open === item.label ? null : item.label);
              }}
              className={TOP_LINK}
            >
              {item.label}
              <svg aria-hidden viewBox="0 0 12 12" className={`scene-chevron size-3 opacity-70 ${open === item.label ? "rotate-180" : ""}`}>
                <path d="m3 4.75 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <Panel menu={item} cover={covers[item.featured.href]} id={`${id}${i}`} open={open === item.label} />
          </div>
        ),
      )}
    </nav>
  );
}

const ROUND = "scene-quiet grid size-10 shrink-0 place-items-center rounded-md text-(--scene-sentence) lg:size-9";

function PhoneMenu({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const main = document.querySelector("main");
    const root = document.documentElement;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const close = () => setOpen(false);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      toggle.current?.focus();
    };
    if (main) main.inert = true;
    root.style.overflow = "hidden";
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    return () => {
      if (main) main.inert = false;
      root.style.overflow = "";
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <div className="lg:hidden">
      <button ref={toggle} type="button" aria-label="Menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={ROUND}>
        <svg aria-hidden viewBox="0 0 20 20" data-open={open} className="scene-burger size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M3.5 7h13" />
          <path d="M3.5 13h13" />
        </svg>
      </button>
      <div aria-hidden data-open={open} onClick={() => setOpen(false)} className="scene-veil fixed inset-0 -z-10 h-dvh" />
      <div
        id={id}
        data-open={open}
        inert={!open}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className="scene-drop scene-drop-phone absolute inset-x-0 top-full pt-2"
      >
        <nav aria-label="Menu" className="scene-sheet max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-2xl p-3">
          {NAV.map((item) =>
            item.kind === "menu" ? (
              <section key={item.label} className="border-b border-(--border) pb-2 not-first:pt-3">
                <h2 className="px-2 pb-1 text-[13px] leading-5 text-(--muted)">{item.label}</h2>
                <ul className="grid grid-cols-2 gap-x-1">
                  {item.items.map((entry) => (
                    <li key={entry.href}>
                      <MenuLink item={entry} compact />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
          <div className="grid grid-cols-3 py-1.5 text-sm font-medium">
            {NAV.map((item) =>
              item.kind === "link" ? (
                <Link key={item.href} href={item.href} {...outside(item.external)} className="scene-quiet flex min-h-11 items-center justify-center gap-1.5 rounded-lg">
                  {item.label}
                  {item.external ? <ExternalIcon className="size-2.5 text-(--muted)" /> : null}
                </Link>
              ) : null,
            )}
            <a href={GITHUB_URL} {...outside(true)} className="scene-quiet flex min-h-11 items-center justify-center gap-1.5 rounded-lg">
              <GitHubIcon />
              GitHub
            </a>
          </div>
          <Button href={PLATFORM_URL} externalIcon={false} className="h-11! w-full justify-center">
            Join the waitlist
          </Button>
        </nav>
      </div>
    </div>
  );
}

/**
 * The preview's own header. At the top of the page it has no surface. Once the page scrolls it becomes a bar with one,
 * and when the page's waitlist button has gone, the same button appears here. Nothing in it changes size, so nothing shifts.
 */
export function SceneHeader({ search, covers }: { search: ReactNode; covers: Covers }) {
  const { scrolled, ctaGone } = useScrolled();
  const [menu, setMenu] = useState(false);

  return (
    <div className="scene-top pointer-events-none sticky top-0 z-40">
      <header
        data-ga-location="nav"
        data-cta-placement="header"
        data-scrolled={scrolled || menu}
        data-cta={ctaGone && !menu}
        className="scene-bar pointer-events-auto relative mx-auto flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        <Link href="/" className="flex w-fit items-center gap-2.5 rounded-md pr-2">
          <Logo />
          <span className="text-[17px] leading-none font-medium tracking-tight">Linea</span>
        </Link>
        <DesktopNav covers={covers} />
        <div className="flex items-center justify-end">
          <div className="scene-tools flex items-center gap-0.5">
            {search}
            <a href={GITHUB_URL} {...outside(true)} aria-label="GitHub" className={`${ROUND} max-lg:hidden`}>
              <GitHubIcon className="size-[18px]" />
            </a>
          </div>
          <div className="scene-cta">
            <Button href={PLATFORM_URL} externalIcon={false}>
              Join the waitlist
            </Button>
          </div>
          <PhoneMenu open={menu} setOpen={setMenu} />
        </div>
      </header>
    </div>
  );
}
