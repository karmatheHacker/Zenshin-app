import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { buildMarketplace } from "./build.mjs"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const NATIVE_DIR = path.resolve(ROOT, "../native")
const require = createRequire(import.meta.url)

const ID_PATTERN = /^[a-zA-Z](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/
const VERSION_PATTERN = /^\d+\.\d+\.\d+$/
const VALID_TYPES = new Set(["onlinestream-provider", "manga-provider", "anime-torrent-provider", "custom-source"])
const VALID_LANGUAGES = new Set(["javascript", "typescript"])

export function extractGeneratedString(filePath, exportName) {
    const source = fs.readFileSync(filePath, "utf8")
    const re = new RegExp(`export const ${exportName} = ("(?:\\\\.|[^"\\\\])*")`)
    const match = re.exec(source)
    if (!match) throw new Error(`Could not extract ${exportName} from ${filePath}`)
    return JSON.parse(match[1])
}

export function validateSettingsShape(type, settings) {
    if (!settings || typeof settings !== "object") {
        throw new Error(`getSettings() returned non-object: ${JSON.stringify(settings)}`)
    }
    if (type === "onlinestream-provider") {
        if (!Array.isArray(settings.episodeServers) || settings.episodeServers.length === 0) {
            throw new Error("onlinestream-provider getSettings().episodeServers must be a non-empty string[]")
        }
        if (typeof settings.supportsDub !== "boolean") {
            throw new Error("onlinestream-provider getSettings().supportsDub must be boolean")
        }
    } else if (type === "anime-torrent-provider") {
        if (typeof settings.canSmartSearch !== "boolean") throw new Error("anime-torrent-provider getSettings().canSmartSearch must be boolean")
        if (!Array.isArray(settings.smartSearchFilters)) throw new Error("anime-torrent-provider getSettings().smartSearchFilters must be string[]")
        if (typeof settings.supportsAdult !== "boolean") throw new Error("anime-torrent-provider getSettings().supportsAdult must be boolean")
        if (settings.type !== "main" && settings.type !== "special") throw new Error("anime-torrent-provider getSettings().type must be 'main' or 'special'")
    } else if (type === "custom-source") {
        if (typeof settings.supportsAnime !== "boolean") throw new Error("custom-source getSettings().supportsAnime must be boolean")
        if (typeof settings.supportsManga !== "boolean") throw new Error("custom-source getSettings().supportsManga must be boolean")
    }
}

export async function createQuickJSValidator() {
    const { newQuickJSWASMModule } = require(path.join(NATIVE_DIR, "node_modules/quickjs-emscripten"))
    const HELPERS_SCRIPT = extractGeneratedString(path.join(NATIVE_DIR, "src/core/extensions/helpers/bundle.generated.ts"), "HELPERS_SCRIPT")
    const DOC_HELPERS_SCRIPT = extractGeneratedString(path.join(NATIVE_DIR, "src/core/extensions/helpers/bundle.generated.ts"), "DOC_HELPERS_SCRIPT")
    const TRANSPILER_SCRIPT = extractGeneratedString(path.join(NATIVE_DIR, "src/core/extensions/manage/transpiler.generated.ts"), "TRANSPILER_SCRIPT")
    const qjs = await newQuickJSWASMModule()

    return function verifyManifest(manifest) {
        if (!ID_PATTERN.test(manifest.id)) throw new Error(`Invalid id "${manifest.id}"`)
        if (!VERSION_PATTERN.test(manifest.version)) throw new Error(`Invalid version "${manifest.version}" (expected x.y.z)`)
        if (!VALID_TYPES.has(manifest.type)) throw new Error(`Unsupported type "${manifest.type}"`)
        if (!VALID_LANGUAGES.has(manifest.language)) throw new Error(`Unsupported language "${manifest.language}"`)
        if (!/^https?:\/\//.test(manifest.manifestURI)) throw new Error(`Invalid manifestURI "${manifest.manifestURI}"`)
        if (!manifest.name) throw new Error("Missing name")
        if (!manifest.payload || !manifest.payload.trim()) throw new Error("Empty payload")

        const rt = qjs.newRuntime()
        rt.setMemoryLimit(128 * 1024 * 1024)
        rt.setMaxStackSize(512 * 1024)
        const ctx = rt.newContext()
        try {
            const hostFn = ctx.newFunction("__host", () => ctx.undefined)
            ctx.setProp(ctx.global, "__host", hostFn)
            hostFn.dispose()

            const evalOrThrow = (code, filename) => {
                const res = ctx.evalCode(code, filename)
                if (res.error) {
                    const err = ctx.dump(res.error)
                    res.error.dispose()
                    throw new Error(typeof err === "object" && err?.message ? `${err.name || "Error"}: ${err.message}` : String(err))
                }
                const val = ctx.dump(res.value)
                res.value.dispose()
                return val
            }

            evalOrThrow(`globalThis.host = Object.freeze({ ask: async () => null });`, "prelude.js")
            evalOrThrow(`${HELPERS_SCRIPT}(${JSON.stringify({ preferences: {}, offline: false })}); void 0`, "helpers.js")
            if (/\b(?:LoadDoc|Doc)\b|\$goFeed\b/.test(manifest.payload)) {
                evalOrThrow(`${DOC_HELPERS_SCRIPT}({}); void 0`, "doc-helpers.js")
            }
            if (manifest.language === "typescript") {
                evalOrThrow(`${TRANSPILER_SCRIPT}; void 0`, "transpiler.js")
                const create = "\n;globalThis.__extension = new Provider();"
                evalOrThrow(`(0, eval)(globalThis.__seanimeTranspile(${JSON.stringify(manifest.payload)}) + ${JSON.stringify(create)}); delete globalThis.__seanimeTranspile;`, `${manifest.id}.js`)
            } else {
                evalOrThrow(`${manifest.payload}\n;globalThis.__extension = new Provider();`, `${manifest.id}.js`)
            }

            const settings = evalOrThrow("JSON.parse(JSON.stringify(globalThis.__extension.getSettings()))", "getSettings.js")
            validateSettingsShape(manifest.type, settings)
            return settings
        } finally {
            ctx.dispose()
            rt.dispose()
        }
    }
}

export function loadLocalPayload(manifest, localManifestPath) {
    if (manifest.payload && manifest.payload.trim()) return manifest
    const dir = path.dirname(localManifestPath)
    const candidates = []
    if (typeof manifest.payloadURI === "string" && manifest.payloadURI.trim()) {
        try {
            const name = path.basename(new URL(manifest.payloadURI).pathname)
            if (name) candidates.push(name)
        } catch {
            const name = path.basename(manifest.payloadURI.split("?")[0])
            if (name) candidates.push(name)
        }
    }
    candidates.push(manifest.language === "javascript" ? "payload.js" : "payload.ts", "payload.ts", "payload.js")
    for (const fileName of candidates) {
        const candidatePath = path.join(dir, fileName)
        if (fs.existsSync(candidatePath)) {
            return { ...manifest, payload: fs.readFileSync(candidatePath, "utf8") }
        }
    }
    return manifest
}

async function run() {
    const checkAll = process.argv.includes("--all")
    const localSourceDirs = fs.existsSync(path.join(ROOT, "extensions"))
        ? fs.readdirSync(path.join(ROOT, "extensions"), { withFileTypes: true })
            .filter(d => d.isDirectory())
            .map(d => {
                const mp = path.join(ROOT, "extensions", d.name, "manifest.json")
                if (!fs.existsSync(mp)) return null
                const raw = JSON.parse(fs.readFileSync(mp, "utf8"))
                return String(raw.id || d.name)
            })
            .filter(Boolean)
        : []
    const localIds = new Set(localSourceDirs)

    const { outDir, catalog } = await buildMarketplace({
        baseUrl: "https://example.test/zenshin-marketplace",
        includeStarters: true,
        offline: true,
    })
    if (catalog.length === 0) throw new Error("Marketplace catalog is empty")

    const verifyManifest = await createQuickJSValidator()
    const seenIds = new Set()
    let localFailures = 0
    let mirroredPassed = 0
    let mirroredFailed = 0

    for (const entry of catalog) {
        const localManifestPath = path.join(outDir, "extensions", entry.id, "manifest.json")
        if (!fs.existsSync(localManifestPath)) continue
        const isLocal = localIds.has(entry.id)
        if (!checkAll && !isLocal) continue

        const manifest = loadLocalPayload(JSON.parse(fs.readFileSync(localManifestPath, "utf8")), localManifestPath)
        try {
            if (seenIds.has(manifest.id)) throw new Error(`Duplicate id "${manifest.id}"`)
            seenIds.add(manifest.id)
            const settings = verifyManifest(manifest)
            if (isLocal) {
                console.log(`  OK  ${manifest.id} (${manifest.type}, ${manifest.language} v${manifest.version}) -> settings: ${JSON.stringify(settings)}`)
            } else {
                mirroredPassed++
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err)
            if (isLocal) {
                localFailures++
                console.error(`  FAIL  ${entry.id}: ${msg}`)
            } else {
                mirroredFailed++
                console.warn(`  WARN  ${entry.id} (mirrored): ${msg}`)
            }
        }
    }

    if (localFailures > 0) {
        console.error(`\nValidation failed: ${localFailures} local extension(s) have errors.`)
        process.exit(1)
    }
    if (checkAll) {
        console.log(`\nAll ${localIds.size} local extension(s) passed! Mirrored: ${mirroredPassed} passed, ${mirroredFailed} warning(s).`)
    } else {
        console.log(`\nAll ${seenIds.size} local extension(s) passed schema + QuickJS sandbox validation! (Pass --all to also check mirrored extensions.)`)
    }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    run().catch(err => {
        console.error(err)
        process.exit(1)
    })
}
