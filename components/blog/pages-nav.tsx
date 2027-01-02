import Link from "next/link";
import { Button } from "@/components/landing/button";
import { pageHref, pageLinks } from "@/lib/blog-pages";

const NUMBER = "grid size-10 place-items-center rounded-md text-sm font-medium tabular-nums";

/** The numbered pages under a list of posts. A single page needs none. */
export function PagesNav({ base, page, pages, label }: { base: string; page: number; pages: number; label: string }) {
  if (pages < 2) return null;
  // A phone has no room for a long row between the two buttons, so the numbers go under them.
  const numbers = pages > 3 ? "max-sm:order-last max-sm:basis-full" : "";

  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap max-lg:mb-5 items-center justify-center gap-x-2 gap-y-3">
      {page > 1 ? (
        <Button href={pageHref(base, page - 1)} variant="secondary" ctaId="previous_page" className="h-10!">
          Previous
        </Button>
      ) : null}
      <ol className={`flex justify-center gap-0.5 ${numbers}`}>
        {pageLinks(page, pages).map((item, i) => (
          <li key={item === "gap" ? `gap-${i}` : item}>
            {item === "gap" ? (
              <span aria-hidden className={`${NUMBER} text-muted`}>
                …
              </span>
            ) : (
              <Link
                href={pageHref(base, item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
                data-cta-id="page_number"
                className={`${NUMBER} lp-press ${item === page ? "bg-white text-black" : "text-muted hover:bg-white/[0.04] hover:text-foreground active:bg-white/[0.07]"}`}
              >
                {item}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {page < pages ? (
        <Button href={pageHref(base, page + 1)} variant="secondary" ctaId="next_page" className="h-10!">
          Next
        </Button>
      ) : null}
    </nav>
  );
}
