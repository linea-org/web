"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { Console } from "@/components/scene/console";
import { Icon, type IconName } from "@/components/scene/icon";
import { IPhone, Runs, StatusIcons } from "@/components/scene/iphone";
import { Demo } from "@/components/scene/demo";
import { Player } from "@/components/scene/player";
import { PULL_REQUEST, RUNS, WRONG_REVIEW, type Run } from "@/components/scene/runs";
import { ANSWER, PARTS, STORY_MS, sceneAt } from "@/components/scene/story";
import { useCursor } from "@/components/scene/use-cursor";
import { useScene } from "@/components/scene/use-scene";
import linea from "@/public/linea.svg";
import cat from "@/public/linea/scene/cat.webp";
import dusk from "@/public/linea/scene/dusk.webp";
import github from "@/public/linea/scene/github.svg";

/* ---------- The computer ---------- */

const MENUS = ["File", "Edit", "View", "History", "Window", "Help"];

function MenuBar() {
  return (
    <div className="desk-only relative z-10 flex h-8 items-center bg-[#201d3a]/35 px-4 text-[13.5px] text-white backdrop-blur-xl">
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

/** The window buttons. */
export function Lights() {
  return (
    <span className="flex gap-2">
      {["#ff5f57", "#febc2e", "#28c840"].map((fill) => (
        <i key={fill} className="size-3 rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.14)]" style={{ background: fill }} />
      ))}
    </span>
  );
}

/** Browser tabs and address, so a console window reads as a web app. */
export function BrowserBar({ run }: { run: Run }) {
  const address = `platform.getlinea.app/w/acme/executions/${run.id}`;
  return (
    <div className="desk-only text-[13px] text-[#3a3a3e]">
      <div className="flex h-[42px] items-end bg-[#e3e3e6] pl-[18px]">
        <span className="mr-5 mb-[15px]">
          <Lights />
        </span>
        <span className="desk-tab relative flex h-[34px] w-64 items-center gap-2 rounded-t-[10px] bg-[#f7f7f8] px-3">
          <span className="grid size-4 place-items-center rounded-[4px] bg-[#4f39f6]">
            <Image src={linea} alt="" className="size-[11px] brightness-0 invert" />
          </span>
          <span className="truncate">{run.workflow} · Linea</span>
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
            {address.split("/")[0]}
            <span className="opacity-55">{address.slice(address.indexOf("/"))}</span>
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
  { icon: "pull", from: "#5b6f8f", to: "#2c3b57", open: true },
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
    <div className="desk-only absolute bottom-2 left-1/2 flex h-[68px] -translate-x-1/2 items-center gap-2.5 rounded-[22px] border border-white/40 bg-[#fff6e8]/35 px-2.5 backdrop-blur-xl">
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
    <span className="desk-only">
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

/* ---------- The pull request ---------- */

/** Our own plain picture of a code review page. A replay does not post again, so the corrected review never shows here. */
function PullRequestWindow({ comment, answer }: { comment: "none" | "writing" | "posted"; answer: boolean }) {
  return (
    <div className="desk-only desk-window-back absolute! top-[400px] left-[12px] flex h-[484px] w-[281px] flex-col overflow-hidden rounded-[12px] bg-white text-left text-[13px] leading-5 text-[#19191c]">
      <div className="relative flex h-9 shrink-0 items-center justify-center border-b border-[#e3e3e6] bg-[#f4f4f5] font-semibold">
        <span className="absolute left-3">
          <Lights />
        </span>
        Pull request
      </div>
      <div className="p-3.5">
        <p className="text-[17px] leading-6 font-semibold">{PULL_REQUEST.title}</p>
        <p className="text-[#6d6d75]">Leo wants to merge 1 file</p>
        <div className="mt-3 overflow-hidden rounded-lg border border-[#dfdfe4] font-mono text-[11.5px] leading-[22px]">
          <p className="border-b border-[#dfdfe4] bg-[#f7f7f8] px-2.5 text-[#55555d]">{PULL_REQUEST.file}</p>
          {PULL_REQUEST.lines.map((line, i) => (
            <p key={line} className={`flex bg-[#e9f7ee] whitespace-nowrap ${i ? "font-bold text-[#b3261e]" : "text-[#55555d]"}`}>
              <span className="w-6 shrink-0 text-center font-normal text-[#7d8a82]">{i + 1}</span>
              <span className="truncate">+ {line}</span>
            </p>
          ))}
        </div>
      </div>
      <div className="desk-talk flex-1 space-y-3 border-t border-[#e9e9ec] p-3.5">
        <div className="relative">
          <div className="console-in flex gap-2.5" data-in={comment === "posted"}>
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#1f8a4c] text-white">
              <Icon name="check" className="size-4" />
            </span>
            <span>
              <span className="block font-semibold">Review agent</span>
              {WRONG_REVIEW}
            </span>
          </div>
          {comment === "writing" ? (
            <span className="console-pop absolute top-0 left-0 flex h-7 items-center gap-2.5 text-[#6d6d75]">
              <i className="console-dot size-2 rounded-full bg-[#8a8a91]" />
              Review agent is reading…
            </span>
          ) : null}
        </div>
        <div className="console-in flex gap-2.5" data-in={answer}>
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#a8401b] text-[12px] font-semibold text-white">P</span>
          <span>
            <span className="block font-semibold">Priya</span>
            {ANSWER}
          </span>
        </div>
      </div>
      <p className="m-3.5 mt-0 flex h-9 shrink-0 items-center rounded-lg border border-[#d9d9de] px-3 text-[#6d6d75]">Add a comment</p>
    </div>
  );
}

/** The teammate's answer as the code review app announces it: what sends Maya to the run. */
function Notice({ shown }: { shown: boolean }) {
  return (
    <div data-in={shown} className="desk-notice absolute z-20 flex items-center gap-3 rounded-[20px] p-3 text-left text-[13px] leading-[18px] text-[#19191c]">
      <span className="grid size-10 shrink-0 place-items-center rounded-[10px] text-white" style={{ background: "linear-gradient(#5b6f8f, #2c3b57)" }}>
        <Icon name="pull" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex font-semibold">
          {PULL_REQUEST.title}
          <span className="ml-auto text-xs font-normal text-[#5c5c63]">now</span>
        </span>
        <span className="block text-[#5c5c63]">Review agent: {WRONG_REVIEW}</span>
        <span className="block">Priya: {ANSWER}</span>
      </span>
    </div>
  );
}

function Cursor({ ref }: { ref: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="scene-cursor">
      <div style={{ transformOrigin: "0 0" }}>
        <svg viewBox="0 0 17 24" className="desk-only h-[25px] w-[18px] drop-shadow-[0_1.5px_1.5px_rgb(0_0_0/0.35)]">
          <path d="M1 1v17.2l4.1-3.9 2.7 6.5 3-1.3-2.7-6.3h5.7L1 1Z" fill="#000" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
        <span className="desk-only absolute top-[22px] left-[13px] rounded-md bg-[#b04e27] px-1.5 text-[12px] leading-[18px] font-medium whitespace-nowrap text-white">
          Maya
        </span>
        <span className="phone-only absolute! size-9 -translate-1/2 rounded-full border-2 border-white/80 bg-[#3a3a44]/35 shadow-[0_1px_6px_rgb(0_0_0/0.3)]" />
      </div>
    </div>
  );
}

const SAYS =
  "An agent reviewed a pull request that deletes the customers table and answered: looks good. In Linea, Maya opens the run, changes that step’s prompt to flag anything that deletes data, and replays only that step. It now answers: do not merge.";

/**
 * A computer screen and an iPhone, drawn at their real sizes and scaled to fit the page. On a small page the computer
 * goes away and the same console shows its own narrow layout in a phone.
 */
export function Desktop() {
  const desk = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const drawCursor = useCursor(desk, cursor);
  const { scene, root, paused, player } = useScene({ placement: "home_demo", length: STORY_MS, parts: PARTS, at: sceneAt, onFrame: drawCursor });

  return (
    <div ref={root} className="flex flex-1 flex-col">
      <Demo says={SAYS} className="desk-fit scene-rise" style={{ "--i": 4, "--rise": "28px" } as CSSProperties}>
        <div ref={desk} className="desk" data-ending={scene.ending} data-paused={paused}>
          <Computer />
          <span className="desk-cat">
            <Image src={cat} alt="" fill sizes="160px" loading="eager" />
            <i className="scene-lid" style={{ left: "13.6%", top: "27.5%" }} />
            <i className="scene-lid" style={{ left: "66%", top: "27.5%" }} />
          </span>
          <div className="desk-screen">
            <Image src={dusk} alt="" fill sizes="(min-width: 64rem) 1250px, 1px" loading="eager" className="desk-only object-cover" />
            <MenuBar />
            <div className="desk-window">
              <BrowserBar run={RUNS.first} />
              <PhoneStatus />
              <div className="desk-page">
                <Console view={scene.view} paused={paused} />
              </div>
            </div>
            <PullRequestWindow comment={scene.comment} answer={scene.answer} />
            <Dock />
            <Notice shown={scene.notice} />
          </div>
          <div className="desk-iphone desk-only">
            <i className="desk-shade" />
            <IPhone>
              <Runs open={scene.phone === "run"} listed={scene.listed} tap={scene.tap} />
            </IPhone>
          </div>
          <Cursor ref={cursor} />
        </div>
      </Demo>
      <div className="scene-shelf">
        <Player name="replay" {...player} />
      </div>
    </div>
  );
}

/** The top of a phone's screen, for the small layout. */
function PhoneStatus() {
  return (
    <div className="phone-only h-[50px] items-center justify-between bg-(--c-page,#fafafa) pr-7 pl-10 text-[15px] font-semibold text-black">
      5:42
      <span className="absolute left-1/2 h-[30px] w-[106px] -translate-x-1/2 rounded-full bg-black" />
      <span className="origin-right scale-[.86]">
        <StatusIcons />
      </span>
    </div>
  );
}
