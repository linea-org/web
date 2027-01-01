import type { ReactNode, Ref } from "react";
import { Icon } from "@/components/scene/icon";

/**
 * The player under each scene: play or pause, and one line that fills as the scene plays. Where a scene has named
 * parts the line is split between them, and each part goes straight there. A small page names only the part that is on.
 */
export function Transport({
  label,
  parts,
  part,
  line,
  playing,
  still,
  onPlay,
  onPart,
  children,
}: {
  /** What is playing, for people who cannot see it. */
  label: string;
  parts: readonly { label: string }[];
  /** The part that is on. Null once a visitor has taken over. */
  part: number | null;
  line: Ref<HTMLDivElement>;
  /** Whether the button offers to pause. */
  playing: boolean;
  still: boolean;
  onPlay: () => void;
  onPart: (index: number) => void;
  children?: ReactNode;
}) {
  return (
    <div className="scene-player mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
      <div className="scene-player-bar flex items-center">
        {still ? null : (
          <button
            type="button"
            aria-label={playing ? `Pause ${label}` : `Play ${label}`}
            onClick={onPlay}
            className="console-press grid size-10 shrink-0 place-items-center rounded-full bg-(--foreground) text-[#fdf9f1]"
          >
            <Icon name={playing ? "pause" : "play"} className="size-3.5 fill-current" />
          </button>
        )}
        <div ref={line} role="group" aria-label={`Parts of ${label}`} className="scene-parts flex gap-[3px]">
          {parts.map((item, i) => (
            <button
              key={item.label}
              type="button"
              aria-current={i === part ? "step" : undefined}
              onClick={() => onPart(i)}
              className="scene-part flex h-10 flex-col items-center pt-1.5 font-medium whitespace-nowrap"
            >
              <span className="scene-part-name flex-1 px-3.5">{item.label}</span>
              <span aria-hidden className="scene-part-line mb-[5px] h-[3px] w-full overflow-hidden bg-(--foreground)/20">
                <span data-fill className={`block size-full origin-left bg-[#a8401b] ${part === null ? "opacity-0" : ""}`} style={{ transform: "scaleX(0)" }} />
              </span>
            </button>
          ))}
        </div>
        <span className="scene-player-note text-(--scene-sentence)">Simulated example</span>
      </div>
      {children}
    </div>
  );
}
