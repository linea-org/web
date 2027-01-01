"use client";

import { useRef } from "react";
import { Console } from "@/components/scene/console";
import { Cursor } from "@/components/scene/desktop";
import { Player } from "@/components/scene/player";
import { RUNS } from "@/components/scene/runs";
import { MEMORY_CURSOR, MEMORY_MS, MEMORY_PARTS, memoryAt } from "@/components/scene/stories";
import { useCursor } from "@/components/scene/use-cursor";
import { useScene } from "@/components/scene/use-scene";
import { AppWindow } from "@/components/scene/window";

/**
 * Two runs side by side, both there all the time: the one that saved a rule, and a later one, which waits in the queue
 * and then reads it. A small page has room for one, so there the later run comes up over the first.
 */
export default function Memory() {
  const box = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const drawCursor = useCursor(box, cursor, MEMORY_CURSOR);
  const { scene, layers, root, paused, player } = useScene({ placement: "home_memory", length: MEMORY_MS, parts: MEMORY_PARTS, at: memoryAt, onFrame: drawCursor });
  return (
    <div ref={root}>
      <div inert aria-hidden className="scene-demo fit memory-fit">
        <div ref={box} className="fit-in">
          {(["saved", "recalled"] as const).map((name) => (
            <div key={name} data-cursor={name} data-in={name === "saved" || scene.next} className={`memory-window memory-${name}`}>
              <AppWindow run={RUNS[name]} className="size-full">
                {layers.map(({ key, scene: views, leaving }) => (
                  <div key={key} className="scene-layer" data-leaving={leaving}>
                    <Console view={views[name]} paused={paused} />
                  </div>
                ))}
              </AppWindow>
            </div>
          ))}
          <Cursor ref={cursor} />
        </div>
      </div>
      <Player name="memory" {...player} />
    </div>
  );
}
