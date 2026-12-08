/// <reference path="../../../native/src/core/extensions/contract/onlinestream-provider.d.ts" />
/// <reference path="../../../native/src/core/extensions/contract/core.d.ts" />

class Provider {
    private get baseUrl(): string {
        return ($getUserPreference("baseUrl") || "https://example.invalid").replace(/\/+$/, "")
    }

    getSettings(): Settings {
        return {
            episodeServers: ["Primary"],
            supportsDub: false,
        }
    }

    async search(opts: SearchOptions): Promise<SearchResult[]> {
        if (!opts.query?.trim()) return []
        // Replace with your source's search request:
        // const res = await fetch(`${this.baseUrl}/search?q=${encodeURIComponent(opts.query)}`)
        // const items = res.json<{ id: string; title: string; url: string }[]>()
        return []
    }

    async findEpisodes(id: string): Promise<EpisodeDetails[]> {
        if (!id) return []
        // Replace with your source's episode list request
        return []
    }

    async findEpisodeServer(episode: EpisodeDetails, server: string): Promise<EpisodeServer> {
        return {
            server: server || "Primary",
            headers: {},
            videoSources: [],
        }
    }
}
