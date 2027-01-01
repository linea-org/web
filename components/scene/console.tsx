"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/scene/icon";
import {
  CONFIG_HEAD,
  CONFIG_TAIL,
  FIXED_PROMPT,
  PROMPT,
  RUN,
  RUN_MS,
  STEPS,
  configWith,
  replayStep,
  type Step,
  type StepId,
  type Story,
  type Value,
} from "@/components/scene/story";
import type { useStory } from "@/components/scene/use-story";
import { MESSAGE, ORIGINAL_REPLY } from "@/lib/replay-demo";

/*
 * Linea's console, rebuilt at its real size from values measured in the running app. It has the app's two layouts:
 * wide, with the sidebar and the details beside the trace, and narrow, with the details in a sheet. The `@5xl`
 * classes switch between them on the width of the app, not of the page.
 */

const ICON_BUTTON = "console-press console-quiet relative grid size-7 shrink-0 after:absolute after:-inset-1 place-items-center rounded-md text-(--c-fg)/80 disabled:opacity-50";
const OUTLINE =
  "console-press console-quiet inline-flex h-8 items-center gap-1.5 rounded-lg border border-(--c-input) px-3 font-medium whitespace-nowrap text-(--c-fg)/85 shadow-(--c-shadow-xs)";
const PRIMARY =
  "console-press console-primary inline-flex h-8 items-center rounded-lg border border-(--c-primary) bg-(--c-primary) px-[11.5px] font-medium whitespace-nowrap text-white shadow-(--c-shadow-xs) disabled:opacity-60";

function Kbd({ children, bright = false }: { children: ReactNode; bright?: boolean }) {
  return (
    <kbd
      aria-hidden
      className={`hidden h-[18px] min-w-[18px] place-items-center rounded px-1 font-sans text-xs leading-4 @5xl:grid ${bright ? "bg-white/20 text-white" : "bg-(--c-key) text-(--c-fg)/85"}`}
    >
      {children}
    </kbd>
  );
}

/* ---------- The sidebar: a picture of it. Its links go nowhere here, so they are not links. ---------- */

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
    <div aria-hidden className="relative hidden w-64 shrink-0 flex-col border-r border-(--c-border) bg-(--c-page) @5xl:flex">
      <div className="flex h-12 items-center pt-1 pr-2 pl-4 text-(--c-side-fg)">
        <Face back="#ff0a5b" className="size-5 rounded-md">
          <circle cx="12" cy="11.6" r="11.6" fill="#ffb238" />
          <path d="M4.6 8.4v.6M13.8 9v.6M7.4 11.8c1 .6 2.4.6 3.6.1" stroke="#1b1205" strokeWidth="1.3" />
        </Face>
        <span className="ml-2 font-medium">{RUN.workspace}</span>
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
        <span className="ml-2 font-medium">{RUN.person}</span>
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
} as const;

type Row = { step: Step; left: number; width: number };
type Axis = { ticks: readonly (readonly [string, number])[]; dense: readonly (readonly [string, number])[] };

const share = (ms: number) => (ms / RUN_MS) * 100;

/** Where the wait between the run and the replay starts and ends, once it is folded. */
const FOLD = { from: 52.763, to: 61.02 };
const WITH_REPLAY = FOLD.from / RUN_MS;

const AXIS: Axis = {
  ticks: [0, 0.5, 1, 1.5].map((s) => [s ? `${s.toFixed(1)}s` : "0s", share(s * 1000)] as const),
  dense: Array.from({ length: 10 }, (_, i) => [i ? `${(i / 5).toFixed(1)}s` : "0s", share(i * 200)] as const),
};
const AXIS_REPLAY: Axis = {
  ticks: [["0s", 0], ["1s", 1000 * WITH_REPLAY], ["42s", FOLD.to + 1000 * WITH_REPLAY]],
  dense: [["0s", 0], ["0.5s", 500 * WITH_REPLAY], ["1.0s", 1000 * WITH_REPLAY], ["1.5s", 1500 * WITH_REPLAY], ["41.5s", FOLD.to + 500 * WITH_REPLAY], ["42.0s", FOLD.to + 1000 * WITH_REPLAY]],
};

