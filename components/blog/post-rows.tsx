import Link from "next/link";
import { Cover } from "@/components/blog/cover";
import { formatPostDate, type BlogMeta } from "@/lib/blog-meta";

/** Posts as a list to read down: what it is about, its title, one or two lines of it, and its cover. */
export function PostRows({ posts }: { posts: readonly BlogMeta[] }) {
  return (
    <ul className="rows">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`} className="row post-row">
            <div className="post-row-words">
              <PostMeta post={post} />
              <h3 className="row-title font-serif">{post.title}</h3>
              <p className="row-copy post-row-copy">{post.excerpt}</p>
            </div>
            <Cover src={post.image} sizes="(min-width: 48rem) 13rem, 7rem" className="post-row-cover" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The line over a title. Nearly every post is by the same author, so it names anyone only on the post itself. */
export function PostMeta({ post }: { post: BlogMeta }) {
  return (
    <p className="post-meta">
      {post.tags[0] ? <b>{post.tags[0]}</b> : null}
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
    </p>
  );
}
