/**
 * Ink and cut paper, in the hand of the drawings at the end of the articles: a brush stroke is a filled shape whose
 * two sides wander a little, and a sheet of paper has four edges that are not quite straight. The same seed always
 * gives the same shape.
 */

type Point = readonly [x: number, y: number];

/** Slow noise between -1 and 1. */
function wander(seed: number) {
  return (at: number) => (Math.sin(at * 1.7 + seed * 12.9) + Math.sin(at * 3.1 + seed * 4.7) * 0.6 + Math.sin(at * 5.3 + seed * 7.1) * 0.35) / 1.95;
}

const round = (n: number) => Math.round(n * 10) / 10;
const path = (points: readonly Point[]) => `M${points.map(([x, y]) => `${round(x)},${round(y)}`).join("L")}Z`;

/** A smooth line through every point, as many small steps. */
function smooth(points: readonly Point[]): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    const steps = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const at = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([at(0), at(1)]);
    }
  }
  return [...out, points[points.length - 1]];
}

/** One stroke of the brush through `points`. */
export function stroke(points: readonly Point[], seed: number, width = 5.5): string {
  const line = smooth(points);
  const [thick, drift] = [wander(seed), wander(seed + 31)];
  const left: Point[] = [];
  const right: Point[] = [];
  let run = 0;
  line.forEach(([x, y], i) => {
    const [px, py] = line[Math.max(0, i - 1)];
    const [nx, ny] = line[Math.min(line.length - 1, i + 1)];
    run += Math.hypot(x - px, y - py);
    const length = Math.hypot(nx - px, ny - py) || 1;
    const [ox, oy] = [-(ny - py) / length, (nx - px) / length];
    const half = (width / 2) * (1 + thick(run / 22) * 0.2);
    const off = drift(run / 34) * 0.9;
    left.push([x + ox * (half + off), y + oy * (half + off)]);
    right.push([x - ox * (half - off), y - oy * (half - off)]);
  });
  // Round ends, a little blunt.
  const cap = (at: number, next: number, from: Point): Point[] => {
    const [x, y] = line[at];
    const turn = Math.atan2(from[1] - y, from[0] - x);
    const back = Math.atan2(y - line[next][1], x - line[next][0]);
    const way = Math.sin(back - turn) > 0 ? 1 : -1;
    return [1, 2, 3].map((k) => [x + Math.cos(turn + (way * k * Math.PI) / 4) * (width / 2), y + Math.sin(turn + (way * k * Math.PI) / 4) * (width / 2)]);
  };
  const last = line.length - 1;
  return path([...left, ...cap(last, last - 1, left[last]), ...right.reverse(), ...cap(0, 1, right[right.length - 1])]);
}

/** A stroke with an open arrowhead at its end. */
export function arrow(points: readonly Point[], seed: number, width = 5.5, head = 17): string {
  const line = smooth(points);
  const [x, y] = line[line.length - 1];
  const [bx, by] = line[Math.max(0, line.length - 4)];
  const way = Math.atan2(y - by, x - bx);
  const wing = (turn: number): Point => [x - Math.cos(way + turn) * head, y - Math.sin(way + turn) * head];
  return stroke(points, seed, width) + stroke([wing(0.72), [x, y]], seed + 3, width) + stroke([wing(-0.72), [x, y]], seed + 5, width);
}

/** Short strokes along a straight line. */
function dashes([x1, y1]: Point, [x2, y2]: Point, seed: number, width: number): string {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const count = Math.max(2, Math.round((length + 12) / 32));
  const gap = 13;
  const dash = (length - gap * (count - 1)) / count;
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const nudge = wander(seed);
  return Array.from({ length: count }, (_, i) => {
    const from = i * (dash + gap);
    const [a, b] = [nudge(i * 2.3) * 1.3, nudge(i * 2.3 + 1) * 1.3];
    return stroke([[x1 + ux * from - uy * a, y1 + uy * from + ux * a], [x1 + ux * (from + dash) - uy * b, y1 + uy * (from + dash) + ux * b]], seed + i, width);
  }).join("");
}

/** The outline of something that is not there now. */
export function slot(x: number, y: number, w: number, h: number, seed: number, width = 5): string {
  const c = 8;
  return (
    dashes([x + c, y], [x + w - c, y], seed, width) +
    dashes([x + w, y + c], [x + w, y + h - c], seed + 11, width) +
    dashes([x + w - c, y + h], [x + c, y + h], seed + 23, width) +
    dashes([x, y + h - c], [x, y + c], seed + 37, width)
  );
}

/** A sheet of cut paper: each edge is one cut of the scissors, a little out of true. */
export function paper(w: number, h: number, seed: number): string {
  const off = wander(seed);
  const cut = (at: number) => 3 + off(at) * 3;
  return path([
    [cut(0), cut(1.3)],
    [w * 0.46, cut(2.1)],
    [w - cut(3.2), cut(4.4)],
    [w - cut(5.1), h * 0.55],
    [w - cut(6.7), h - cut(7.9)],
    [w * 0.6, h - cut(8.6)],
    [cut(9.5), h - cut(10.8)],
    [cut(11.4), h * 0.42],
  ]);
}
