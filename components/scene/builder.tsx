"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { BADGE, Details, OUTLINE, PRIMARY, TONE, Trace } from "@/components/scene/console";
import { Icon, type IconName } from "@/components/scene/icon";
import type { Step } from "@/components/scene/runs";
import type { RunView } from "@/components/scene/story";

/*
 * A picture of Linea's workflow builder at its real size, from the app's own measures: the toolbar, the list of nodes,
 * the canvas with the graph, and under it the panel with a run of that graph. Narrow, the list is closed, and the
 * toolbar and the canvas keep only what has room.
 */

type Tone = keyof typeof TONE;
type Kind = { label: string; icon: IconName };

const PALETTE: readonly { title: string; tone: Tone; kinds: readonly Kind[] }[] = [
  { title: "Triggers", tone: "trigger", kinds: [{ label: "End", icon: "stop" }] },
  {
    title: "Agents",
    tone: "ai",
    kinds: [
      { label: "Evaluator", icon: "evaluate" },
      { label: "Generate text", icon: "sparkles" },
      { label: "Run Agent", icon: "bot" },
      { label: "Extract", icon: "scan" },
    ],
  },
  {
    title: "Integration",
    tone: "integration",
    kinds: [
      { label: "HTTP request", icon: "globe" },
      { label: "Connector read", icon: "globe" },
    ],
  },
  {
    title: "Data",
    tone: "data",
    kinds: [
      { label: "Transform", icon: "braces" },
      { label: "Memory", icon: "brain" },
      { label: "Datetime", icon: "datetime" },
      { label: "Filter", icon: "filter" },
      { label: "Merge", icon: "merge" },
      { label: "Variables", icon: "variable" },
    ],
  },
  {
    title: "Logic",
    tone: "logic",
    kinds: [
      { label: "Branch", icon: "branch" },
      { label: "Approval", icon: "approve" },
      { label: "Wait", icon: "clock" },
    ],
  },
];

type Point = readonly [x: number, y: number];
type GraphNode = { title: string; icon: IconName; tone: Tone; shows?: readonly [label: string, value: string]; wide: Point; narrow: Point };

/** The workflow every example on the site runs, laid out as someone would leave it. */
const NODES: readonly GraphNode[] = [
  { title: "Start", icon: "play", tone: "trigger", wide: [28, 131], narrow: [10, 52] },
  { title: "Load team rules", icon: "brain", tone: "data", shows: ["Key", "team_rules"], wide: [282, 92], narrow: [66, 100] },
  { title: "Review change", icon: "sparkles", tone: "ai", shows: ["Model", "Claude Sonnet 5"], wide: [540, 92], narrow: [122, 182] },
  { title: "Post comment", icon: "globe", tone: "integration", shows: ["URL", "https://api.github.com/repos/acme/storefront"], wide: [802, 114], narrow: [178, 264] },
];

const WIDTH = 208;
const tall = (node: GraphNode) => (node.shows ? 72 : 38);

/** The curve the canvas draws from one node's right side to the next one's left. */
function wire(from: GraphNode, to: GraphNode, place: "wide" | "narrow") {
  const [x1, y1] = [from[place][0] + WIDTH, from[place][1] + tall(from) / 2];
  const [x2, y2] = [to[place][0], to[place][1] + tall(to) / 2];
  const reach = x2 >= x1 ? (x2 - x1) / 2 : 6.25 * Math.sqrt(x1 - x2);
  return `M${x1},${y1} C${x1 + reach},${y1} ${x2 - reach},${y2} ${x2},${y2}`;
}

function Node({ node, first }: { node: GraphNode; first: boolean }) {
  const ink = TONE[node.tone].ink;
  const port = "absolute top-1/2 size-3 -translate-y-1/2 rounded-full";
  return (
    <div
      className="builder-node absolute w-52 rounded-lg border border-(--c-border) bg-white shadow-[0_1px_3px_rgb(9_9_11/0.07),0_1px_2px_-1px_rgb(9_9_11/0.07)]"
      style={{ "--wx": `${node.wide[0]}px`, "--wy": `${node.wide[1]}px`, "--nx": `${node.narrow[0]}px`, "--ny": `${node.narrow[1]}px` } as CSSProperties}
    >
      {first ? null : <i className={`${port} -left-1.5`} style={{ background: ink }} />}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
        <span className="truncate font-medium">{node.title}</span>
        <span className="grid size-5 shrink-0 place-items-center rounded-full text-white" style={{ background: ink }}>
          <Icon name={node.icon} className="size-3" />
        </span>
      </div>
      {node.shows ? (
        <div className="flex items-center gap-1.5 px-2.5 pb-2 text-(--c-muted-fg)">
          <span className="shrink-0">{node.shows[0]}:</span>
          <span className="min-w-0 truncate rounded-md border border-(--c-border) px-1.5 py-0.5">{node.shows[1]}</span>
        </div>
      ) : null}
      <i className={`${port} -right-1.5`} style={{ background: ink }} />
    </div>
  );
}

