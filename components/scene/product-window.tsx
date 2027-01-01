"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/scene/icon";
import {
  AXIS_MS,
  CHAPTERS,
  FIXED_PROMPT,
  FOLLOW_UP,
  PROMPT,
  PROMPT_START,
  REPLAY_STEP,
  STEPS,
  type Step,
  type StepId,
  type Story,
} from "@/components/scene/story";
import { useStory } from "@/components/scene/use-story";
import { DEMO_RUN_ID, MESSAGE, ORIGINAL_REPLY } from "@/lib/replay-demo";

const QUIET = "console-press console-quiet inline-flex items-center justify-center rounded-md";
const OUTLINE = `${QUIET} h-8 gap-1.5 border border-(--c-border) bg-(--c-bg) px-2.5 text-[13px] font-medium disabled:opacity-50`;
const PRIMARY =
  "console-press console-primary inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-(--c-primary) px-3 text-[13px] font-medium text-(--c-primary-fg) disabled:opacity-60";

const pct = (ms: number) => `${(ms / AXIS_MS) * 100}%`;

function Badge({ tone, children }: { tone: "info" | "success"; children: ReactNode }) {
  const colour = tone === "info" ? "var(--c-info)" : "var(--c-success)";
  return (
    <span
      className="inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-medium"
      style={{ color: colour, background: `color-mix(in oklab, ${colour} 12%, transparent)` }}
    >
      {tone === "info" ? <span className="console-dot size-1.5 rounded-full bg-current" /> : <Icon name="check" className="size-3" />}
      {children}
    </span>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd aria-hidden className="ml-0.5 hidden h-4 min-w-4 place-items-center rounded border border-(--c-border) px-1 font-sans text-[10px] leading-none text-(--c-muted-fg) sm:inline-grid">
      {children}
    </kbd>
  );
}

function StepIcon({ step }: { step: Step }) {
  const colour = `var(--c-${step.tone})`;
  return (
    <span
      className="grid size-5 shrink-0 place-items-center rounded-md"
      style={{ color: colour, background: `color-mix(in oklab, ${colour} 15%, var(--c-card))` }}
    >
      <Icon name={step.icon} className="size-3" />
    </span>
  );
}

const NAV: readonly { icon: IconName; label: string }[] = [
  { icon: "home", label: "Home" },
  { icon: "apps", label: "Applications" },
  { icon: "workflow", label: "Workflows" },
  { icon: "templates", label: "Templates" },
  { icon: "executions", label: "Executions" },
];

/** The console's sidebar. A picture of it: its links go nowhere here, so they are not links. */
function Sidebar() {
  return (
    <div aria-hidden className="hidden w-48 shrink-0 flex-col border-r border-(--c-border) bg-(--c-sidebar) p-2.5 text-[13px] lg:flex">
      <div className="flex items-center gap-2 px-1.5 py-1 font-medium">
        <span className="grid size-5 place-items-center rounded-md bg-(--c-primary) text-[11px] text-(--c-primary-fg)">A</span>
        Acme Studio
        <Icon name="chevrons" className="ml-auto size-3.5 text-(--c-muted-fg)" />
      </div>
      <div className="mt-2.5 grid grid-cols-2 rounded-lg bg-(--c-sidebar-on) p-0.5 text-center text-xs font-medium">
        <span className="rounded-md bg-(--c-card) py-1 shadow-sm">Console</span>
        <span className="py-1 text-(--c-muted-fg)">Inky</span>
      </div>
      <div className="mt-2.5 flex h-7 items-center gap-2 rounded-lg border border-(--c-border) bg-(--c-bg) px-2 text-(--c-muted-fg)">
        <Icon name="search" className="size-3.5" />
        Search
        <span className="ml-auto text-[11px]">⌘K</span>
      </div>
      <div className="mt-2.5 space-y-0.5">
        {NAV.map((item) => (
          <div key={item.label} className="flex h-7 items-center gap-2 rounded-md px-2 text-(--c-muted-fg) last:text-(--c-fg)">
            <Icon name={item.icon} className="size-3.5" />
            {item.label}
          </div>
        ))}
        <div className="ml-[15px] space-y-0.5 border-l border-(--c-border) pl-2.5">
          <div className="flex h-7 items-center rounded-md bg-(--c-sidebar-on) px-2 font-medium">History</div>
          <div className="flex h-7 items-center rounded-md px-2 text-(--c-muted-fg)">Approvals</div>
        </div>
      </div>
    </div>
  );
}

