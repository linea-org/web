"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/scene/icon";
import { OTHER_RUNS, RUN, SUPPORT_RUN, type PhoneRun, type Story } from "@/components/scene/story";

/*
 * Linea's iPhone app at its real point sizes, from captures of the running app. It watches runs and settles approvals;
 * it cannot edit or replay a step, so it does neither here. Only its tab bar is glass, as in the app.
 */

const INK = { Running: "#4f46e5", Paused: "#d97706", Failed: "#dc2626", Succeeded: "#16a34a" } as const;
const FILTERS = ["All", "Running", "Failed", "Paused"] as const;
type Filter = (typeof FILTERS)[number];

const TABS = ["Executions", "Signals", "Approvals", "Workspaces"] as const;
type Tab = (typeof TABS)[number];

function Badge({ status }: { status: PhoneRun["status"] }) {
  return (
    <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[13px] leading-[17px] font-bold" style={{ color: INK[status] }}>
      <i className="size-[7px] rounded-full bg-current" />
      {status}
    </span>
  );
}

/** Signal, Wi-Fi and battery, as iOS draws them. */
export function StatusIcons() {
  return (
    <span className="flex items-center gap-2 pt-1">
      <svg viewBox="0 0 20 13" className="h-[13px] w-5" fill="currentColor">
        {[5, 7.5, 10, 13].map((h, i) => (
          <rect key={h} x={i * 5.3} y={13 - h} width="3.4" height={h} rx="1" />
        ))}
      </svg>
      <svg viewBox="0 0 18 13" className="h-[13px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.3">
        <path d="M1.2 4.6a11.2 11.2 0 0 1 15.6 0M3.9 7.6a7.3 7.3 0 0 1 10.2 0" />
        <path d="M9 12.8 6.4 10.1a3.8 3.8 0 0 1 5.2 0L9 12.8Z" fill="currentColor" stroke="none" />
      </svg>
      <svg viewBox="0 0 29 14" className="h-3.5 w-[29px]">
        <rect width="26" height="14" rx="4.4" fill="currentColor" opacity=".35" />
        <path d="M4.4 0H21v14H4.4A4.4 4.4 0 0 1 0 9.6V4.4A4.4 4.4 0 0 1 4.4 0Z" fill="currentColor" />
        <path d="M27 4.7v4.6c.9-.4 1.6-1.3 1.6-2.3S27.9 5.1 27 4.7Z" fill="currentColor" opacity=".4" />
      </svg>
    </span>
  );
}

function StatusBar() {
  return (
    <div aria-hidden className="relative flex h-[62px] shrink-0 items-start justify-between pt-[21px] pr-[41px] pl-[62px] font-(family-name:--ios-system) text-[17px] leading-[22px] font-semibold">
      5:42
      <span className="absolute top-[14px] left-1/2 h-[37px] w-[122px] -translate-x-1/2 rounded-full bg-black" />
      <StatusIcons />
    </div>
  );
}

function Head({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex h-[52px] shrink-0 items-start gap-2.5 px-5 pt-2">
      <span aria-hidden className="grid size-[34px] shrink-0 place-items-center rounded-[9.5px] bg-linear-135 from-[#818cf8] via-[#4f46e5] to-[#312e81] text-white">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <g transform="rotate(-18 14 14) translate(3.2 4) scale(.82)">
            <path d="M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1M10 9.5V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          </g>
          <path d="M7.6 2.4v1.9M3.4 4.4l1.3 1.3M12 4.4l-1.1 1.2M2 8.4h2M2.4 12h3M1.6 15h4.4" />
        </svg>
      </span>
      <h4 className="pt-[2px] text-[22px] leading-[29px] font-bold tracking-[-0.4px]">{title}</h4>
      {children}
    </div>
  );
}

