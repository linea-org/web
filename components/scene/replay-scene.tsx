"use client";

import { useRef } from "react";
import { Console } from "@/components/scene/console";
import { Cursor } from "@/components/scene/cursor";
import { Player } from "@/components/scene/player";
import { REPLAY_CURSOR, REPLAY_MS, REPLAY_PARTS, replayAt } from "@/components/scene/replay-story";
import { RUNS } from "@/components/scene/runs";
import { useCursor } from "@/components/scene/use-cursor";
import { useScene } from "@/components/scene/use-scene";
import { AppWindow } from "@/components/scene/window";

/** One window: a finished run with a wrong answer in it, and the one step that is put right. */
export function ReplayScene() {
  const box = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const drawCursor = useCursor(box, cursor, REPLAY_CURSOR);
  const { layers, root, paused, player } = useScene({ placement: "replay_run", length: REPLAY_MS, parts: REPLAY_PARTS, at: replayAt, onFrame: drawCursor });
  return (
    <div ref={root}>
      <div inert aria-hidden className="scene-demo fit">
        <div ref={box} className="fit-in">
          <AppWindow run={RUNS.first} className="size-full">
            {layers.map(({ key, scene, leaving }) => (
              <div key={key} className="scene-layer" data-leaving={leaving}>
                <Console view={scene} paused={paused} />
              </div>
            ))}
          </AppWindow>
          <Cursor ref={cursor} />
        </div>
      </div>
      <Player name="replay" {...player} />
    </div>
  );
}