function rowsOf(story: Story): Row[] {
  const done = story.replay === "done";
  const scale = done ? WITH_REPLAY : 100 / RUN_MS;
  const rows = STEPS.filter((step) => story.steps[step.id as Exclude<StepId, "replay">] !== "idle").map((step) => ({
    step,
    left: step.from * scale,
    width: (step.to - step.from) * scale,
  }));
  if (done) rows.splice(3, 0, { step: replayStep(story.replayOutput), left: FOLD.to, width: 1400 * scale });
  return rows;
}

function text(value: Value) {
  return typeof value === "string" ? value : JSON.stringify(value);
}

/** What the console shows when the pointer rests on a step. */
function HoverCard({ step }: { step: Step }) {
  const received = JSON.stringify(step.input);
  const returned = step.output.text ?? JSON.stringify(step.output);
  return (
    <span
      aria-hidden
      className="console-card absolute top-[34px] left-12 z-30 hidden w-96 rounded-lg border border-(--c-input) bg-white p-3 text-left text-xs leading-4 shadow-(--c-shadow-pop) @5xl:block"
    >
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
        {received}
      </span>
      <span className="mt-1.5 line-clamp-2">
        <span className="text-(--c-muted-fg)">Returned </span>
        {text(returned)}
      </span>
    </span>
  );
}

function TraceRow({
  row: { step, left, width },
  state,
  current,
  pressed,
  nested,
  split,
  onOpen,
}: {
  row: Row;
  state: "running" | "done";
  current: boolean;
  pressed: boolean;
  /** The trace has a replay in it, which the console shows as a tree. */
  nested: boolean;
  split: boolean;
  onOpen: () => void;
}) {
  const replay = step.id === "replay";
  const tone = TONE[step.tone];
  const bar = {
    left: `${left}%`,
    width: `${width}%`,
    background: tone.ink,
    "--draw": `${step.draw}ms`,
  } as CSSProperties;

  return (
    <div className="console-line relative">
      <button
        type="button"
        data-cursor={step.id}
        data-state={state}
        data-pressed={pressed}
        aria-current={current}
        aria-label={`${step.title}${step.type ? `, ${step.type}` : ""}, ${state === "done" ? step.duration : "running"}`}
        onClick={onOpen}
        className={`console-row relative block h-11 w-full rounded-md px-2 pt-1.5 text-left @5xl:flex @5xl:h-7 @5xl:items-center @5xl:rounded-none @5xl:pt-0 ${current ? "bg-(--c-row)" : ""}`}
      >
        <span
          className={`flex items-center gap-2 @5xl:shrink-0 ${split ? "@5xl:w-[242.4px]" : "@5xl:w-[320px]"} ${replay ? "pl-9" : nested ? "pl-5" : ""}`}
        >
          {replay ? <span aria-hidden className="absolute inset-y-0 left-[15px] w-px bg-(--c-border)" /> : null}
          {nested && step.id === "draft" ? <Icon name="down" className="absolute left-[9px] size-3.5 text-(--c-muted-fg)" /> : null}
          <span className="grid size-5 shrink-0 place-items-center rounded-md" style={{ color: tone.ink, background: tone.wash }}>
            <Icon name={step.icon} className="size-2.5" />
          </span>
          <span className="truncate">{step.title}</span>
          {step.type ? (
            <span className={`truncate pt-[3px] text-xs leading-4 text-(--c-muted-fg) ${split ? "@5xl:hidden" : ""}`}>{step.type}</span>
          ) : null}
          <span className="ml-auto font-mono text-xs leading-4 text-(--c-muted-fg)">{state === "done" ? step.duration : "…"}</span>
        </span>
        <span className="relative mt-1.5 block h-1.5 rounded-full bg-(--c-muted)/70 @5xl:mt-0 @5xl:mr-1 @5xl:ml-3 @5xl:h-3 @5xl:flex-1 @5xl:rounded-none @5xl:bg-transparent">
          <span className="console-bar absolute inset-y-0 min-w-[3px] rounded-[2px]" style={bar} />
        </span>
      </button>
      {state === "done" ? <HoverCard step={step} /> : null}
    </div>
  );
}