function Row({
  step,
  state,
  current,
  pressed,
  onOpen,
}: {
  step: Step;
  state: "idle" | "running" | "done";
  current: boolean;
  pressed: boolean;
  onOpen: () => void;
}) {
  const replay = step.id === "replay";
  return (
    <button
      type="button"
      data-cursor={step.id}
      data-state={state}
      data-pressed={pressed}
      aria-current={current}
      aria-label={`${step.title}, ${step.type}, ${state === "done" ? step.duration : state === "running" ? "running" : "waiting"}`}
      disabled={state === "idle"}
      onClick={onOpen}
      style={{ "--draw": `${step.draw}ms` } as CSSProperties}
      className={`console-row relative grid w-full items-center gap-x-3 rounded-md px-2 py-1.5 text-left transition-colors sm:h-9 sm:grid-cols-[17rem_minmax(0,1fr)] sm:py-0 ${replay ? "console-pop" : ""} ${current ? "bg-(--c-row)" : ""}`}
    >
      <span className="console-fade flex min-w-0 items-center gap-2 text-[13px]">
        <StepIcon step={step} />
        <span className="truncate font-medium">{step.title}</span>
        <span className="hidden truncate text-xs text-(--c-muted-fg) min-[24rem]:inline">{replay ? "" : step.type}</span>
        <span className="ml-auto font-mono text-xs text-(--c-muted-fg) tabular-nums">
          {state === "done" ? step.duration : state === "running" ? "…" : ""}
        </span>
      </span>
      <span className="relative mt-1.5 block h-1.5 sm:mt-0 sm:h-3">
        <span
          className="console-bar absolute inset-y-0 min-w-[3px] rounded-[3px]"
          style={{ left: pct(step.offset), width: pct(step.ms), background: `var(--c-${step.tone})` }}
        />
      </span>
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] border-t border-(--c-border) px-3 py-1.5 text-[13px] first:border-t-0">
      <span className="text-(--c-muted-fg)">{label}</span>
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function Panel({ title, tag, accent = false, children }: { title: string; tag?: ReactNode; accent?: boolean; children: ReactNode }) {
  return (
    <section
      className="overflow-hidden rounded-lg border bg-(--c-card)"
      style={{ borderColor: accent ? "color-mix(in oklab, var(--c-primary) 55%, var(--c-border))" : "var(--c-border)" }}
    >
      <h4 className="flex h-8 items-center justify-between border-b border-(--c-border) px-3 text-xs font-medium">
        {title}
        {tag}
      </h4>
      {children}
    </section>
  );
}

/** The console's "Config override" editor. While the story plays it is a picture of the field, so the cursor's typing shows. */
function PromptEditor({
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
  onChange: (prompt: string) => void;
  onRun: () => void;
  onCancel: () => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const box = "mt-2 block w-full rounded-lg border border-(--c-input) bg-(--c-bg) px-3 py-2 font-mono text-[13px] leading-5";

  useEffect(() => {
    if (yours) field.current?.focus({ preventScroll: true });
  }, [yours]);

  const body = story.prompt.slice(PROMPT_START.length, -1);

  return (
    <div className="console-pop rounded-lg border border-(--c-border) bg-(--c-card) p-3">
      <label htmlFor={id} className="block text-xs leading-4 text-(--c-muted-fg)">
        Config override: re-run this step on the same input
      </label>
      {yours ? (
        <>
          <textarea
            ref={field}
            id={id}
            rows={2}
            spellCheck={false}
            value={story.prompt}
            onChange={(event) => onChange(event.target.value)}
            className={`${box} resize-none max-sm:text-base`}
          />
          {story.prompt === PROMPT ? (
            <button type="button" onClick={() => onChange(FIXED_PROMPT)} className="mt-1.5 text-left text-xs font-medium text-(--c-primary) underline-offset-4 hover:underline">
              Try “{FIXED_PROMPT}”
            </button>
          ) : null}
        </>
      ) : (
        <button type="button" onClick={onTake} aria-label={`Prompt: ${story.prompt} Edit it`} className={`${box} min-h-[3.625rem] cursor-text text-left`}>
          <span className="text-(--c-muted-fg)">prompt </span>
          {PROMPT_START}
          <span className="relative inline-block">
            <span data-cursor="prompt-start" className="absolute inset-y-0 left-0 w-px" />
            <span data-cursor="prompt-end" className={story.selected ? "rounded-[2px] bg-(--c-primary)/25" : ""}>
              {body}
            </span>
          </span>
          <span className="console-caret" />.
        </button>
      )}
      <div className="mt-2.5 flex items-center gap-1.5">
        <button type="button" data-cursor="run-button" data-pressed={story.press === "run-button"} onClick={onRun} className={PRIMARY}>
          Run replay
        </button>
        <button type="button" onClick={onCancel} className={`${QUIET} h-8 px-2.5 text-[13px] font-medium`}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function Details({
  story,
  step,
  yours,
  onStep,
  onEdit,
  onPrompt,
  onRun,
  onCancel,
  onClose,
}: {
  story: Story;
  step: Step;
  yours: boolean;
  onStep: (id: StepId) => void;
  onEdit: () => void;
  onPrompt: (prompt: string) => void;
  onRun: () => void;
  onCancel: () => void;
  onClose: () => void;
}) {
  const replay = step.id === "replay";
  const running = replay && story.replay === "running";
  const order: StepId[] = [...STEPS.map((item) => item.id), ...(story.replay === "idle" ? [] : (["replay"] as const))];
  const at = order.indexOf(step.id);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center gap-0.5 border-b border-(--c-border) px-3 text-(--c-muted-fg)">
        <span className="mr-auto text-xs tabular-nums">
          {at + 1} of {order.length}
        </span>
        <button type="button" aria-label="Previous step" disabled={at <= 0} onClick={() => onStep(order[at - 1])} className={`${QUIET} size-7 disabled:opacity-40`}>
          <Icon name="up" />
        </button>
        <button type="button" aria-label="Next step" disabled={at === order.length - 1} onClick={() => onStep(order[at + 1])} className={`${QUIET} size-7 disabled:opacity-40`}>
          <Icon name="down" />
        </button>
        <button type="button" aria-label="Close step details" onClick={onClose} className={`${QUIET} size-7`}>
          <Icon name="x" />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 [scrollbar-width:none]">
        <div>
          <div className="flex items-center gap-2">
            <StepIcon step={step} />
            <h3 tabIndex={-1} data-step-title className="truncate text-[15px] font-semibold tracking-tight outline-none">
              {step.title}
            </h3>
            <span className="ml-auto">{running ? <Badge tone="info">Running</Badge> : <Badge tone="success">Succeeded</Badge>}</span>
          </div>
          <p className="mt-1 truncate text-xs text-(--c-muted-fg)">{step.detail}</p>
        </div>

        {step.id === "draft" && story.editing ? (
          <PromptEditor story={story} yours={yours} onTake={onEdit} onChange={onPrompt} onRun={onRun} onCancel={onCancel} />
        ) : step.id === "draft" ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" data-cursor="replay-button" data-pressed={story.press === "replay-button"} onClick={onEdit} className={OUTLINE}>
              <Icon name="replay" className="size-3.5" />
              Replay
              <Kbd>R</Kbd>
            </button>
            <span className={`${OUTLINE} max-[24rem]:hidden`} aria-hidden>
              <Icon name="flask" className="size-3.5" />
              Add to regression suite
            </span>
          </div>
        ) : replay ? (
          <div className="flex items-center justify-between gap-2 text-xs text-(--c-muted-fg)">
            <span>{running ? "Only this step is running again." : "Only this step ran again."}</span>
            <button type="button" onClick={() => onStep("draft")} className={`${QUIET} h-7 gap-1 px-2 font-medium text-(--c-fg)`}>
              <Icon name="back" className="size-3.5" />
              View original step
            </button>
          </div>
        ) : null}

        {replay ? (
          <div data-cursor="comparison" className="space-y-2.5">
            <Panel title="Original output">
              <p className="px-3 py-2.5 text-[13px] leading-5 text-(--c-muted-fg)">{ORIGINAL_REPLY}</p>
            </Panel>
            <Panel title="Replay output" accent={!running} tag={<span className="font-mono text-(--c-muted-fg)">{running ? "…" : step.duration}</span>}>
              <div className="min-h-[5.25rem] px-3 py-2.5 text-sm leading-[1.4rem]">
                {running ? (
                  <Typing label="Replaying" />
                ) : (
                  <p className="console-pop font-medium">{story.replayOutput}</p>
                )}
              </div>
            </Panel>
            <Panel title="Prompt">
              <p className="px-3 py-2 font-mono text-xs leading-5 break-words">{story.prompt}</p>
            </Panel>
          </div>
        ) : (
          <>
            <Panel title="Input">
              {step.input.map(([label, value]) => (
                <Field key={label} label={label}>
                  {value}
                </Field>
              ))}
            </Panel>
            <Panel title="Output">
              <p className="px-3 py-2.5 text-[13px] leading-5">{step.output}</p>
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <span className="inline-flex h-5 items-center gap-1" role="img" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="console-dot size-1.5 rounded-full bg-current" style={{ animationDelay: `${i * 140}ms` }} />
      ))}
    </span>
  );
}

/** What the customer sees. They only ever get the first reply: a replay does not send again. */
function CustomerChat({ story }: { story: Story }) {
  const theirs = "ml-auto w-fit max-w-[95%] rounded-2xl rounded-br-md bg-(--c-primary) px-3 py-1.5 text-(--c-primary-fg)";
  const ours = "w-fit max-w-[95%] rounded-2xl rounded-bl-md bg-(--c-muted) px-3 py-1.5";

  return (
    <div
      data-away={story.open !== null}
      className="console-chat console-shadow absolute inset-x-3 bottom-3 z-10 overflow-hidden rounded-xl bg-(--c-card) text-[13px] leading-[1.15rem] sm:inset-x-auto sm:right-6 sm:-bottom-20 sm:w-72 sm:rounded-2xl xl:right-auto xl:bottom-3 xl:-left-24"
    >
      <p className="flex h-9 items-center gap-2 border-b border-(--c-border) px-3 text-xs font-medium">
        <span className="size-2 rounded-full bg-(--c-data)" />
        Acme support
        <span className="ml-auto font-normal text-(--c-muted-fg)">Customer’s view</span>
      </p>
      <div className="h-[8.9rem] space-y-1.5 p-3">
        <p className={`console-in ${theirs}`} data-in={story.asked}>
          {MESSAGE}
        </p>
        <div className="relative">
          <p className={`console-in ${ours}`} data-in={story.reply === "sent"}>
            {ORIGINAL_REPLY}
          </p>
          {story.reply === "typing" ? (
            <span className="console-pop absolute top-0 left-0 rounded-2xl rounded-bl-md bg-(--c-muted) px-3 py-1 text-(--c-muted-fg)">
              <Typing label="Writing a reply" />
            </span>
          ) : null}
        </div>
        <p className={`console-in ${theirs}`} data-in={story.followUp}>
          {FOLLOW_UP}
        </p>
      </div>
    </div>
  );
}

function Cursor({ ref }: { ref: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} aria-hidden className="scene-cursor">
      <div style={{ transformOrigin: "0 0" }}>
        <svg viewBox="0 0 20 22" className="h-[22px] w-5 drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)]">
          <path d="M1.5 1.5 17.6 9.1a.7.7 0 0 1-.1 1.3l-6.3 1.9-3.1 6.1a.7.7 0 0 1-1.3-.2L1.5 1.5Z" fill="#c45c32" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <span className="absolute top-[18px] left-[13px] rounded-full rounded-tl-[4px] bg-[#b04e27] px-2 py-0.5 text-xs leading-4 font-medium whitespace-nowrap text-[#fff] shadow-[0_2px_6px_rgb(0_0_0/0.25)]">
          Maya
        </span>
      </div>
    </div>
  );
}

