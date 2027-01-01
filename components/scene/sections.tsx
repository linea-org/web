import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/landing/button";
import { Icon } from "@/components/scene/icon";
import { Later } from "@/components/scene/later";
import { DOCS_URL, PLATFORM_URL } from "@/lib/docs";
import dusk from "@/public/linea/scene/canyon-dusk.webp";
import gold from "@/public/linea/scene/canyon-gold.webp";
import wall from "@/public/linea/scene/wall.webp";

/** What a section says: a heading, a sentence and one link onward. */
function Words({ title, children, href, link }: { title: string; children: string; href: string; link: string }) {
  return (
    <div className="part-words">
      <h2 className="font-serif leading-[1.06] font-normal tracking-[-0.025em] text-balance">{title}</h2>
      <div>
        <p className="part-sentence text-base leading-6 text-pretty sm:text-lg sm:leading-7">{children}</p>
        <Link href={href} className="part-link mt-3 inline-flex min-h-11 items-center gap-1.5 text-base font-medium">
        <span className="underline decoration-1 underline-offset-[5px]">{link}</span>
        <Icon name="forward" className="size-4" />
      </Link>
      </div>
    </div>
  );
}

/**
 * The page below the first screen. Each section shows one thing Linea does, and the landscape carries on down the page:
 * the front of the rock shelf, then paper, the canyon late in the day, and the canyon after sunset.
 */
export function Sections() {
  return (
    <>
      <section data-cta-placement="home_crash" className="part part-crash">
        <div aria-hidden className="part-wall">
          <Image src={wall} alt="" sizes="(min-width: 90rem) 100vw, 1440px" />
        </div>
        <div className="part-in">
          <Words title="A crash doesn’t lose the run." href="/runtime" link="How the runtime recovers">
            When a worker stops, another takes over once its 30-second claim runs out, and restarts only the interrupted step.
          </Words>
          <Later
            scene="crash"
            says="A worker stops in the middle of the run’s third step, Review change. About a minute later another worker takes the run over, keeps the two finished steps, starts Review change again and finishes the run."
          />
        </div>
      </section>

      <section data-cta-placement="home_approvals" className="part part-approval">
        <div className="part-in">
          <Words title="Approve it from your phone." href="/blog/approvals-pause-the-run-not-a-worker" link="How approvals work">
            A run can stop and ask a person before it acts, then carry on from that step.
          </Words>
          <Later
            scene="approval"
            says="A run waits before it posts its review. Sam gets a notification on an iPhone, opens it in Linea’s app, reads the review and approves it. The run carries on and posts the comment."
          />
        </div>
      </section>

      <section data-cta-placement="home_memory" className="part part-memory">
        <div aria-hidden className="part-canyon">
          <Image src={gold} alt="" fill sizes="max(100vw, 1100px)" />
        </div>
        <div className="part-in">
          <Words title="The next run remembers." href="/memory" link="How memory works">
            Save what one run learns, and later runs for the same team can read it.
          </Words>
          <Later
            scene="memory"
            says="One run saves a team’s rule: the customers table holds billing data. Two days later a review for the same team loads that rule before it reads the change."
          />
        </div>
      </section>

      <section data-cta-placement="home_closing" data-ga-location="home_closing" className="part part-closing">
        <div aria-hidden className="part-dusk">
          <Image src={dusk} alt="" fill sizes="max(100vw, 1100px)" />
        </div>
        <div className="part-in text-center">
          <h2 className="font-serif leading-[1.06] font-normal tracking-[-0.025em] text-balance">Run your agent on Linea.</h2>
          <div className="mt-7 flex flex-col items-center gap-2">
            <Button href={PLATFORM_URL} externalIcon={false} className="h-10! px-4!">
              Join the waitlist
            </Button>
            <a href={DOCS_URL} target="_blank" rel="noreferrer" className="part-link inline-flex min-h-11 items-center text-base font-medium underline decoration-1 underline-offset-[5px]">
              Read the docs
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
