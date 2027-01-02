"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { GA_ID, onLiveHost } from "@/lib/analytics";
import {
  closeConsentSettings,
  consentSnapshot,
  openConsentSettings,
  setConsent,
  subscribeConsent,
} from "@/lib/consent";

const subscribeNothing = () => () => {};

/** There is something to consent to only where Google Analytics would load: a measurement ID, on getlinea.app, outside /preview. */
function useAnalyticsActive(): boolean {
  const live = useSyncExternalStore(subscribeNothing, onLiveHost, () => false);
  const preview = usePathname().startsWith("/preview");
  return Boolean(GA_ID) && live && !preview;
}

const BUTTON =
  "lp-btn lp-btn-secondary inline-flex h-10 flex-1 box-border items-center justify-center rounded-md border border-white/30 bg-card px-3 text-sm font-medium leading-none tracking-tight text-foreground";

/**
 * Asks once whether Google Analytics may set cookies. "Accept" and "Decline" look the same and sit side by
 * side; declining is remembered like accepting, and nothing from Google loads until the visitor accepts.
 * Shown again from the footer's "Cookie settings".
 */
export function CookieBanner() {
  const active = useAnalyticsActive();
  const snapshot = useSyncExternalStore(subscribeConsent, consentSnapshot, () => "granted");
  const asked = !snapshot.startsWith("unset");
  const reopened = snapshot.endsWith("+open");

  if (!active || (asked && !reopened)) {
    return null;
  }

  return (
    <div
      role="region"
      data-own-event
      aria-label="Cookie consent"
      className="fixed inset-x-4 bottom-4 z-50 rounded-xl border border-white/20 bg-card p-4 text-sm text-foreground shadow-[0_16px_40px_-12px_rgb(64_38_20/0.45)] sm:left-auto sm:max-w-sm"
    >
      <p className="leading-6">Can we use Google Analytics cookies?</p>
      <p className="mt-1 leading-6 text-muted">
        They tell us which pages are read. We set no advertising cookies. The site works the same
        either way. See the{" "}
        <Link href="/privacy#analytics-and-cookies" className="text-link">
          privacy policy
        </Link>
        .
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" className={BUTTON} onClick={() => setConsent("denied")}>
          Decline
        </button>
        <button type="button" className={BUTTON} onClick={() => setConsent("granted")}>
          Accept
        </button>
      </div>
      {reopened ? (
        <button
          type="button"
          onClick={closeConsentSettings}
          className="lp-press mt-2 h-10 w-full rounded-md text-sm text-muted hover:bg-white/[0.06] hover:text-foreground"
        >
          Close without changing
        </button>
      ) : null}
    </div>
  );
}

/** The footer link that reopens the banner. Renders nothing where there are no analytics cookies to manage. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const active = useAnalyticsActive();

  if (!active) {
    return null;
  }

  return (
    <button type="button" onClick={openConsentSettings} className={className}>
      Cookie settings
    </button>
  );
}
