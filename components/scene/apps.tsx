import Image, { type StaticImageData } from "next/image";
import { Icon, type IconName } from "@/components/scene/icon";
import chrome from "@/public/linea/scene/apps/chrome.svg";
import finder from "@/public/linea/scene/apps/finder.webp";
import github from "@/public/linea/scene/apps/github.svg";

/**
 * The apps on the desktop. Finder, Chrome and GitHub are their owners' own files, unaltered. To show a neutral icon for
 * one instead, swap its line for a plain one, such as `{ icon: "folder", from: "#8fc9f7", to: "#3f8fe0" }`.
 */
type App =
  /** `size` is the file's width on a 48px tile: Finder's file has a margin around the icon, Chrome's has none. */
  { file: StaticImageData; size: number; plate?: string } | { icon: IconName; from: string; to: string };

const APPS = {
  finder: { file: finder, size: 59.65 },
  chrome: { file: chrome, size: 48 },
  github: { file: github, size: 48, plate: "#000" },
  terminal: { icon: "terminal", from: "#4b4b52", to: "#1c1c21" },
} as const satisfies Record<string, App>;

export function AppIcon({ app, className = "" }: { app: keyof typeof APPS; className?: string }) {
  const it: App = APPS[app];
  const plate = "icon" in it ? `linear-gradient(${it.from}, ${it.to})` : it.plate;
  return (
    <span className={`relative grid size-12 shrink-0 place-items-center rounded-[13px] text-white ${className}`} style={{ background: plate }}>
      {"icon" in it ? (
        <Icon name={it.icon} className="size-6" />
      ) : (
        <Image src={it.file} alt="" unoptimized className="h-auto max-w-none" style={{ width: it.size, margin: (48 - it.size) / 2 }} />
      )}
    </span>
  );
}
