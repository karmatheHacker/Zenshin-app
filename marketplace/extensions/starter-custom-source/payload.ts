/// <reference path="../../../native/src/core/extensions/contract/custom-source.d.ts" />
/// <reference path="../../../native/src/core/extensions/contract/core.d.ts" />

class Provider {
    getSettings(): Settings {
        return {
            supportsAnime: true,
            supportsManga: false,
        }
    }

    async getAnime(_ids: number[]): Promise<$app.AL_BaseAnime[]> {
        return []
    }

    async getAnimeMetadata(_id: number): Promise<$app.Metadata_AnimeMetadata | null> {
        return null
    }

    async getAnimeWithRelations(_id: number): Promise<$app.AL_CompleteAnime> {
        throw new Error("Not implemented in starter template")
    }

    async getAnimeDetails(_id: number): Promise<$app.AL_AnimeDetailsById_Media | null> {
        return null
    }

    async listAnime(_search: string, page: number, _perPage: number): Promise<ListResponse<$app.AL_BaseAnime>> {
        return { media: [], page, totalPages: 1, total: 0 }
    }

    async getManga(_ids: number[]): Promise<$app.AL_BaseManga[]> {
        return []
    }

    async getMangaDetails(_id: number): Promise<$app.AL_MangaDetailsById_Media | null> {
        return null
    }

    async listManga(_search: string, page: number, _perPage: number): Promise<ListResponse<$app.AL_BaseManga>> {
        return { media: [], page, totalPages: 1, total: 0 }
    }
}
