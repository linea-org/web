import Link from "next/link";
import { Cover } from "@/components/blog/cover";
import { Logo } from "@/components/landing/logo";
import { SWIPE_ITEM, SWIPE_ROW } from "@/components/landing/ui";
import { formatPostDate, type BlogMeta } from "@/lib/blog-meta";

export function PostCards({
  posts,
  eager = false,
  heading: Heading = "h3",
}: {
  posts: BlogMeta[];
  eager?: boolean;
  heading?: "h2" | "h3";
}) {
  return (
    <div className={SWIPE_ROW}>
      {posts.map((post) => (
        <Link
          key={post.slug}
          href={`/blog/${post.slug}`}
          className={`lp-press group relative flex flex-col overflow-hidden rounded-[10px] border border-white/10 bg-card ${SWIPE_ITEM}`}
        >
          <div className="p-2">
            <Cover src={post.image} eager={eager} sizes="(min-width: 768px) 26rem, 100vw" />
          </div>
          <div className="flex flex-1 flex-col px-4 pt-3 pb-4 sm:px-5">
            <Heading className="text-base font-medium tracking-tight">{post.title}</Heading>
            <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted">{post.excerpt}</p>
            <div className="mt-auto flex items-center justify-between gap-3 pt-4">
              <div className="flex items-center gap-2">
                <Logo size={24} />
                <p className="text-sm">{post.author}</p>
              </div>
              <p className="text-xs text-muted">{formatPostDate(post.date)}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
