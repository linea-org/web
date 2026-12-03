"use client";

import { useEffect, useRef } from "react";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";

/** Fires a GA4 event once when the page it sits on is shown. Renders nothing. */
export function TrackView({ event }: { event: Extract<AnalyticsEvent, "view_pricing"> }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) {
      return;
    }

    sent.current = true;
    trackEvent(event);
  }, [event]);

  return null;
}
