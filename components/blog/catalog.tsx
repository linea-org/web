"use client";

import { useState } from "react";
import { PostCards } from "@/components/blog/post-card";
import type { BlogMeta } from "@/lib/blog-meta";
import { drawingsFor } from "@/lib/drawings";

/** Every post in one grid, newest first, under a row of topics that narrows it down. */
export function BlogCatalog({ posts }: { posts: BlogMeta[] }) {
  const [topic, setTopic] = useState<string | null>(null);
  const topics = [...new Set(posts.flatMap((post) => post.tags))].sort();
  const drawings = drawingsFor(posts);
  const shown = posts.map((post, i) => ({ post, drawing: drawings[i] })).filter(({ post }) => !topic || post.tags.includes(topic));

  return (
    <>
      <div role="group" aria-label="Topics" className="topics">
        {[null, ...topics].map((value) => (
          <button key={value ?? "All"} type="button" aria-pressed={topic === value} onClick={() => setTopic(value)}>
            {value ?? "All"}
            <small>{value ? posts.filter((post) => post.tags.includes(value)).length : posts.length}</small>
          </button>
        ))}
      </div>
      <PostCards posts={shown.map(({ post }) => post)} drawings={shown.map(({ drawing }) => drawing)} heading="h2" />
    </>
  );
}
