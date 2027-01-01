"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { Console, PromptHint } from "@/components/scene/console";
import { Icon, type IconName } from "@/components/scene/icon";
import { IPhone, StatusIcons } from "@/components/scene/iphone";
import { CHAPTERS, FOLLOW_UP, RUN, type Story } from "@/components/scene/story";
import { useStory } from "@/components/scene/use-story";
import { MESSAGE, ORIGINAL_REPLY } from "@/lib/replay-demo";
import linea from "@/public/linea.svg";
import cat from "@/public/linea/scene/cat.webp";
import dusk from "@/public/linea/scene/dusk.webp";
import github from "@/public/linea/scene/github.svg";

/* ---------- The computer ---------- */

const MENUS = ["File", "Edit", "View", "History", "Window", "Help"];

function MenuBar() {
  return (
    <div aria-hidden className="desk-only relative z-10 flex h-8 items-center bg-[#201d3a]/35 px-4 text-[13.5px] text-white backdrop-blur-xl">
      <Image src={linea} alt="" className="mr-5 h-[17px] w-auto brightness-0 invert" />
      <span className="mr-5 font-semibold">Browser</span>
      {MENUS.map((menu) => (
        <span key={menu} className="mr-5">
          {menu}
        </span>
      ))}
      <span className="ml-auto flex items-center gap-4">
        <svg viewBox="0 0 27 13" className="h-[13px] w-[27px]">
          <rect x=".5" y=".5" width="23" height="12" rx="3.6" fill="none" stroke="currentColor" opacity=".45" />
          <rect x="2" y="2" width="17" height="9" rx="2.2" fill="currentColor" />
          <path d="M25 4.4v4.2c.9-.3 1.5-1.1 1.5-2.1s-.6-1.8-1.5-2.1Z" fill="currentColor" opacity=".5" />
        </svg>
        <Icon name="wifi" className="size-4" />
        <Icon name="search" className="size-[15px]" />
        <Icon name="controls" className="size-4" />
        <span>Thu Dec 31&ensp;5:42 AM</span>
      </span>
    </div>
  );
}

const LIGHTS = [
  { fill: "#ff5f57", ink: "#7d0f0a", mark: <path d="M3.9 3.9l4.2 4.2M8.1 3.9l-4.2 4.2" /> },
  { fill: "#febc2e", ink: "#855000", mark: <path d="M3.1 6h5.8" /> },
  { fill: "#28c840", ink: "#05560f", mark: <path d="M3.5 7.3V3.5h3.8zM8.5 4.7v3.8H4.7z" fill="currentColor" stroke="none" /> },
];

/** The window buttons. Dots until the pointer is over the group, then all three show their mark. They do nothing. */
function Lights() {
  return (
    <span aria-hidden className="group/lights flex cursor-default gap-2">
      {LIGHTS.map(({ fill, ink, mark }) => (
        <svg key={fill} viewBox="0 0 12 12" className="size-3" style={{ color: ink }}>
          <circle cx="6" cy="6" r="5.75" fill={fill} stroke="#000" strokeOpacity=".14" strokeWidth=".5" />
          <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className="opacity-0 group-hover/lights:opacity-100">
            {mark}
          </g>
        </svg>
      ))}
    </span>
  );
}

function BrowserBar() {
  return (
    <div aria-hidden className="desk-only text-[13px] text-[#3a3a3e]">
      <div className="flex h-[42px] items-end bg-[#e3e3e6] pl-[18px]">
        <span className="mr-5 mb-[15px]">
          <Lights />
        </span>
        <span className="desk-tab relative flex h-[34px] w-60 items-center gap-2 rounded-t-[10px] bg-[#f7f7f8] px-3">
          <span className="grid size-4 place-items-center rounded-[4px] bg-[#4f39f6]">
            <Image src={linea} alt="" className="size-[11px] brightness-0 invert" />
          </span>
          {RUN.name} · Linea
          <Icon name="x" className="ml-auto size-3.5 opacity-60" />
        </span>
        <Icon name="plus" className="mb-[9px] ml-3 size-4 opacity-60" />
      </div>
      <div className="flex h-[42px] items-center gap-4 border-b border-[#dfdfe3] bg-[#f7f7f8] px-4">
        <Icon name="back" className="size-[17px] opacity-80" />
        <Icon name="forward" className="size-[17px] opacity-30" />
        <Icon name="replay" className="size-[15px] scale-x-[-1] opacity-80" />
        <span className="flex h-[30px] flex-1 items-center gap-2 rounded-full bg-[#e9e9ec] px-3.5 text-[#1f1f23]">
          <Icon name="lock" className="size-3 opacity-60" />
          <span>
            {RUN.address.split("/")[0]}
            <span className="opacity-55">{RUN.address.slice(RUN.address.indexOf("/"))}</span>
          </span>
        </span>
        <Icon name="more" className="size-4 opacity-70" />
      </div>
    </div>
  );
}

