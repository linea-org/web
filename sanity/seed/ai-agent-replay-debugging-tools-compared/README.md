# AI agent replay and debugging tools compared: the post, as imported

Blog posts live in Sanity, so this folder is the post in the form `sanity dataset import` reads. It has already been imported; the files stay here until the post is live and the owner asks for them to be removed.

| File | What it is |
| --- | --- |
| `post.ndjson` | The post document. Id `post-ai-agent-replay-debugging-tools-compared`, slug `ai-agent-replay-debugging-tools-compared`, publish date 2026-12-11. |
| `images/cover.png` | 1920 x 1080. The hero image. |
| `images/social-card.png` | 2400 x 1260. The Open Graph and Twitter card, used as it is. |
| `images/replay-record-location.png` | The hand-drawn diagram under "Three ways to get a replay". |
| `svg-source/cover.svg`, `social-card.svg` | Editable sources of the cover and the social card. |
| `svg-source/replay-record-location.mmd` | Mermaid source of the diagram. |

## Importing

From the repo root, with a token that can write to the project:

```bash
pnpm exec sanity datasets import sanity/seed/ai-agent-replay-debugging-tools-compared/post.ndjson \
  --project rzj1f3b0 --dataset production --replace
```

`--replace` overwrites the document with the same id; use `--missing` instead to create it only if the id is free. Image files upload from `images/`: each image object carries `_sanityAsset` on the image itself, not inside `asset`.

## Regenerating the images

The cover and social card are drawn as SVG and rendered to PNG in headless Chrome with Inter loaded, then palette-quantized with `sharp`. The diagram is rendered from the `.mmd` file with Mermaid's `handDrawn` look, a `base` theme and the cover's colours (paper `#f3ede1`, navy `#273751`, text `#1c2a4d`, accent `#cf7946`), at device scale 4.
