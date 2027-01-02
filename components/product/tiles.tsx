import type { ReactNode } from "react";
import { Details } from "@/components/scene/console";
import { RUNS, type Axis, type Bar, type Fold } from "@/components/scene/runs";
import type { RunView } from "@/components/scene/story";
import "./tiles.css";

/** Three close looks at Linea's own screens. `shape` says which of the three is the large one: the first on top, the last below, or the first down the left. */
export function Tiles({ shape, children }: { shape: "top" | "bottom" | "left"; children: ReactNode }) {
  return (
    <div data-arrive="" data-shape={shape} className="tiles part-in">
      {children}
    </div>
  );
}

/** One of them: a title, a line, and a screen to look at. People who cannot see the screen get `says`. */
export function Tile({ tone, title, line, says, children }: { tone: "sky" | "sand" | "rust"; title: string; line: string; says: string; children: ReactNode }) {
  return (
    <section data-tone={tone} className="tile">
      <div className="tile-words">
        <h3 className="font-serif">{title}</h3>
        <p>{line}</p>
      </div>
      <p className="sr-only">{says}</p>
      <div inert aria-hidden className="tile-screens scene-demo">
        {children}
      </div>
    </section>
  );
}

/** A piece of the app on its own white sheet. It is as wide as the tile gives it, and is cut off at the tile's foot if there is more of it. */
export function Screen({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`tile-screen console @container text-left text-[13px] leading-5 text-(--c-fg) ${className}`}>{children}</div>;
}

type Line = { bars: readonly Bar[]; axis: Axis; fold: Fold | null; total: string };

/** A finished run with one step open. */
export const openAt = (line: Line, id: string, more: Partial<RunView> = {}): RunView => ({
  run: RUNS.first,
  status: "Succeeded",
  bars: line.bars,
  settled: true,
  axis: line.axis,
  fold: line.fold,
  total: line.total,
  open: line.bars.find(({ step }) => step.id === id)?.step ?? null,
  press: null,
  ...more,
});

/** From a step's details, only its name and what it returned. */
export function StepOutput({ line, id, className }: { line: Line; id: string; className?: string }) {
  const view = openAt(line, id);
  return view.open ? (
    <Screen className={`tile-output ${className ?? ""}`}>
      <Details step={view.open} view={view} bare />
    </Screen>
  ) : null;
}