const DOCK: readonly { icon: IconName; from: string; to: string; open?: boolean }[] = [
  { icon: "folder", from: "#8fc9f7", to: "#3f8fe0" },
  { icon: "globe", from: "#ffffff", to: "#dfe7f2", open: true },
  { icon: "chat", from: "#7fe0a0", to: "#26a957", open: true },
  { icon: "terminal", from: "#4b4b52", to: "#1c1c21" },
];

const TILE = "relative grid size-12 place-items-center rounded-[12px]";
const RAISED = "shadow-[0_2px_5px_rgb(60_30_10/0.28),inset_0_0.5px_0_rgb(255_255_255/0.6)]";

/**
 * Plain icons, Linea, and the one app Linea connects to whose logo may be shown here. GitHub's file is its own, with its
 * clear space built in, on flat black with no effects, as its guidelines ask.
 */
function Dock() {
  return (
    <div aria-hidden className="desk-only absolute bottom-2 left-1/2 flex h-[68px] -translate-x-1/2 items-center gap-2.5 rounded-[22px] border border-white/40 bg-[#fff6e8]/35 px-2.5 backdrop-blur-xl">
      {DOCK.map(({ icon, from, to, open }) => (
        <span key={icon} className={`${TILE} ${RAISED}`} style={{ background: `linear-gradient(${from}, ${to})`, color: icon === "globe" ? "#31507c" : "#fff" }}>
          <Icon name={icon} className="size-6" />
          {open ? <i className="absolute -bottom-[7px] size-1 rounded-full bg-[#1d1712]/70" /> : null}
        </span>
      ))}
      <span className={`${TILE} ${RAISED} bg-linear-to-b from-[#6a57ff] to-[#4330dd]`}>
        <Image src={linea} alt="" className="size-7 brightness-0 invert" />
      </span>
      <span className={`${TILE} overflow-hidden bg-black`}>
        <Image src={github} alt="" unoptimized className="size-12" />
      </span>
      <i className="mx-0.5 h-10 w-px bg-[#1d1712]/20" />
      <span className="grid size-12 place-items-center rounded-[12px] bg-gradient-to-b from-white/85 to-white/45 text-[#5b5f68]">
        <Icon name="trash" className="size-6" />
      </span>
    </div>
  );
}

/** What the screen is part of. Drawn from the outside in; the light comes from behind and to the left. */
function Computer() {
  return (
    <span aria-hidden className="desk-only">
      <i className="desk-shade" />
      <svg viewBox="0 0 1766 170" className="desk-stand">
        <defs>
          <filter id="stand-blur" x="-10%" y="-200%" width="120%" height="500%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <linearGradient id="stand-neck" x1="0" x2="1">
            <stop offset="0" stopColor="#f4e8d9" />
            <stop offset=".025" stopColor="#cfc8c3" />
            <stop offset=".45" stopColor="#bcb6b3" />
            <stop offset="1" stopColor="#8e888a" />
          </linearGradient>
          <linearGradient id="stand-shade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1f1819" stopOpacity=".78" />
            <stop offset=".4" stopColor="#2c2223" stopOpacity=".34" />
            <stop offset="1" stopColor="#2c2223" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="stand-foot" x1="0" x2="1" y1="0" y2=".25">
            <stop offset="0" stopColor="#fbf0e2" />
            <stop offset=".5" stopColor="#d9d2cc" />
            <stop offset="1" stopColor="#aaa3a3" />
          </linearGradient>
        </defs>
        <ellipse cx="898" cy="156" rx="238" ry="8" fill="#3a1d1c" opacity=".7" filter="url(#stand-blur)" />
        <path d="M688 104h390l26 46H662z" fill="url(#stand-foot)" />
        <path d="M694 104h378l6 12H688z" fill="#463838" opacity=".3" />
        <path d="M694 0h378v107H694z" fill="url(#stand-neck)" />
        <path d="M694 0h378v107H694z" fill="url(#stand-shade)" />
        <path d="M662 150h442v3a5 5 0 0 1-5 5H667a5 5 0 0 1-5-5z" fill="#77706f" />
        <path d="M662 150.5h442" stroke="#fffaf0" strokeWidth="1.5" opacity=".85" />
      </svg>
      <i className="desk-metal" />
      <i className="desk-glass" />
      <i className="desk-shine" />
      <i className="desk-camera" />
    </span>
  );
}

