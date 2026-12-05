/**
 * Analytics consent: the visitor's choice about Google Analytics, kept in this browser.
 *
 * Google Analytics sets cookies, so it loads only after the visitor chooses "Accept" in the cookie banner
 * (components/seo/cookie-banner.tsx). Vercel Web Analytics counts visits without cookies and is not gated.
 * The choice lives in localStorage, not a cookie, so remembering a refusal sets no cookie either.
 *
 * Nothing here runs on the server: every function that touches the browser guards for it and fails closed
 * (no stored choice reads as "not granted").
 */

export const CONSENT_KEY = "linea-analytics-consent";

export type ConsentChoice = "granted" | "denied";
export type Consent = ConsentChoice | null;

export function parseConsent(raw: string | null | undefined): Consent {
  return raw === "granted" || raw === "denied" ? raw : null;
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    // Blocked storage (some private modes, strict settings) throws on access.
    return null;
  }
}

export function readConsent(): Consent {
  try {
    return parseConsent(storage()?.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
}

const listeners = new Set<() => void>();
let settingsOpen = false;
/** Where the choice lives when storage is blocked, so the page still follows the click until it is closed. */
let memoryChoice: Consent = null;

function notify() {
  for (const listener of listeners) listener();
}

/**
 * The choice as the page sees it: the latest click in this tab wins, even when the browser refused to save it (an old
 * "granted" must not outlive a Decline). Otherwise whatever is stored, which another tab may have changed.
 */
export function currentConsent(): Consent {
  return memoryChoice ?? readConsent();
}

/** A string snapshot for useSyncExternalStore: `unset`, `granted` or `denied`, plus `+open` while the banner is reopened. */
export function consentSnapshot(): string {
  return `${currentConsent() ?? "unset"}${settingsOpen ? "+open" : ""}`;
}

export function subscribeConsent(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab changing the choice should change this one too.
  const onStorage = (event: StorageEvent) => {
    if (event.key === CONSENT_KEY || event.key === null) {
      // Another tab chose after this tab's click, so its choice is the newer one.
      memoryChoice = null;
      listener();
    }
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

/** Records the visitor's choice and closes the banner. A refusal also removes cookies Google already set. */
export function setConsent(choice: ConsentChoice): void {
  memoryChoice = choice;
  try {
    storage()?.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage full or blocked: the in-memory choice still applies to this page view.
  }
  settingsOpen = false;
  if (choice === "denied") expireGoogleCookies();
  notify();
}

/** Shows the banner again (the footer's "Cookie settings") without changing the stored choice. */
export function openConsentSettings(): void {
  settingsOpen = true;
  notify();
}

/** Closes a reopened banner without choosing, leaving any earlier choice as it was. */
export function closeConsentSettings(): void {
  settingsOpen = false;
  notify();
}

/** Forgets the choice, as if the visitor had never been asked. */
export function resetConsent(): void {
  memoryChoice = null;
  try {
    storage()?.removeItem(CONSENT_KEY);
  } catch {
    // Nothing stored that we could remove.
  }
  settingsOpen = false;
  notify();
}

/** The cookie domains Google Analytics may have used for a host: the host itself and each parent that has a dot. */
export function cookieDomains(hostname: string): string[] {
  const parts = hostname.split(".");
  const domains = [hostname];
  for (let i = 0; i < parts.length - 1; i++) {
    domains.push(`.${parts.slice(i).join(".")}`);
  }
  return domains;
}

/** Expires the `_ga` and `_ga_<id>` cookies, on every domain they could have been set for. */
export function expireGoogleCookies(): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const names = document.cookie
    .split(";")
    .map((pair) => pair.split("=")[0]!.trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));

  for (const name of names) {
    for (const domain of cookieDomains(window.location.hostname)) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
    }
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

/** Google's documented switch: while `window['ga-disable-<ID>']` is true, gtag.js sends nothing. */
export function setGoogleAnalyticsEnabled(gaId: string, enabled: boolean): void {
  if (typeof window === "undefined") return;
  (window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = !enabled;
}
