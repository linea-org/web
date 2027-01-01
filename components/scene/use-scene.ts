import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

/** Lets the page's own entrance begin before a story does. */
const LEAD_IN_MS = 250;
/** The last moment of a story, in which its end fades into its beginning. */
const FADE_MS = 350;

export type Part = { label: string; at: number };

/**
 * Plays a story: `at` gives the picture for any moment of it. One clock runs while the demo is in view, and loops. 
 * At the end the last picture stays on top of the first one and fades, so there is never an empty frame. React
 * renders only when the picture changes; the line under the demo and `onFrame` are written straight to the page.
 *
 * With reduced motion it stands on its last picture until someone presses play.
 */
export function useScene<Scene>({
  placement,
  length,
  parts,
  at,
  onFrame,
}: {
  /** Names the demo in analytics. */
  placement: string;
  length: number;
  parts: readonly Part[];
  at: (t: number) => Scene;
  onFrame?: (t: number, moving: boolean) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const lead = useRef(LEAD_IN_MS);
  const shown = useRef("");
  const [scene, setScene] = useState<Scene>(() => at(0));
  const [round, setRound] = useState(0);
  const [fading, setFading] = useState(false);
  const end = length - FADE_MS;
  const [part, setPart] = useState(0);
  const [on, setOn] = useState(true);
  const [visible, setVisible] = useState(false);

  const show = useCallback(
    (t: number, moving: boolean) => {
      if (t < clock.current) setRound((n) => n + 1);
      clock.current = t;
      setFading(t >= end);
      const next = at(t >= end ? 0 : t);
      const key = JSON.stringify(next);
      if (key !== shown.current) {
        shown.current = key;
        setScene(next);
      }
      setPart(parts.findLastIndex((item) => t >= item.at));
      line.current?.querySelectorAll<HTMLElement>("[data-fill]").forEach((fill, i) => {
        const end = parts[i + 1]?.at ?? length;
        const p = Math.min(1, Math.max(0, (t - parts[i].at) / (end - parts[i].at)));
        fill.style.transform = `scaleX(${p.toFixed(4)})`;
      });
      onFrame?.(t, moving);
    },
    [at, end, length, onFrame, parts],
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setOn(!query.matches);
      // The last picture. Playing on from it starts the story again.
      if (query.matches) show(end - 1, false);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [end, show]);

  useEffect(() => {
    if (!root.current) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A good part of it, or of the window when the demo is the taller of the two.
        const room = entry.rootBounds?.height ?? window.innerHeight;
        inView = entry.intersectionRatio >= 0.3 || entry.intersectionRect.height >= room * 0.45;
        update();
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    observer.observe(root.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!on || !visible) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      // A long gap means the page was busy or asleep: carry on from where it was instead of skipping ahead.
      const step = last ? Math.min(now - last, 64) : 0;
      last = now;
      if (lead.current > 0) lead.current -= step;
      else show((clock.current + step) % length, true);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on, visible, length, show]);

  const toggle = useCallback(() => {
    trackEvent("cta_click", { cta_id: `${placement}_${on ? "pause" : "play"}`, placement, destination: "demo" });
    setOn(!on);
  }, [on, placement]);

  /** What fades over at the end of a round. Each copy is keyed by its round, so the next one begins fresh underneath. */
  const layers = fading
    ? [
        { key: round + 1, scene, leaving: false },
        { key: round, scene: at(end - 1), leaving: true },
      ]
    : [{ key: round, scene, leaving: false }];

  return { scene, layers, root, paused: !on || !visible, player: { parts, part, line, playing: on, onToggle: toggle } };
}
