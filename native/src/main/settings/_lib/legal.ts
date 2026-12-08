/** Settings › About › Legal: publisher details and website/privacy/imprint links. */
export const LEGAL = {
    name: "Zenshin",
    region: "",
    email: "",
    website: "https://karmathehacker.github.io/Zenshin-app/",
    privacy: "https://karmathehacker.github.io/Zenshin-app/privacy.html",
    imprint: "https://karmathehacker.github.io/Zenshin-app/legal.html",
} as const

/** Settings › About › Community: invite URL (leave empty to hide the Community section). */
export const DISCORD_INVITE = ""

/** Support link (leave empty to hide support rows). */
export const KOFI_URL = ""

/** The imprint in one line: name · region · e-mail */
export function imprintLine() {
    return [LEGAL.name, LEGAL.region, LEGAL.email].filter(Boolean).join(" · ")
}

/** The link the Contact row hands to the mail app */
export function contactHref() {
    return LEGAL.email ? `mailto:${LEGAL.email}` : ""
}

/** The website without its scheme, as the row shows it */
export function shortLink(url: string) {
    return url.replace(/^https?:\/\//, "")
}
