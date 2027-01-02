/**
 * Google Analytics 4 events.
 *
 * Google Analytics itself is loaded by components/seo/analytics.tsx (`GoogleAnalytics` from
 * `@next/third-parties`, measurement ID from `NEXT_PUBLIC_GA_ID`). Everything here is a no-op
 * unless that component is also live: the ID is set and the page is on getlinea.app, so
 * localhost, preview builds and the Sanity Studio never send an event.
 *
 * Google Analytics sets cookies, so it also needs the visitor's consent (lib/consent.ts): until they
 * choose "Accept" in the cookie banner nothing loads and `trackEvent` sends nothing.
 *
 * Event names (mark `waitlist_click` and `view_pricing` as key events in GA4 Admin):
 *   waitlist_click  { location }
 *   view_pricing    {}
 *   outbound_click  { destination, location }
 *   cta_click       { cta_id, placement, destination }  every link and button, with the part of the page it was in, and a demo's play and pause
 *   newsletter_submit  { placement }                    the preview page's newsletter form was sent; never the address
 *   newsletter_success { placement }                    and the address was added
 *
 * A waitlist or GitHub link sends cta_click as well as its own event, so never add the two up.
 * GA4's enhanced measurement also sends its own `click` for links that leave getlinea.app.
 */

import { currentConsent } from "@/lib/consent";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export type AnalyticsEvent =
  | "waitlist_click"
  | "view_pricing"
  | "outbound_click"
  | "cta_click"
  | "newsletter_submit"
  | "newsletter_success";

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: Record<string, string>) => void;
  }
}

export function onLiveHost(): boolean {
  return (
    window.location.hostname === "getlinea.app" ||
    window.location.hostname.endsWith(".getlinea.app")
  );
}

/** `window.gtag` appears once the init script has run, a moment after the page is interactive. */
const GTAG_POLL_MS = 250;
const GTAG_POLL_TRIES = 40;
const EMAIL = /[^\s/@]+(@|%40)[^\s/@]+/gi;

/** Returns whether the event was taken: false when analytics is off or the visitor has not accepted it. */
export function trackEvent(name: AnalyticsEvent, params: Record<string, string> = {}): boolean {
  if (!GA_ID || typeof window === "undefined" || !onLiveHost() || currentConsent() !== "granted") {
    return false;
  }

  // No event is meant to carry an address. This makes sure of it, whatever a link or a field holds.
  const safe = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, value.replace(EMAIL, "email")]));

  let tries = 0;
  const send = () => {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, safe);
    } else if (tries++ < GTAG_POLL_TRIES) {
      window.setTimeout(send, GTAG_POLL_MS);
    }
  };

  send();

  return true;
}

/** Where a click happened: the nearest `data-ga-location`, else the page it is on. */
function locationOf(link: Element): string {
  const tagged = link.closest<HTMLElement>("[data-ga-location]")?.dataset.gaLocation;
  if (tagged) {
    return tagged;
  }

  const [section] = window.location.pathname.split("/").filter(Boolean);

  return section ?? "home";
}

/** The three social destinations we track, matched on host and path so a lookalike URL does not count. */
const OUTBOUND: { destination: string; hosts: string[]; path: string }[] = [
  { destination: "github", hosts: ["github.com", "www.github.com"], path: "/linea-org" },
  { destination: "x", hosts: ["x.com", "www.x.com"], path: "/getlinea_ai" },
  {
    destination: "linkedin",
    hosts: ["linkedin.com", "www.linkedin.com"],
    path: "/company/getlinea",
  },
];

function underPath(pathname: string, base: string): boolean {
  const path = pathname.toLowerCase();

  return path === base || path.startsWith(`${base}/`);
}

/** Hosts whose links are named after the place, not the URL, so a changed invite or repo path keeps its id. */
const CTA_HOSTS: Record<string, string> = {
  "platform.getlinea.app": "waitlist",
  "github.com": "github",
  "x.com": "x",
  "linkedin.com": "linkedin",
  "discord.gg": "discord",
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

/**
 * The cta_click parameters for a link. `cta_id` is `<placement>_<name>`. The name is the link's own `data-cta-id`,
 * else it comes from the destination (`header_runtime`, `footer_docs_getting_started`), never from the link text,
 * so rewording a link does not start a new id. The destination drops the query and, for other pages, the hash.
 */
export function ctaParams(
  placement: string,
  url: URL,
  page: { origin: string; pathname: string },
  name?: string,
): { cta_id: string; placement: string; destination: string } {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const internal = url.origin === page.origin;
  const jump = internal && url.pathname === page.pathname && url.hash !== "";
  const path = url.pathname.replace(/\/$/, "");

  let destination = `${host}${path}`;
  let fallback = CTA_HOSTS[host] ?? slug(destination);
  if (jump) {
    destination = url.hash;
    fallback = slug(url.hash);
  } else if (internal) {
    destination = path || "/";
    fallback = slug(path) || "home";
  } else if (host === "docs.getlinea.app") {
    fallback = slug(`docs ${path.replace(/^\/docs(?=\/|$)/, "")}`);
  }

  return { cta_id: `${placement}_${name ?? fallback}`, placement, destination };
}

/**
 * One delegated click handler for the whole site, so no link needs its own `onClick`:
 *  - waitlist_click: a link to platform.getlinea.app (the waitlist) or a /waitlist page.
 *  - outbound_click: a link to github.com/linea-org, x.com/getlinea_ai or linkedin.com/company/getlinea.
 *  - cta_click: any link or button. Its place is the nearest `data-cta-placement`, else the same as `location`.
 * What is inside `data-own-event` (a demo's player, the cookie banner) and a form's own button are not counted here.
 * Mark a section with `data-ga-location="hero"` (or nav, pricing, blog...) to name the `location`.
 */
export function trackLinkClick(event: MouseEvent): void {
  if (!(event.target instanceof Element)) {
    return;
  }

  const control = event.target.closest<HTMLElement>("a[href], button");
  if (!control || control.closest("[data-own-event]")) {
    return;
  }

  const placement = control.closest<HTMLElement>("[data-cta-placement]")?.dataset.ctaPlacement ?? locationOf(control);

  if (!(control instanceof HTMLAnchorElement)) {
    if (control.getAttribute("type") === "submit") {
      return;
    }
    const name = control.dataset.ctaId ?? slug(control.getAttribute("aria-label") ?? control.textContent ?? "");
    trackEvent("cta_click", { cta_id: `${placement}_${name}`, placement, destination: "button" });
    return;
  }

  const link = control;

  let url: URL;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return;
  }

  trackEvent("cta_click", ctaParams(placement, url, window.location, link.dataset.ctaId));

  const host = url.hostname.toLowerCase();

  if (
    host === "platform.getlinea.app" ||
    (url.origin === window.location.origin && underPath(url.pathname, "/waitlist"))
  ) {
    trackEvent("waitlist_click", { location: locationOf(link) });
    return;
  }

  const target = OUTBOUND.find(
    (entry) => entry.hosts.includes(host) && underPath(url.pathname, entry.path),
  );
  if (target) {
    trackEvent("outbound_click", {
      destination: target.destination,
      location: locationOf(link),
    });
  }
}
