/// <reference path="../../../native/src/core/extensions/contract/onlinestream-provider.d.ts" />
/// <reference path="../../../native/src/core/extensions/contract/core.d.ts" />

interface ArchiveSearchDoc {
    identifier?: string
    title?: string | string[]
}

interface ArchiveSearchResponse {
    response?: {
        docs?: ArchiveSearchDoc[]
    }
}

interface ArchiveFile {
    name?: string
    format?: string
    source?: string
    title?: string
}

interface ArchiveMetadataResponse {
    files?: ArchiveFile[]
}

class Provider {
    private readonly baseUrl = "https://archive.org"

    getSettings(): Settings {
        return {
            episodeServers: ["Archive.org"],
            supportsDub: true,
        }
    }

    async search(opts: SearchOptions): Promise<SearchResult[]> {
        const cleanQuery = (opts.query || "").replace(/[^\w\s-]/g, " ").trim()
        if (!cleanQuery) return []

        const q = `title:(${cleanQuery}) AND mediatype:movies`
        const url = `${this.baseUrl}/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&rows=15&output=json`
        const res = await fetch(url)
        if (!res.ok) return []

        const data = res.json<ArchiveSearchResponse>()
        const docs = data?.response?.docs ?? []

        return docs
            .filter((doc): doc is ArchiveSearchDoc & { identifier: string } => typeof doc.identifier === "string" && doc.identifier.length > 0)
            .map((doc) => {
                const rawTitle = Array.isArray(doc.title) ? doc.title[0] : doc.title
                const title = (rawTitle || doc.identifier).trim()
                return {
                    id: doc.identifier,
                    title,
                    url: `${this.baseUrl}/details/${encodeURIComponent(doc.identifier)}`,
                    subOrDub: opts.dub ? "dub" : "both",
                }
            })
    }

    async findEpisodes(id: string): Promise<EpisodeDetails[]> {
        const res = await fetch(`${this.baseUrl}/metadata/${encodeURIComponent(id)}`)
        if (!res.ok) return []

        const data = res.json<ArchiveMetadataResponse>()
        const files = data?.files ?? []

        const videos = files
            .filter((file): file is ArchiveFile & { name: string } => {
                if (typeof file.name !== "string") return false
                const lower = file.name.toLowerCase()
                return (lower.endsWith(".mp4") || lower.endsWith(".mkv") || lower.endsWith(".webm")) && !lower.endsWith(".ia.mp4")
            })
            .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))

        return videos.map((file, idx) => {
            const episodeMatch = file.name.match(/(?:ep|episode|e|#|\s-\s)\s*0*(\d{1,4})\b/i)
            const number = episodeMatch ? Number(episodeMatch[1]) : idx + 1
            const encodedPath = file.name.split("/").map(encodeURIComponent).join("/")
            return {
                id: `${id}/${file.name}`,
                number: Number.isFinite(number) && number > 0 ? number : idx + 1,
                url: `${this.baseUrl}/download/${encodeURIComponent(id)}/${encodedPath}`,
                title: file.title || file.name.replace(/\.[^.]+$/, ""),
            }
        })
    }

    async findEpisodeServer(episode: EpisodeDetails, server: string): Promise<EpisodeServer> {
        const slashIdx = episode.id.indexOf("/")
        const itemId = slashIdx > 0 ? episode.id.slice(0, slashIdx) : ""
        const fileName = slashIdx > 0 ? episode.id.slice(slashIdx + 1) : ""
        const baseName = fileName.replace(/\.[^.]+$/, "").toLowerCase()

        const subtitles: VideoSubtitle[] = []
        if (itemId) {
            try {
                const res = await fetch(`${this.baseUrl}/metadata/${encodeURIComponent(itemId)}`)
                if (res.ok) {
                    const meta = res.json<ArchiveMetadataResponse>()
                    const subFiles = (meta?.files ?? []).filter((f): f is ArchiveFile & { name: string } => {
                        if (typeof f.name !== "string") return false
                        const lower = f.name.toLowerCase()
                        return (lower.endsWith(".vtt") || lower.endsWith(".srt")) && (!baseName || lower.startsWith(baseName))
                    })
                    subFiles.forEach((sub, idx) => {
                        const encodedSub = sub.name.split("/").map(encodeURIComponent).join("/")
                        subtitles.push({
                            id: `sub-${idx}`,
                            url: `${this.baseUrl}/download/${encodeURIComponent(itemId)}/${encodedSub}`,
                            language: "English",
                            isDefault: idx === 0,
                        })
                    })
                }
            } catch {
                // Subtitles are optional
            }
        }

        const lowerUrl = episode.url.toLowerCase()
        const type: VideoSourceType = lowerUrl.endsWith(".m3u8") ? "m3u8" : lowerUrl.endsWith(".mp4") ? "mp4" : "unknown"

        return {
            server: server || "Archive.org",
            headers: {},
            videoSources: [
                {
                    url: episode.url,
                    type,
                    quality: "Default",
                    subtitles,
                },
            ],
        }
    }
}
