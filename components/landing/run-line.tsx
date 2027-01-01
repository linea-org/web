import type { ReactNode } from "react";

/**
 * The one run the home page follows, drawn the same way in every scene: a line of steps straight on the
 * page background, sideways from `lg` and downwards on phones.
 *
 * Colour carries meaning here and only here: rust is failed, blue is recovered or saved, the rest is
 * neutral. Every state also has its own mark and its own words for screen readers.
 */
export type StepState = "done" | "waiting" | "running" | "rerunning" | "failed" | "stopped" | "recovered";

export type RunLineStep = {
  id: string;
  title: string;
  state: StepState;
  /** What screen readers hear instead of the state's usual words. */
  stateText?: string;
  /** What the step produced, hung under its mark. */
  children?: ReactNode;
  /** Lets the content use the next step's column too (from `lg`). */
  wide?: boolean;
  /** Phones: a saved fact travels down this step's line to the next one. */
  carries?: boolean;
};

const STATE_TEXT: Record<StepState, string> = {
  done: "done",
  waiting: "not started",
  running: "running",
  rerunning: "running again",
  failed: "wrong result",
  stopped: "stopped",
  recovered: "done on the second try",
};

const MARK: Record<StepState, string> = {
  done: "border-white/30 bg-[#0d0d0e] text-foreground",
  waiting: "border-dashed border-white/25 bg-black text-transparent",
  running: "border-white/15 bg-[#0d0d0e] text-foreground",
  rerunning: "border-[#9dbde4]/25 bg-[#0d0d0e] text-[#9dbde4]",
  failed: "border-[#c45c32] bg-[#c45c32] text-white",
  stopped: "border-[#c45c32] bg-[#0d0d0e] text-[#f0a27f]",
  recovered: "border-[#9dbde4] bg-[#9dbde4] text-black",
};

const GLYPH: Partial<Record<StepState, string>> = {
  done: "M5 12.4 10 17 19 7.4",
  recovered: "M5 12.4 10 17 19 7.4",
  failed: "M12 5.5v8M12 18.2v.1",
  stopped: "M7 7l10 10M17 7 7 17",
};

export function StepMark({ state, small = false }: { state: StepState; small?: boolean }) {
  const busy = state === "running" || state === "rerunning";

  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-300 ${small ? "size-7" : "size-10 lg:size-14"} ${MARK[state]}`}
    >
      {busy ? (
        <svg viewBox="0 0 40 40" className="absolute -inset-px motion-safe:animate-spin">
          <circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="34 86" strokeLinecap="round" />
        </svg>
      ) : null}
      {GLYPH[state] ? (
        <svg viewBox="0 0 24 24" className={small ? "size-3.5" : "size-5 lg:size-7"}>
          <path d={GLYPH[state]} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
}

export function RunLine({
  steps,
  label,
  className = "",
}: {
  steps: readonly RunLineStep[];
  label: string;
  className?: string;
}) {
  return (
    <ol aria-label={label} className={`text-left lg:grid lg:grid-cols-4 ${className}`}>
      {steps.map((step, index) => {
        const next = steps[index + 1];

        return (
          <li
            key={step.id}
            // A wide step reaches over the next column, so it must also sit above it to be clickable there.
            className={`relative grid min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 lg:flex lg:flex-col lg:items-center ${step.wide ? "lg:z-10" : ""}`}
          >
            {next ? (
              <span
                aria-hidden
                className={`absolute top-10 bottom-0 left-5 border-l lg:top-[4.25rem] lg:bottom-auto lg:left-[calc(50%+1.75rem)] lg:w-[calc(100%-3.5rem)] lg:border-t lg:border-l-0 ${next.state === "waiting" ? "border-dashed border-white/25" : step.carries ? "border-[#9dbde4] max-lg:border-l-2 lg:border-white/30" : "border-white/30"}`}
              />
            ) : null}
            <div className="row-start-1 lg:order-2">
              <StepMark state={step.state} />
            </div>
            <p className="row-start-1 flex min-h-10 items-center text-lg font-medium tracking-tight max-[374px]:text-base lg:order-1 lg:text-xl">
              {step.title}
              <span className="sr-only">: {step.stateText ?? STATE_TEXT[step.state]}</span>
            </p>
            {step.children ? (
              <div className={`col-start-2 min-w-0 pb-4 lg:order-3 lg:pb-0 ${step.wide ? "lg:w-[200%] lg:self-start" : "lg:w-full"}`}>
                <span aria-hidden className={`hidden h-6 border-l border-white/30 lg:block ${step.wide ? "ml-[25%]" : "ml-[50%]"}`} />
                {step.children}
              </div>
            ) : next ? (
              <div aria-hidden className="col-start-2 h-4 lg:hidden" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/** What the customer wrote, under "Ticket received". */
export function CustomerMessage({ children }: { children: string }) {
  return (
    <p className="w-fit rounded-[14px] rounded-tl-[4px] bg-white/[0.09] px-4 py-2.5 text-base leading-6 text-balance lg:mx-auto lg:max-w-56 lg:rounded-[14px] lg:text-lg">
      {children}
    </p>
  );
}
