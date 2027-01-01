import type { ComponentProps } from "react";

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-[#9dbde4] focus-visible:ring-offset-2 focus-visible:ring-offset-black";

/** The one main button of a scene. */
export function SceneButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={`lp-btn lp-btn-primary inline-flex h-11 min-w-40 shrink-0 items-center justify-center rounded-md bg-white px-5 text-base font-medium tracking-tight text-black ${FOCUS}`}
    />
  );
}

export function StartOver(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex h-10 shrink-0 items-center rounded-md text-sm text-muted underline decoration-white/25 underline-offset-4 transition-colors hover:text-foreground ${FOCUS}`}
    >
      Start over
    </button>
  );
}
