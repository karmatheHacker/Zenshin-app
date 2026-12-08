/** Settings › About › Legal: configure publisher details and website links here when ready. */
export const LEGAL = {
    name: "",
    region: "",
    email: "",
    website: "",
    privacy: "",
    imprint: "",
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
