import { HOME_H1 } from "@/components/landing/section";
import { Button } from "@/components/landing/ui";
import { DOCS_URL, PLATFORM_URL } from "@/lib/docs";

/** The home page's one ending. `#audience` used to be a section here; who Linea is for is now on /audience. */
export function Close() {
  return (
    <div id="audience" className="scroll-mt-14 px-5 pt-10 sm:px-8 lg:pt-14">
      <section
        id="start"
        data-ga-location="closing_cta"
        className="relative scroll-mt-20 overflow-hidden rounded-[14px] bg-[linear-gradient(180deg,var(--stage-sky)_0%,var(--stage-mist)_55%,var(--stage-floor)_100%)] px-5 py-16 text-center text-[#1c1917] sm:px-8 lg:py-24"
      >
        <div aria-hidden className="lp-noise absolute inset-0" />
        <div className="relative">
          <h2 className={HOME_H1}>Ready to build with Linea?</h2>
          <p className="mt-3 text-lg leading-7">Free during early access.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button href={PLATFORM_URL} externalIcon={false} className="h-11! border-black! bg-black! px-5! text-base! text-white!">
              Join the waitlist
            </Button>
            <Button href={DOCS_URL} variant="secondary" className="h-11! border-black/30! bg-transparent! px-5! text-base! text-[#1c1917]!">
              Read the docs
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
