"use client";

import { useRef } from "react";
import { Builder } from "@/components/scene/builder";
import { Cursor } from "@/components/scene/cursor";
import { Player } from "@/components/scene/player";
import { RUNS, WHOLE } from "@/components/scene/runs";
import { RUNTIME_CURSOR, RUNTIME_MS, RUNTIME_PARTS, runtimeAt } from "@/components/scene/runtime-story";
import { useCursor } from "@/components/scene/use-cursor";
import { useScene } from "@/components/scene/use-scene";
import { AppWindow } from "@/components/scene/window";
import "./scene.css";

/** The step the story opens. */
const review = WHOLE.bars[2].step;

/** One window: a graph, a run of it underneath, and what the run kept of one step. */
export function RuntimeScene({ placement = "runtime_run" }: { placement?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const drawCursor = useCursor(box, cursor, RUNTIME_CURSOR);
  const { layers, root, paused, player } = useScene({ placement, length: RUNTIME_MS, parts: RUNTIME_PARTS, at: runtimeAt, onFrame: drawCursor });
  return (
    <div ref={root}>
      <div inert aria-hidden className="scene-demo fit">
        <div ref={box} className="fit-in">
          <AppWindow run={RUNS.whole} path="workflows/5b1e07c2/builder" className="size-full">
            {layers.map(({ key, scene, leaving }) => (
              <div key={key} className="scene-layer" data-leaving={leaving}>
                <Builder view={scene} step={review} paused={paused} />
              </div>
            ))}
          </AppWindow>
          <Cursor ref={cursor} />
        </div>
      </div>
      <Player name="runtime" {...player} />
    </div>
  );
}
