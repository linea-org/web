"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/scene/icon";
import { WORKSPACE, type Bar, type Fields, type Step } from "@/components/scene/runs";
import { CONFIG_HEAD, CONFIG_TAIL, type RunView } from "@/components/scene/story";

/*
 * A picture of a run's page in Linea's console, rebuilt at its real size from values measured in the running app. It has
 * the app's two layouts: wide, with the sidebar and the details beside the trace, and narrow, with the details in a
 * sheet. The `@5xl` classes switch between them on the width of the app, not of the page.
 */

const ICON_BUTTON = "grid size-7 shrink-0 place-items-center rounded-md text-(--c-fg)/80";
const OUTLINE =
  "console-press inline-flex h-8 items-center gap-1.5 rounded-lg border border-(--c-input) px-3 font-medium whitespace-nowrap text-(--c-fg)/85 shadow-(--c-shadow-xs)";
const PRIMARY =
  "console-press inline-flex h-8 items-center rounded-lg border border-(--c-primary) bg-(--c-primary) px-[11.5px] font-medium whitespace-nowrap text-white shadow-(--c-shadow-xs)";

function Kbd({ children, bright = false }: { children: ReactNode; bright?: boolean }) {
  return (
    <kbd
      className={`hidden h-[18px] min-w-[18px] place-items-center rounded px-1 font-sans text-xs leading-4 @5xl:grid ${bright ? "bg-white/20 text-white" : "bg-(--c-key) text-(--c-fg)/85"}`}
    >
      {children}
    </kbd>
  );
}

/* ---------- The sidebar ---------- */

const NAV: readonly { icon: IconName; label: string }[] = [
  { icon: "home", label: "Home" },
  { icon: "apps", label: "Applications" },
  { icon: "workflow", label: "Workflows" },
  { icon: "templates", label: "Templates" },
  { icon: "history", label: "Executions" },
];

const NAV_FOOT: readonly { icon: IconName; label: string }[] = [
  { icon: "members", label: "Members" },
  { icon: "plug", label: "Connections" },
  { icon: "key", label: "Secrets" },
  { icon: "keySquare", label: "API keys" },
  { icon: "models", label: "Models" },
  { icon: "audit", label: "Audit log" },
  { icon: "settings", label: "Settings" },
];

function NavRow({ icon, label, children }: { icon: IconName; label: string; children?: ReactNode }) {
  return (
    <div className="flex h-[30px] items-center gap-2.5 pr-3 pl-3 font-medium text-(--c-side-fg)/85">
      <Icon name={icon} className="size-4 opacity-70" />
      {label}
      {children}
    </div>
  );
}

/** The little faces the console gives workspaces and people. */
function Face({ back, className, children }: { back: string; className: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" className={`shrink-0 ${className}`}>
      <rect width="24" height="24" fill={back} />
      {children}
    </svg>
  );
}

