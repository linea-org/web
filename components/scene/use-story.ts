import { useCallback, useRef, useState, type RefObject } from "react";
import { useDemoEvents, useTimer } from "@/components/landing/use-demo";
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
import { drawProgress, useClock } from "@/components/scene/use-clock";
import { trackEvent } from "@/lib/analytics";

const PLACEMENT = "home_demo";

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
 * progress are written straight to the page each frame.
 */
export function useStory(
  rootRef: RefObject<HTMLElement | null>,
  cursorRef: RefObject<HTMLElement | null>,
  progressRef: RefObject<HTMLElement | null>,
) {
  const shown = useRef("");
  const [auto, setAuto] = useState<Story>(() => sceneAt(0));
  const [chapter, setChapter] = useState(0);
  /** Set once the visitor uses a control on the desktop. From then on nothing moves by itself. */
  const [own, setOwn] = useState<Story | null>(null);
  /** Counts the times the story was sent somewhere, so the phone can drop what a visitor did to it. */
  const [run, setRun] = useState(0);
  const { wait, clear } = useTimer();
  const once = useDemoEvents(PLACEMENT);
  const drawCursor = useCursor(rootRef, cursorRef);

  const show = useCallback(
    (t: number, moving: boolean) => {
      const next = sceneAt(t);
      const key = JSON.stringify(next);
      if (key !== shown.current) {
        shown.current = key;
        setAuto(next);
      }
      setChapter(chapterAt(t));
      drawProgress(progressRef.current, CHAPTERS, STORY_MS, t);
      drawCursor(t, moving);
    },
    [drawCursor, progressRef],
  );

  const { clock, playing, still, stopped, setStopped, hold, release, seek } = useClock(rootRef, {
    length: STORY_MS,
    rest: CHAPTERS[CHAPTERS.length - 1].still,
    over: own !== null,
    show,
  });

  const goTo = useCallback(
    (index: number) => {
      once("demo_start");
      clear();
      setOwn(null);
      setRun((n) => n + 1);
      seek(CHAPTERS[index].at, CHAPTERS[index].still);
    },
    [clear, once, seek],
  );

  /** Plays, pauses, or takes the desktop back from a visitor and starts again. */
  const toggle = useCallback(() => {
    if (own) goTo(0);
    else setStopped((now) => !now);
  }, [own, goTo, setStopped]);

  /** The visitor acts: the picture stays as it is, and becomes theirs. */
  const act = useCallback(
    (change: (story: Story) => Partial<Story>) => {
      once("demo_start");
      if (cursorRef.current) cursorRef.current.style.opacity = "0";
      setOwn((current) => {
        const from = current ?? settle(sceneAt(clock.current));
        return { ...from, ...change(from) };
      });
    },
    [clock, cursorRef, once],
  );

  const replay = useCallback(() => {
    act((story) => {
      const replayOutput = simulateReply(story.config);
      return { replay: "sending", folded: false, lowered: true, marked: 0, replayOutput };
    });
    trackEvent("demo_replay", { placement: PLACEMENT, prompt: "own" });
    wait(REPLAY_MS.sending, () => {
      act(() => ({ replay: "waiting", editing: false, open: null }));
      wait(REPLAY_MS.waiting, () => {
        act(() => ({ replay: "done", open: "replay" }));
        once("demo_complete");
        wait(500, () => act((story) => (story.open === "replay" ? { folded: true } : {})));
      });
    });
  }, [act, once, wait]);

  return {
    story: own ?? auto,
    chapter,
    playing,
    paused: !playing && !own,
    yours: own !== null,
    still,
    run,
    stopped,
    toggle,
    hold,
    release,
    goTo,
    act,
    replay,
  };
}
