import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildMarketplace } from "./build.mjs"
import { createQuickJSValidator, loadLocalPayload } from "./validate.mjs"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const HEALTH_FILE = path.join(ROOT, "health-status.json")

async function fetchText(url, timeoutMs = 15_000) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
        return await res.text()
    } finally {
        clearTimeout(timer)
    }
}

async function resolveFullManifest(entry, outDir) {
    const localManifestPath = path.join(outDir, "extensions", entry.id, "manifest.json")
    if (fs.existsSync(localManifestPath)) {
        const manifest = loadLocalPayload(JSON.parse(fs.readFileSync(localManifestPath, "utf8")), localManifestPath)
        if ((!manifest.payload || !manifest.payload.trim()) && manifest.payloadURI) {
            manifest.payload = await fetchText(manifest.payloadURI)
        }
        return manifest
    }
    const manifest = JSON.parse(await fetchText(entry.manifestURI))
    if (!manifest.manifestURI) manifest.manifestURI = entry.manifestURI
    if ((!manifest.payload || !manifest.payload.trim()) && manifest.payloadURI) {
        manifest.payload = await fetchText(manifest.payloadURI)
    }
    return manifest
}

async function run() {
    const checkAll = process.argv.includes("--all")
    const offline = process.argv.includes("--offline")
    const concurrency = Number(process.env.HEALTH_CONCURRENCY || 8)
    console.log("Building marketplace catalog and checking extensions...")
    const { outDir, catalog } = await buildMarketplace({
        baseUrl: process.env.MARKETPLACE_BASE_URL,
        offline,
    })
    const verifyManifest = await createQuickJSValidator()
    const results = {}
    let healthy = 0
    let broken = 0
    let skipped = 0

    const toCheck = catalog.filter(entry => {
        if (!checkAll && (entry.brokenTag === true || entry.deprecatedTag === true)) {
            skipped++
            return false
        }
        return true
    })

    let index = 0
    async function worker() {
        while (index < toCheck.length) {
            const entry = toCheck[index++]
            const started = Date.now()
            try {
                const manifest = await resolveFullManifest(entry, outDir)
                const settings = verifyManifest(manifest)
                const ms = Date.now() - started
                results[entry.id] = { ok: true, ms, version: manifest.version, type: manifest.type, settings }
                healthy++
                console.log(`  PASS  ${entry.id} v${manifest.version} (${entry.type}, ${ms} ms)`)
            } catch (err) {
                const ms = Date.now() - started
                const error = err instanceof Error ? err.message : String(err)
                results[entry.id] = { ok: false, ms, error }
                broken++
                console.error(`  BROKEN  ${entry.id} (${ms} ms): ${error}`)
            }
        }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, toCheck.length)) }, () => worker()))

    fs.writeFileSync(
        HEALTH_FILE,
        JSON.stringify({ checkedAt: new Date().toISOString(), total: catalog.length, checked: toCheck.length, skipped, healthy, broken, results }, null, 2) + "\n",
    )

    // Rebuild dist/marketplace.json with updated brokenTag flags
    await buildMarketplace({ baseUrl: process.env.MARKETPLACE_BASE_URL, offline })
    console.log(`\nHealth check complete: ${healthy}/${toCheck.length} healthy, ${broken} broken, ${skipped} skipped (upstream-broken) -> ${path.relative(ROOT, HEALTH_FILE)}`)
}

run().catch(err => {
    console.error(err)
    process.exit(1)
})
