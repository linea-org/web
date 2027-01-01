import Image from "next/image";
import type { ReactNode } from "react";
import { Icon } from "@/components/scene/icon";
import type { Run } from "@/components/scene/runs";
import linea from "@/public/linea.svg";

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

/** Chrome's tab and toolbar, so a console window reads as a web app. */
export function BrowserBar({ run, path = `executions/${run.id}` }: { run: Run; path?: string }) {
  return (
    <div className="desk-only text-[13px] text-[#3c4043]">
      <div className="flex h-10 items-end bg-[#dfe5ee] pl-4">
        <span className="mr-5 mb-3.5">
          <Lights />
        </span>
        <span className="desk-tab relative flex h-[34px] w-60 items-center gap-2 rounded-t-[10px] bg-white pr-2 pl-3">
          <span className="grid size-4 shrink-0 place-items-center rounded-[4px] bg-[#4f39f6]">
            <Image src={linea} alt="" className="size-[11px] brightness-0 invert" />
          </span>
          <span className="truncate">{run.workflow} · Linea</span>
          <Icon name="x" className="ml-auto size-3.5" />
        </span>
        <Icon name="plus" className="mb-[9px] ml-3.5 size-4" />
        <Icon name="down" className="mr-4 mb-[9px] ml-auto size-4" />
      </div>
      <div className="flex h-10 items-center gap-4 border-b border-[#e1e5ea] bg-white px-4">
        <Icon name="back" className="size-[17px]" />
        <Icon name="forward" className="size-[17px] opacity-35" />
        <Icon name="replay" className="size-[15px] scale-x-[-1]" />
        <span className="flex h-[30px] min-w-0 flex-1 items-center gap-2.5 rounded-full bg-[#eaeff6] pr-3 pl-1.5 text-[#1f1f23]">
          <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-white">
            <Icon name="controls" className="size-3" />
          </span>
          <span className="min-w-0 truncate">
            platform.getlinea.app<span className="text-[#5f6368]">/w/acme/{path}</span>
          </span>
          <Icon name="star" className="ml-auto size-[15px] shrink-0 text-[#5f6368]" />
        </span>
        <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-[#a8401b] text-[11px] font-medium text-white">M</span>
        <Icon name="more" className="size-4 shrink-0" />
      </div>
    </div>
  );
}

/** A browser window that stands on the page by itself. A small page has no room for tabs, so it gets one plain bar. */
export function AppWindow({ run, path, className = "", children }: { run: Run; path?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`app-window ${className}`}>
      <BrowserBar run={run} path={path} />
      <div className="phone-only h-11 shrink-0 items-center gap-4 border-b border-[#e1e5ea] bg-[#dfe5ee] px-4 text-[13px] text-[#1f1f23]">
        <Lights />
        <span className="flex h-7 flex-1 items-center justify-center rounded-full bg-white">platform.getlinea.app</span>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}
