"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/scene/icon";
import type { ContentsItem } from "@/lib/blog-contents";

/** What is in the post. Beside the text on a wide page, where it marks the part being read; folded above it on a phone. */
export function Contents({ items }: { items: ContentsItem[] }) {
  const [reading, setReading] = useState<string | null>(null);

  useEffect(() => {
    const heads = items.map(({ id }) => document.getElementById(id)).filter((el) => el !== null);
    const mark = () => setReading(heads.findLast((el) => el.getBoundingClientRect().top < innerHeight * 0.3)?.id ?? null);
    // The watched area is everything above this line, so a jump down or back up the page is noticed too.
    const watch = new IntersectionObserver(mark, { rootMargin: "1000000px 0px -70% 0px" });
    heads.forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [items]);

  const list = (
    <ol>
      {items.map(({ id, text }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={reading === id ? "location" : undefined}>
            {text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav aria-label="In this post" className="toc toc-wide">
        <p>In this post</p>
        {list}
      </nav>
      <details data-twice className="toc toc-phone">
        <summary>
          In this post
          <Icon name="plus" className="size-4" />
        </summary>
        {list}
      </details>
    </>
  );
}
