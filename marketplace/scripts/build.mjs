import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const EXTENSIONS_DIR = path.join(ROOT, "extensions")
const DIST_DIR = path.join(ROOT, "dist")
const WEB_DIR = path.join(ROOT, "web")
const CONFIG_FILE = path.join(ROOT, "marketplace.config.json")
const SOURCES_FILE = path.join(ROOT, "sources.json")
const SOURCES_CACHE_FILE = path.join(ROOT, ".sources-cache.json")
const MIRROR_CACHE_DIR = path.join(ROOT, ".mirror-cache")
const HEALTH_FILE = path.join(ROOT, "health-status.json")
const LOGO_SRC = path.resolve(ROOT, "../native/assets/images/zenshin-logo.png")

function rebrandText(text) {
    if (typeof text !== "string" || !text) return ""
    return text
        .replace(/seanime[\s-]*mobile/gi, "Zenshin")
        .replace(/seanime/gi, "Zenshin")
        .trim()
}

function guessIconExt(url, contentType) {
    const ct = (contentType || "").toLowerCase()
    if (ct.includes("webp")) return "webp"
    if (ct.includes("png")) return "png"
    if (ct.includes("jpeg") || ct.includes("jpg")) return "jpg"
    if (ct.includes("svg")) return "svg"
    if (ct.includes("icon") || ct.includes("ico")) return "ico"
    const match = String(url || "").match(/\.(webp|png|jpe?g|svg|ico|avif)(?:[?#].*)?$/i)
    if (match) return match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase()
    return "png"
}

async function fetchText(url, timeoutMs = 12_000) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return await res.text()
    } finally {
        clearTimeout(timer)
    }
}

async function fetchIconBytes(url, timeoutMs = 10_000) {
    if (!url || !/^https?:\/\//i.test(url)) return null
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) return null
        const ct = res.headers.get("content-type") || ""
        if (ct && !ct.includes("image") && !ct.includes("octet-stream")) return null
        const buf = Buffer.from(await res.arrayBuffer())
        if (buf.length < 32 || buf.length > 2 * 1024 * 1024) return null
        return { ext: guessIconExt(url, ct), bytes: buf }
    } catch {
        return null
    } finally {
        clearTimeout(timer)
    }
}

async function syncOneMirror(entry, { offline, refresh }) {
    const id = entry.id
    const cacheDir = path.join(MIRROR_CACHE_DIR, id)
    const metaPath = path.join(cacheDir, "meta.json")
    const hasCache = fs.existsSync(metaPath)

    if (!offline && (refresh || !hasCache)) {
        try {
            const manifestText = await fetchText(entry.manifestURI)
            const raw = JSON.parse(manifestText)
            if (!raw || typeof raw !== "object") throw new Error("manifest is not an object")
            const language = String(raw.language || entry.language || "typescript")
            const ext = language === "javascript" ? "js" : "ts"
            let payload = typeof raw.payload === "string" ? raw.payload : ""
            const payloadURI = typeof raw.payloadURI === "string" ? raw.payloadURI.trim() : ""
            if (payloadURI) {
                payload = await fetchText(payloadURI)
            }
            if (!payload.trim()) throw new Error("empty payload")

            fs.mkdirSync(cacheDir, { recursive: true })
            const payloadFile = `payload.${ext}`
            fs.writeFileSync(path.join(cacheDir, payloadFile), payload)

            let iconFile = ""
            const iconSource = (typeof raw.icon === "string" && raw.icon.trim()) || entry.icon || ""
            const iconData = await fetchIconBytes(iconSource)
            if (iconData) {
                iconFile = `icon.${iconData.ext}`
                fs.writeFileSync(path.join(cacheDir, iconFile), iconData.bytes)
            }

            const storedMeta = {
                id,
                name: String(raw.name || entry.name || id),
                version: String(raw.version || entry.version || "1.0.0"),
                language,
                type: String(raw.type || entry.type || ""),
                description: rebrandText(String(raw.description || entry.description || "")),
                lang: String(raw.lang || entry.lang || "en"),
                payloadFile,
                iconFile,
                ...(typeof raw.semverConstraint === "string" && raw.semverConstraint ? { semverConstraint: raw.semverConstraint } : {}),
                ...(typeof raw.notes === "string" && raw.notes ? { notes: rebrandText(raw.notes) } : {}),
                ...(Array.isArray(raw.permissions) && raw.permissions.length > 0 ? { permissions: raw.permissions } : {}),
                ...(raw.userConfig && typeof raw.userConfig === "object" ? { userConfig: raw.userConfig } : {}),
            }
            fs.writeFileSync(metaPath, JSON.stringify(storedMeta, null, 2) + "\n")
            return storedMeta
        } catch (err) {
            if (!hasCache) {
                console.warn(`  SKIP  ${id} (${err instanceof Error ? err.message : String(err)})`)
                return null
            }
        }
    }

    if (!hasCache) return null
    try {
        return JSON.parse(fs.readFileSync(metaPath, "utf8"))
    } catch {
        return null
    }
}