function RunList({
  story,
  filter,
  onFilter,
  flow,
  onFlow,
  onOpen,
  hidden,
}: {
  story: Story;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  flow: string | null;
  onFlow: (flow: string | null) => void;
  onOpen: (run: PhoneRun) => void;
  hidden: boolean;
}) {
  const running: PhoneRun = { ...SUPPORT_RUN, status: "Running", duration: "Running…", cost: "$0.0000" };
  const all = story.listed ? [running, ...OTHER_RUNS] : OTHER_RUNS;
  const runs = all.filter((run) => (filter === "All" || run.status === filter) && (!flow || run.name === flow));
  const names = all.map((run) => run.name).sort();

  return (
    <>
      <Head title="Executions" />
      <div role="group" aria-label="Status" className="mx-5 flex h-11 shrink-0 gap-1 rounded-[22px] border border-[#e5e5eb] bg-white p-[3px]">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === filter}
            onClick={() => onFilter(item)}
            className={`flex-1 rounded-[18px] text-[15px] ${item === filter ? "bg-[#f2f2f6] font-bold" : "text-[#62626c]"}`}
          >
            {item}
          </button>
        ))}
      </div>
      {/* The app clips the last points of these chips, so this does too. */}
      <div className="mt-3 flex h-[33px] shrink-0 gap-2 overflow-x-auto overflow-y-hidden px-5 [scrollbar-width:none]">
        {[null, ...names].map((name) => (
          <button
            key={name ?? "all"}
            type="button"
            aria-pressed={name === flow}
            onClick={() => onFlow(name)}
            className={`h-9 shrink-0 rounded-[18px] px-4 text-[13px] font-bold capitalize active:opacity-60 ${name === flow ? "bg-linear-120 from-[#5b52ee] to-[#4338ca] px-[17px]! text-white" : "border border-[#e5e5eb] bg-white"}`}
          >
            {name ?? "All workflows"}
          </button>
        ))}
      </div>
      <div
        role="group"
        aria-label="Active runs"
        tabIndex={hidden ? undefined : 0}
        className="iphone-scroll mt-2.5 min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 pt-2.5 pb-[130px] [scrollbar-width:none]"
      >
        {runs.map((run) => (
          <button
            key={run.id}
            type="button"
            data-tapped={story.tap && run.name === RUN.name}
            aria-label={`Open ${run.name}, ${run.status}`}
            onClick={() => onOpen(run.name === RUN.name ? SUPPORT_RUN : run)}
            className="iphone-card flex h-[68px] w-full items-center gap-3 rounded-[18px] border border-[#e5e5eb] bg-white px-[14px] text-left"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f2f2f6] text-base font-bold">{run.name[0]}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base leading-[21px] font-bold">{run.name}</span>
              <span className="mt-0.5 block truncate text-sm leading-[18px] text-[#62626c]">
                {[run.trigger, run.duration, run.cost].filter(Boolean).join(" · ")}
              </span>
            </span>
            <Badge status={run.status} />
          </button>
        ))}
        {runs.length ? null : <Empty title="No matching executions" text="Try another workflow or status filter." />}
      </div>
    </>
  );
}

