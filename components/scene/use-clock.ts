import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { prefersReducedMotion, useTimer } from "@/components/landing/use-demo";

/** Lets the page's own entrance begin before a story does. */
const LEAD_IN_MS = 250;
/** After a visitor lets go, a beat before the story carries on. */
const RESUME_MS = 400;

/**
 * The clock every scene on the page plays from. It runs while the scene is in view, loops, and stops for good once
 * `over` is set. `show` draws one moment of the story and is called every frame.
 */
export function useClock(
  root: RefObject<HTMLElement | null>,
  { length, rest, over = false, show }: { length: number; /** The moment to stand still on with reduced motion. */ rest: number; over?: boolean; show: (t: number, moving: boolean) => void },
) {
  const clock = useRef(0);
  const started = useRef(false);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const { wait, clear } = useTimer();

  const draw = useCallback(
    (t: number, moving: boolean) => {
      clock.current = t;
      show(t, moving);
    },
    [show],
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setStill(query.matches);
      if (query.matches) draw(rest, false);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [draw, rest]);

  useEffect(() => {
    if (!root.current) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { threshold: 0.25 },
    );
    observer.observe(root.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [root]);

  const playing = !over && !stopped && !held && visible && !still;

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = 0;
    let lead = started.current ? 0 : LEAD_IN_MS;
    const tick = (now: number) => {
      // A long gap means the page was busy or asleep: carry on from where it was instead of skipping ahead.
      const step = last ? Math.min(now - last, 64) : 0;
      last = now;
      if (lead > 0) {
        lead -= step;
      } else {
        started.current = true;
        draw((clock.current + step) % length, true);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, draw, length]);

  const hold = useCallback(() => {
    clear();
    setHeld(true);
  }, [clear]);

  const release = useCallback(() => wait(RESUME_MS, () => setHeld(false)), [wait]);

  /** Goes to `t` and plays on from there. With reduced motion it stays at `at` instead. */
  const seek = useCallback(
    (t: number, at: number) => {
      clear();
      setHeld(false);
      setStopped(false);
      started.current = true;
      const quiet = prefersReducedMotion();
      draw(quiet ? at : t, !quiet);
    },
    [clear, draw],
  );

  return { clock, playing, still, stopped, setStopped, hold, release, seek };
}

/** How far the line in the player has come, written straight to the page each frame. */
export function drawProgress(line: HTMLElement | null, parts: readonly { at: number }[], length: number, t: number) {
  line?.querySelectorAll<HTMLElement>("[data-fill]").forEach((fill, i) => {
    const end = parts[i + 1]?.at ?? length;
    const p = Math.min(1, Math.max(0, (t - parts[i].at) / (end - parts[i].at)));
    fill.style.transform = `scaleX(${p.toFixed(4)})`;
  });
}