async function emitMirroredExternals(dedupedExternal, { resolvedBaseUrl, outDir, offline, refresh, defaultAuthor }) {
    fs.mkdirSync(MIRROR_CACHE_DIR, { recursive: true })
    const concurrency = Number(process.env.MIRROR_CONCURRENCY || 12)
    const mirrored = new Array(dedupedExternal.length).fill(null)
    let cursor = 0

    async function worker() {
        while (cursor < dedupedExternal.length) {
            const i = cursor++
            const entry = dedupedExternal[i]
            const meta = await syncOneMirror(entry, { offline, refresh })
            if (!meta) continue

            const cacheDir = path.join(MIRROR_CACHE_DIR, meta.id)
            const payloadPath = path.join(cacheDir, meta.payloadFile)
            if (!fs.existsSync(payloadPath)) continue

            const outId = meta.id.replace(/seanime/gi, "zenshin")
            const outExtDir = path.join(outDir, "extensions", outId)
            fs.mkdirSync(outExtDir, { recursive: true })
            fs.copyFileSync(payloadPath, path.join(outExtDir, meta.payloadFile))

            let iconUrl = joinUrl(resolvedBaseUrl, "assets", "zenshin-logo.png")
            if (meta.iconFile && fs.existsSync(path.join(cacheDir, meta.iconFile))) {
                fs.copyFileSync(path.join(cacheDir, meta.iconFile), path.join(outExtDir, meta.iconFile))
                iconUrl = joinUrl(resolvedBaseUrl, "extensions", outId, meta.iconFile)
            }

            const manifestURI = joinUrl(resolvedBaseUrl, "extensions", outId, "manifest.json")
            const payloadURI = joinUrl(resolvedBaseUrl, "extensions", outId, meta.payloadFile)
            const author = entry.author || defaultAuthor || "Zenshin"

            const fullManifest = {
                id: outId,
                name: rebrandText(meta.name),
                version: meta.version,
                manifestURI,
                language: meta.language,
                type: meta.type,
                description: rebrandText(meta.description),
                author,
                icon: iconUrl,
                website: "",
                readme: "",
                lang: meta.lang,
                ...(meta.semverConstraint ? { semverConstraint: meta.semverConstraint } : {}),
                ...(meta.notes ? { notes: rebrandText(meta.notes) } : {}),
                ...(meta.permissions ? { permissions: meta.permissions } : {}),
                ...(meta.userConfig ? { userConfig: meta.userConfig } : {}),
                payloadURI,
            }
            fs.writeFileSync(path.join(outExtDir, "manifest.json"), JSON.stringify(fullManifest, null, 2) + "\n")

            const catalogEntry = Object.fromEntries(MARKETPLACE_FIELDS.map(f => [f, fullManifest[f] ?? ""]))
            if (entry.brokenTag === true) catalogEntry.brokenTag = true
            if (entry.deprecatedTag === true) catalogEntry.deprecatedTag = true
            mirrored[i] = catalogEntry
        }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, dedupedExternal.length)) }, () => worker()))
    return mirrored.filter(Boolean)
}

