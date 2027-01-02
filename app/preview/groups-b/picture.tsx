"use client";

import type { CSSProperties, ReactNode } from "react";
import { TONE } from "@/components/scene/console";
import { Icon, type IconName } from "@/components/scene/icon";
import { PULL_REQUEST } from "@/components/scene/runs";
import { FIXED_PROMPT, PROMPT } from "@/components/scene/story";
import { arrow, paper, slot, stroke } from "./ink";
import "./page.css";

/*
 * One picture of replay: three steps of the run, as the builder draws them, and the middle one lifted out of its place.
 * What it is given again is on the left of it and what is new on the right. The ink and the paper are the drawings'.
 * A phone has the same things in another arrangement.
 */

/** `from` is where a lifted step lay before: its place in the line. */
type Spot = { x: number; y: number; scale?: number; turn?: number; from?: { x: number; y: number; scale: number } };
const at = ({ x, y, scale = 1, turn = 0, from = { x, y, scale } }: Spot) =>
  ({ left: x, top: y, "--scale": scale, "--turn": `${turn}deg`, "--from-x": `${from.x - x}px`, "--from-y": `${from.y - y}px`, "--from-scale": from.scale }) as CSSProperties;

function Node({ title, icon, tone, shows, spot, lifted = false }: { title: string; icon: IconName; tone: keyof typeof TONE; shows: readonly [string, string]; spot: Spot; lifted?: boolean }) {
  const { ink } = TONE[tone];
  const port = "absolute top-1/2 size-3 -translate-y-1/2 rounded-full";
  return (
    <div className="groups-b-node console" data-lifted={lifted} style={at(spot)}>
      <i className={`${port} -left-1.5`} style={{ background: ink }} />
      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
        <span className="font-medium">{title}</span>
        <span className="grid size-5 place-items-center rounded-full text-white" style={{ background: ink }}>
          <Icon name={icon} className="size-3" />
        </span>
      </div>
      <div className="flex items-center gap-1.5 px-2.5 pb-2 text-(--c-muted-fg)">
        <span>{shows[0]}:</span>
        <span className="min-w-0 truncate rounded-md border border-(--c-border) px-1.5 py-0.5">{shows[1]}</span>
      </div>
      <i className={`${port} -right-1.5`} style={{ background: ink }} />
    </div>
  );
}

const LOAD = { title: "Load team rules", icon: "brain", tone: "data", shows: ["Key", "team_rules"] } as const;
const REVIEW = { title: "Review change", icon: "sparkles", tone: "ai", shows: ["Model", "Claude Sonnet 5"] } as const;
const POST = { title: "Post comment", icon: "globe", tone: "integration", shows: ["URL", "https://api.github.com/repos/acme/storefront"] } as const;

function Sheet({ spot, w, h, fill, seed, inset, children }: { spot: Spot; w: number; h: number; fill: string; seed: number; /** Room for what lies over its left side. */ inset?: number; children: ReactNode }) {
  return (
    <div className="groups-b-sheet" style={{ ...at(spot), width: w, height: h }}>
      <svg width={w} height={h}>
        <path d={paper(w, h, seed)} fill={fill} />
      </svg>
      <div style={{ paddingLeft: inset }}>{children}</div>
    </div>
  );
}

const Label = ({ x, y, w, children }: { x: number; y: number; w: number; children: ReactNode }) => (
  <p className="groups-b-label font-serif" style={{ left: x, top: y, width: w }}>
    {children}
  </p>
);

const Input = () => (
  <>
    <p className="groups-b-name font-serif">Same input</p>
    <p className="groups-b-code">
      {PULL_REQUEST.lines.map((line) => (
        <span key={line}>+ {line}</span>
      ))}
    </p>
  </>
);

const Prompt = () => (
  <>
    <p className="groups-b-name font-serif">New prompt</p>
    <p className="groups-b-old">{PROMPT}</p>
    <p className="groups-b-new font-serif">{FIXED_PROMPT}</p>
  </>
);

