import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { prefersReducedMotion, useTimer } from "@/components/landing/use-demo";
import {
  CHAPTERS,
  CLICKS,
  CURSOR_SHOWN,
  MOVES,
  REPLAY_MS,
  STORY_MS,
  chapterAt,
  sceneAt,
  settle,
  simulateReply,
  type Story,
} from "@/components/scene/story";

/** Lets the page's own entrance finish before the story starts. */
const LEAD_IN_MS = 900;
/** After the pointer leaves, a beat before the story carries on. */
const RESUME_MS = 700;

type Point = { x: number; y: number };

/** An element's point inside `root`, in the root's own pixels: the whole desktop is drawn scaled to fit the page. */
function pointIn(root: HTMLElement, target: string, fx: number, fy: number): Point | null {
  const element = root.querySelector<HTMLElement>(`[data-cursor="${target}"]`);
  if (!element) return null;
  const box = element.getBoundingClientRect();
  const frame = root.getBoundingClientRect();
  if (!box.width || !frame.width) return null;
  const scale = frame.width / root.offsetWidth;
  return { x: (box.left + box.width * fx - frame.left) / scale, y: (box.top + box.height * fy - frame.top) / scale };
}

/** Minimum-jerk: how a hand speeds up and settles. */
const reach = (p: number) => p * p * p * (p * (p * 6 - 15) + 10);

function useCursor(rootRef: RefObject<HTMLElement | null>, cursorRef: RefObject<HTMLElement | null>) {
  // A target can leave the page before the cursor moves on, so its last place is kept.
  const places = useRef<(Point | null)[]>([]);

  return useCallback(
    (t: number, shown: boolean) => {
      const root = rootRef.current;
      const cursor = cursorRef.current;
      if (!root || !cursor) return;

      const visible = shown && t >= CURSOR_SHOWN.from && t < CURSOR_SHOWN.to;
      cursor.style.opacity = visible ? "1" : "0";
      if (!visible) return;

      const index = MOVES.findLastIndex((move) => t >= move.from);
      const place = (i: number) => {
        const move = MOVES[i];
        const point = pointIn(root, move.target, move.x, move.y);
        if (point) places.current[i] = point;
        return places.current[i] ?? { x: root.offsetWidth * 0.7, y: root.offsetHeight * 0.6 };
      };
      const move = MOVES[index];
      const to = place(index);
      const from = index > 0 ? place(index - 1) : to;
      const p = move.to > move.from ? Math.min(1, (t - move.from) / (move.to - move.from)) : 1;
      const eased = reach(p);
      const bend = Math.sin(Math.PI * eased) * move.bow;
      const x = from.x + (to.x - from.x) * eased - (to.y - from.y) * bend;
      const y = from.y + (to.y - from.y) * eased + (to.x - from.x) * bend;
      const click = CLICKS.find((at) => Math.abs(t - at) < 130);
      const press = click === undefined ? 1 : 1 - 0.14 * (1 - Math.abs(t - click) / 130);

      cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      (cursor.firstElementChild as HTMLElement).style.transform = `scale(${press.toFixed(3)})`;
    },
    [rootRef, cursorRef],
  );
}

/**
 * One clock drives the whole desktop. React only re-renders when something in the picture changes; the cursor and the
 * chapter progress are written straight to the page each frame.
 */
export function useStory(
  rootRef: RefObject<HTMLElement | null>,
  cursorRef: RefObject<HTMLElement | null>,
  progressRef: RefObject<HTMLElement | null>,
) {
  const clock = useRef(0);
  const shown = useRef("");
  const [auto, setAuto] = useState<Story>(() => sceneAt(0));
  const [chapter, setChapter] = useState(0);
  /** Set once the visitor uses a control on the desktop. From then on nothing moves by itself. */
  const [own, setOwn] = useState<Story | null>(null);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  /** Counts the times the story was sent somewhere, so the phone can drop what a visitor did to it. */
  const [run, setRun] = useState(0);
  const { wait, clear } = useTimer();
  const { wait: waitHold, clear: clearHold } = useTimer();
  const drawCursor = useCursor(rootRef, cursorRef);

  const show = useCallback(
    (t: number, cursor: boolean) => {
      clock.current = t;
      const next = sceneAt(t);
      const key = JSON.stringify(next);
      if (key !== shown.current) {
        shown.current = key;
        setAuto(next);
      }
      const now = chapterAt(t);
      setChapter(now);
      progressRef.current?.querySelectorAll<HTMLElement>("[data-fill]").forEach((fill, i) => {
        const end = CHAPTERS[i + 1]?.at ?? STORY_MS;
        const p = Math.min(1, Math.max(0, (t - CHAPTERS[i].at) / (end - CHAPTERS[i].at)));
        fill.style.transform = `scaleX(${p.toFixed(4)})`;
      });
      drawCursor(t, cursor);
    },
    [drawCursor, progressRef],
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setStill(query.matches);
      if (query.matches) show(CHAPTERS[CHAPTERS.length - 1].still, false);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [show]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { threshold: 0.25 },
    );
    observer.observe(root);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [rootRef]);

  const playing = !own && !stopped && !held && visible && !still;
  const started = useRef(false);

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
        show((clock.current + step) % STORY_MS, true);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, show]);

  const hold = useCallback(() => {
    clearHold();
    setHeld(true);
  }, [clearHold]);

  const release = useCallback(() => waitHold(RESUME_MS, () => setHeld(false)), [waitHold]);

  const goTo = useCallback(
    (index: number) => {
      clear();
      clearHold();
      setOwn(null);
      setRun((n) => n + 1);
      setHeld(false);
      setStopped(false);
      started.current = true;
      show(prefersReducedMotion() ? CHAPTERS[index].still : CHAPTERS[index].at, !prefersReducedMotion());
    },
    [clear, clearHold, show],
  );

  /** The visitor acts: the picture stays as it is, and becomes theirs. */
  const act = useCallback(
    (change: (story: Story) => Partial<Story>) => {
      if (cursorRef.current) cursorRef.current.style.opacity = "0";
      setOwn((current) => {
        const from = current ?? settle(sceneAt(clock.current));
        return { ...from, ...change(from) };
      });
    },
    [cursorRef],
  );

  const replay = useCallback(() => {
    act((story) => ({ replay: "sending", scrolled: false, lowered: true, marked: 0, replayOutput: simulateReply(story.config) }));
    wait(REPLAY_MS.sending, () => {
      act(() => ({ replay: "waiting", editing: false, open: null }));
      wait(REPLAY_MS.waiting, () => {
        act(() => ({ replay: "done", open: "replay" }));
        wait(500, () => act((story) => (story.open === "replay" ? { scrolled: true } : {})));
      });
    });
  }, [act, wait]);

  return {
    story: own ?? auto,
    chapter,
    playing,
    paused: !playing && !own,
    yours: own !== null,
    held: held && !own,
    still,
    run,
    stopped,
    setStopped,
    hold,
    release,
    goTo,
    act,
    replay,
  };
}
