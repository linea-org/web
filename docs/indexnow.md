# IndexNow

[IndexNow](https://www.indexnow.org/) lets us tell Bing, Yandex, Seznam, Naver and the other
participating engines the moment a URL is added or changes, instead of waiting for them to
recrawl. Google does not use IndexNow; it keeps using the sitemap.

## The key

The key is public by design. It is a random 32-character hex string, and it lives in two places
that must match:

- the file name: `public/<key>.txt`, served at `https://www.getlinea.app/<key>.txt`
- the file contents: the same string and nothing else

Engines fetch that file to confirm we own the host. To rotate the key, add a new file, delete the
old one, and deploy before the next ping. `scripts/indexnow.mjs` finds the key from the file name
and refuses to run if there is not exactly one key file or its contents do not match.

## Pinging after a change

Deploy first, so the URLs answer 200 with the new content, then:

```bash
pnpm indexnow -- --dry-run /pricing /blog/my-post   # prints the list, sends nothing
pnpm indexnow -- /pricing /blog/my-post             # paths or full URLs
pnpm indexnow -- --since 2026-12-01                 # sitemap URLs whose lastmod is on or after that day
pnpm indexnow -- --all                              # every sitemap URL
```

`--since` and `--all` read the live `sitemap.xml`, so they only know about what is deployed.
Sitemap dates for static pages come from `lib/page-dates.ts` and blog dates from Sanity, which
is why `--since` is a fair stand-in for "what changed".

The script posts one JSON request to `https://api.indexnow.org/IndexNow`. HTTP 200 or 202 means
accepted (exit code 0). 403 means the key file is missing or does not match, 422 means a URL is
not on `www.getlinea.app`, and 429 means too many requests. Set `INDEXNOW_SITE` to test against
another host.

Nothing runs it automatically. Ping when something worth indexing changed: a new post, a new
page, or a materially edited one. Do not ping on every deploy.
