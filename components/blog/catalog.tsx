import Link from "next/link";
import { Cover } from "@/components/blog/cover";
import { TAG_PILL, tagBadge, tagDot } from "@/components/blog/tag-style";
import { PagesNav } from "@/components/blog/pages-nav";
import { formatPostDate, type BlogMeta } from "@/lib/blog-meta";
import { BLOG, topicsOf, type Topic } from "@/lib/blog-pages";

const CARD = "rounded-[10px] border border-white/10 bg-white/[0.03]";

/** A page of the blog's list, its numbered pages, and every topic beside it. */
export function BlogCatalog({
  posts,
  list,
  page,
  pages,
  topic,
  heading: Heading = "h2",
}: {
  /** All posts, which the topics count. */
  posts: readonly BlogMeta[];
  /** The posts on this page. */
  list: readonly BlogMeta[];
  page: number;
  pages: number;
  topic?: Topic;
  heading?: "h2" | "h3";
}) {
  const filters = [{ name: "All", href: BLOG, count: posts.length }, ...topicsOf(posts)];

  return (
    <div className="blog-list grid gap-3 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="min-w-0">
        <div className={`${CARD} divide-y divide-white/10 overflow-hidden`}>
          {list.map((post) => {
            const primary = post.tags[0];

            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="lp-press flex min-w-0 flex-col focus-visible:-outline-offset-2 gap-4 p-3 hover:bg-white/[0.04] active:bg-white/[0.07] sm:flex-row sm:items-center sm:gap-6 sm:pr-6"
              >
                <Cover src={post.image} blur={post.imageBlur} soon sizes="(min-width: 1024px) 14rem, (min-width: 640px) 11rem, 100vw" className="sm:w-44 sm:shrink-0 lg:w-56" />
                {/* One text column that uses the row's width: tag, date and author on a single
                    meta line, then title and excerpt. */}
                <div className="min-w-0 flex-1 px-2 pb-2 sm:p-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-muted">
                    {primary ? (
                      <span className={`${TAG_PILL} ${tagBadge(primary)}`}>
                        {primary}
                      </span>
                    ) : null}
                    <span>{formatPostDate(post.date)}</span>
                    <span aria-hidden className="text-white/25">
                      ·
                    </span>
                    <span>{post.author}</span>
                  </div>
                  <Heading className="mt-3 font-serif text-2xl leading-7 text-balance">
                    {post.title}
                  </Heading>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-pretty text-muted">
                    {post.excerpt}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
        <PagesNav base={topic?.href ?? BLOG} page={page} pages={pages} label={topic ? `${topic.name} pages` : "Blog pages"} />
      </div>
      <aside data-cta-placement="blog_topics" className="lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:self-start lg:overflow-y-auto">
        <nav aria-label="Topics" className={`${CARD} p-2`}>
          <p className="px-3 pt-2 pb-3 text-xs font-medium tracking-wider text-muted uppercase">
            Topics
          </p>
          <ul className="space-y-0.5">
            {filters.map((filter) => {
              const active = filter.name === (topic?.name ?? "All");

              return (
                <li key={filter.name}>
                  <Link
                    href={filter.href}
                    aria-current={active ? "true" : undefined}
                    className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:-outline-offset-2 lg:min-h-0 motion-reduce:transition-none ${active ? "bg-white/[0.07] text-foreground" : "text-muted hover:bg-white/[0.04] hover:text-foreground"}`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden
                        className={`size-1.5 rounded-full ${filter.name === "All" ? "bg-white/60" : tagDot(filter.name)}`}
                      />
                      {filter.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      {filter.count}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
