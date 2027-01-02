import { useCallback, useRef, type RefObject } from "react";

/**
 * A named cursor's path. Each move ends on an element marked `data-cursor`, at a fraction of its width and height, so
 * the path follows the layout at every size. A target of two names is the second inside the first. `bow` bends the path
 * the way a wrist does.
 */
export type Move = { from: number; to: number; target: string; x: number; y: number; bow: number };
export type CursorPath = { moves: readonly Move[]; shown: readonly { from: number; to: number }[]; clicks: readonly number[] };

type Point = { x: number; y: number };

/** An element's point inside `root`, in the root's own pixels: the whole desktop is drawn scaled to fit the page. */
function pointIn(root: HTMLElement, target: string, fx: number, fy: number): Point | null {
  const element = root.querySelector<HTMLElement>(target.split(" ").map((name) => `[data-cursor="${name}"]`).join(" "));
  if (!element) return null;
  const box = element.getBoundingClientRect();
  const frame = root.getBoundingClientRect();
  if (!box.width || !frame.width) return null;
  const scale = frame.width / root.offsetWidth;
  return { x: (box.left + box.width * fx - frame.left) / scale, y: (box.top + box.height * fy - frame.top) / scale };
}

/** How much larger than itself the pointer is drawn: a small page shows it larger. */
const sizeOf = (picture: HTMLElement) => Number.parseFloat(getComputedStyle(picture).scale) || 1;

/** Minimum-jerk: how a hand speeds up and settles. */
const reach = (p: number) => p * p * p * (p * (p * 6 - 15) + 10);

/** Draws Maya's pointer for any moment of a story, straight to the page. Keep `path` outside the component. */
export function useCursor(rootRef: RefObject<HTMLElement | null>, cursorRef: RefObject<HTMLElement | null>, { moves, shown, clicks }: CursorPath) {
  // A target can leave the page before the cursor moves on, so its last place is kept.
  const places = useRef<(Point | null)[]>([]);

  return useCallback(
    (t: number, playing: boolean) => {
      const root = rootRef.current;
      const cursor = cursorRef.current;
      if (!root || !cursor) return;

      const visible = playing && shown.some(({ from, to }) => t >= from && t < to);
      cursor.style.opacity = visible ? "1" : "0";
      if (!visible) return;

      const index = moves.findLastIndex((move) => t >= move.from);
      const place = (i: number) => {
        const move = moves[i];
        const point = pointIn(root, move.target, move.x, move.y);
        if (point) places.current[i] = point;
        return places.current[i] ?? { x: root.offsetWidth * 0.7, y: root.offsetHeight * 0.6 };
      };
      const move = moves[index];
      const to = place(index);
      const from = index > 0 ? place(index - 1) : to;
      const p = move.to > move.from ? Math.min(1, (t - move.from) / (move.to - move.from)) : 1;
      const eased = reach(p);
      const bend = Math.sin(Math.PI * eased) * move.bow;
      // The pointer never leaves the scene. Near the right edge its name moves over, so that its tip stays on the target.
      const [picture, name] = [cursor.firstElementChild as HTMLElement, cursor.querySelector<HTMLElement>("[data-name]")];
      const size = sizeOf(picture);
      const hold = (value: number, room: number) => Math.min(Math.max(value, 0), room);
      const x = hold(from.x + (to.x - from.x) * eased - (to.y - from.y) * bend, root.offsetWidth - 18 * size);
      const y = hold(from.y + (to.y - from.y) * eased + (to.x - from.x) * bend, root.offsetHeight - 42 * size);
      if (name) name.style.translate = `${Math.min(0, (root.offsetWidth - x) / size - 15 - name.offsetWidth).toFixed(1)}px 0`;
      const click = clicks.find((at) => Math.abs(t - at) < 130);
      const press = click === undefined ? 1 : 1 - 0.14 * (1 - Math.abs(t - click) / 130);

      cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      picture.style.transform = `scale(${press.toFixed(3)})`;
    },
    [rootRef, cursorRef, moves, shown, clicks],
  );
}
