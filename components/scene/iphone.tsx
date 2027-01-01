import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/scene/icon";
import type { Decision } from "@/components/scene/stories";
import { OTHER_RUNS, THIS_RUN, type PhoneRun } from "@/components/scene/story";

/*
 * A picture of Linea's iPhone app at its real point sizes, from captures of the running app. It watches runs and settles
 * approvals; it cannot edit or replay a step, so it does neither here. Only its tab bar is glass, as in the app.
 */

const INK = { Running: "#4f46e5", Paused: "#d97706", Failed: "#dc2626", Succeeded: "#16a34a" } as const;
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

export function StatusBar({ time, island = true }: { time: string; island?: boolean }) {
  return (
    <div className="relative flex h-[62px] shrink-0 items-start justify-between pt-[21px] pr-[41px] pl-[62px] font-(family-name:--ios-system) text-[17px] leading-[22px] font-semibold">
      <span className="flex-1">{time}</span>
      {island ? <span className="absolute top-[14px] left-1/2 h-[37px] w-[122px] -translate-x-1/2 rounded-full bg-black" /> : null}
      <StatusIcons />
    </div>
  );
}

/** The app's own icon. */
function LineaIcon({ className }: { className: string }) {
  return (
    <span className={`grid shrink-0 place-items-center bg-linear-135 from-[#818cf8] via-[#4f46e5] to-[#312e81] text-white ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[70%]" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <g transform="rotate(-18 14 14) translate(3.2 4) scale(.82)">
          <path d="M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1M10 9.5V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
        </g>
        <path d="M7.6 2.4v1.9M3.4 4.4l1.3 1.3M12 4.4l-1.1 1.2M2 8.4h2M2.4 12h3M1.6 15h4.4" />
      </svg>
    </span>
  );
}

export function Head({ title }: { title: string }) {
  return (
    <div className="flex h-[52px] shrink-0 items-start gap-2.5 px-5 pt-2">
      <LineaIcon className="size-[34px] rounded-[9.5px]" />
      <p className="pt-[2px] text-[22px] leading-[29px] font-bold tracking-[-0.4px]">{title}</p>
    </div>
  );
}

/** The round button that goes back to the list. */
export function Back() {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e5e5eb] bg-white">
      <Icon name="back" className="size-[22px]" />
    </span>
  );
}

function RunList({ listed, tap }: { listed: boolean; tap: boolean }) {
  const running: PhoneRun = { ...THIS_RUN, status: "Running", duration: "Running…", cost: "$0.0000" };
  const runs = listed ? [running, ...OTHER_RUNS] : OTHER_RUNS;
  const names = ["All workflows", ...runs.map((run) => run.name).sort()];

  return (
    <>
      <Head title="Executions" />
      <div className="mx-5 flex h-11 shrink-0 gap-1 rounded-[22px] border border-[#e5e5eb] bg-white p-[3px] text-[15px]">
        {["All", "Running", "Failed", "Paused"].map((item, i) => (
          <span key={item} className={`grid flex-1 place-items-center rounded-[18px] ${i ? "text-[#62626c]" : "bg-[#f2f2f6] font-bold"}`}>
            {item}
          </span>
        ))}
      </div>
      {/* The app clips the last points of these chips, so this does too. */}
      <div className="mt-3 flex h-[33px] shrink-0 gap-2 overflow-hidden px-5">
        {names.map((name, i) => (
          <span
            key={name}
            className={`flex h-9 shrink-0 items-center rounded-[18px] px-4 text-[13px] font-bold whitespace-nowrap capitalize ${i ? "border border-[#e5e5eb] bg-white" : "bg-linear-120 from-[#5b52ee] to-[#4338ca] px-[17px]! text-white"}`}
          >
            {name}
          </span>
        ))}
      </div>
      <div className="mt-2.5 min-h-0 flex-1 space-y-2.5 overflow-hidden px-5 pt-2.5">
        {runs.map((run) => (
          <div
            key={run.id}
            data-tapped={tap && run.name === THIS_RUN.name}
            className="iphone-card flex h-[68px] items-center gap-3 rounded-[18px] border border-[#e5e5eb] bg-white px-[14px]"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f2f2f6] text-base font-bold">{run.name[0]}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base leading-[21px] font-bold">{run.name}</span>
              <span className="mt-0.5 block truncate text-sm leading-[18px] text-[#62626c]">
                {[run.trigger, run.duration, run.cost].filter(Boolean).join(" · ")}
              </span>
            </span>
            <Badge status={run.status} />
          </div>
        ))}
      </div>
    </>
  );
}

function RunDetail() {
  const stats = [
    ["Duration", THIS_RUN.duration],
    ["Cost", THIS_RUN.cost],
    ["Environment", "Production"],
  ];
  return (
    <>
      <div className="flex h-[58px] shrink-0 items-center gap-2.5 px-5 pt-2 pb-2.5">
        <Back />
        <p className="text-[22px] leading-[29px] font-bold tracking-[-0.4px]">Execution</p>
        <Badge status={THIS_RUN.status} />
      </div>
      <p className="-mt-[2px] h-[28px] shrink-0 truncate px-5 font-(family-name:--ios-system) text-[11.2px] leading-[14px] text-[#62626c]">{THIS_RUN.id}</p>
      <div className="mx-5 flex h-[67px] shrink-0 rounded-[18px] border border-[#e5e5eb] bg-white">
        {stats.map(([label, value]) => (
          <div key={label} className="flex-1 p-[13.5px]">
            <p className="text-[11px] leading-[15px] text-[#62626c]">{label}</p>
            <p className="mt-1 text-[15px] leading-5 font-bold">{value}</p>
          </div>
        ))}
      </div>
      <p className="mt-[22px] shrink-0 px-5 text-lg leading-6 font-bold">Steps</p>
      <div className="mt-3 min-h-0 flex-1 space-y-2.5 overflow-hidden px-5">
        {THIS_RUN.steps.map((step) => (
          <div key={step.name} className="flex h-[77px] gap-3">
            <i className="w-[3px] rounded-[2px] bg-[#4f46e5]" />
            <span className="flex-1 rounded-[18px] border border-[#e5e5eb] bg-white p-4">
              <span className="flex items-center text-[15px] leading-5 font-bold">
                {step.name}
                <Badge status="Succeeded" />
              </span>
              <span className="mt-2 block text-xs leading-4 text-[#62626c]">{step.meta}</span>
            </span>
          </div>
        ))}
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
export function GlassTabs({ tab }: { tab: Tab }) {
  return (
    <div className="iphone-glass absolute inset-x-5 bottom-[21px] h-[62px] rounded-[31px]">
      <span className="iphone-pill" style={{ "--tab": TABS.indexOf(tab) } as CSSProperties} />
      <div className="relative flex h-full px-3">
        {TABS.map((item) => (
          <span
            key={item}
            className={`flex flex-1 flex-col items-center pt-[11px] font-(family-name:--ios-system) text-[10px] leading-3 font-medium ${item === tab ? "text-[#4f46e5]" : ""}`}
          >
            <svg viewBox="0 0 24 24" className="mb-[3px] size-[25px] overflow-visible" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              {TAB_ICON[item](item === tab)}
            </svg>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The phone itself, around whatever its screen shows. */
export function IPhone({ children }: { children: ReactNode }) {
  return (
    <div className="iphone">
      {[
        [158, 34],
        [226, 66],
        [308, 66],
      ].map(([top, height]) => (
        <i key={top} className="iphone-key" style={{ top, height }} />
      ))}
      <i className="iphone-key" data-side="right" style={{ top: 258, height: 104 }} />
      <i className="iphone-edge" />
      <div className="iphone-screen">{children}</div>
    </div>
  );
}

/** The first screen's phone: this run among the active ones, then opened once it has ended. */
export function Runs({ open, listed, tap }: { open: boolean; listed: boolean; tap: boolean }) {
  return (
    <>
      <div className="iphone-view" data-under={open}>
        <StatusBar time="5:42" />
        <RunList listed={listed} tap={tap} />
        <GlassTabs tab="Executions" />
      </div>
      <div className="iphone-view iphone-push" data-open={open}>
        <StatusBar time="5:42" />
        <RunDetail />
      </div>
    </>
  );
}

/** A thumb, for the moment it presses. */
function Thumb({ on, className }: { on: boolean; className: string }) {
  return <i data-in={on} className={`iphone-thumb absolute z-10 size-12 rounded-full border-2 border-white/80 bg-[#3a3a44]/35 ${className}`} />;
}

/** What the request says it is about, as the run got it. */
const DETAILS = [
  ["Pull request", "Clean up old tables"],
  ["Team", "storefront"],
  ["Change", "+ DROP TABLE customers;"],
] as const;

/** The second story's phone: the approval's notification, then the decision it opens. */
export function Approval({ question, open, state, tap }: Decision) {
  return (
    <>
      <div className="iphone-view text-white!">
        <Image src="/linea/scene/wallpaper.avif" alt="" fill unoptimized className="object-cover object-[62%_0]" />
        <i className="absolute inset-0 bg-[#1b1736]/25" />
        <StatusBar time="" />
        <div className="relative pt-4 text-center font-(family-name:--ios-system)">
          <p className="text-[21px] leading-7 font-semibold">Thursday, December 31</p>
          <p className="text-[98px] leading-[104px] font-semibold tracking-[-2px] tabular-nums">12:08</p>
        </div>
        <div data-tapped={tap === "notice"} className="iphone-notice absolute inset-x-3 top-[440px] flex items-center gap-3 rounded-[24px] p-3.5 font-(family-name:--ios-system) text-[15px] leading-5 tracking-[-0.2px] text-[#19191c]">
          <LineaIcon className="size-10 rounded-[10px]" />
          <span className="min-w-0 flex-1">
            <span className="flex font-semibold">
              Approval requested
              <span className="ml-auto text-[13px] font-normal text-[#55555d]">now</span>
            </span>
            A workflow execution needs your approval.
          </span>
          <Thumb on={tap === "notice"} className="top-5 right-16" />
        </div>
        <i className="absolute bottom-2 left-1/2 h-[5px] w-[140px] -translate-x-1/2 rounded-full bg-white/90" />
      </div>
      <div className="iphone-view iphone-app" data-open={open}>
        <StatusBar time="12:08" />
        <div className="flex h-[58px] shrink-0 items-center gap-2.5 px-5 pt-2 pb-2.5">
          <Back />
          <p className="text-[22px] leading-[29px] font-bold tracking-[-0.4px]">Review decision</p>
        </div>
        <div className="flex flex-col gap-4 px-5 pt-2">
          <div className="space-y-3.5 rounded-[18px] border border-[#e5e5eb] bg-white p-[19px]">
            <p className="text-[22px] leading-[28.8px] font-bold">{question}</p>
            {DETAILS.map(([label, value]) => (
              // A small page shows less of the iPhone, and has to get to the answer.
              <div key={label} className={`space-y-1 ${label === "Change" ? "desk-only" : ""}`}>
                <p className="text-[11px] leading-[14px] text-[#62626c]">{label}</p>
                <p className="text-sm leading-[18px]">{value}</p>
              </div>
            ))}
          </div>
          {state === "approved" ? (
            <p className="text-[13px] leading-[19px] text-[#16a34a]">Request approved.</p>
          ) : (
            <div className={`space-y-3 text-center text-base font-bold ${state === "sending" ? "opacity-60" : ""}`}>
              <p data-tapped={tap === "approve"} className="iphone-card relative grid h-[50px] place-items-center rounded-full bg-linear-120 from-[#5b52ee] to-[#4338ca] text-white">
                {state === "sending" ? "Submitting..." : "Approve"}
                <Thumb on={tap === "approve"} className="top-1 left-[58%]" />
              </p>
              <p className="grid h-[50px] place-items-center rounded-full border border-[#e5e5eb] bg-white">Reject</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