function Sidebar() {
  return (
    <div className="relative hidden w-64 shrink-0 flex-col border-r border-(--c-border) bg-(--c-page) @5xl:flex">
      <div className="flex h-12 items-center pt-1 pr-2 pl-4 text-(--c-side-fg)">
        <Face back="#ff0a5b" className="size-5 rounded-md">
          <circle cx="12" cy="11.6" r="11.6" fill="#ffb238" />
          <path d="M4.6 8.4v.6M13.8 9v.6M7.4 11.8c1 .6 2.4.6 3.6.1" stroke="#1b1205" strokeWidth="1.3" />
        </Face>
        <span className="ml-2 font-medium">{WORKSPACE}</span>
        <Icon name="chevrons" className="ml-auto size-3.5 text-(--c-fg)/80" />
        <Icon name="sidebar" className="mr-2 ml-[19px] size-4 text-(--c-fg)/80" />
      </div>
      <div className="mx-2 flex h-8 items-center rounded-lg bg-(--c-muted) px-[3px] font-medium">
        <span className="flex h-[25px] flex-1 items-center justify-center gap-1.5 rounded-md bg-white shadow-(--c-shadow-tab)">
          <Icon name="grid" className="size-4" />
          Console
        </span>
        <span className="flex h-[25px] flex-1 items-center justify-center gap-1.5 text-(--c-fg)/60">
          <Icon name="wand" className="size-4" />
          Inky
        </span>
      </div>
      <div className="mt-[7px] flex h-[38px] items-center border-y border-(--c-border) pr-4 pl-4 font-medium text-(--c-side-fg)/85">
        <Icon name="search" className="mr-2.5 size-4 opacity-70" />
        Search
        <span className="ml-auto flex gap-1 font-normal">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </div>
      <div className="pt-[3px]">
        {NAV.map((item) => (
          <NavRow key={item.label} {...item}>
            {item.icon === "history" ? (
              <span className="ml-auto grid size-5 place-items-center rounded-md bg-(--c-side-on)">
                <Icon name="down" className="size-3.5 opacity-70" />
              </span>
            ) : null}
          </NavRow>
        ))}
        <div className="mt-[1px] mr-1 ml-[19px] border-l border-(--c-border) pl-[9px] text-(--c-side-fg)">
          <div className="flex h-8 items-center rounded-md bg-(--c-border) px-2 font-medium">History</div>
          <div className="mt-0.5 flex h-8 items-center px-2">Approvals</div>
        </div>
      </div>
      <div className="mt-auto border-t border-(--c-border) pt-[3px] pb-[3px]">
        {NAV_FOOT.map((item) => (
          <NavRow key={item.label} {...item} />
        ))}
      </div>
      <div className="flex h-12 items-center border-t border-(--c-border) pr-[7px] pl-[17px]">
        <Face back="#0a0a0a" className="size-6 rounded-md">
          <circle cx="14" cy="14.5" r="13" fill="#ff0a5b" />
          <path d="M6.5 7.8v.5M11.5 6.3v.5M8.3 9.8c.8.4 1.8.2 2.6-.3" stroke="#fff" strokeWidth="1.1" />
        </Face>
        <span className="ml-2 font-medium">Maya Chen</span>
        <Icon name="more" className="ml-[11px] size-3 text-(--c-muted-fg)" />
        <span className="ml-auto flex text-(--c-fg)/80">
          <Icon name="bell" className="mx-[9px] size-4" />
          <span className="relative">
            <Icon name="megaphone" className="mx-[9px] size-4" />
            <span className="absolute -top-2.5 right-0 grid size-3.5 place-items-center rounded-full bg-(--c-primary) text-[10px] leading-3 font-medium text-white">2</span>
          </span>
          <Icon name="help" className="mx-[9px] size-4" />
        </span>
      </div>
    </div>
  );
}

/* ---------- The trace ---------- */

const TONE = {
  trigger: { ink: "#9f9fa9", wash: "#f1f1f3" },
  data: { ink: "#00c950", wash: "#e5f8e7" },
  ai: { ink: "#4f39f6", wash: "#4e3bf51a" },
  integration: { ink: "#00a6f4", wash: "#e2f3ff" },
  logic: { ink: "#ff6900", wash: "#ffece0" },
} as const;

const stripes = (ink: string) => `repeating-linear-gradient(135deg, ${ink} 0 1.5px, transparent 1.5px 5px)`;

/** What the console shows when the pointer rests on a step. */
function RestCard({ step }: { step: Step }) {
  const returned = typeof step.output.text === "string" ? step.output.text : JSON.stringify(step.output);
  return (
    <span className="console-pop absolute top-[30px] left-12 z-30 hidden w-96 rounded-lg border border-(--c-input) bg-white p-3 text-xs leading-4 shadow-(--c-shadow-pop) @5xl:block">
      <span className="flex items-baseline gap-2">
        <span className="text-[13px] leading-5 font-medium">{step.title}</span>
        {step.type ? <span className="font-mono text-(--c-muted-fg)">{step.type}</span> : null}
      </span>
      <span className="mt-1.5 block text-(--c-muted-fg) tabular-nums">
        Succeeded · took {step.duration} · {step.facts.split(" · ")[1]}
        {step.id === "replay" ? " · waited 39.1s after the previous step" : ""}
      </span>
      <span className="mt-1.5 line-clamp-2">
        <span className="text-(--c-muted-fg)">Received </span>
        {JSON.stringify(step.input)}
      </span>
      <span className="mt-1.5 line-clamp-2">
        <span className="text-(--c-muted-fg)">Returned </span>
        {returned}
      </span>
    </span>
  );
}

