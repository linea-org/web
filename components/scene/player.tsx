"use client";

import type { Ref } from "react";
import { Icon } from "@/components/scene/icon";

/** The bar under a demo: play or pause, and how far it has come through its named parts. Only the button is a control. */
export function Player({
  name,
  parts,
  part,
  line,
  playing,
  onToggle,
}: {
  /** What the button plays, for people who cannot see the demo. */
  name: string;
  parts: readonly { label: string }[];
  part: number;
  line: Ref<HTMLDivElement>;
  playing: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="scene-player mx-auto flex w-fit items-center text-sm">
      <button
        type="button"
        aria-label={`${playing ? "Pause" : "Play"} the ${name} example`}
        onClick={onToggle}
        className="scene-play grid size-10 shrink-0 place-items-center rounded-full bg-[#1f1813] text-[#fdf9f1]"
      >
        <Icon name={playing ? "pause" : "play"} className="size-3.5 fill-current" />
      </button>
      <div ref={line} aria-hidden className="scene-parts flex gap-[3px]">
        {parts.map(({ label }, i) => (
          <span key={label} data-on={i === part} className="scene-part flex h-10 flex-col items-center pt-1.5 font-medium whitespace-nowrap">
            <span className="scene-part-name flex-1 px-3.5">{label}</span>
            <span className="scene-part-line mb-[5px] h-[3px] w-full overflow-hidden">
              <span data-fill className="block size-full origin-left bg-[#a8401b]" style={{ transform: "scaleX(0)" }} />
            </span>
          </span>
        ))}
      </div>
      <span className="scene-player-note">Simulated example</span>
    </div>
  );
}