function Wires({ place, className }: { place: "wide" | "narrow"; className: string }) {
  return (
    <svg className={`absolute inset-0 size-full overflow-visible ${className}`}>
      {NODES.slice(1).map((node, i) => (
        <path key={node.title} d={wire(NODES[i], node, place)} fill="none" stroke={TONE[NODES[i].tone].ink} strokeWidth="2" />
      ))}
    </svg>
  );
}

function Canvas() {
  return (
    <div data-cursor="canvas" className="relative min-h-0 flex-1 overflow-hidden bg-(--c-muted) bg-[radial-gradient(circle,#09090b38_0.6px,transparent_0.9px)] bg-size-[16px_16px]">
      <span className="absolute top-2 left-2 grid size-8 place-items-center rounded-lg border border-(--c-input) bg-white text-(--c-muted-fg) @5xl:hidden">
        <Icon name="panel" className="size-4" />
      </span>
      <Wires place="wide" className="hidden @5xl:block" />
      <Wires place="narrow" className="@5xl:hidden" />
      {NODES.map((node, i) => (
        <Node key={node.title} node={node} first={i === 0} />
      ))}
      <div className="absolute bottom-[15px] left-[15px] overflow-hidden rounded-lg border border-(--c-border) bg-white">
        {(["plus", "minus", "fit"] as const).map((icon) => (
          <span key={icon} className="grid size-[26px] place-items-center border-b border-(--c-border) last:border-b-0">
            <Icon name={icon} className="size-3" />
          </span>
        ))}
      </div>
      <svg viewBox="-26 -193 1098 824" className="absolute right-[15px] bottom-[15px] hidden h-[150px] w-[200px] rounded-lg border border-(--c-border) bg-white @5xl:block">
        {NODES.map((node) => (
          <rect key={node.title} x={node.wide[0]} y={node.wide[1]} width={WIDTH} height={tall(node)} rx="8" fill={TONE[node.tone].ink} />
        ))}
      </svg>
    </div>
  );
}

