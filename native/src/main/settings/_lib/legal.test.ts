import { describe, expect, it } from "vitest"
import { contactHref, DISCORD_INVITE, imprintLine, KOFI_URL, LEGAL, shortLink } from "./legal"

describe("Legal", () => {
    it("leaves publisher and external links empty until configured", () => {
        expect(imprintLine()).toBe("")
        expect([LEGAL.website, LEGAL.privacy, LEGAL.imprint]).toEqual(["", "", ""])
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