/* ---------- What the customer sees ---------- */

function Typing() {
  return (
    <span className="inline-flex h-5 items-center gap-1" role="img" aria-label="Writing a reply">
      {[0, 1, 2].map((i) => (
        <i key={i} className="console-dot size-1.5 rounded-full bg-[#8a8a91]" style={{ animationDelay: `${i * 140}ms` }} />
      ))}
    </span>
  );
}

/** They only ever get the first reply: a replay does not send again. */
function CustomerChat({ story }: { story: Story }) {
  const theirs = "ml-auto w-fit max-w-full rounded-[18px] rounded-br-[6px] bg-[#1f7a5c] px-3 py-1.5 text-white";
  const ours = "w-fit max-w-[88%] rounded-[18px] rounded-bl-[6px] bg-[#ececee] px-3 py-1.5";

  return (
    <div
      role="group"
      aria-label="What the customer sees"
      className="desk-only desk-window-back absolute! top-[478px] left-[12px] flex h-[484px] w-[288px] flex-col overflow-hidden rounded-[12px] bg-white text-left text-[13px] leading-5 text-[#19191c]"
    >
      <div aria-hidden className="relative flex h-9 items-center justify-center border-b border-[#e3e3e6] bg-[#f4f4f5] text-[13px] font-semibold">
        <span className="absolute left-3">
          <Lights />
        </span>
        Acme support
      </div>
      <div className="flex-1 space-y-2.5 p-3 pt-4">
        <p className={`console-in ${theirs}`} data-in={story.asked}>
          {MESSAGE}
        </p>
        <div className="relative">
          <p className={`console-in ${ours}`} data-in={story.reply === "sent"}>
            {ORIGINAL_REPLY}
          </p>
          {story.reply === "typing" ? (
            <span className="console-pop absolute top-0 left-0 rounded-[18px] rounded-bl-[6px] bg-[#ececee] px-3 py-1.5">
              <Typing />
            </span>
          ) : null}
        </div>
        <p className={`console-in ${theirs}`} data-in={story.followUp}>
          {FOLLOW_UP}
        </p>
      </div>
      {/* A picture of a message field: there is nobody to write to. */}
      <div aria-hidden className="m-3 mt-0 flex h-9 items-center rounded-full border border-[#d9d9de] pr-1 pl-3.5 text-[#6d6d75]">
        Message
        <span className="ml-auto grid size-7 place-items-center rounded-full bg-[#1f7a5c] text-white">
          <Icon name="up" className="size-4" />
        </span>
      </div>
    </div>
  );
}

/** The customer's answer as the support app announces it: the moment that sends Maya to the run. A picture, not a control. */
function Notice({ shown }: { shown: boolean }) {
  return (
    <div
      aria-hidden
      data-in={shown}
      className="desk-notice desk-only absolute top-[42px] right-3.5 z-20 flex w-[344px] items-center gap-3 rounded-[20px] p-3 text-left text-[13px] leading-[18px] text-[#19191c]"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-[10px] text-white" style={{ background: "linear-gradient(#7fe0a0, #26a957)" }}>
        <Icon name="chat" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex font-semibold">
          Acme support
          <span className="ml-auto text-xs font-normal text-[#5c5c63]">now</span>
        </span>
        <span className="block">{FOLLOW_UP}</span>
      </span>
    </div>
  );
}

function Cursor({ ref }: { ref: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} aria-hidden className="scene-cursor">
      <div style={{ transformOrigin: "0 0" }}>
        <svg viewBox="0 0 17 24" className="desk-only h-[25px] w-[18px] drop-shadow-[0_1.5px_1.5px_rgb(0_0_0/0.35)]">
          <path d="M1 1v17.2l4.1-3.9 2.7 6.5 3-1.3-2.7-6.3h5.700L1 1Z" fill="#000" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
        <span className="desk-only absolute top-[22px] left-[13px] rounded-md bg-[#b04e27] px-1.5 text-[12px] leading-[18px] font-medium whitespace-nowrap text-white">
          Maya
        </span>
        <span className="phone-only absolute! size-9 -translate-1/2 rounded-full border-2 border-white/80 bg-[#3a3a44]/35 shadow-[0_1px_6px_rgb(0_0_0/0.3)]" />
      </div>
    </div>
  );
}

/* ---------- The story's own controls, which are not part of any app ---------- */

