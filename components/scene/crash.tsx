"use client";

import { Console } from "@/components/scene/console";
import { Player } from "@/components/scene/player";
import { RUNS } from "@/components/scene/runs";
import { CRASH_MS, CRASH_PARTS, crashAt } from "@/components/scene/stories";
import { useScene } from "@/components/scene/use-scene";
import { AppWindow } from "@/components/scene/window";

/** One wide window: the run's whole page, while the worker that runs it stops and another one takes over. */
export default function Crash({ placement = "home_crash" }: { placement?: string }) {
  const { layers, root, paused, player } = useScene({ placement, length: CRASH_MS, parts: CRASH_PARTS, at: crashAt });
  return (
    <div ref={root}>
      <div inert aria-hidden className="scene-demo fit crash-fit">
        <div className="fit-in">
          <AppWindow run={RUNS.crash} className="size-full">
            {layers.map(({ key, scene, leaving }) => (
              <div key={key} className="scene-layer" data-leaving={leaving}>
                <Console view={scene} paused={paused} />
              </div>
            ))}
          </AppWindow>
        </div>
      </div>
      <Player name="crash recovery" {...player} />
    </div>
  );
}
