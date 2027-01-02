import type { CSSProperties, ReactNode } from "react";

/**
 * A demo to watch. Nothing in it can be clicked, selected, focused or scrolled, and scrolling over it scrolls the page.
 * People who cannot see it get `says` instead.
 */
export function Demo({ says, className = "", style, children }: { says: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <>
      <p className="sr-only">{says}</p>
      <div inert aria-hidden className={`scene-demo ${className}`} style={style}>
        {children}
      </div>
    </>
  );
}