function Overview({ rows, running, lanes, folded }: { rows: Row[]; running: StepId | null; lanes: number; folded: boolean }) {
  const pitch = Math.min(9, 38 / lanes);
  const top = 24 - (pitch * lanes) / 2 + (pitch - 5) / 2;
  return (
    <span className="relative block h-9 rounded-md border border-(--c-border) bg-(--c-muted) @5xl:h-12">
      <svg viewBox="0 0 1000 48" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {folded ? <rect x={FOLD.from * 10} width={(FOLD.to - FOLD.from) * 10} height="48" fill="#d4d4d8" fillOpacity=".5" /> : null}
        {rows.map(({ step, left, width }, lane) => (
          <rect key={step.id} className={step.id === running ? "console-bar [transform-box:fill-box]" : ""} style={{ "--draw": `${step.draw}ms` } as CSSProperties} x={left * 10} y={top + lane * pitch} width={Math.max(width * 10, 3.34)} height="5" fill={TONE[step.tone].ink} />
        ))}
      </svg>
      <i className="absolute top-1/2 -left-[3px] h-5 w-1.5 -translate-y-1/2 rounded-full border border-[#9f9fa9] bg-white" />
      <i className="absolute top-1/2 -right-[3px] h-5 w-1.5 -translate-y-1/2 rounded-full border border-[#9f9fa9] bg-white" />
    </span>
  );
}

function Ticks({ axis, className }: { axis: Axis["ticks"]; className: string }) {
  return (
    <span className={`relative block h-3 font-mono text-[10px] leading-3 ${className}`}>
      {axis.map(([label, at], i) => (
        <span key={label} className={`absolute ${i ? "-translate-x-1/2" : ""}`} style={{ left: `${at}%` }}>
          {label}
        </span>
      ))}
    </span>
  );
}

