import type { ReactNode } from "react";

/**
 * The blog list's vertical rhythm. Every section pads by the same amount on each
 * side, so two adjacent sections sit 96 / 112 / 128px apart.
 */
export const SECTION_Y = "pt-12 sm:pt-14 lg:pt-16 pb-12 sm:pb-14 lg:pb-16";
/** Space between a section heading and the content it introduces. */
export const HEADING_GAP = "mt-10 sm:mt-12";

/**
 * Three cards that swipe sideways on phones (bleeding to the screen edge, next
 * card peeking) and sit in a 3-column grid from `md`. The parent must pad with
 * px-5 sm:px-8. Reveal lives on the row: a view() timeline inside a horizontal
 * scroller would track the wrong axis.
 */
export const SWIPE_ROW =
  "lp-reveal -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden";
export const SWIPE_ITEM = "w-[85%] shrink-0 snap-start sm:w-[60%] md:w-auto";

export function Container({ children, className = "", gaLocation }: { children: ReactNode; className?: string; /** Names this block for the GA4 `location` parameter (see lib/analytics.ts). */ gaLocation?: string }) {
  return (
    <div data-ga-location={gaLocation} className={`px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  );
}