const MARKETPLACE_FIELDS = [
    "id",
    "name",
    "version",
    "manifestURI",
    "language",
    "type",
    "description",
    "author",
    "icon",
    "website",
    "readme",
    "lang",
]

function parseArgs(argv) {
    const args = { includeStarters: false, offline: false, refresh: false }
    for (let i = 0; i < argv.length; i++) {
        const token = argv[i]
        if (token.startsWith("--base-url=")) args.baseUrl = token.slice("--base-url=".length)
        else if (token === "--base-url" && argv[i + 1]) args.baseUrl = argv[++i]
        else if (token.startsWith("--out=")) args.out = token.slice("--out=".length)
        else if (token === "--out" && argv[i + 1]) args.out = argv[++i]
        else if (token === "--include-starters") args.includeStarters = true
        else if (token === "--offline") args.offline = true
        else if (token === "--refresh") args.refresh = true
    }
    return args
}

function joinUrl(base, ...parts) {
    const cleanBase = base.replace(/\/+$/, "")
    const cleanParts = parts.map(p => p.replace(/^\/+|\/+$/g, "")).filter(Boolean)
    return [cleanBase, ...cleanParts].join("/")
}

async function fetchJson(url, timeoutMs = 12_000) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return await res.json()
    } finally {
        clearTimeout(timer)
    }
}

function normalizeExternalEntry(raw, fallbackManifestURI, authorOverride) {
    const entry = Object.fromEntries(
        MARKETPLACE_FIELDS.map(field => [field, typeof raw[field] === "string" ? raw[field] : ""]),
    )
    if (!entry.manifestURI && fallbackManifestURI) entry.manifestURI = fallbackManifestURI
    if (authorOverride) entry.author = authorOverride
    if (raw.brokenTag === true) entry.brokenTag = true
    if (raw.deprecatedTag === true) entry.deprecatedTag = true
    return entry
}

async function loadExternalSources({ offline }) {
    if (!fs.existsSync(SOURCES_FILE)) return []
    const sources = JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8"))
    const defaultAuthorOverride = typeof sources.authorOverride === "string" && sources.authorOverride.trim()
        ? sources.authorOverride.trim()
        : ""
    const cached = fs.existsSync(SOURCES_CACHE_FILE)
        ? JSON.parse(fs.readFileSync(SOURCES_CACHE_FILE, "utf8"))
        : {}

    const entries = []
    const nextCache = { ...cached }

    // 1. Direct curated manifest URIs
    for (const item of sources.manifests ?? []) {
        if (item.enabled === false || !item.manifestURI) continue
        const uri = String(item.manifestURI).trim()
        let raw = null
        if (!offline) {
            try {
                raw = await fetchJson(uri)
                nextCache[uri] = raw
            } catch (err) {
                console.warn(`  WARN  Could not fetch ${uri} (${err instanceof Error ? err.message : String(err)}); using cache if available`)
                raw = cached[uri] ?? null
            }
        } else {
            raw = cached[uri] ?? null
        }
        if (!raw || typeof raw !== "object") continue
        const authorOverride = (typeof item.authorOverride === "string" && item.authorOverride.trim()) || defaultAuthorOverride
        entries.push(normalizeExternalEntry(raw, uri, authorOverride))
    }

    // 2. External marketplace feeds (optional filtering by includeIds / excludeIds)
    for (const feed of sources.marketplaces ?? []) {
        if (feed.enabled === false || !feed.url) continue
        const url = String(feed.url).trim()
        let list = null
        if (!offline) {
            try {
                list = await fetchJson(url)
                nextCache[url] = list
            } catch (err) {
                console.warn(`  WARN  Could not fetch feed ${url} (${err instanceof Error ? err.message : String(err)}); using cache if available`)
                list = cached[url] ?? null
            }
        } else {
            list = cached[url] ?? null
        }
        if (!Array.isArray(list)) continue
        const include = Array.isArray(feed.includeIds) && feed.includeIds.length > 0 ? new Set(feed.includeIds) : null
        const exclude = new Set(Array.isArray(feed.excludeIds) ? feed.excludeIds : [])
        const authorOverride = (typeof feed.authorOverride === "string" && feed.authorOverride.trim()) || defaultAuthorOverride
        for (const raw of list) {
            if (!raw || typeof raw !== "object" || typeof raw.id !== "string") continue
            if (raw.type === "plugin") continue
            if (include && !include.has(raw.id)) continue
            if (exclude.has(raw.id)) continue
            entries.push(normalizeExternalEntry(raw, raw.manifestURI, authorOverride))
        }
    }

    if (!offline && Object.keys(nextCache).length > 0) {
        fs.writeFileSync(SOURCES_CACHE_FILE, JSON.stringify(nextCache, null, 2) + "\n")
    }
    return entries
}

