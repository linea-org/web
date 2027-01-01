import type { ReactNode } from "react";

/** The top of a page: its name, its heading, and beside them one sentence and at most one thing to do. */
export function PageTop({ eyebrow, title, children, action }: { eyebrow?: string; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="top part-in">
      <div>
        {eyebrow ? <p className="top-eyebrow">{eyebrow}</p> : null}
        <h1 className="font-serif leading-[1.03] font-normal tracking-[-0.03em] text-balance">{title}</h1>
      </div>
      {children || action ? (
        <div className="top-side">
          {children ? <p className="text-base leading-6 text-pretty text-soft sm:text-lg sm:leading-7">{children}</p> : null}
          {action ? <div data-main-cta className="mt-5">{action}</div> : null}
        </div>
      ) : null}
    </header>
  );
}
