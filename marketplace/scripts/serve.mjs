import fs from "node:fs"
import http from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildMarketplace } from "./build.mjs"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const CONFIG_FILE = path.join(ROOT, "marketplace.config.json")
const config = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"))

const port = Number(process.env.PORT || config.devPort || 4173)
const host = process.env.HOST || "127.0.0.1"
const baseUrl = process.env.MARKETPLACE_BASE_URL || `http://${host}:${port}`
const outDir = path.join(ROOT, "dist")
const includeStarters = process.argv.includes("--include-starters")
const offline = process.argv.includes("--offline")

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".ts": "text/plain; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
}

const { catalog, meta } = await buildMarketplace({ baseUrl, outDir, includeStarters, offline })

const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || "/", `http://${host}:${port}`)
    let relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, "")
    if (!relPath) relPath = "index.html"

    const filePath = path.resolve(outDir, relPath)
    if (!filePath.startsWith(outDir + path.sep) && filePath !== outDir) {
        res.writeHead(403, { "Content-Type": "text/plain" })
        res.end("Forbidden")
        return
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404, { "Content-Type": "text/plain" })
        res.end("Not found")
        return
    }

    const ext = path.extname(filePath).toLowerCase()
    res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-cache",
    })
    fs.createReadStream(filePath).pipe(res)
})

server.listen(port, host, () => {
    console.log(`Zenshin Marketplace dev server running at ${baseUrl}`)
    console.log(`  Catalog:   ${baseUrl}/marketplace.json (${catalog.length} extensions: ${meta.localCount} local, ${meta.curatedCount} curated)`)
    console.log(`  Web UI:    ${baseUrl}/`)
    console.log(`  Emulator:  adb reverse tcp:${port} tcp:${port}`)
})
