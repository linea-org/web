import { Button } from "@/components/landing/button";
import Approval from "@/components/scene/approval";
import Crash from "@/components/scene/crash";
import Memory from "@/components/scene/memory";
import { Demo } from "@/components/scene/room";
import { NewsletterWords } from "@/components/site/evening";
import { Clouds, Paint } from "@/components/site/paint";
import { HEADING, Words } from "@/components/site/words";
import { DOCS_URL, PLATFORM_URL } from "@/lib/docs";

/** The first stars: across and down in percent, then size in pixels. Every third one twinkles. */
const STARS = [
  [6, 3.5, 2], [13, 24, 1.5], [19, 6, 1.5], [24, 17, 2.5], [31, 4, 1.5], [37, 5.5, 1.5], [44, 3, 2], [55, 3, 1.5],
  [63, 5.5, 2], [69, 4, 1.5], [74, 19, 1.5], [79, 6, 2.5], [86, 15, 1.5], [91, 5, 2], [96, 21, 1.5],
] as const;

function Stars() {
  return STARS.map(([x, y, size], i) => <i key={x} data-low={y > 10} className="part-star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${-i * 1.3}s` }} />);
}

/**
 * The page below the first screen. Three sections on one sheet of warm paper show one thing each, and the paper turns
 * towards evening as it goes down. The newsletter leads
 * from there into the last light, whose near ledge, with the cat on it, is the footer's.
 */
export function Sections() {
  return (
    <>
      <div className="parts">
        <section data-cta-placement="home_crash" className="part part-crash">
          <div className="part-in">
            <Words title="A crash doesn’t lose the run." href="/runtime" link="How the runtime recovers">
              When a worker stops, another takes over once its 30‑second claim runs out, and restarts only the interrupted step.
            </Words>
            <Demo name="crash" says="A worker stops in the middle of the run’s third step, Review change. About a minute later another worker takes the run over, keeps the two finished steps, starts Review change again and finishes the run.">
              <Crash />
            </Demo>
          </div>
        </section>

        <section data-cta-placement="home_approvals" className="part part-approval">
          <div className="part-in">
            <Words title="Approve it from your phone." href="/blog/approvals-pause-the-run-not-a-worker" link="How approvals work">
              A run can stop and ask a person before it acts, then carry on from that step.
            </Words>
            <Demo name="approval" says="A run waits before it posts its review. Sam gets a notification on an iPhone, opens it in Linea’s app, reads the review and approves it. The run carries on and posts the comment.">
              <Approval />
            </Demo>
          </div>
        </section>

        <section data-cta-placement="home_memory" className="part part-memory">
          <div className="part-in">
            <Words title="The next run remembers." href="/memory" link="How memory works">
              Save what one run learns, and later runs for the same team can read it.
            </Words>
            <Demo name="memory" says="One run saves a team’s rule: the customers table holds billing data. Two days later a review for the same team loads that rule before it reads the change.">
              <Memory />
            </Demo>
          </div>
        </section>
      </div>

      {/* The newsletter as the live pages have it, and the way from paper into evening. */}
      <section id="newsletter" data-cta-placement="home_newsletter" data-ga-location="home_newsletter" className="part part-news">
        <div aria-hidden className="news-sky">
          <i className="lp-noise" />
        </div>
        <div data-arrive="" className="part-in text-center">
          <NewsletterWords placement="home_newsletter" />
        </div>
      </section>

      <section data-cta-placement="home_closing" data-ga-location="home_closing" className="part part-closing">
        <div aria-hidden className="part-dusk scenery">
          <Paint name="dusk" widths={[2600, 5200]} phone="47.99rem" least={2600} />
          <Clouds dusk />
          <Stars />
        </div>
        <div data-arrive="" className="part-in text-center">
          <h2 className={HEADING}>Run your agent on Linea.</h2>
          <div className="mt-7 flex items-center justify-center gap-3">
            <Button href={PLATFORM_URL} externalIcon={false} className="h-11! px-5!">
              Join the waitlist
            </Button>
            <Button href={DOCS_URL} variant="secondary" externalIcon={false} className="h-11! px-5!">
              Read the docs
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
