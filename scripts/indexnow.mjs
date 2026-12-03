#!/usr/bin/env node
/**
 * Tell IndexNow search engines (Bing, Yandex, Seznam, Naver and others) that URLs changed.
 * See docs/indexnow.md. Nothing runs this automatically.
 *
 *   pnpm indexnow -- --dry-run /pricing /blog/my-post     # print what would be sent
 *   pnpm indexnow -- /pricing /blog/my-post               # paths or full URLs
 *   pnpm indexnow -- --since 2026-12-01                   # every sitemap URL with a lastmod on or after that day
 *   pnpm indexnow -- --all                                # every sitemap URL
 *
 * The key is public by design. It is the name of the 32-character .txt file in public/, and that
 * file's contents are the same string, so search engines can check we own the site.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = process.env.INDEXNOW_SITE ?? "https://www.getlinea.app";
const ENDPOINT = "https://api.indexnow.org/IndexNow";
const MAX_URLS = 10000; // the protocol's per-request limit

const publicDir = join(fileURLToPath(import.meta.url), "..", "..", "public");

function findKey() {
  const files = readdirSync(publicDir).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (files.length !== 1) {
    throw new Error(`Expected exactly one <32 hex characters>.txt key file in public/, found ${files.length}.`);
  }
  const key = files[0].slice(0, -4);
  if (readFileSync(join(publicDir, files[0]), "utf8").trim() !== key) {
    throw new Error(`public/${files[0]} must contain its own file name (the key) and nothing else.`);
  }
  return key;
}

async function sitemapEntries() {
  const response = await fetch(new URL("/sitemap.xml", SITE));
  if (!response.ok) {
    throw new Error(`Could not read ${SITE}/sitemap.xml (HTTP ${response.status}).`);
  }
  const xml = await response.text();

  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => ({
    url: body.match(/<loc>([^<]+)<\/loc>/)?.[1],
    lastmod: body.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
  }));
}

const args = process.argv.slice(2).filter((arg) => arg !== "--");
const flag = (name) => args.includes(name);
const value = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};

const dryRun = flag("--dry-run");
const since = value("--since");
const paths = args.filter((arg, at) => !arg.startsWith("--") && args[at - 1] !== "--since");

let urls = paths.map((path) => new URL(path, SITE).toString());

if (flag("--all") || since) {
  if (since && Number.isNaN(Date.parse(since))) {
    throw new Error(`--since needs a date such as 2026-12-01, got "${since}".`);
  }
  const cutoff = since ? Date.parse(since) : undefined;
  const entries = (await sitemapEntries()).filter((entry) => entry.url);
  urls.push(
    ...entries
      .filter((entry) => cutoff === undefined || (entry.lastmod && Date.parse(entry.lastmod) >= cutoff))
      .map((entry) => entry.url),
  );
}

urls = [...new Set(urls)];

if (urls.length === 0) {
  console.error("No URLs to submit. Pass paths, --since <date> or --all.");
  process.exit(1);
}
if (urls.length > MAX_URLS) {
  console.error(`IndexNow accepts at most ${MAX_URLS} URLs per request, got ${urls.length}.`);
  process.exit(1);
}
const wrongHost = urls.find((url) => new URL(url).host !== new URL(SITE).host);
if (wrongHost) {
  console.error(`${wrongHost} is not on ${new URL(SITE).host}. IndexNow only accepts URLs from the key's own host.`);
  process.exit(1);
}

const key = findKey();
const body = {
  host: new URL(SITE).host,
  key,
  keyLocation: `${SITE}/${key}.txt`,
  urlList: urls,
};

console.log(`${dryRun ? "Would submit" : "Submitting"} ${urls.length} URL(s) to IndexNow:`);
for (const url of urls) console.log(`  ${url}`);

if (dryRun) {
  console.log("\nDry run: nothing was sent.");
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});

// 200 and 202 both mean accepted. 403 is a key problem, 422 a URL or host problem, 429 too many requests.
console.log(`\nIndexNow answered HTTP ${response.status}.`);
process.exit(response.status === 200 || response.status === 202 ? 0 : 1);