function Palette() {
  return (
    <div className="hidden w-56 shrink-0 flex-col overflow-hidden @5xl:flex">
      <div className="flex items-center gap-1 px-2 pt-2 pb-1">
        <span className="flex h-8 flex-1 items-center gap-2 rounded-lg border border-(--c-input) bg-(--c-muted) px-2 text-(--c-muted-fg)">
          <Icon name="search" className="size-4" />
          Search nodes
        </span>
        <span className="grid size-8 place-items-center text-(--c-muted-fg)">
          <Icon name="panel" className="size-4" />
        </span>
      </div>
      <div className="px-1.5">
        {PALETTE.map(({ title, tone, kinds }) => (
          <div key={title} className="pt-1">
            <p className="flex h-7 items-center justify-between px-1.5 text-xs font-medium text-(--c-muted-fg)">
              {title}
              <Icon name="down" className="size-3.5" />
            </p>
            <div className="space-y-0.5">
              {kinds.map(({ label, icon }) => (
                <p key={label} className="flex h-8 items-center gap-2.5 px-1.5">
                  <span className="grid size-6 place-items-center rounded-md" style={{ background: TONE[tone].wash, color: TONE[tone].ink }}>
                    <Icon name={icon} className="size-3.5" />
                  </span>
                  {label}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Toolbar({ view }: { view: RunView }) {
  const tool = (icon: IconName, className = "") => (
    <span key={icon} className={`size-8 place-items-center text-(--c-fg)/80 ${className}`}>
      <Icon name={icon} className="size-4" />
    </span>
  );
  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-2 p-2">
      <div className="flex min-w-0 items-center gap-1">
        {tool("back", "grid shrink-0")}
        <span className="truncate px-1 font-medium @5xl:px-2">{view.run.workflow}</span>
        {tool("pencil", "hidden @5xl:grid")}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {tool("undo", "hidden opacity-50 @5xl:grid")}
        {tool("redo", "hidden opacity-50 @5xl:grid")}
        <span className="flex items-center gap-1 whitespace-nowrap text-(--c-muted-fg)">
          <Icon name="check" className="size-3.5" />
          <span className="hidden @5xl:inline">Up to date ·</span>
          {view.run.version} published
        </span>
        {(["wand", "bubble", "share"] as const).map((icon) => tool(icon, "hidden @5xl:grid"))}
        {tool("play", "grid")}
        {(["braces", "commit"] as const).map((icon) => tool(icon, icon === "commit" ? "hidden opacity-50 @5xl:grid" : "hidden @5xl:grid"))}
        <span className={`${PRIMARY} opacity-50 max-sm:hidden`}>Publish</span>
      </div>
    </div>
  );
}

function RunPanel({ view }: { view: RunView }) {
  const done = view.status === "Succeeded";
  return (
    <div className="relative shrink-0 border-t border-(--c-border) bg-white">
      <span className="absolute -top-2.5 left-1/2 z-10 grid size-5 -translate-x-1/2 place-items-center rounded-md border border-(--c-border) bg-white">
        <Icon name="foldDown" className="size-2.5" />
      </span>
      <div className="flex h-11 items-center gap-3 border-b border-(--c-border) px-3 text-xs text-(--c-muted-fg)">
        <span className={`rounded-full px-2 py-0.5 leading-4 font-medium ${BADGE[view.status]}`}>{view.status}</span>
        <span className="font-mono">{view.run.id}</span>
        <span className="tabular-nums">{done ? view.total : "Running…"}</span>
        <span className="hidden tabular-nums @5xl:inline">{done ? view.run.cost : "$0.00"}</span>
        <span className="ml-auto px-3 text-[13px] font-medium text-(--c-fg)/80">Open trace</span>
        <span className={`${OUTLINE} hidden! font-normal! @5xl:inline-flex!`}>
          {view.run.id} · {view.run.started.split(", ")[1]}
          <Icon name="down" className="size-4 text-(--c-muted-fg)" />
        </span>
      </div>
      <div className="h-[212px] overflow-hidden px-2 py-2 @5xl:h-[154px]">
        <Trace view={view} panel />
      </div>
    </div>
  );
}

function StepSheet({ step, view }: { step: Step; view: RunView }) {
  const box = useRef<HTMLDivElement>(null);
  const { open, lowered } = view;
  useEffect(() => {
    const quiet = !lowered || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.current?.scrollTo({ top: lowered ? box.current.scrollHeight : 0, behavior: quiet ? "instant" : "smooth" });
  }, [lowered]);
  return (
    <>
      <div data-open={open !== null} className="console-veil absolute inset-0 z-20 bg-[#09090b]/20" />
      <div ref={box} data-cursor="sheet" data-open={open !== null} className="builder-sheet absolute inset-y-0 right-0 z-30 w-full overflow-hidden border-l border-(--c-border) bg-white @5xl:w-[42rem]">
        <div className="relative border-b border-(--c-border) p-4">
          <p className="text-base leading-6 font-medium">Execution step</p>
          <p className="text-(--c-muted-fg)">Recorded details for this run.</p>
          <Icon name="x" className="absolute top-4 right-4 size-4" />
        </div>
        <Details step={step} view={view} bare />
      </div>
    </>
  );
}

/** `step` is the one the story opens. Its sheet is there from the start, off to the side. */
export function Builder({ view, step, paused }: { view: RunView; step: Step; paused: boolean }) {
  return (
    <div data-cursor="app" data-paused={paused} className="console @container relative size-full overflow-hidden bg-white text-left text-[13px] leading-5 text-(--c-fg)">
      <div className="flex size-full flex-col">
        <Toolbar view={view} />
        <div className="flex min-h-0 flex-1">
          <Palette />
          <div className="mx-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-(--c-border) @5xl:ml-0">
            <Canvas />
            <RunPanel view={view} />
          </div>
        </div>
      </div>
      <StepSheet step={step} view={view} />
    </div>
  );
}
