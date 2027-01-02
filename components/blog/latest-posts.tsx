import Link from "next/link";
import { Cover } from "@/components/blog/cover";
import { Logo } from "@/components/landing/logo";
import { SWIPE_ITEM, SWIPE_ROW } from "@/components/landing/ui";
import { formatPostDate, type BlogMeta } from "@/lib/blog-meta";

/** The newest posts, as cards with their pictures. */
export function LatestPosts({ posts }: { posts: readonly BlogMeta[] }) {
  return (
    <div className={SWIPE_ROW}>
      {posts.map((post) => (
        <Link
          key={post.slug}
          href={`/blog/${post.slug}`}
          className={`lp-press relative flex flex-col overflow-hidden rounded-[10px] border border-white/10 bg-card hover:bg-[color-mix(in_srgb,var(--card),#8a3c1a_5%)] active:bg-[color-mix(in_srgb,var(--card),#8a3c1a_9%)] ${SWIPE_ITEM}`}
        >
          <div className="p-2">
            <Cover src={post.image} blur={post.imageBlur} eager sizes="(min-width: 768px) 26rem, 100vw" />
          </div>
          <div className="flex flex-1 flex-col px-4 pt-3 pb-4 sm:px-5">
            <h2 className="font-serif text-xl leading-6 text-balance">{post.title}</h2>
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
