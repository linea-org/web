const TAG_DOT: Record<string, string> = {
  Replay: "bg-orange-800",
  Runtime: "bg-sky-800",
  SDK: "bg-violet-800",
  Builder: "bg-pink-800",
  Ops: "bg-emerald-800",
  Memory: "bg-amber-800",
};

const TAG_BADGE: Record<string, string> = {
  Replay: "border-orange-800/40 text-orange-800",
  Runtime: "border-sky-800/40 text-sky-800",
  SDK: "border-violet-800/40 text-violet-800",
  Builder: "border-pink-800/40 text-pink-800",
  Ops: "border-emerald-800/40 text-emerald-800",
  Memory: "border-amber-800/40 text-amber-800",
};

export function tagDot(tag: string): string {
  return TAG_DOT[tag] ?? "bg-white/40";
}

export function tagBadge(tag: string): string {
  return TAG_BADGE[tag] ?? "border-white/25 text-muted";
}

/** Rounded tag pill; pair with `tagBadge` for the colour. */
export const TAG_PILL =
  "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] leading-4 font-medium tracking-tight";
