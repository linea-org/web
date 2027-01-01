"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { GA_ID, onLiveHost, trackLinkClick } from "@/lib/analytics";
import {
  consentSnapshot,
  setGoogleAnalyticsEnabled,
  subscribeConsent,
} from "@/lib/consent";

const subscribe = () => () => {};

/** Sends cta_click, waitlist_click and outbound_click (see lib/analytics.ts) from a single document listener. */
function LinkClickTracking() {
  useEffect(() => {
    document.addEventListener("click", trackLinkClick);

    return () => document.removeEventListener("click", trackLinkClick);
  }, []);

  return null;
}

/** Keeps Google's own off switch in step with the choice, so withdrawing consent stops a script that already loaded. */
function GoogleAnalyticsSwitch({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (GA_ID) setGoogleAnalyticsEnabled(GA_ID, enabled);
  }, [enabled]);

  return null;
}

/**
 * Site analytics. Skipped on the Sanity Studio so editors do not count as traffic, and on design previews. Vercel Web Analytics
 * is cookieless and always on. Google Analytics sets cookies, so it loads only on getlinea.app (localhost
 * and preview builds stay out of the numbers) and only after the visitor accepts it in the cookie banner.
 */
export function SiteAnalytics() {
  const pathname = usePathname();
  const isLiveHost = useSyncExternalStore(subscribe, onLiveHost, () => false);
  const consent = useSyncExternalStore(subscribeConsent, consentSnapshot, () => "unset");
  const granted = consent.startsWith("granted");

  if (pathname.startsWith("/studio") || pathname.startsWith("/preview")) {
    return null;
  }

  return (
    <>
      <VercelAnalytics />
      {GA_ID && isLiveHost && granted ? (
        <>
          <GoogleAnalytics gaId={GA_ID} />
          <GoogleAnalyticsSwitch enabled />
          <LinkClickTracking />
        </>
      ) : null}
      {GA_ID && isLiveHost && !granted ? <GoogleAnalyticsSwitch enabled={false} /> : null}
    </>
  );
}