function Transport({ player, progressRef }: { player: ReturnType<typeof useStory>; progressRef: React.Ref<HTMLDivElement> }) {
  const { chapter, yours, still, stopped, goTo } = player;
  const round = "console-press grid h-9 min-w-9 place-items-center rounded-full border border-(--foreground)/25 bg-[#fdf3e0]/80 text-(--foreground) hover:bg-[#fffaf0]";
  return (
    <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-2 text-sm">
      <span className="font-medium max-lg:order-last">Simulated example</span>
      <div ref={progressRef} role="group" aria-label="Parts of the example" className="flex sm:gap-2">
        {CHAPTERS.map((item, i) => {
          const on = !yours && i === chapter;
          return (
            <button
              key={item.label}
              type="button"
              aria-current={on ? "step" : undefined}
              onClick={() => goTo(i)}
              className={`console-press relative h-10 rounded-md px-[7px] text-xs font-medium whitespace-nowrap sm:px-2 sm:text-sm ${on ? "" : "hover:text-black"}`}
            >
              {item.label}
              <span aria-hidden className="absolute inset-x-[7px] bottom-1 h-0.5 overflow-hidden rounded-full bg-(--foreground)/20 sm:inset-x-2">
                <span
                  data-fill
                  className={`block size-full origin-left rounded-full bg-[#a8401b] ${yours ? "opacity-0" : ""}`}
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5">
        {still || yours ? null : (
          <button type="button" aria-label={stopped ? "Play the example" : "Pause the example"} onClick={() => player.setStopped(!stopped)} className={round}>
            <Icon name={stopped ? "play" : "pause"} className="size-3.5 fill-current" />
          </button>
        )}
        <button type="button" onClick={() => goTo(0)} aria-label="Start again" className={`${round} ${yours ? "inline-flex! items-center gap-1.5 px-3.5" : ""}`}>
          <Icon name="replay" className="size-3.5" />
          {yours ? <span className="font-medium">Start again</span> : null}
        </button>
        <PromptHint player={player} />
      </div>
    </div>
  );
}

/** Pointing at a window or focusing it pauses the story. Using a control in it hands the desktop to the visitor. */
function Window({ player, className, children }: { player: ReturnType<typeof useStory>; className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={box}
      onPointerMove={(event) => {
        if (event.movementX || event.movementY) player.hold();
      }}
      onPointerDown={player.hold}
      onPointerLeave={() => {
        if (!box.current?.contains(document.activeElement)) player.release();
      }}
      onFocus={player.hold}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) player.release();
      }}
      className={className}
    >
      {children}
    </div>
  );
}

/**
 * A computer screen and an iPhone, drawn at their real sizes and scaled to fit the page. On a small page the computer
 * goes away and the same console shows its own narrow layout in a phone.
 */
export function Desktop() {
  const root = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const player = useStory(root, cursor, progress);

  return (
    <div role="group" aria-label="Simulated example of a Linea run" className="flex flex-1 flex-col">
      <div className="desk-fit scene-rise" style={{ "--i": 4, "--rise": "28px" } as CSSProperties}>
        <div ref={root} className="desk">
          <Computer />
          <span aria-hidden className="desk-cat">
            <Image src={cat} alt="" fill sizes="160px" loading="eager" />
            <i className="scene-lid" style={{ left: "13.6%", top: "27.5%" }} />
            <i className="scene-lid" style={{ left: "66%", top: "27.5%" }} />
          </span>
          <div className="desk-screen">
            <Image src={dusk} alt="" fill sizes="(min-width: 64rem) 1250px, 1px" loading="eager" className="desk-only object-cover" />
            <MenuBar />
            <Window player={player} className="desk-window">
              <BrowserBar />
              <PhoneStatus />
              <div className="desk-page">
                <Console player={player} />
              </div>
            </Window>
            <CustomerChat story={player.story} />
            <Dock />
            <Notice shown={player.story.notice} />
          </div>
          <Window player={player} className="desk-iphone desk-only">
            <i aria-hidden className="desk-shade" />
            <IPhone key={player.run} story={player.story} still={player.still} />
          </Window>
          <Cursor ref={cursor} />
        </div>
      </div>
      <div className="scene-shelf">
        <Transport player={player} progressRef={progress} />
      </div>
    </div>
  );
}

/** The top of a phone's screen, for the small layout. */
function PhoneStatus() {
  return (
    <div aria-hidden className="phone-only h-[50px] items-center justify-between bg-(--c-page,#fafafa) pr-7 pl-10 text-[15px] font-semibold text-black">
      5:42
      <span className="absolute left-1/2 h-[30px] w-[106px] -translate-x-1/2 rounded-full bg-black" />
      <span className="origin-right scale-[.86]">
        <StatusIcons />
      </span>
    </div>
  );
}
