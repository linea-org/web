import type { ReactNode } from "react";
import { Paint } from "@/components/site/paint";
import { HEADING } from "@/components/site/words";

/** A page's last word: one line and one button, under the canyon's sky. */
export function NextStep({ placement, title, children }: { placement: string; title: string; children: ReactNode }) {
  return (
    <section data-cta-placement={placement} data-ga-location={placement} className="part part-in">
      <div data-arrive="" className="next-step">
        <div aria-hidden className="next-sky scenery">
          <Paint name="next" widths={[1200, 2400]} phone="39.99rem" least={1120} />
        </div>
        <h2 className={HEADING}>{title}</h2>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}
