#!/usr/bin/env node
/**
 * Adds one short pointer from "What is an AI agent runtime?" to "Agent harness vs agent runtime".
 * That post lives in Sanity, not in this repo, so the link has to be written there.
 *
 *   node --env-file=.env.local scripts/link-runtime-post-to-harness-post.mjs           # dry run: shows the change
 *   node --env-file=.env.local scripts/link-runtime-post-to-harness-post.mjs --write   # applies it
 *
 * Needs NEXT_PUBLIC_SANITY_PROJECT_ID and, for --write, SANITY_WRITE_TOKEN (an editor token).
 * Safe to re-run: it does nothing if the link is already in the post. Run it after the new post is
 * imported (see sanity/seed/agent-harness-vs-agent-runtime/README.md), so the link does not 404.
 */
import { randomBytes } from "node:crypto";
import { createClient } from "next-sanity";

const SOURCE_SLUG = "what-is-an-ai-agent-runtime";
const TARGET_HREF = "/blog/agent-harness-vs-agent-runtime";
const write = process.argv.includes("--write");

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
if (!projectId) {
  console.error("Set NEXT_PUBLIC_SANITY_PROJECT_ID (for example in .env.local).");
  process.exit(1);
}
if (write && !process.env.SANITY_WRITE_TOKEN) {
  console.error("Set SANITY_WRITE_TOKEN to use --write.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-01-01",
  useCdn: false,
  token: process.env.SANITY_WRITE_TOKEN,
});

const post = await client.fetch(
  `*[_type == "post" && slug.current == $slug][0]{ _id, _rev, title, body }`,
  { slug: SOURCE_SLUG },
);
if (!post) {
  console.error(`No post with the slug "${SOURCE_SLUG}" in ${projectId}/${dataset}.`);
  process.exit(1);
}

const alreadyLinked = (post.body ?? []).some((block) =>
  (block.markDefs ?? []).some((mark) => mark.href?.endsWith(TARGET_HREF)),
);
if (alreadyLinked) {
  console.log("The post already links to the harness post. Nothing to do.");
  process.exit(0);
}

const key = () => randomBytes(6).toString("hex");
const linkKey = key();
const pointer = {
  _type: "block",
  _key: key(),
  style: "normal",
  markDefs: [{ _type: "link", _key: linkKey, href: TARGET_HREF }],
  children: [
    { _type: "span", _key: key(), marks: [], text: "If you know this job as the agent harness, " },
    { _type: "span", _key: key(), marks: [linkKey], text: "agent harness vs agent runtime" },
    { _type: "span", _key: key(), marks: [], text: " explains how the two differ and when you need both." },
  ],
};

// Before the first section heading, so it sits with the introduction. At the end if there is no heading.
const body = post.body ?? [];
const firstHeading = body.findIndex((block) => block.style === "h2");
const at = firstHeading === -1 ? body.length : firstHeading;

console.log(`Post: "${post.title}" (${post._id})`);
console.log(`Insert at block ${at} of ${body.length}:`);
console.log(`  ${pointer.children.map((child) => child.text).join("")}`);

if (!write) {
  console.log("\nDry run: nothing was written. Add --write to apply.");
  process.exit(0);
}

// ifRevisionID makes the write fail if the post changed since it was read, so the position above
// cannot land in the wrong place and two overlapping runs cannot both insert the paragraph.
try {
  await client
    .patch(post._id)
    .ifRevisionId(post._rev)
    .insert("before", `body[${at}]`, [pointer])
    .commit();
} catch (error) {
  if (error?.statusCode === 409) {
    console.error("\nThe post changed while this ran. Nothing was written; run the script again.");
    process.exit(1);
  }
  throw error;
}
console.log("\nWritten. The site picks it up within about a minute.");
