/// <reference path="../../../native/src/core/extensions/contract/anime-torrent-provider.d.ts" />
/// <reference path="../../../native/src/core/extensions/contract/core.d.ts" />

class Provider {
    getSettings(): AnimeProviderSettings {
        return {
            canSmartSearch: true,
            smartSearchFilters: ["query", "episodeNumber", "resolution", "batch"],
            supportsAdult: false,
            type: "main",
        }
    }

    async search(opts: AnimeSearchOptions): Promise<AnimeTorrent[]> {
        if (!opts.query?.trim()) return []
        return []
    }

    async smartSearch(opts: AnimeSmartSearchOptions): Promise<AnimeTorrent[]> {
        return this.search({ media: opts.media, query: opts.query })
    }

    async getTorrentInfoHash(torrent: AnimeTorrent): Promise<string> {
        return torrent.infoHash ?? ""
    }

    async getTorrentMagnetLink(torrent: AnimeTorrent): Promise<string> {
        return torrent.magnetLink ?? ""
    }

    async getLatest(): Promise<AnimeTorrent[]> {
        return []
    }
}
