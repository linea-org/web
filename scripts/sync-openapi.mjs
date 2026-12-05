// Copies the public API description from the linea repo into public/openapi.json.
//
//   node scripts/sync-openapi.mjs            fetch main from GitHub and write public/openapi.json
//   node scripts/sync-openapi.mjs --check    fail if public/openapi.json is not what main holds
//   node scripts/sync-openapi.mjs <path>     use a local copy instead (docs/openapi.json in a linea checkout)
//
// The description is generated from the protocol package in linea-org/linea; this site only republishes it.
import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const SOURCE =
  "https://raw.githubusercontent.com/linea-org/linea/main/docs/openapi.json"
const target = resolve(import.meta.dirname, "../public/openapi.json")
const args = process.argv.slice(2)
const checking = args.includes("--check")
const local = args.find((arg) => !arg.startsWith("--"))

async function source() {
  if (local) return readFileSync(resolve(local), "utf8")
  const response = await fetch(SOURCE)
  if (!response.ok) throw new Error(`${SOURCE} answered ${response.status}`)
  return response.text()
}

const next = await source()
JSON.parse(next)

if (checking) {
  if (readFileSync(target, "utf8") !== next) {
    console.error(
      "public/openapi.json differs from the linea repo. Run `node scripts/sync-openapi.mjs` and commit the result."
    )
    process.exit(1)
  }
  console.log("public/openapi.json matches the linea repo.")
} else {
  writeFileSync(target, next)
  console.log(`Wrote ${target}`)
}
