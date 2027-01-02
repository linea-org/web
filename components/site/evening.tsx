import { Newsletter } from "@/components/site/newsletter";
import { HEADING } from "@/components/site/words";

/** What the newsletter says, the same on every page. */
export function NewsletterWords({ placement }: { placement: string }) {
  return (
    <>
      <div>
        <p className="news-pill">
          <i aria-hidden />
          The Linea newsletter
        </p>
        <h2 className={HEADING}>What we learn from every run.</h2>
        <p className="news-line text-base leading-6 text-pretty sm:text-lg sm:leading-7">New releases and field notes on running agents in production.</p>
      </div>
      <Newsletter placement={placement} />
    </>
  );
}

/** How every page but the home page ends: the paper turns to evening, with the newsletter in it, down to the footer's ledge. */
export function Evening({ page }: { page: string }) {
  const placement = `${page}_newsletter`;
  return (
    <section id="newsletter" data-cta-placement={placement} data-ga-location={placement} className="part part-news eve">
      <div aria-hidden className="news-sky">
        <i className="lp-noise" />
      </div>
      <div className="part-in eve-in">
        <NewsletterWords placement={placement} />
      </div>
    </section>
  );
}
