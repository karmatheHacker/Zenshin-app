import { describe, expect, it } from "vitest"
import { contactHref, DISCORD_INVITE, imprintLine, KOFI_URL, LEGAL, shortLink } from "./legal"

describe("Legal", () => {
    it("points Settings › About › Legal to Zenshin's hosted pages", () => {
        expect(imprintLine()).toBe("Zenshin")
        expect(LEGAL.website).toBe("https://karmathehacker.github.io/Zenshin-app/")
        expect(LEGAL.privacy).toBe("https://karmathehacker.github.io/Zenshin-app/privacy.html")
        expect(LEGAL.imprint).toBe("https://karmathehacker.github.io/Zenshin-app/legal.html")
        expect(contactHref()).toBe("")
        expect(DISCORD_INVITE).toBe("")
        expect(KOFI_URL).toBe("")
    })

    it("shows links without their scheme", () => {
        expect(shortLink("https://example.com")).toBe("example.com")
        expect(shortLink("https://example.com/privacy")).toBe("example.com/privacy")
        expect(shortLink("http://example.com/imprint")).toBe("example.com/imprint")
    })
})
