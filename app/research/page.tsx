import Link from "next/link";
import { Icon } from "@/components/scene/icon";
import { LinkRows } from "@/components/site/link-rows";
import { PageTop } from "@/components/site/page-top";
import { Paint } from "@/components/site/paint";
import { SitePage } from "@/components/site/site-page";
import { HEADING, More } from "@/components/site/words";
import { formatPostDate } from "@/lib/blog-meta";
import { DOCS_URL } from "@/lib/docs";
import { RESEARCH } from "@/lib/research";
import { pageMeta } from "@/lib/seo";
import "./page.css";

export const metadata = pageMeta({
  title: "Research",
  fullTitle: "Research: host, checkpoint and fix loop notes | Linea Labs",
  description:
    "Research notes from Linea Labs on what production agents need: a host that executes the graph, a checkpoint after each step, and a fix loop.",
  path: "/research",
});

/* Where the rest of it is. */
const NEXT = [
  { href: "/blog", title: "Read the blog", copy: "Everything the team has written." },
  { href: DOCS_URL, title: "Read the docs", copy: "Architecture, the public API and the security boundaries." },
] as const;

/** The thesis, and the notes that hold it up. */
export default function ResearchPage() {
  return (
    <SitePage page="research">
      <main className="page">
        <PageTop eyebrow="Research" title="The host, the checkpoint, and the loop after a failure.">
          Notes from the Linea team on operating an agent from the records its runs leave.
        </PageTop>

        <div id="thesis" data-cta-placement="research_thesis" data-ga-location="research_thesis" className="part-in">
          {RESEARCH.filter(({ kind }) => kind === "Thesis").map(({ href, title, date, kind, copy }) => (
            <article key={href} className="research-thesis">
              <div aria-hidden className="research-sky scenery">
                <Paint name="band" widths={[1200, 2400]} phone="39.99rem" least={1120} first />
              </div>
              <div className="research-words">
                <p className="research-kind">
                  <span>{kind}</span> <time dateTime={date}>{formatPostDate(date)}</time>
                </p>
                <h2 className={HEADING}>{title}</h2>
                <p className="research-copy">{copy}</p>
                <More href={href} className="mt-6">
                  Read the thesis
                </More>
              </div>
            </article>
          ))}
        </div>

        <section id="notes" data-cta-placement="research_notes" data-ga-location="research_notes" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Checkpoints, memory, and replay.</h2>
          </div>
          <ul className="rows">
            {RESEARCH.filter(({ kind }) => kind === "Note").map(({ href, title, date, kind, copy }) => (
              <li key={href}>
                <Link href={href} className="row">
                  <span className="min-w-0">
                    <span className="research-kind">
                      <span>{kind}</span> <time dateTime={date}>{formatPostDate(date)}</time>
                    </span>
                    <span className="row-title font-serif">{title}</span>
                    <span className="row-copy">{copy}</span>
                  </span>
                  <Icon name="forward" className="size-5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="next" data-cta-placement="research_next" data-ga-location="research_next" className="part part-in column">
          <div data-arrive="" className="part-head">
            <h2 className={HEADING}>Keep reading</h2>
          </div>
          <LinkRows items={NEXT} />
        </section>
      </main>
    </SitePage>
  );
}
