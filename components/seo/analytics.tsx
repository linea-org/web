"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { GA_ID, onLiveHost, trackLinkClick } from "@/lib/analytics";

const subscribe = () => () => {};

/** Sends waitlist_click and outbound_click (see lib/analytics.ts) from a single document listener. */
function LinkClickTracking() {
  useEffect(() => {
    document.addEventListener("click", trackLinkClick);

    return () => document.removeEventListener("click", trackLinkClick);
  }, []);

  return null;
}

/**
 * Site analytics. Skipped on the Sanity Studio so editors do not count as traffic, and Google
 * Analytics only loads on getlinea.app so localhost and preview builds stay out of the numbers.
 */
export function SiteAnalytics() {
  const pathname = usePathname();
  const isLiveHost = useSyncExternalStore(subscribe, onLiveHost, () => false);

  if (pathname.startsWith("/studio")) {
    return null;
  }

  return (
    <>
      <VercelAnalytics />
      {GA_ID && isLiveHost ? (
        <>
          <GoogleAnalytics gaId={GA_ID} />
          <LinkClickTracking />
        </>
      ) : null}
    </>
  );
}
