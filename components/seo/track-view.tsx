"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";
import { consentSnapshot, subscribeConsent } from "@/lib/consent";

/**
 * Fires a GA4 event once when the page it sits on is shown. Renders nothing. Google Analytics needs the visitor's
 * consent, so a view that happens before they accept is sent the moment they do, instead of being marked sent and lost.
 */
export function TrackView({ event }: { event: Extract<AnalyticsEvent, "view_pricing"> }) {
  const sent = useRef(false);
  const granted = useSyncExternalStore(
    subscribeConsent,
    () => consentSnapshot().startsWith("granted"),
    () => false,
  );

  useEffect(() => {
    if (!granted || sent.current) {
      return;
    }

    sent.current = true;
    trackEvent(event);
  }, [event, granted]);

  return null;
}
