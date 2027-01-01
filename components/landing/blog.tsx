import Link from "next/link";
import { ListSection } from "@/components/landing/scene";
import { ArrowLink } from "@/components/landing/section";
import { listPosts } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog-meta";

export async function Blog() {
  const posts = (await listPosts()).slice(0, 3);

  return (
    <ListSection
      id="blog"
      title="Blog"
      action={
        <ArrowLink href="/blog" className="-mr-3 text-base! lg:mr-0 lg:-ml-3">
          All posts
        </ArrowLink>
      }
    >
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="lp-press flex flex-col gap-x-6 gap-y-1 py-4 outline-none hover:text-[#c9dcf5] focus-visible:ring-2 focus-visible:ring-white/40 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <h3 className="text-lg leading-6 font-medium tracking-tight text-balance">{post.title}</h3>
              <p className="shrink-0 text-sm text-muted">{formatPostDate(post.date)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </ListSection>
  );
}