function Trace({
  story,
  open,
  onOpen,
  onClear,
}: {
  story: Story;
  open: StepId | null;
  onOpen: (id: StepId) => void;
  onClear: () => void;
}) {
  const rows = rowsOf(story);
  const finished = story.steps.send === "done";
  const nested = story.replay === "done";
  const split = open !== null;
  const axis = nested ? AXIS_REPLAY : AXIS;
  const column = split ? "@5xl:w-[258.4px]" : "@5xl:w-[336px]";
  const grid = split ? axis.ticks : axis.dense;

  return (
    <div className="min-w-0 flex-1">
      <div aria-hidden className="sticky top-0 z-10 border-b border-(--c-border) bg-(--c-page) px-2 pt-2.5 text-xs leading-4 text-(--c-muted-fg) @5xl:h-[89px] @5xl:pt-2 @5xl:pr-3">
        <div className="@5xl:flex">
          <div className={`flex justify-between @5xl:block @5xl:shrink-0 @5xl:pt-[7px] ${column}`}>
            <span className="text-(--c-fg)">
              {nested ? "With replays" : "Whole run"}{" "}
              <span className="font-mono text-(--c-muted-fg)">{nested ? "42.4s" : finished ? "1.9s" : "…"}</span>
            </span>
            <span className="@5xl:mt-0.5 @5xl:block">Drag to zoom</span>
          </div>
          <div className="mt-2.5 @5xl:mt-0 @5xl:flex-1">
            <Overview rows={rows} running={finished ? null : (rows.at(-1)?.step.id ?? null)} lanes={nested ? 5 : 4} folded={nested} />
          </div>
        </div>
        <div className="mt-2.5 pb-1 @5xl:flex @5xl:pb-0">
          <span className={`hidden @5xl:block @5xl:shrink-0 @5xl:pt-0.5 ${split ? "@5xl:w-[254.4px]" : "@5xl:w-[332px]"}`}>Step</span>
          <div className="relative @5xl:flex-1 @5xl:pt-2">
            <Ticks axis={axis.ticks} className={split ? "" : "@5xl:hidden"} />
            <Ticks axis={axis.dense} className={split ? "hidden" : "hidden @5xl:block"} />
            {nested ? (
              <span
                className="absolute bottom-0 hidden h-[18px] place-items-center rounded-t bg-(--c-muted) font-mono text-[10px] leading-3 text-(--c-fg)/80 @5xl:grid"
                style={{ left: `${FOLD.from}%`, width: `${FOLD.to - FOLD.from}%` }}
              >
                39.1s
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <div className="relative @5xl:py-1">
        <div aria-hidden className={`absolute inset-y-0 right-3 hidden @5xl:block ${split ? "left-[262.4px]" : "left-[340px]"}`}>
          {grid.map(([label, at]) => (
            <i key={label} className="absolute inset-y-0 w-px bg-(--c-border)/60" style={{ left: `${at}%` }} />
          ))}
          {nested ? (
            <i
              className="absolute inset-y-0 border-x border-dashed border-[#9f9fa9]/50 bg-(--c-muted)/40"
              style={{ left: `${FOLD.from}%`, width: `${FOLD.to - FOLD.from}%` }}
            />
          ) : null}
        </div>
        {rows.map((row) => (
          <TraceRow
            key={row.step.id}
            row={row}
            state={row.step.id === "replay" || story.steps[row.step.id] === "done" ? "done" : "running"}
            current={open === row.step.id}
            pressed={story.press === row.step.id}
            nested={nested}
            split={split}
            onOpen={() => onOpen(row.step.id)}
          />
        ))}
      </div>
      {story.replay === "waiting" ? (
        <div className="p-4 pt-9 @5xl:pt-7">
          <p className="text-(--c-muted-fg)">Waiting for the replay step to be recorded…</p>
          <button type="button" onClick={onClear} className={`${OUTLINE} mt-3`}>
            Clear step selection
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- The step's details ---------- */

/** The new reply, with the part of it the named cursor has selected. */
function Selectable({ text, marked }: { text: string; marked: number }) {
  return (
    <>
      <span data-cursor="output-start" className="inline-block h-5 w-px -mr-px align-top" />
      <span className={marked ? "bg-[#b4d5fe]" : ""}>{text.slice(0, marked)}</span>
      {text.slice(marked)}
      <span data-cursor="output-end" className="inline-block h-5 w-px -ml-px align-top" />
    </>
  );
}

function DataCard({
  title,
  value,
  marked = 0,
  folded = false,
  pressed = false,
  onFold,
}: {
  title: string;
  value: { readonly [key: string]: Value };
  marked?: number;
  folded?: boolean;
  pressed?: boolean;
  onFold?: () => void;
}) {
  const keys = Object.entries(value);
  const column = keys.some(([key]) => key.length > 10) ? "w-[126px]" : "w-[120px]";
  return (
    <section className="rounded-xl bg-white shadow-[0_0_0_1px_var(--c-border)]">
      <div className="flex h-11 items-center pr-4 pl-4">
        <h4 className="mr-auto font-medium">{title}</h4>
        <span aria-hidden className="flex h-7 items-center rounded-md bg-(--c-muted) p-0.5 text-xs leading-4 font-medium">
          <span className="grid h-6 place-items-center rounded-md border border-(--c-input) px-[9.5px] shadow-(--c-shadow-xs)">Formatted</span>
          <span className="px-[11.5px] text-(--c-fg)/80">JSON</span>
        </span>
        <span aria-hidden className="ml-3 grid size-7 place-items-center text-(--c-fg)/80">
          <Icon name="copy" className="size-3.5" />
        </span>
        {onFold ? (
          <button
            type="button"
            data-cursor={`${title.toLowerCase()}-fold`}
            data-pressed={pressed}
            aria-label={title}
            aria-expanded={!folded}
            onClick={onFold}
            className="console-press relative ml-1 grid size-7 place-items-center rounded-md bg-(--c-muted) after:absolute after:-inset-1"
          >
            <Icon name={folded ? "down" : "up"} className="size-3.5" />
          </button>
        ) : (
          <span aria-hidden className="ml-1 grid size-7 place-items-center rounded-md bg-(--c-muted)">
            <Icon name="up" className="size-3.5" />
          </span>
        )}
      </div>
      <dl hidden={folded} className="border-t border-(--c-border)">
        <div aria-hidden className="flex h-10 items-center border-b border-(--c-border)/60 px-4 text-xs text-(--c-muted-fg)">
          <span className={column}>Item</span>
          <span>Value</span>
        </div>
        {keys.map(([key, item]) => (
          <div key={key} className="flex border-b border-(--c-border)/60 px-4 last:border-b-0">
            <dt className={`shrink-0 pt-[7.5px] pb-[8.5px] font-mono leading-5 text-(--c-muted-fg) ${column}`}>{key}</dt>
            {typeof item === "string" ? (
              <dd className="min-w-0 py-[9.5px] break-words">
                {title === "Output" && key === "text" ? <Selectable text={item} marked={marked} /> : item}
              </dd>
            ) : (
              <dd className="min-w-0 py-2 font-mono break-words whitespace-pre-wrap">{JSON.stringify(item, null, 2)}</dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}

/** The config editor. While the story plays it is a picture of the field, so the cursor's typing shows. */
function ConfigEditor({
  story,
  yours,
  onTake,
  onChange,
  onRun,
  onCancel,
}: {
  story: Story;
  yours: boolean;
  onTake: () => void;
  onChange: (config: string) => void;
  onRun: () => void;
  onCancel: () => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const sending = story.replay === "sending";
  const box =
    "block h-[98px] w-full rounded-lg border border-(--c-input) bg-(--c-muted) px-3 py-2 text-left font-mono leading-5 whitespace-pre-wrap";

  useEffect(() => {
    if (!yours || !field.current) return;
    field.current.focus({ preventScroll: true });
    // The caret lands where the prompt can be changed.
    const end = field.current.value.lastIndexOf('"');
    field.current.setSelectionRange(end, end);
  }, [yours]);

  const words = story.config.slice(CONFIG_HEAD.length, -CONFIG_TAIL.length);

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium text-(--c-muted-fg)">
        Config override — edit and re-run this step against the same input
      </label>
      {yours ? (
        <textarea
          ref={field}
          id={id}
          spellCheck={false}
          value={story.config}
          disabled={sending}
          onChange={(event) => onChange(event.target.value)}
          className={`console-field ${box} resize-y`}
        />
      ) : (
        <button type="button" onClick={onTake} aria-label="Edit the step’s config" className={`${box} cursor-text`}>
          {CONFIG_HEAD}
          <span className="relative inline-block">
            <span data-cursor="prompt-start" className="absolute inset-y-0 left-0 w-px" />
            <span data-cursor="prompt-end" className={story.selected ? "bg-[#b4d5fe]" : ""}>
              {words}
            </span>
          </span>
          {sending ? null : <span className="console-caret" />}
          {CONFIG_TAIL}
        </button>
      )}
      <div className="mt-2 flex items-center gap-2">
        <button type="button" data-cursor="run-button" data-pressed={story.press === "run-button"} disabled={sending} onClick={onRun} className={PRIMARY}>
          {sending ? "Replaying…" : "Run replay"}
        </button>
        <button type="button" disabled={sending} onClick={onCancel} className="console-press console-quiet h-8 rounded-lg px-3 font-medium text-(--c-fg)/80 disabled:opacity-60">
          Cancel
        </button>
      </div>
    </div>
  );
}

function Details({
  story,
  step,
  order,
  yours,
  onStep,
  onEdit,
  onConfig,
  onRun,
  onCancel,
  onFold,
  onClose,
}: {
  story: Story;
  step: Step;
  order: StepId[];
  yours: boolean;
  onStep: (id: StepId) => void;
  onEdit: () => void;
  onConfig: (config: string) => void;
  onRun: () => void;
  onCancel: () => void;
  onFold: () => void;
  onClose: () => void;
}) {
  const at = order.indexOf(step.id);
  const editing = step.id === "draft" && story.editing;
  const quiet = "console-press console-quiet h-8 rounded-lg font-medium text-(--c-fg)/80";

  return (
    <div className="p-4 @5xl:py-2 @5xl:pr-1">
      {step.id === "replay" ? (
        <button type="button" onClick={() => onStep("draft")} className={`${quiet} mb-4 px-3`}>
          View original step
        </button>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <div className="w-full min-w-0 @5xl:w-[342.5px]">
          <h3 tabIndex={-1} data-step-title className="truncate font-medium outline-none">
            {step.title}
          </h3>
          <p className="truncate text-(--c-muted-fg)">{step.detail}</p>
        </div>
        <span className="rounded-full bg-(--c-muted) px-[9px] py-0.5 text-xs leading-4 font-medium">Succeeded</span>
        <div className="ml-auto flex items-center @5xl:ml-0 @5xl:w-full">
          <span className="mr-1 text-xs leading-4 whitespace-nowrap text-(--c-muted-fg)">
            {at + 1} of {order.length}
          </span>
          <button type="button" aria-label="Previous step" disabled={at <= 0} onClick={() => onStep(order[at - 1])} className={ICON_BUTTON}>
            <Icon name="up" className="size-3.5" />
          </button>
          <button type="button" aria-label="Next step" disabled={at === order.length - 1} onClick={() => onStep(order[at + 1])} className={ICON_BUTTON}>
            <Icon name="down" className="size-3.5" />
          </button>
          <span aria-hidden className={ICON_BUTTON}>
            <Icon name="link" className="size-3.5" />
          </span>
          <button type="button" aria-label="Close step details" onClick={onClose} className={ICON_BUTTON}>
            <Icon name="x" className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {editing ? (
          <div className="w-full">
            <ConfigEditor story={story} yours={yours} onTake={onEdit} onChange={onConfig} onRun={onRun} onCancel={onCancel} />
          </div>
        ) : step.id === "draft" ? (
          <button type="button" data-cursor="replay-button" data-pressed={story.press === "replay-button"} onClick={onEdit} className={OUTLINE}>
            Replay
            <Kbd>R</Kbd>
          </button>
        ) : null}
        <span aria-hidden className={OUTLINE}>
          Add to regression suite
          <Kbd>T</Kbd>
        </span>
      </div>

      <p className="mt-4 text-(--c-muted-fg) tabular-nums">{step.facts}</p>
      <div aria-hidden className="mt-4 flex h-8 w-fit items-center rounded-lg bg-(--c-muted) px-[3px] font-medium">
        <span className="flex h-[25px] items-center rounded-md bg-white px-[8.5px] shadow-(--c-shadow-tab)">Details</span>
        <span className="px-[8.5px] text-(--c-fg)/60">Raw data</span>
      </div>
      <div className="mt-4 space-y-4">
        <DataCard title="Input" value={step.input} folded={story.folded} pressed={story.press === "input-fold"} onFold={onFold} />
        <DataCard title="Output" value={step.output} marked={step.id === "replay" ? story.marked : 0} />
      </div>
    </div>
  );
}

/* ---------- The page ---------- */

function Fact({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-6 items-center gap-3 tabular-nums">
      <i aria-hidden className="h-3 w-px bg-(--c-border)" />
      {children}
    </span>
  );
}

type Player = ReturnType<typeof useStory>;

export function Console({ player }: { player: Player }) {
  const { story, yours, act, replay } = player;
  const app = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const trace = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const focusAfter = useRef<string | null>(null);

  // The sheet keeps its last step while it slides away.
  const [last, setLast] = useState<StepId>("draft");
  if (story.open && story.open !== last) setLast(story.open);
  const rows = rowsOf(story);
  const order = rows.map(({ step }) => step.id);
  const step = rows.find((row) => row.step.id === last)?.step ?? STEPS[2];
  const finished = story.steps.send === "done";

  useEffect(() => {
    // While a replay runs the details are closed, so there is nothing to focus yet.
    if (!focusAfter.current || story.replay === "sending" || story.replay === "waiting") return;
    const target = app.current?.querySelector<HTMLElement>(focusAfter.current);
    if (!target) return;
    target.focus({ preventScroll: true });
    focusAfter.current = null;
  }, [story]);

  // A step's details always open at their top.
  useEffect(() => {
    if (sheet.current) sheet.current.scrollTop = 0;
  }, [story.open]);

  // Wide, the page moves down until an open step is at its top. Narrow, it stays at its end, where the reply and the trace fit together.
  useEffect(() => {
    const box = page.current;
    if (!box) return;
    const narrow = box.clientWidth < 1024 * 0.7;
    const down = narrow ? rows.length > 0 : story.lowered;
    const end = narrow ? box.scrollHeight : (trace.current?.offsetTop ?? 0);
    // A new loop starts at the top, behind the fade.
    const jump = player.still || rows.length === 0;
    box.scrollTo({ top: down ? end : 0, behavior: jump ? "instant" : "smooth" });
  }, [story.lowered, story.open, rows.length, finished, player.still]);

  useEffect(() => {
    const box = sheet.current;
    box?.scrollTo({ top: story.folded ? box.scrollHeight : 0, behavior: player.still ? "instant" : "smooth" });
  }, [story.folded, player.still]);

  const open = (id: StepId) => act(() => ({ open: id, editing: false, folded: false }));
  const openAndFocus = (id: StepId) => {
    focusAfter.current = "[data-step-title]";
    open(id);
  };
  const edit = () => act((now) => ({ open: "draft", editing: true, config: now.editing ? now.config : configWith(PROMPT) }));
  const cancel = () => {
    focusAfter.current = '[data-cursor="replay-button"]';
    act(() => ({ editing: false }));
  };
  const close = () => {
    focusAfter.current = `[data-cursor="${last}"]`;
    act(() => ({ open: null, editing: false }));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && story.open && story.replay !== "sending") {
      event.stopPropagation();
      if (story.editing) cancel();
      else close();
    }
    const typing = (event.target as HTMLElement).tagName === "TEXTAREA";
    const plain = !event.metaKey && !event.ctrlKey && !event.altKey;
    if (event.key.toLowerCase() === "r" && plain && !typing && story.open === "draft" && !story.editing) {
      event.preventDefault();
      edit();
    }
  };

  const details = (
    <Details
      story={story}
      step={step}
      order={order}
      yours={yours}
      onStep={open}
      onEdit={edit}
      onConfig={(config) => act(() => ({ config }))}
      onRun={() => {
        focusAfter.current = "[data-step-title]";
        replay();
      }}
      onCancel={cancel}
      onFold={() => act((now) => ({ folded: !now.folded }))}
      onClose={close}
    />
  );

  return (
    <div
      ref={app}
      data-cursor="app"
      data-paused={player.paused}
      onKeyDown={onKeyDown}
      className="console @container relative size-full overflow-hidden bg-(--c-page) text-left text-[13px] leading-5 text-(--c-fg)"
    >
      <div className="flex size-full">
        <Sidebar />
        <div ref={page} className="console-main min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-auto px-4 [scrollbar-width:none] @5xl:relative">
          <div className="flex h-[52px] items-center text-sm leading-[22px]">
            <Icon name="sidebar" className="mr-4 ml-2 size-4 text-(--c-fg)/80 @5xl:hidden" />
            <span className="truncate text-(--c-muted-fg)">Executions</span>
            <Icon name="right" className="mx-1.5 size-3.5 shrink-0 @5xl:mx-2.5 text-(--c-muted-fg)" />
            <span className="truncate">{RUN.name}</span>
            <span aria-hidden className="ml-auto flex shrink-0 gap-2 pl-2 text-[13px] leading-5">
              {finished ? null : <span className={`${OUTLINE} h-7! px-[11px]!`}>Stop run</span>}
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
              <span
                className={`mr-1 rounded-full px-[9px] py-0.5 text-xs leading-4 font-medium ${finished ? "bg-[#00652f26] text-[#016630]" : "bg-[#006ba826] text-[#0069a8]"}`}
              >
                {finished ? "Succeeded" : "Running"}
              </span>
              <span className="flex h-6 items-center gap-1.5 px-[11px] font-mono text-xs leading-4 font-medium">
                {RUN.id}
                <Icon name="copy" className="size-3.5" />
              </span>
            </span>
            {[...RUN.facts, ...(finished ? ["1.9s", "<$0.01", "412 in / 38 out tokens"] : ["Running…", "$0.00"]), RUN.started, RUN.queued].map((fact) => (
              <Fact key={fact}>{fact}</Fact>
            ))}
          </div>

          <div className="pt-3">
            {finished ? (
              <>
                <p className="text-xs leading-4 text-(--c-muted-fg)">Result</p>
                <p className="mt-1 leading-[21.125px]">{ORIGINAL_REPLY}</p>
              </>
            ) : (
              <>
                <p className="leading-5 font-medium">In progress.</p>
                <p className="text-(--c-muted-fg)">This page updates while the run works.</p>
              </>
            )}
            <div className="mt-3 border-t border-(--c-border) pt-3">
              <p className="text-xs leading-4 text-(--c-muted-fg)">Request</p>
              <p className="mt-1 rounded-lg bg-(--c-muted) px-3 py-2 whitespace-pre-wrap">{`{\n  "message": "${MESSAGE}"\n}`}</p>
            </div>
          </div>

          <div className="mt-3 flex h-8 items-center">
            <h3 className="mr-2 font-medium whitespace-nowrap @5xl:mr-auto">
              Trace <span className="font-normal text-(--c-muted-fg) tabular-nums">· {rows.length} {rows.length === 1 ? "step" : "steps"}</span>
            </h3>
            <span aria-hidden className="contents">
              {story.replay === "done" ? (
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
            </span>
          </div>

          <div ref={trace} className={`mt-3 flex items-start @5xl:gap-4 ${story.open || story.replay === "waiting" ? "@5xl:min-h-[820px]" : ""}`}>
            <Trace
              story={story}
              open={story.open}
              onOpen={openAndFocus}
              onClear={() => act(() => ({ open: null }))}
            />
            {/* Wide: beside the trace. Narrow: a sheet over the page. */}
            <div
              data-open={story.open !== null}
              className="console-veil pointer-events-none absolute inset-0 z-10 bg-[#0a0a0a]/20 @5xl:hidden"
            />
            <div
              ref={sheet}
              data-open={story.open !== null}
              inert={story.open === null}
              className={`console-sheet absolute inset-x-0 bottom-0 z-20 h-[88%] overflow-y-auto rounded-t-xl border-t border-(--c-border) bg-white shadow-(--c-shadow-pop) [scrollbar-width:none] @5xl:relative @5xl:bottom-auto @5xl:h-auto @5xl:max-h-[816px] @5xl:w-[480px] @5xl:shrink-0 @5xl:rounded-none @5xl:border-t-0 @5xl:border-l @5xl:bg-transparent @5xl:shadow-none ${story.open ? "" : "@5xl:hidden"}`}
            >
              {details}
            </div>
          </div>
          <div className="h-4 shrink-0" />
        </div>
      </div>
      <p role="status" className="sr-only">
        {yours && story.open === "replay" ? `Replay finished. ${story.replayOutput}` : ""}
      </p>
    </div>
  );
}

/** The one thing the real console does not have: a nudge towards a prompt that works, kept outside its window. */
export function PromptHint({ player }: { player: Player }) {
  const { story, yours, act } = player;
  if (!yours || !story.editing || story.config !== configWith(PROMPT)) return null;
  return (
    <button
      type="button"
      onClick={() => act(() => ({ config: configWith(FIXED_PROMPT) }))}
      className="console-press h-9 rounded-full border border-(--border) bg-(--card) px-3.5 text-sm font-medium"
    >
      Try “{FIXED_PROMPT}”
    </button>
  );
}
