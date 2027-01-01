"use client";

import { useState } from "react";
import { PostRows } from "@/components/blog/post-rows";
import { HEADING } from "@/components/site/words";
import type { BlogMeta } from "@/lib/blog-meta";

/**
 * Every post, with the topics to narrow it by. `featured` is already shown above the list, so the list leaves it out
 * until a topic is chosen: a topic shows all of its posts.
 */
export function BlogCatalog({ posts, featured }: { posts: BlogMeta[]; featured: string }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(posts.flatMap((post) => post.tags))].sort();
  const visible = posts.filter((post) => (tag ? post.tags.includes(tag) : post.slug !== featured));

  return (
    <>
      <div className="catalog-top">
        <h2 className={HEADING}>Read the latest</h2>
        <ul aria-label="Topics" className="topics">
          {[null, ...tags].map((item) => (
            <li key={item ?? "All"}>
              <button type="button" aria-pressed={tag === item} onClick={() => setTag(item)}>
                {item ?? "All"}
                <small>{item ? posts.filter((post) => post.tags.includes(item)).length : posts.length}</small>
              </button>
            </li>
          ))}
        </ul>
        <p role="status" className="sr-only">
          {tag ? `${visible.length} ${visible.length === 1 ? "post" : "posts"} about ${tag}` : ""}
        </p>
      </div>
      <PostRows posts={visible} />
    </>
  );
}
