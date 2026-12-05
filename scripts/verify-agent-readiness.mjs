// Checks the agent-facing behaviour of a running site, over HTTP.
//
//   node scripts/verify-agent-readiness.mjs [origin]      default origin: http://localhost:3000
//
// Run it against `next start` locally or against the deployed site (https://www.getlinea.app). Exits non-zero if any
// check fails. Each check states the requirement it covers.
const origin = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "")

let failures = 0
const check = (name, ok, detail = "") => {
  if (!ok) failures += 1
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : detail ? `  (${detail})` : ""}`)
}

const get = (path, accept, init = {}) =>
  fetch(origin + path, {
    redirect: "manual",
    ...init,
    headers: { ...(accept ? { Accept: accept } : {}), ...init.headers },
  })
const type = (response) => response.headers.get("content-type") ?? ""
const vary = (response) => (response.headers.get("vary") ?? "").toLowerCase()

// 1. Markdown 404
{
  const response = await get("/definitely-not-a-page", "text/markdown")
  const body = await response.text()
  check("404 with Accept: text/markdown keeps status 404", response.status === 404, response.status)
  check("404 Markdown is text/markdown", type(response).startsWith("text/markdown"), type(response))
  check("404 Markdown explains the error (>= 20 chars)", body.length >= 20, body.length)
  check("404 Markdown links llms.txt, the sitemap and docs", /llms\.txt/.test(body) && /sitemap\.xml/.test(body) && /docs\./.test(body))
  const html = await get("/definitely-not-a-page", "text/html")
  check("404 with Accept: text/html is still the HTML page", html.status === 404 && type(html).includes("text/html"), `${html.status} ${type(html)}`)
}

// 4. Markdown negotiation on the homepage and other pages
for (const path of ["/", "/runtime", "/about", "/contact", "/privacy", "/terms", "/developers"]) {
  const markdown = await get(path, "text/markdown")
  const body = await markdown.text()
  check(`${path} answers Accept: text/markdown with 200 Markdown`, markdown.status === 200 && type(markdown).startsWith("text/markdown") && body.trim().length > 0, `${markdown.status} ${type(markdown)}`)
  check(`${path} Markdown sends Vary: Accept`, vary(markdown).includes("accept"), vary(markdown))
  check(`${path} Markdown is not HTML`, !/<html|<body|<div/i.test(body))
  const html = await get(path, "text/html")
  check(`${path} still answers Accept: text/html with HTML`, html.status === 200 && type(html).includes("text/html"), `${html.status} ${type(html)}`)
  const none = await get(path)
  check(`${path} without Accept answers HTML`, none.status === 200 && type(none).includes("text/html"), type(none))
}
{
  const response = await get("/", "text/html;q=0.5, text/markdown;q=0.9")
  check("q-values are honoured (markdown preferred)", type(response).startsWith("text/markdown"), type(response))
  const browser = await get("/", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
  check("a browser Accept header gets HTML", type(browser).includes("text/html"), type(browser))
  const head = await get("/", "text/markdown", { method: "HEAD" })
  check("HEAD / with Accept: text/markdown is Markdown", head.status === 200 && type(head).startsWith("text/markdown"), `${head.status} ${type(head)}`)
}

// Trust pages: at least 500 characters of readable text each
for (const path of ["/about", "/contact", "/privacy", "/terms"]) {
  const body = await (await get(path, "text/markdown")).text()
  check(`${path} has at least 500 characters of content`, body.length >= 500, body.length)
}
{
  const contact = await (await get("/contact", "text/markdown")).text()
  check("/contact shows the contact email", contact.includes("contact@getlinea.app"))
}

// 2/7/8. OpenAPI
let spec
{
  const response = await get("/openapi.json", "application/json")
  check("/openapi.json is 200 application/json", response.status === 200 && type(response).includes("application/json"), `${response.status} ${type(response)}`)
  try {
    spec = await response.json()
  } catch {
    spec = null
  }
  check("/openapi.json parses and is OpenAPI 3.1", spec?.openapi?.startsWith("3.1"), spec?.openapi)
  const ops = Object.values(spec?.paths ?? {}).flatMap((item) => Object.values(item).filter((op) => op && typeof op === "object" && op.operationId !== undefined))
  const ids = ops.map((op) => op.operationId)
  check("every operation has a unique operationId and a description", ops.length > 0 && new Set(ids).size === ids.length && ops.every((op) => op.description || op.summary), `${ops.length} operations`)
  check("server is the planned API host", spec?.servers?.[0]?.url === "https://api.getlinea.app", JSON.stringify(spec?.servers))
}

// 2. API catalog (RFC 9727)
{
  const response = await get("/.well-known/api-catalog")
  const body = await response.json().catch(() => null)
  check("/.well-known/api-catalog is 200", response.status === 200, response.status)
  check("api-catalog media type is application/linkset+json with the RFC 9727 profile", /^application\/linkset\+json;\s*profile="https:\/\/www\.rfc-editor\.org\/info\/rfc9727"$/.test(type(response)), type(response))
  const entry = body?.linkset?.find((e) => e["service-desc"])
  check("api-catalog links service-desc to /openapi.json", entry?.["service-desc"]?.[0]?.href === `${origin}/openapi.json` || entry?.["service-desc"]?.[0]?.href?.endsWith("/openapi.json"), JSON.stringify(entry?.["service-desc"]))
  check("api-catalog links service-doc", Boolean(entry?.["service-doc"]?.[0]?.href))
}

// 3. JSON errors under /api
for (const method of ["GET", "POST", "DELETE"]) {
  const response = await fetch(`${origin}/api/v1/nothing`, { method, body: method === "POST" ? "{}" : undefined, headers: method === "POST" ? { "Content-Type": "application/json" } : {} })
  const body = await response.json().catch(() => null)
  check(`${method} /api/v1/nothing is a JSON 404 with an error code and message`, response.status === 404 && type(response).includes("application/json") && typeof body?.error?.code === "string" && body.error.message?.length > 20, `${response.status} ${type(response)}`)
}
{
  const response = await fetch(`${origin}/api/v1/nothing`)
  const link = response.headers.get("link") ?? ""
  check("/api errors link the OpenAPI document and docs", /rel="service-desc"/.test(link) && /rel="service-doc"/.test(link), link)
}

// 6/11. llms.txt
{
  const response = await get("/llms.txt")
  const body = await response.text()
  check("/llms.txt is 200 text/plain", response.status === 200 && type(response).startsWith("text/plain"), `${response.status} ${type(response)}`)
  check("llms.txt starts with an H1 and a summary", /^# .+\n\n> .+/.test(body))
  check("llms.txt says when to use Linea", /## When to use Linea/.test(body) && /probably not what you need/.test(body))
  check("llms.txt links the OpenAPI document, API catalog, developers page and trust pages", ["/openapi.json", "/.well-known/api-catalog", "/developers", "/about", "/contact", "/privacy", "/terms"].every((p) => body.includes(p)))
}

// 9. Organization JSON-LD
{
  const html = await (await get("/", "text/html")).text()
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => {
    try {
      return JSON.parse(m[1])
    } catch {
      return null
    }
  })
  const nodes = blocks.flatMap((b) => b?.["@graph"] ?? (b ? [b] : []))
  const org = nodes.find((n) => n["@type"] === "Organization")
  check("homepage JSON-LD has an Organization", Boolean(org))
  check("Organization has a contactPoint with an email", org?.contactPoint?.["@type"] === "ContactPoint" && Boolean(org.contactPoint.email), JSON.stringify(org?.contactPoint))
  if (org?.address) check("Organization address is a PostalAddress", org.address["@type"] === "PostalAddress")
  else console.log("NOTE  Organization has no postal address yet (none published)")
}

// Discovery
{
  const sitemap = await (await get("/sitemap.xml")).text()
  for (const path of ["/about", "/contact", "/privacy", "/terms", "/developers"]) {
    check(`sitemap lists ${path}`, sitemap.includes(`${path}</loc>`))
  }
  const robots = await (await get("/robots.txt")).text()
  check("robots.txt points at the sitemap", /Sitemap:/i.test(robots))
}

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`)
process.exit(failures === 0 ? 0 : 1)
