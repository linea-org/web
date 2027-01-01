# Linea Labs website

The marketing site and blog for [Linea](https://www.getlinea.app), an AI agent runtime and control plane for production agents. It is served at `www.getlinea.app`. The documentation lives in [linea-org/docs](https://github.com/linea-org/docs) and the SDKs and protocol in [linea-org/linea](https://github.com/linea-org/linea).

This repository is not open source. See [License](#license).

## Stack

- Next.js (App Router) and React, deployed on Vercel
- Blog content in Sanity, edited in the Studio at `/studio`
- Newsletter signups stored as Resend contacts
- Google Analytics 4, off unless an ID is set

## Run it locally

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm dev                     # http://localhost:3000
```

Other scripts: `pnpm build`, `pnpm start`, `pnpm lint`, and `pnpm indexnow` (see [docs/indexnow.md](docs/indexnow.md)).

Without the Sanity project ID the site still renders, but the blog is empty. Without a Resend key the newsletter form says signups are not open yet.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Base URL for canonical links, the sitemap and structured data. Defaults to `https://www.getlinea.app`. |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID. Leave empty to turn it off. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project that holds the blog. |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset. Defaults to `production`. |
| `SANITY_WRITE_TOKEN` | Editor token for scripts that write posts. The site itself never needs it. |
| `RESEND_API_KEY` | Newsletter contacts. Needs a full-access key; a sending-only key is rejected. |
| `RESEND_NEWSLETTER_SEGMENT_ID` | Segment the newsletter broadcast targets. Optional for the current form; the sign-up on `/preview/light` stays closed without it. |

## Layout

| Path | What is in it |
| --- | --- |
| `app/` | Routes, including `sitemap.ts`, `robots.ts` and `llms.txt/` |
| `components/` | Landing, blog, product and SEO components |
| `lib/` | Content, navigation, search entries and structured-data helpers |
| `sanity/` | Studio schema and client |
| `public/` | Static assets |

Blog posts come from Sanity and refresh within about a minute of an edit, with no deploy.

## Search and indexing

- Page URLs are canonical on `www`; the apex domain redirects to it.
- `/getting-started` redirects to the docs site (see `next.config.ts`).
- Sitemap dates for static pages come from `lib/page-dates.ts`. Update a page's date in the same commit that materially changes it. Blog dates come from Sanity.
- Structured data is built in `lib/schema.ts`.
- After publishing or materially changing a page, ping IndexNow with `pnpm indexnow` ([docs/indexnow.md](docs/indexnow.md)).
- Google Analytics events (`waitlist_click`, `view_pricing`, `outbound_click`, `cta_click`, `demo_start`, `demo_replay`, `demo_crash`, `demo_complete`) are defined in `lib/analytics.ts`. Name a block's `location` with a `data-ga-location` attribute, and its `cta_click` placement with `data-cta-placement`.

## Working in this repo

This Next.js version has breaking changes from older releases. Read the relevant guide in `node_modules/next/dist/docs/` before changing framework-level code. See `AGENTS.md`.

## License

Copyright 2026 Linea Labs. All rights reserved. The source is visible but no permission is granted to use, copy, modify or distribute it without written agreement. See [LICENSE](LICENSE).
