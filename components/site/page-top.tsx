import type { ReactNode } from "react";

/** The top of a page, in its reading column: its name, its heading, one sentence and at most one thing to do. */
export function PageTop({ eyebrow, title, children, action }: { eyebrow?: string; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="top part-in column">
      {eyebrow ? <p className="top-eyebrow">{eyebrow}</p> : null}
      <h1 className="font-serif leading-[1.03] font-normal tracking-[-0.03em] text-balance">{title}</h1>
      {children ? <p className="top-says">{children}</p> : null}
      {action ? <div data-main-cta className="mt-6">{action}</div> : null}
    </header>
  );
}