/** Four chapters whose bars fill as the story plays. Each is a button that jumps there. */
function Transport({ player, progressRef }: { player: ReturnType<typeof useStory>; progressRef: React.Ref<HTMLDivElement> }) {
  const { chapter, yours, still, stopped, goTo } = player;
  return (
    <div className="flex h-11 items-center gap-3 border-b border-(--c-border) bg-(--c-sidebar) px-3 text-xs">
      <span aria-hidden className="hidden gap-1.5 sm:flex">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2.5 rounded-full bg-(--c-input)" />
        ))}
      </span>
      <span className="shrink-0 text-(--c-muted-fg)">Simulated example</span>
      <div ref={progressRef} role="group" aria-label="Parts of the example" className="ml-auto flex min-w-0 flex-1 justify-end gap-1 sm:flex-none sm:gap-1.5">
        {CHAPTERS.map((item, i) => {
          const on = !yours && i === chapter;
          return (
            <button
              key={item.label}
              type="button"
              aria-label={item.label}
              aria-current={on ? "step" : undefined}
              onClick={() => goTo(i)}
              className={`console-press group/part relative h-9 min-w-6 flex-1 rounded-md px-1 text-left font-medium sm:flex-none sm:px-2 ${on ? "" : "text-(--c-muted-fg) hover:text-(--c-fg)"}`}
            >
              <span className="hidden whitespace-nowrap md:inline">{item.label}</span>
              <span className="absolute inset-x-1 bottom-[15px] h-[3px] overflow-hidden rounded-full bg-(--c-input)/60 sm:inset-x-2 md:bottom-1 md:h-0.5">
                <span
                  data-fill
                  className={`block size-full origin-left rounded-full bg-[#c45c32] ${yours ? "opacity-0" : ""}`}
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {still || yours ? null : (
          <button type="button" aria-label={stopped ? "Play the example" : "Pause the example"} onClick={() => player.setStopped(!stopped)} className={`${QUIET} size-8`}>
            <Icon name={stopped ? "play" : "pause"} className="size-3.5 fill-current" />
          </button>
        )}
        <button type="button" onClick={() => goTo(0)} aria-label="Start again" className={`${QUIET} h-8 min-w-8 gap-1.5 px-2 font-medium`}>
          <Icon name="replay" className="size-3.5" />
          {yours ? <span className="hidden sm:inline">Start again</span> : null}
        </button>
      </div>
    </div>
  );
}

/**
 * Linea's run view, rebuilt small enough to read at a glance. It plays a scripted run by itself; pointing at it or
 * focusing it pauses the story, and using any control hands the window to the visitor.
 */
export function ProductWindow() {
  const root = useRef<HTMLDivElement>(null);
  const app = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const player = useStory(root, cursor, progress);
  const { story, yours, act, replay } = player;

  // The panel keeps its last step while it slides away.
  const [last, setLast] = useState<StepId>("draft");
  if (story.open && story.open !== last) setLast(story.open);
  const shownStep = last === "replay" ? REPLAY_STEP : (STEPS.find((step) => step.id === last) ?? STEPS[2]);

  const finished = story.steps.send === "done";
  const status = finished ? <Badge tone="success">Succeeded</Badge> : <Badge tone="info">Running</Badge>;
  const open = (id: StepId) => act(() => ({ open: id, editing: false }));
  const edit = () => act((now) => ({ open: "draft", editing: true, prompt: now.editing ? now.prompt : PROMPT }));
  const focusAfter = useRef<string | null>(null);

  useEffect(() => {
    if (!focusAfter.current) return;
    app.current?.querySelector<HTMLElement>(focusAfter.current)?.focus({ preventScroll: true });
    focusAfter.current = null;
  }, [story]);

  const close = () => {
    focusAfter.current = `[data-cursor="${last}"]`;
    act(() => ({ open: null, editing: false }));
  };
  const openAndFocus = (id: StepId) => {
    focusAfter.current = "[data-step-title]";
    open(id);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && story.open) {
      event.stopPropagation();
      if (story.editing) {
        focusAfter.current = '[data-cursor="replay-button"]';
        act(() => ({ editing: false }));
      } else close();
    }
    const typing = (event.target as HTMLElement).tagName === "TEXTAREA";
    if (event.key.toLowerCase() === "r" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey && story.open === "draft" && !story.editing) {
      event.preventDefault();
      edit();
    }
  };

  return (
    <div ref={root} role="group" aria-label="Simulated example of a Linea run" data-paused={player.paused} className="console relative text-left">
      <div className="console-shadow relative overflow-hidden rounded-xl bg-(--c-bg) sm:rounded-2xl">
        <Transport player={player} progressRef={progress} />
        <div
          ref={app}
          onPointerMove={(event) => {
            if (event.movementX || event.movementY) player.hold();
          }}
          onPointerDown={player.hold}
          onPointerLeave={() => {
            if (!app.current?.contains(document.activeElement)) player.release();
          }}
          onFocus={player.hold}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) player.release();
          }}
          onKeyDown={onKeyDown}
          className="relative flex h-[28.5rem] overflow-hidden"
        >
          <Sidebar />
          <div className="min-w-0 flex-1">
            <div className="flex h-11 items-center gap-2 border-b border-(--c-border) px-4 text-[13px]">
              <span className="hidden text-(--c-muted-fg) sm:inline">Executions</span>
              <Icon name="right" className="hidden size-3.5 text-(--c-muted-fg) sm:block" />
              <span className="font-medium">Support replies</span>
              <span className="ml-auto sm:hidden">{status}</span>
              <span aria-hidden className={`${PRIMARY} ml-auto hidden! h-7! sm:inline-flex!`}>
                <Icon name="wand" className="size-3.5" />
                Ask Inky about this run
              </span>
            </div>
            <div className="px-3 pt-1.5 sm:p-4">
              <div className="hidden h-5 items-center gap-2.5 text-xs whitespace-nowrap text-(--c-muted-fg) sm:flex [&>*+*]:border-l [&>*+*]:border-(--c-border) [&>*+*]:pl-2.5">
                {status}
                <span className="font-mono">{DEMO_RUN_ID}</span>
                <span className="hidden sm:inline">Triggered by webhook</span>
                <span className="hidden sm:inline">v3 · Production</span>
                <span className="tabular-nums">{finished ? "1.9s" : "Running…"}</span>
                <span className="hidden tabular-nums md:inline">{finished ? "412 in / 38 out tokens" : "Queued 408ms"}</span>
              </div>

              <div className="mt-3 hidden grid-cols-2 gap-3 sm:grid">
                <div className="rounded-lg bg-(--c-muted) px-3 py-2">
                  <p className="text-xs text-(--c-muted-fg)">Request</p>
                  <p className="console-in mt-0.5 truncate text-[13px]" data-in={story.asked}>
                    {MESSAGE}
                  </p>
                </div>
                <div className="rounded-lg border border-(--c-border) px-3 py-2">
                  <p className="text-xs text-(--c-muted-fg)">Result</p>
                  <p className="console-in mt-0.5 truncate text-[13px]" data-in={finished}>
                    {ORIGINAL_REPLY}
                  </p>
                </div>
              </div>

              <div className="flex h-7 items-center px-2 text-[13px] sm:mt-4 sm:h-6">
                <h3 className="font-semibold">
                  Trace <span className="font-normal text-(--c-muted-fg)">· {story.replay === "idle" ? 4 : 5} steps</span>
                </h3>
              </div>
              <div aria-hidden className="mt-1 hidden h-6 grid-cols-[17rem_minmax(0,1fr)] items-center gap-x-3 border-b border-(--c-border) px-2 text-[11px] text-(--c-muted-fg) sm:grid">
                <span>Step</span>
                <span className="relative block h-4 font-mono">
                  {[0, 1, 2, 3].map((second) => (
                    <span key={second} className="absolute" style={{ left: pct(second * 1000) }}>
                      {second}s
                    </span>
                  ))}
                </span>
              </div>
              <div className="relative space-y-0.5 sm:mt-1">
                {STEPS.map((step) => (
                  <Row
                    key={step.id}
                    step={step}
                    state={story.steps[step.id as Exclude<StepId, "replay">]}
                    current={story.open === step.id}
                    pressed={story.press === step.id}
                    onOpen={() => openAndFocus(step.id)}
                  />
                ))}
                {story.replay === "idle" ? null : (
                  <Row
                    step={{ ...REPLAY_STEP, output: story.replayOutput }}
                    state={story.replay}
                    current={story.open === "replay"}
                    pressed={false}
                    onOpen={() => openAndFocus("replay")}
                  />
                )}
              </div>
            </div>
          </div>
          <div
            data-open={story.open !== null}
            inert={story.open === null}
            className="console-sheet absolute inset-x-0 bottom-0 z-20 h-[88%] rounded-t-2xl border-t border-(--c-border) bg-(--c-bg) shadow-[0_0_48px_-8px_rgb(0_0_0/0.35)] sm:inset-y-0 sm:left-auto sm:h-auto sm:w-[25.5rem] sm:rounded-none sm:border-t-0 sm:border-l"
          >
            <Details
              story={story}
              step={shownStep}
              yours={yours}
              onStep={open}
              onEdit={edit}
              onPrompt={(prompt) => act(() => ({ prompt }))}
              onRun={() => {
                focusAfter.current = "[data-step-title]";
                replay();
              }}
              onCancel={() => {
                focusAfter.current = '[data-cursor="replay-button"]';
                act(() => ({ editing: false }));
              }}
              onClose={close}
            />
          </div>
        </div>
      </div>
      <CustomerChat story={story} />
      <Cursor ref={cursor} />
      <p role="status" className="sr-only">
        {yours && story.open === "replay" && story.replay === "done" ? `Replay finished. ${story.replayOutput}` : ""}
      </p>
    </div>
  );
}