function TraceRow({ bar: { step, left, width }, view }: { bar: Bar; view: RunView }) {
  const { fold, open } = view;
  const tone = TONE[step.tone];
  const replay = step.id === "replay";
  const running = !view.settled && step === view.bars.at(-1)?.step;
  const waited = step.tone === "logic";
  const split = open !== null;

  return (
    <div
      data-cursor={step.id}
      data-pressed={view.press === step.id}
      className={`console-row relative h-11 rounded-md px-2 pt-1.5 @5xl:flex @5xl:h-7 @5xl:items-center @5xl:rounded-none @5xl:pt-0 ${open?.id === step.id ? "bg-(--c-row)" : view.resting === step.id ? "@5xl:bg-(--c-muted)" : ""}`}
    >
      {view.resting === step.id ? <RestCard step={step} /> : null}
      <div className={`flex items-center gap-2 @5xl:shrink-0 ${split ? "@5xl:w-[242.4px]" : "@5xl:w-[320px]"} ${replay ? "pl-9" : view.replayed ? "pl-5" : ""}`}>
        {replay ? <i className="absolute inset-y-0 left-[15px] w-px bg-(--c-border)" /> : null}
        {view.replayed && step.id === "review" ? <Icon name="down" className="absolute left-[9px] size-3.5 text-(--c-muted-fg)" /> : null}
        <span className="grid size-5 shrink-0 place-items-center rounded-md" style={{ color: tone.ink, background: tone.wash }}>
          <Icon name={step.icon} className="size-2.5" />
        </span>
        <span className="truncate">{step.title}</span>
        {step.type ? <span className={`truncate pt-[3px] text-xs leading-4 text-(--c-muted-fg) ${split ? "@5xl:hidden" : ""}`}>{step.type}</span> : null}
        <span className="ml-auto font-mono text-xs leading-4 text-(--c-muted-fg)">{running && view.draw ? "…" : step.duration}</span>
      </div>
      <div className="relative mt-1.5 h-1.5 rounded-full bg-(--c-muted)/70 @5xl:mt-0 @5xl:mr-1 @5xl:ml-3 @5xl:h-3 @5xl:flex-1 @5xl:rounded-none @5xl:bg-transparent">
        {fold ? <i className="absolute inset-y-0 @5xl:hidden" style={{ left: `${fold.from}%`, width: `${fold.to - fold.from}%`, background: stripes("#9f9fa9b3") }} /> : null}
        <i
          data-drawing={running && Boolean(view.draw)}
          className={`console-bar absolute inset-y-0 min-w-[3px] rounded-[2px] ${waited ? "border" : ""}`}
          style={
            {
              left: `${left}%`,
              width: `${width}%`,
              background: waited ? `${stripes("#ff690080")}, #ff690026` : tone.ink,
              borderColor: waited ? "#ff690099" : undefined,
              "--draw": `${view.draw}ms`,
            } as CSSProperties
          }
        />
      </div>
    </div>
  );
}

