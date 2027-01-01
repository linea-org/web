import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/scene/icon";
import { formatPostDate, type BlogMeta } from "@/lib/blog-meta";
import { cardSizes, type CardSize } from "@/lib/card-rows";
import { drawingsFor, type Drawing } from "@/lib/drawings";

type CardProps = {
  href: string;
  /** The thin row on top: what kind of thing this is and, for a post, its date. */
  kind: string;
  date?: string;
  title: string;
  copy: string;
  drawing: Drawing;
  size: CardSize;
  heading?: "h2" | "h3";
  /** What the card leads to, when its title does not say so. */
  label?: string;
  /** Smaller links of their own inside the card. */
  children?: ReactNode;
};

/** One card: the whole of it is the title's link. */
export function Card({ href, kind, date, title, copy, drawing, size, heading: Heading = "h3", label, children }: CardProps) {
  return (
    <article className="card" data-size={size}>
      <p className="card-top">
        <span>{kind}</span>
        {date ? <time dateTime={date}>{formatPostDate(date)}</time> : null}
      </p>
      <div className="card-in">
        <div className="card-words">
          <Heading className="font-serif">
            <Link href={href}>{title}</Link>
          </Heading>
          <p className="card-copy">{copy}</p>
          {label || children ? (
            <div className="card-foot">
              {label ? (
                <span aria-hidden className="card-label">
                  {label}
                  <Icon name="forward" className="size-4" />
                </span>
              ) : null}
              {children}
            </div>
          ) : null}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/linea/drawings/${drawing}.svg`} alt="" width={160} height={160} loading="lazy" decoding="async" draggable={false} className="card-drawing" />
      </div>
    </article>
  );
}

export function PostCard({ post, drawing, size, heading }: { post: BlogMeta; drawing: Drawing; size: CardSize; heading?: "h2" | "h3" }) {
  return (
    <Card
      href={`/blog/${post.slug}`}
      kind={post.tags[0] ?? "Blog"}
      date={post.date}
      title={post.title}
      copy={post.excerpt}
      drawing={drawing}
      size={size}
      heading={heading}
    />
  );
}

/** Posts as one grid with every row full. */
export function PostCards({ posts, drawings = drawingsFor(posts), heading }: { posts: readonly BlogMeta[]; drawings?: readonly Drawing[]; heading?: "h2" | "h3" }) {
  const sizes = cardSizes(posts.length);
  return (
    <div className="cards">
      {posts.map((post, i) => (
        <PostCard key={post.slug} post={post} drawing={drawings[i]} size={sizes[i]} heading={heading} />
      ))}
    </div>
  );
}
