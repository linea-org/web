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
 */

import { currentConsent } from "@/lib/consent";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export type AnalyticsEvent = "waitlist_click" | "view_pricing" | "outbound_click";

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

export function trackEvent(name: AnalyticsEvent, params: Record<string, string> = {}): void {
  if (!GA_ID || typeof window === "undefined" || !onLiveHost() || currentConsent() !== "granted") {
    return;
  }

  let tries = 0;
  const send = () => {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params);
    } else if (tries++ < GTAG_POLL_TRIES) {
      window.setTimeout(send, GTAG_POLL_MS);
    }
  };

  send();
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

/**
 * One delegated click handler for the whole site, so no link needs its own `onClick`:
 *  - waitlist_click: a link to platform.getlinea.app (the waitlist) or a /waitlist page.
 *  - outbound_click: a link to github.com/linea-org, x.com/getlinea_ai or linkedin.com/company/getlinea.
 * Mark a section with `data-ga-location="hero"` (or nav, pricing, blog...) to name the `location`.
 */
export function trackLinkClick(event: MouseEvent): void {
  if (!(event.target instanceof Element)) {
    return;
  }

  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link) {
    return;
  }

  let url: URL;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return;
  }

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
