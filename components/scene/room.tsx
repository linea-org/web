import type { ReactNode } from "react";
import "./scene.css";

/** A demo in a box of its own size. It is part of the page from the start, on its first picture, before any script runs. People who cannot see it get `says`. */
export function Demo({ name, says, children }: { name: string; says: string; children: ReactNode }) {
  return (
    <div data-arrive="" className={`later ${name}-later`}>
      <p className="sr-only">{says}</p>
      {children}
    </div>
  );
}