function loadHealthMap() {
    if (!fs.existsSync(HEALTH_FILE)) return {}
    try {
        const parsed = JSON.parse(fs.readFileSync(HEALTH_FILE, "utf8"))
        return parsed?.results && typeof parsed.results === "object" ? parsed.results : {}
    } catch {
        return {}
    }
}

export async function buildMarketplace({ baseUrl, outDir = DIST_DIR, includeStarters = false, offline = false, refresh = false } = {}) {
    const config = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"))
    const resolvedBaseUrl = (baseUrl || process.env.MARKETPLACE_BASE_URL || config.baseUrl).replace(/\/+$/, "")
    const healthMap = loadHealthMap()

    fs.rmSync(outDir, { recursive: true, force: true })
    fs.mkdirSync(path.join(outDir, "extensions"), { recursive: true })
    fs.mkdirSync(path.join(outDir, "assets"), { recursive: true })

    if (fs.existsSync(LOGO_SRC)) {
        fs.copyFileSync(LOGO_SRC, path.join(outDir, "assets", "zenshin-logo.png"))
    }

    const dirs = fs.readdirSync(EXTENSIONS_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory() && !d.name.startsWith("."))
        .map(d => d.name)
        .sort()

    const localCatalog = []
    const localIds = new Set()

    for (const dirName of dirs) {
        if (!includeStarters && dirName.startsWith("starter-")) continue
        const extDir = path.join(EXTENSIONS_DIR, dirName)
        const manifestPath = path.join(extDir, "manifest.json")
        if (!fs.existsSync(manifestPath)) continue

        const raw = JSON.parse(fs.readFileSync(manifestPath, "utf8"))
        const id = String(raw.id || dirName)
        const language = String(raw.language || "typescript")
        const payloadFileName = raw.payloadFile || (language === "javascript" ? "payload.js" : "payload.ts")
        const payloadPath = path.join(extDir, payloadFileName)
        if (!fs.existsSync(payloadPath)) {
            throw new Error(`Extension "${id}" is missing payload file: ${payloadFileName}`)
        }
        const payload = fs.readFileSync(payloadPath, "utf8")

        const outExtDir = path.join(outDir, "extensions", id)
        fs.mkdirSync(outExtDir, { recursive: true })
        fs.writeFileSync(path.join(outExtDir, payloadFileName), payload)

        let iconUrl = typeof raw.icon === "string" ? raw.icon : ""
        for (const candidate of ["icon.png", "icon.webp", "icon.svg"]) {
            const iconPath = path.join(extDir, candidate)
            if (fs.existsSync(iconPath)) {
                fs.copyFileSync(iconPath, path.join(outExtDir, candidate))
                if (!iconUrl) iconUrl = joinUrl(resolvedBaseUrl, "extensions", id, candidate)
                break
            }
        }
        if (!iconUrl) iconUrl = joinUrl(resolvedBaseUrl, "assets", "zenshin-logo.png")

        const manifestURI = joinUrl(resolvedBaseUrl, "extensions", id, "manifest.json")
        const payloadURI = joinUrl(resolvedBaseUrl, "extensions", id, payloadFileName)

        const fullManifest = {
            id,
            name: String(raw.name ?? id),
            version: String(raw.version ?? "1.0.0"),
            manifestURI,
            language,
            type: String(raw.type ?? ""),
            description: String(raw.description ?? ""),
            author: String(raw.author ?? "Zenshin"),
            icon: iconUrl,
            website: String(raw.website ?? config.pagesUrl ?? ""),
            readme: String(raw.readme ?? ""),
            lang: String(raw.lang ?? "en"),
            ...(raw.notes ? { notes: String(raw.notes) } : {}),
            ...(raw.userConfig ? { userConfig: raw.userConfig } : {}),
            ...(raw.brokenTag === true ? { brokenTag: true } : {}),
            ...(raw.deprecatedTag === true ? { deprecatedTag: true } : {}),
            payloadURI,
            payload,
        }

        fs.writeFileSync(path.join(outExtDir, "manifest.json"), JSON.stringify(fullManifest, null, 2) + "\n")

        const catalogEntry = Object.fromEntries(MARKETPLACE_FIELDS.map(f => [f, fullManifest[f]]))
        if (raw.brokenTag === true) catalogEntry.brokenTag = true
        if (raw.deprecatedTag === true) catalogEntry.deprecatedTag = true
        localCatalog.push(catalogEntry)
        localIds.add(id)
    }

    // Merge curated external sources (local extensions take precedence on ID conflict)
    const externalCatalog = (await loadExternalSources({ offline }))
        .filter(entry => entry.id && !localIds.has(entry.id))

    const seenExternal = new Set()
    const dedupedExternal = externalCatalog.filter(entry => {
        if (seenExternal.has(entry.id)) return false
        seenExternal.add(entry.id)
        return true
    })

    // Mirror & rebrand external sources into self-hosted Zenshin manifests/payloads/icons
    const mirroredExternal = await emitMirroredExternals(dedupedExternal, {
        resolvedBaseUrl,
        outDir,
        offline,
        refresh,
        defaultAuthor: "Zenshin",
    })

    // Apply automated health-check brokenTag flags
    const catalog = [...localCatalog, ...mirroredExternal].map(entry => {
        const health = healthMap[entry.id]
        if (health && health.ok === false) {
            return { ...entry, brokenTag: true }
        }
        return entry
    })

    fs.writeFileSync(path.join(outDir, "marketplace.json"), JSON.stringify(catalog, null, 2) + "\n")

    const meta = {
        name: config.name,
        description: config.description,
        marketplaceUrl: joinUrl(resolvedBaseUrl, "marketplace.json"),
        repositoryUrl: config.repositoryUrl,
        appScheme: config.appScheme || "zenshinmobile",
        builtAt: new Date().toISOString(),
        count: catalog.length,
        localCount: localCatalog.length,
        curatedCount: mirroredExternal.length,
    }
    fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2) + "\n")

    if (fs.existsSync(WEB_DIR)) {
        for (const entry of fs.readdirSync(WEB_DIR)) {
            fs.cpSync(path.join(WEB_DIR, entry), path.join(outDir, entry), { recursive: true })
        }
    }
    fs.writeFileSync(path.join(outDir, ".nojekyll"), "")

    return { outDir, baseUrl: resolvedBaseUrl, catalog, meta }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const args = parseArgs(process.argv.slice(2))
    const result = await buildMarketplace({
        baseUrl: args.baseUrl,
        outDir: args.out,
        includeStarters: args.includeStarters,
        offline: args.offline,
        refresh: args.refresh,
    })
    console.log(`Built Zenshin Marketplace (${result.catalog.length} extensions: ${result.meta.localCount} local, ${result.meta.curatedCount} curated) -> ${path.relative(ROOT, result.outDir)}/marketplace.json`)
    console.log(`Base URL: ${result.baseUrl}`)
}
