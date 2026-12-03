# Agent harness vs agent runtime: the post, ready to import

Blog posts live in Sanity, so this folder is the post in the form `sanity dataset import` reads. Nothing here has been imported.

| File | What it is |
| --- | --- |
| `post.ndjson` | The post document. Id `post-agent-harness-vs-agent-runtime`, slug `agent-harness-vs-agent-runtime`, publish date 2026-12-03. |
| `images/cover.png` | 2400 x 1260. The hero image and the Open Graph and Twitter card. |
| `images/harness-and-runtime-layers.png` | Diagram after "What a harness is good at". |
| `images/crash-timeline.png` | Diagram after "What a harness can't do on its own". |
| `svg-source/*.svg` | Editable sources of the three images. |

## Publish (after the PR is merged and deployed)

The schema fields the post uses (`seoTitle`, `socialImage`, image `alt` and `caption`) ship with the PR, so deploy first.

From the repo root, signed in to Sanity as an editor of the project:

```bash
pnpm exec sanity datasets import sanity/seed/agent-harness-vs-agent-runtime/post.ndjson \
  --project rzj1f3b0 --dataset production --missing
```

`--missing` only creates the document if the id is free and never overwrites an existing one. The three images upload from `images/` because the file paths in the ndjson are relative to it. The page appears within about a minute (`BLOG_REVALIDATE` in `lib/blog.ts`) and is added to the sitemap and `llms.txt` automatically.

To change the publish date, edit `"date"` in `post.ndjson` before importing, or change **Publish date** in Studio afterwards. Studio's Publish button is not needed: imported documents are live.

Then add the pointer from "What is an AI agent runtime?":

```bash
node --env-file=.env.local scripts/link-runtime-post-to-harness-post.mjs           # preview
node --env-file=.env.local scripts/link-runtime-post-to-harness-post.mjs --write   # apply, needs SANITY_WRITE_TOKEN
```

Then ping search engines: `pnpm indexnow -- /blog/agent-harness-vs-agent-runtime /blog/what-is-an-ai-agent-runtime`.

## Regenerating the PNGs

The PNGs are rendered from `svg-source/`; the render tool is not part of the repo. The SVGs name the Inter font, which the site loads through `next/font`. A PNG made from them on a machine without Inter falls back to another font, so render with Inter loaded: open each SVG inline in a page with an `@font-face` for the Inter woff2 that `next build` writes to `.next/static/media`, screenshot it in headless Chrome at device scale 2 (cover) or 3.3 (diagrams), then palette-quantize the screenshot with `sharp` (64 colours, no dithering).