const INK = "#2a2030";
const RUST = "#c45c32";
const BLUE = "#a9c6e6";
const SAND = "#e6bd88";

function Wide() {
  return (
    <div className="groups-b-fit" data-layout="wide" style={{ "--w": 1120, "--h": 500 } as CSSProperties}>
      <div>
        <svg viewBox="0 0 1120 500" className="absolute inset-0 size-full overflow-visible">
          <path fill={INK} d={stroke([[290, 395], [330, 392], [372, 398], [408, 394]], 2)} />
          <path fill={INK} d={stroke([[712, 394], [750, 398], [792, 392], [830, 395]], 5)} />
          <path fill={INK} d={slot(425, 348, 270, 94, 3)} />
          <path className="groups-b-late" fill={RUST} d={arrow([[490, 334], [470, 306], [466, 274], [480, 236]], 7)} />
          <path className="groups-b-late" fill={RUST} d={arrow([[640, 228], [656, 264], [654, 300], [634, 334]], 9)} />
        </svg>
        <Node {...LOAD} spot={{ x: 0, y: 348, scale: 1.3 }} />
        <Node {...POST} spot={{ x: 850, y: 348, scale: 1.3 }} />
        <Sheet spot={{ x: 48, y: 44, turn: -3 }} w={360} h={140} fill={BLUE} seed={4}>
          <Input />
        </Sheet>
        <Sheet spot={{ x: 712, y: 22, turn: 2.5 }} w={366} h={176} fill={SAND} seed={9} inset={54}>
          <Prompt />
        </Sheet>
        <Node {...REVIEW} lifted spot={{ x: 378, y: 88, scale: 1.75, turn: -2, from: { x: 425, y: 348, scale: 1.3 } }} />
        <Label x={0} y={460} w={270}>Stays as it was</Label>
        <Label x={850} y={460} w={270}>Not run again</Label>
      </div>
    </div>
  );
}

function Tall() {
  return (
    <div className="groups-b-fit" data-layout="tall" style={{ "--w": 350, "--h": 776 } as CSSProperties}>
      <div>
        <svg viewBox="0 0 350 776" className="absolute inset-0 size-full overflow-visible">
          <path fill={INK} d={stroke([[104, 82], [102, 96], [105, 112]], 2, 4.5)} />
          <path fill={INK} d={stroke([[105, 640], [102, 662], [104, 690]], 5, 4.5)} />
          <path fill={INK} d={slot(0, 124, 208, 72, 3, 4)} />
          <path className="groups-b-late" fill={RUST} d={arrow([[222, 148], [262, 154], [284, 186], [282, 236]], 7, 4.5, 14)} />
          <path className="groups-b-late" fill={RUST} d={arrow([[92, 246], [76, 234], [72, 222], [76, 208]], 9, 4.5, 12)} />
        </svg>
        <Node {...LOAD} spot={{ x: 0, y: 0 }} />
        <Node {...POST} spot={{ x: 0, y: 702 }} />
        <Label x={222} y={23} w={128}>Stays as it was</Label>
        <Label x={222} y={725} w={128}>Not run again</Label>
        <Sheet spot={{ x: 0, y: 348, turn: -2.5 }} w={312} h={120} fill={BLUE} seed={4}>
          <Input />
        </Sheet>
        <Sheet spot={{ x: 34, y: 476, turn: 2 }} w={316} h={152} fill={SAND} seed={9}>
          <Prompt />
        </Sheet>
        <Node {...REVIEW} lifted spot={{ x: 40, y: 262, scale: 1.38, turn: -2, from: { x: 0, y: 124, scale: 1 } }} />
      </div>
    </div>
  );
}

export function Picture() {
  return (
    <div data-arrive="" className="groups-b">
      <p className="sr-only">
        Three steps of a finished run in a line. Load team rules stays as it was, and Post comment is not run again. Between them, Review change is lifted out of its place. It gets the same input as before and a new prompt, {FIXED_PROMPT}
      </p>
      <div inert aria-hidden className="scene-demo">
        <Wide />
        <Tall />
      </div>
    </div>
  );
}