function Overview({ view: { bars, fold, settled, draw, run } }: { view: RunView }) {
  const lanes = Math.max(bars.length, run.version === "v3" ? 4 : 0);
  const pitch = Math.min(9, 38 / lanes);
  const top = 24 - (pitch * lanes) / 2 + (pitch - 5) / 2;
  return (
    <div className="relative h-9 rounded-md border border-(--c-border) bg-(--c-muted) @5xl:h-12">
      <svg viewBox="0 0 1000 48" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {fold ? <rect x={fold.from * 10} width={(fold.to - fold.from) * 10} height="48" fill="#d4d4d8" fillOpacity=".5" /> : null}
        {bars.map(({ step, left, width }, lane) => (
          <rect
            key={step.id}
            data-drawing={!settled && Boolean(draw) && lane === bars.length - 1}
            className="console-bar [transform-box:fill-box]"
            style={{ "--draw": `${draw}ms` } as CSSProperties}
            x={left * 10}
            y={top + lane * pitch}
            width={Math.max(width * 10, 3.34)}
            height="5"
            fill={TONE[step.tone].ink}
            fillOpacity={step.tone === "logic" ? 0.45 : 1}
          />
        ))}
      </svg>
      <i className="absolute top-1/2 -left-[3px] h-5 w-1.5 -translate-y-1/2 rounded-full border border-[#9f9fa9] bg-white" />
      <i className="absolute top-1/2 -right-[3px] h-5 w-1.5 -translate-y-1/2 rounded-full border border-[#9f9fa9] bg-white" />
    </div>
  );
}

function Ticks({ ticks, className }: { ticks: RunView["axis"]["few"]; className: string }) {
  return (
    <div className={`relative h-3 font-mono text-[10px] leading-3 ${className}`}>
      {ticks.map(([label, at]) => (
        <span key={label} className={`absolute ${at ? "-translate-x-1/2" : ""}`} style={{ left: `${at}%` }}>
          {label}
        </span>
      ))}
    </div>
  );
}

