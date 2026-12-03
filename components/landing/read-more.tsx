import Link from "next/link";
import { Band } from "@/components/landing/frame";
import { ArrowIcon } from "@/components/landing/section";
import { Container, SECTION_PB } from "@/components/landing/ui";

/** The three explainers a first-time visitor is most likely to want next. */
const READ_MORE = [
  { href: "/blog/what-is-an-ai-agent-runtime", label: "What is an AI agent runtime?" },
  { href: "/blog/linea-labs-vs-langgraph-agent-runtime", label: "Linea Labs vs LangGraph" },
  { href: "/blog/linea-labs-vs-n8n-zapier-agent-runtime", label: "Linea Labs vs n8n and Zapier" },
] as const;

/** One quiet row of links under a page's main content: a label, then the three explainers. */
export function ReadMoreRow() {
  return (
    <Band rule={false} className="lp-defer">
      <Container className={SECTION_PB}>
        <nav
          aria-label="Read more"
          className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-2"
        >
          <p className="text-sm font-medium tracking-tight text-muted">Read more</p>
          <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-2">
            {READ_MORE.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="lp-press group inline-flex min-h-10 items-center gap-1.5 text-sm font-medium tracking-tight text-foreground underline decoration-white/30 underline-offset-4 hover:decoration-foreground sm:min-h-0"
                >
                  {link.label}
                  <ArrowIcon />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </Band>
  );
}
