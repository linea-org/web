import Link from "next/link";
import { Icon } from "@/components/scene/icon";

export type LinkRow = { href: string; title: string; copy?: string };

/** Where to go next, as a plain list: each row is one link. */
export function LinkRows({ items }: { items: readonly LinkRow[] }) {
  return (
    <ul className="rows">
      {items.map(({ href, title, copy }) => (
        <li key={href}>
          <Link href={href} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {})} className="row">
            <span className="min-w-0">
              <span className="row-title font-serif">{title}</span>
              {copy ? <span className="row-copy">{copy}</span> : null}
            </span>
            <Icon name="forward" className="size-5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
