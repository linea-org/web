import { CURSOR, PARTS, STORY_MS, sceneAt, type RunView } from "@/components/scene/story";
import type { CursorPath } from "@/components/scene/use-cursor";

/** The console's part of the first screen's story, from the finished run on: one step is opened, its prompt changed, and only that step runs again. */
const FROM = 2900;
const since = (t: number) => Math.max(0, t - FROM);

export const REPLAY_MS = STORY_MS - FROM;
export const REPLAY_PARTS = PARTS.slice(1).map(({ label, at }) => ({ label, at: since(at) }));

export const replayAt = (t: number): RunView => sceneAt(t + FROM).view;

export const REPLAY_CURSOR: CursorPath = {
  moves: CURSOR.moves.map((move) => ({ ...move, from: since(move.from), to: since(move.to) })),
  shown: CURSOR.shown.map(({ from, to }) => ({ from: since(from), to: since(to) })),
  clicks: CURSOR.clicks.map(since),
};
