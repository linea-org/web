import { Icon } from "@/components/scene/icon";

/** Questions as plain rows. The answers are in the page, open or not. */
export function Questions({ items, heading: Heading = "h3" }: { items: readonly { q: string; a: string }[]; heading?: "h2" | "h3" }) {
  return (
    <div className="rows">
      {items.map(({ q, a }) => (
        <details key={q} className="lp-faq question">
          <summary>
            <Heading className="font-serif">{q}</Heading>
            <Icon name="plus" className="size-5" />
          </summary>
          <p className="lp-faq-answer">{a}</p>
        </details>
      ))}
    </div>
  );
}
