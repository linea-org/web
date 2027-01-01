"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { trackEvent } from "@/lib/analytics";

/** `demo_start` and `demo_complete`, each sent once, and only marked sent when GA has taken the event. */
export function useDemoEvents(placement: string) {
  const sent = useRef(new Set<string>());

  return useCallback(
    (name: "demo_start" | "demo_complete") => {
      if (!sent.current.has(name) && trackEvent(name, { placement })) {
        sent.current.add(name);
      }
    },
    [placement],
  );
}

/** A single timer that a new call, `clear` or leaving the page cancels. */
export function useTimer() {
  const id = useRef<number | undefined>(undefined);
  const clear = useCallback(() => window.clearTimeout(id.current), []);
  const wait = useCallback(
    (ms: number, then: () => void) => {
      clear();
      id.current = window.setTimeout(then, ms);
    },
    [clear],
  );

  useEffect(() => clear, [clear]);

  return { wait, clear };
}

/** Moves focus once `state` has changed on screen, for controls that replace each other. */
export function useFocusAfter(state: string) {
  const next = useRef<RefObject<HTMLElement | null> | null>(null);

  useEffect(() => {
    next.current?.current?.focus({ preventScroll: true });
    next.current = null;
  }, [state]);

  return useCallback((target: RefObject<HTMLElement | null>) => {
    next.current = target;
  }, []);
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
