/// <reference path="../../../native/src/core/extensions/contract/manga-provider.d.ts" />
/// <reference path="../../../native/src/core/extensions/contract/core.d.ts" />

class Provider {
    getSettings(): Settings {
        return {
            supportsMultiLanguage: false,
            supportsMultiScanlator: false,
        }
    }

    async search(opts: QueryOptions): Promise<SearchResult[]> {
        if (!opts.query?.trim()) return []
        // Replace with your manga source search logic
        return []
    }

    async findChapters(id: string): Promise<ChapterDetails[]> {
        if (!id) return []
        // Replace with your chapter list parser (e.g. fetch + LoadDoc)
        return []
    }

    async findChapterPages(id: string): Promise<ChapterPage[]> {
        if (!id) return []
        // Replace with your chapter page URLs and required image headers
        return []
    }
}