function RunDetail({ run, onBack }: { run: PhoneRun; onBack: () => void }) {
  const stats = [
    ["Duration", run.duration ?? "—"],
    ["Cost", run.cost],
    ["Environment", "Production"],
  ];
  return (
    <>
      <div className="flex h-[58px] shrink-0 items-center gap-2.5 px-5 pt-2 pb-2.5">
        <button type="button" aria-label="Back" onClick={onBack} className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e5e5eb] bg-white active:opacity-60">
          <Icon name="back" className="size-[22px]" />
        </button>
        <h4 className="text-[22px] leading-[29px] font-bold tracking-[-0.4px]">Execution</h4>
        <Badge status={run.status} />
      </div>
      <p className="-mt-[2px] h-[28px] shrink-0 truncate px-5 font-(family-name:--ios-system) text-[11.2px] leading-[14px] text-[#62626c]">{run.id}</p>
      <dl className="mx-5 flex h-[67px] shrink-0 rounded-[18px] border border-[#e5e5eb] bg-white">
        {stats.map(([label, value]) => (
          <div key={label} className="flex-1 p-[13.5px]">
            <dt className="text-[11px] leading-[15px] text-[#62626c]">{label}</dt>
            <dd className="mt-1 text-[15px] leading-5 font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-[22px] shrink-0 px-5 text-lg leading-6 font-bold">Steps</p>
      <ol className="mt-3 min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 pb-8 [scrollbar-width:none]">
        {run.steps.map((step) => (
          <li key={step.name} className="flex h-[77px] gap-3">
            <i aria-hidden className="w-[3px] rounded-[2px] bg-[#4f46e5]" />
            <span className="flex-1 rounded-[18px] border border-[#e5e5eb] bg-white p-4">
              <span className="flex items-center text-[15px] leading-5 font-bold">
                {step.name}
                <Badge status={step.status} />
              </span>
              <span className="mt-2 block text-xs leading-4 text-[#62626c]">{step.meta}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center px-7 py-14 text-center">
      <span className="mb-3.5 grid size-16 place-items-center rounded-full bg-[#f2f2f6] text-[#4f46e5]">
        <Icon name="inbox" className="size-7" />
      </span>
      <p className="text-xl leading-[26px] font-bold">{title}</p>
      <p className="mt-2.5 text-[15px] leading-5 text-[#62626c]">{text}</p>
    </div>
  );
}

function Workspaces() {
  return (
    <>
      <Head title="Workspaces">
        <span aria-hidden className="ml-auto grid h-10 place-items-center rounded-full border border-[#e5e5eb] px-4 text-[13px] font-bold">
          Sign out
        </span>
      </Head>
      <div className="mx-5 mt-3 flex h-[68px] items-center gap-3 rounded-[18px] border border-[#4f46e5] px-[14px]">
        <span className="grid size-10 place-items-center rounded-full bg-[#f2f2f6] font-bold">A</span>
        <span>
          <span className="block text-base leading-[21px] font-bold">{RUN.workspace}</span>
          <span className="mt-0.5 block text-sm leading-[18px] text-[#62626c]">acme</span>
        </span>
        <span className="ml-auto text-[13px] font-bold text-[#4f46e5]">Current</span>
      </div>
    </>
  );
}

const TAB_ICON: Record<Tab, (on: boolean) => ReactNode> = {
  Executions: () => <path d="M1.5 12.5h4l2.2-4.7 3.1 14L14.2 2l2.7 12.6 1.2-2.1h4.4" strokeWidth="1.7" />,
  Signals: () => (
    <>
      <path d="M6.7 17.4a7.5 7.5 0 0 1 0-10.8M17.3 17.4a7.5 7.5 0 0 0 0-10.8M3.5 20a11.3 11.3 0 0 1 0-16M20.5 20a11.3 11.3 0 0 0 0-16M9.4 14.6a3.7 3.7 0 0 1 0-5.2M14.6 14.6a3.7 3.7 0 0 0 0-5.2M12 13v9" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
    </>
  ),
  Approvals: (on) => (
    <>
      <circle cx="12" cy="12" r="10.3" fill={on ? "currentColor" : "none"} strokeWidth="1.8" />
      <path d="m7.8 12.6 3 3.3 5.4-7.7" stroke={on ? "#fff" : "currentColor"} strokeWidth="1.9" />
    </>
  ),
  Workspaces: (on) => (
    <>
      <path d="M2.8 22.2V3a1.5 1.5 0 0 1 1.5-1.5h9.4A1.5 1.5 0 0 1 15.2 3v19.2H2.8ZM15.2 7.2h4.5a1.5 1.5 0 0 1 1.5 1.5v13.5h-6" fill={on ? "currentColor" : "none"} strokeWidth="1.7" />
      <path d="M6.3 6h.01M9 6h.01M11.7 6h.01M6.3 9.8h.01M9 9.8h.01M11.7 9.8h.01M6.3 13.6h.01M9 13.6h.01M11.7 13.6h.01M18.2 11h.01M18.2 14.5h.01M18.2 18h.01" stroke={on ? "#fff" : "currentColor"} strokeWidth="2.1" />
      <path d="M7.3 22v-4h3.4v4" stroke={on ? "#fff" : "currentColor"} strokeWidth="1.5" />
    </>
  ),
};

/** The native tab bar. Rows scroll behind it and show through, blurred. */
function GlassTabs({ tab, onTab, inert }: { tab: Tab; onTab: (tab: Tab) => void; inert: boolean }) {
  return (
    <div role="group" aria-label="App sections" inert={inert} className="iphone-glass absolute inset-x-5 bottom-[21px] h-[62px] rounded-[31px]">
      <span aria-hidden className="iphone-pill" style={{ "--tab": TABS.indexOf(tab) } as CSSProperties} />
      <div className="relative flex h-full px-3">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === tab}
            onClick={() => onTab(item)}
            className={`flex flex-1 flex-col items-center pt-[11px] font-(family-name:--ios-system) text-[10px] leading-3 font-medium ${item === tab ? "text-[#4f46e5]" : ""}`}
          >
            <svg aria-hidden viewBox="0 0 24 24" className="mb-[3px] size-[25px] overflow-visible" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              {TAB_ICON[item](item === tab)}
            </svg>
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * In the story the phone shows this run among the active ones, then opens it once it has ended. Any touch makes the
 * phone the visitor's, and leaves the desktop's story alone.
 */
export function IPhone({ story, still }: { story: Story; still: boolean }) {
  const [own, setOwn] = useState<{ open: PhoneRun | null } | null>(null);
  const [tab, setTab] = useState<Tab>("Executions");
  const [filter, setFilter] = useState<Filter>("All");
  const [flow, setFlow] = useState<string | null>(null);
  const open = own ? own.open : story.phone === "run" ? SUPPORT_RUN : null;
  const [last, setLast] = useState<PhoneRun>(SUPPORT_RUN);
  if (open && open !== last) setLast(open);

  /** Whatever the visitor touches, the phone stays where they left it. */
  const take = (next: PhoneRun | null = open) => setOwn({ open: next });

  return (
    <div role="group" aria-label="The same run in Linea’s iPhone app" data-still={still} className="iphone">
      {[
        [158, 34],
        [226, 66],
        [308, 66],
      ].map(([top, height]) => (
        <i key={top} aria-hidden className="iphone-key" style={{ top, height }} />
      ))}
      <i aria-hidden className="iphone-key" data-side="right" style={{ top: 258, height: 104 }} />
      <i aria-hidden className="iphone-edge" />
      <div className="iphone-screen">
        <div className="iphone-view" data-under={open !== null} inert={open !== null}>
          <StatusBar />
          {tab === "Executions" ? (
            <RunList
              story={story}
              filter={filter}
              flow={flow}
              hidden={open !== null}
              onFilter={(next) => {
                take();
                setFilter(next);
              }}
              onFlow={(next) => {
                take();
                setFlow(next);
              }}
              onOpen={take}
            />
          ) : tab === "Workspaces" ? (
            <Workspaces />
          ) : (
            <>
              <Head title={tab} />
              {tab === "Signals" ? (
                <Empty title="No signals yet" text="Tracked problem patterns will appear as they are detected." />
              ) : (
                <Empty title="Nothing pending" text="Requests you are eligible to decide will appear here." />
              )}
            </>
          )}
          <GlassTabs
            tab={tab}
            inert={open !== null}
            onTab={(next) => {
              take();
              setTab(next);
            }}
          />
        </div>
        <div className="iphone-view iphone-push" data-open={open !== null} inert={open === null}>
          <StatusBar />
          <RunDetail run={last} onBack={() => take(null)} />
        </div>
      </div>
    </div>
  );
}