function Trace({ view }: { view: RunView }) {
  const { bars, fold, axis, open } = view;
  const split = open !== null;
  const place = fold ? { left: `${fold.from}%`, width: `${fold.to - fold.from}%` } : undefined;

  return (
    <div className="min-w-0 flex-1">
      <div className="border-b border-(--c-border) px-2 pt-2.5 text-xs leading-4 text-(--c-muted-fg) @5xl:h-[89px] @5xl:pt-2 @5xl:pr-3">
        <div className="@5xl:flex">
          <div className={`flex justify-between @5xl:block @5xl:shrink-0 @5xl:pt-[7px] ${split ? "@5xl:w-[258.4px]" : "@5xl:w-[336px]"}`}>
            <span className="text-(--c-fg)">
              {view.replayed ? "With replays" : "Whole run"} <span className="font-mono text-(--c-muted-fg)">{view.settled || !view.draw ? view.total : "…"}</span>
            </span>
            <span className="@5xl:mt-0.5 @5xl:block">Drag to zoom</span>
          </div>
          <div className="mt-2.5 @5xl:mt-0 @5xl:flex-1">
            <Overview view={view} />
          </div>
        </div>
        <div className="mt-2.5 pb-1 @5xl:flex @5xl:pb-0">
          <span className={`hidden @5xl:block @5xl:shrink-0 @5xl:pt-0.5 ${split ? "@5xl:w-[254.4px]" : "@5xl:w-[332px]"}`}>Step</span>
          <div className="relative @5xl:flex-1 @5xl:pt-2">
            <Ticks ticks={axis.few} className={split ? "" : "@5xl:hidden"} />
            <Ticks ticks={axis.many} className={split ? "hidden" : "hidden @5xl:block"} />
            {fold ? (
              <span className="absolute -bottom-1 grid h-[18px] place-items-center rounded-t bg-(--c-muted) font-mono text-[10px] leading-3 text-(--c-fg)/80 @5xl:bottom-0" style={place}>
                {fold.label}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <div className="relative @5xl:py-1">
        <div className={`absolute inset-y-0 right-3 hidden @5xl:block ${split ? "left-[262.4px]" : "left-[340px]"}`}>
          {(split ? axis.few : axis.many).map(([label, at]) => (
            <i key={label} className="absolute inset-y-0 w-px bg-(--c-border)/60" style={{ left: `${at}%` }} />
          ))}
          {fold ? <i className="absolute inset-y-0 border-x border-dashed border-[#9f9fa9]/50 bg-(--c-muted)/40" style={place} /> : null}
        </div>
        {bars.map((bar) => (
          <TraceRow key={bar.step.id} bar={bar} view={view} />
        ))}
      </div>
      {view.awaiting ? (
        <div className="p-4 pt-9 @5xl:pt-7">
          <p className="text-(--c-muted-fg)">Waiting for the replay step to be recorded…</p>
          <span className={`${OUTLINE} mt-3`}>Clear step selection</span>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- The step's details ---------- */

/** A value with its first letters highlighted. */
function Marked({ text, letters }: { text: string; letters: number }) {
  return (
    <>
      <i data-cursor="mark-start" className="-mr-px inline-block h-5 w-px align-top" />
      <span className={letters ? "@max-5xl:bg-[#b4d5fe]" : ""}>{text.slice(0, letters)}</span>
      {text.slice(letters)}
      <i data-cursor="mark-end" className="-ml-px inline-block h-5 w-px align-top" />
    </>
  );
}

function DataCard({ title, value = {}, view, folded }: { title: "Input" | "Sent to the model" | "References" | "Output"; value?: Fields; view: RunView; folded?: "always" | "narrow" }) {
  const keys = Object.entries(value);
  const [chevron, body] = folded === "always" ? ["", "hidden"] : folded ? ["@5xl:rotate-180", "@max-5xl:hidden"] : ["rotate-180", ""];
  const longest = Math.max(0, ...keys.map(([key]) => key.length));
  const column = longest > 15 ? "w-[196px]" : longest > 10 ? "w-[126px]" : "w-[120px]";
  return (
    <div className="rounded-xl bg-white shadow-[0_0_0_1px_var(--c-border)]">
      <div className="flex h-11 items-center px-4">
        <span className="mr-auto font-medium">{title}</span>
        <span className="flex h-7 items-center rounded-md bg-(--c-muted) p-0.5 text-xs leading-4 font-medium">
          <span className="grid h-6 place-items-center rounded-md border border-(--c-input) px-[9.5px] shadow-(--c-shadow-xs)">Formatted</span>
          <span className="px-[11.5px] text-(--c-fg)/80">JSON</span>
        </span>
        <span className="ml-3 grid size-7 place-items-center text-(--c-fg)/80">
          <Icon name="copy" className="size-3.5" />
        </span>
        <span
          data-cursor={title === "Input" ? "input-fold" : undefined}
          data-pressed={title === "Input" && view.press === "input-fold"}
          className="console-press ml-1 grid size-7 place-items-center rounded-md bg-(--c-muted)"
        >
          <Icon name="down" className={`size-3.5 ${chevron}`} />
        </span>
      </div>
      <div className={`border-t border-(--c-border) ${body}`}>
        <div className="flex h-10 items-center border-b border-(--c-border)/60 px-4 text-xs text-(--c-muted-fg)">
          <span className={column}>Item</span>
          <span>Value</span>
        </div>
        {keys.map(([key, item]) => (
          <div key={key} className="flex border-b border-(--c-border)/60 px-4 last:border-b-0">
            <span className={`shrink-0 pt-[7.5px] pb-[8.5px] font-mono leading-5 text-(--c-muted-fg) ${column}`}>{key}</span>
            {typeof item === "string" ? (
              <span className="min-w-0 py-[9.5px] break-words whitespace-pre-wrap">
                {view.mark?.in === title && view.mark.key === key ? <Marked text={item} letters={view.mark.letters} /> : item}
              </span>
            ) : (
              <span className="min-w-0 py-2 font-mono break-words whitespace-pre-wrap">{JSON.stringify(item, null, 2)}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Editor({ words, selected, sending, pressed }: NonNullable<RunView["editor"]> & { pressed: boolean }) {
  return (
    <div className="w-full">
      <p className="mb-2 font-medium text-(--c-muted-fg)">Config override — edit and re-run this step against the same input</p>
      <div className="rounded-lg border border-(--c-input) bg-(--c-muted) px-3 py-[8px] font-mono leading-5 whitespace-pre-wrap">
        {CONFIG_HEAD}
        <i data-cursor="prompt-start" className="-mr-px inline-block h-5 w-px align-top" />
        <span className={selected ? "bg-[#b4d5fe]" : ""}>{words}</span>
        <i data-cursor="prompt-end" className="-ml-px inline-block h-5 w-px align-top" />
        {sending ? null : <i className="console-caret" />}
        {CONFIG_TAIL}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span data-cursor="run-button" data-pressed={pressed} className={`${PRIMARY} ${sending ? "opacity-60" : ""}`}>
          {sending ? "Replaying…" : "Run replay"}
        </span>
        <span className={`flex h-8 items-center px-3 font-medium text-(--c-fg)/80 ${sending ? "opacity-60" : ""}`}>Cancel</span>
      </div>
    </div>
  );
}

function Details({ step, view }: { step: Step; view: RunView }) {
  const at = view.bars.findIndex((bar) => bar.step.id === step.id);
  const replay = step.id === "replay";
  // On the first screen the replay button belongs to the one step the story replays.
  const replayable = replay ? false : view.run.version === "v3" ? step.id === "review" : true;

  return (
    <div className="p-4 @5xl:py-2 @5xl:pr-1">
      {replay ? <span className="mb-4 flex h-8 w-fit items-center px-3 font-medium text-(--c-fg)/80">View original step</span> : null}
      <div className="flex flex-wrap items-center gap-3 @xl:flex-nowrap @5xl:flex-wrap">
        <div className="w-full min-w-0 @xl:w-auto">
          <p className="truncate font-medium">{step.title}</p>
          <p className="truncate text-(--c-muted-fg)">{step.detail}</p>
        </div>
        <span className="rounded-full bg-(--c-muted) px-[9px] py-0.5 text-xs leading-4 font-medium">Succeeded</span>
        <div className="ml-auto flex items-center">
          <span className="mr-1 text-xs leading-4 whitespace-nowrap text-(--c-muted-fg)">
            {at + 1} of {view.bars.length}
          </span>
          {(["up", "down", "link", "x"] as const).map((icon) => (
            <span key={icon} className={`${ICON_BUTTON} ${(icon === "up" && at <= 0) || (icon === "down" && at === view.bars.length - 1) ? "opacity-50" : ""}`}>
              <Icon name={icon} className="size-3.5" />
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {view.editor ? (
          <Editor {...view.editor} pressed={view.press === "run-button"} />
        ) : replayable ? (
          <span data-cursor="replay-button" data-pressed={view.press === "replay-button"} className={OUTLINE}>
            Replay
            <Kbd>R</Kbd>
          </span>
        ) : null}
        <span className={OUTLINE}>
          Add to regression suite
          <Kbd>T</Kbd>
        </span>
      </div>

      <p className="mt-4 text-(--c-muted-fg) tabular-nums">{step.facts}</p>
      <div className="mt-4 flex h-8 w-fit items-center rounded-lg bg-(--c-muted) px-[3px] font-medium">
        <span className="flex h-[25px] items-center rounded-md bg-white px-[8.5px] shadow-(--c-shadow-tab)">Details</span>
        <span className="px-[8.5px] text-(--c-fg)/60">Raw data</span>
      </div>
      <div className="mt-4 space-y-4">
        <DataCard title="Input" value={step.input} view={view} folded={view.folded ? "narrow" : undefined} />
        {step.references ? (
          <>
            {/* What the model was sent, closed: its text is the two cards around it. */}
            <DataCard title="Sent to the model" view={view} folded="always" />
            <DataCard title="References" value={step.references} view={view} />
          </>
        ) : null}
        <DataCard title="Output" value={step.output} view={view} />
      </div>
    </div>
  );
}

/* ---------- The page ---------- */

const BADGE = {
  Running: "bg-[#006ba826] text-[#0069a8]",
  Paused: "bg-[#bb4d0026] text-[#973c00]",
  Succeeded: "bg-[#00652f26] text-[#016630]",
} as const;

export function Console({ view, paused }: { view: RunView; /** The demo is not playing, so its bars hold still. */ paused: boolean }) {
  const { run, status, bars, open } = view;
  const page = useRef<HTMLDivElement>(null);
  const trace = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const done = status === "Succeeded";
  const begun = bars.length > 0;

  // The sheet keeps its last step while it slides away.
  const [last, setLast] = useState<Step | null>(open);
  if (open && open !== last) setLast(open);

  // Wide, the page moves down until an open step is at its top. Narrow, it stays at its end, where the trace is.
  useEffect(() => {
    const box = page.current;
    if (!box) return;
    const narrow = box.clientWidth < 1024 * 0.7;
    const top = narrow ? (begun ? box.scrollHeight : 0) : view.lowered ? (trace.current?.offsetTop ?? 0) : 0;
    const quiet = !begun || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top, behavior: quiet ? "instant" : "smooth" });
  }, [view.lowered, view.waitingOn, view.resumed, view.fold, open, bars.length, begun, done]);

  // A step's details open at their top, and follow their output when the input folds away.
  useEffect(() => {
    const box = sheet.current;
    if (view.folded && page.current && page.current.clientWidth > 1024 * 0.7) return;
    const quiet = !view.folded || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box?.scrollTo({ top: view.folded ? box.scrollHeight : 0, behavior: quiet ? "instant" : "smooth" });
  }, [view.folded, open]);

  const facts = [
    "Triggered by webhook",
    `${run.version} · Production`,
    ...(done ? [run.ran, run.cost, run.tokens] : status === "Paused" ? [view.total, "<$0.01", run.tokens] : ["Running…", bars.length > 3 ? "<$0.01" : "$0.00"]),
    run.started,
    run.queued,
  ];

  return (
    <div data-cursor="app" data-paused={paused} className="console @container relative size-full overflow-hidden bg-(--c-page) text-left text-[13px] leading-5 text-(--c-fg)">
      <div className="flex size-full">
        <Sidebar />
        <div ref={page} className="console-main min-w-0 flex-1 overflow-hidden px-4 @5xl:relative">
          <div className="flex h-[52px] items-center text-sm leading-[22px]">
            <Icon name="sidebar" className="mr-4 ml-2 size-4 text-(--c-fg)/80 @5xl:hidden" />
            <span className="truncate text-(--c-muted-fg)">Executions</span>
            <Icon name="right" className="mx-1.5 size-3.5 shrink-0 text-(--c-muted-fg) @5xl:mx-2.5" />
            <span className="truncate">{run.workflow}</span>
            <span className="ml-auto flex shrink-0 gap-2 pl-2 text-[13px] leading-5">
              {done ? null : <span className={`${OUTLINE} h-7! px-[11px]!`}>Stop run</span>}
              <span className={`${PRIMARY} h-7! px-3!`}>
                Ask Inky
                <span className="ml-1.5 hidden @5xl:inline">about this run</span>
                <span className="ml-1.5 hidden @5xl:block">
                  <Kbd bright>I</Kbd>
                </span>
              </span>
            </span>
          </div>

          <div className="-mt-1 flex flex-wrap items-center gap-x-3 text-(--c-muted-fg) @max-5xl:gap-y-0">
            <span className="flex items-center">
              <span className={`mr-1 rounded-full px-[9px] py-0.5 text-xs leading-4 font-medium ${BADGE[status]}`}>{status}</span>
              <span className="flex h-6 items-center gap-1.5 px-[11px] font-mono text-xs leading-4 font-medium">
                {run.id}
                <Icon name="copy" className="size-3.5" />
              </span>
            </span>
            {facts.map((fact) => (
              <span key={fact} className="flex h-6 items-center gap-3 tabular-nums">
                <i className="h-3 w-px bg-(--c-border)" />
                {fact}
              </span>
            ))}
          </div>

          <div className={status === "Paused" ? "" : "pt-3"}>
            {done ? (
              <p className="leading-5 font-medium">Completed without a recorded result.</p>
            ) : status === "Running" ? (
              <>
                <p className="leading-5 font-medium">In progress.</p>
                <p className="text-(--c-muted-fg)">This page updates while the run works.</p>
              </>
            ) : null}
            <div className="mt-3 border-t border-(--c-border) pt-3">
              <p className="text-xs leading-4 text-(--c-muted-fg)">Request</p>
              <p className="mt-1 rounded-lg bg-(--c-muted) px-3 py-2 break-words whitespace-pre-wrap">{JSON.stringify(run.request, null, 2)}</p>
            </div>
          </div>

          <div className="mt-3 flex h-8 items-center">
            <p className="mr-2 font-medium whitespace-nowrap @5xl:mr-auto">
              Trace{" "}
              <span className="font-normal text-(--c-muted-fg) tabular-nums">
                · {bars.length} {bars.length === 1 ? "step" : "steps"}
              </span>
            </p>
            {view.fold ? (
              <span className="mr-4 hidden items-center gap-2 text-(--c-muted-fg) @5xl:flex">
                <span className="flex h-5 w-[30px] justify-end rounded-full bg-(--c-primary) p-0.5">
                  <i className="size-4 rounded-full bg-white" />
                </span>
                Fold long waits
              </span>
            ) : null}
            <span className="flex h-8 flex-1 items-center truncate rounded-lg border border-(--c-input) bg-(--c-muted) px-3 text-sm text-(--c-muted-fg) @5xl:w-56 @5xl:flex-none @5xl:text-[13px]">
              Search steps or errors
            </span>
            <span className="ml-2 flex h-8 items-center gap-1.5 rounded-lg border border-(--c-input) bg-(--c-muted) px-3 pr-2.5">
              All
              <Icon name="down" className="size-4 text-(--c-muted-fg)" />
            </span>
          </div>

          {view.waitingOn ? (
            <div className="mt-3">
              <p>
                <span className="font-medium">Waiting for a decision.</span> <span className="text-(--c-muted-fg)">An action needs review before the run can continue.</span>
              </p>
              <div className="mt-4 flex flex-wrap justify-between gap-y-1">
                <p>
                  Paused at Approval · <span className="font-mono">ask_sam</span>
                </p>
                <p className="text-(--c-muted-fg)">Waiting on {view.waitingOn} to decide.</p>
              </div>
            </div>
          ) : null}
          {view.resumed ? <p className="mt-3 text-(--c-muted-fg)">Resumed {view.resumed}</p> : null}

          <div ref={trace} className={`mt-3 flex items-start @5xl:gap-4 ${view.waitingOn || view.resumed ? "mt-4!" : ""} ${open || view.awaiting ? "@5xl:min-h-[820px]" : ""}`}>
            <Trace view={view} />
            {/* Wide: beside the trace. Narrow: a sheet over the page. */}
            <div data-open={open !== null} className="console-veil absolute inset-0 z-10 bg-[#0a0a0a]/20 @5xl:hidden" />
            <div
              ref={sheet}
              data-open={open !== null}
              className={`console-sheet absolute inset-x-0 bottom-0 z-20 h-[88%] overflow-hidden rounded-t-xl border-t border-(--c-border) bg-white shadow-(--c-shadow-pop) @5xl:relative @5xl:bottom-auto @5xl:h-auto @5xl:max-h-[816px] @5xl:w-[480px] @5xl:shrink-0 @5xl:rounded-none @5xl:border-t-0 @5xl:border-l @5xl:bg-transparent @5xl:shadow-none ${open ? "" : "@5xl:hidden"}`}
            >
              {last ? <Details step={open ?? last} view={view} /> : null}
            </div>
          </div>
          <div className="h-4 shrink-0" />
        </div>
      </div>
    </div>
  );
}
