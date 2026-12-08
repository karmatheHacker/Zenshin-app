<p align="center">
  <img src="docs/images/readme/logo.png" alt="Zenshin logo" width="112" height="112">
</p>

<h1 align="center">Zenshin</h1>

<p align="center">
  <b>Anime and manga on your Android phone or tablet.</b><br>
  Stream episodes, play torrents, read manga online or offline, and keep your AniList or MyAnimeList in sync.<br>
  Free, open source, no ads. No PC and no home server required.
</p>

<p align="center">
  <a href="https://github.com/karmatheHacker/Zenshin-app/releases"><img src="https://img.shields.io/github/v/release/karmatheHacker/Zenshin-app?style=flat-square&label=version&color=6152df&labelColor=1b1a2b" alt="Latest version"></a>
  <img src="https://img.shields.io/badge/Android-7.0%2B-6152df?style=flat-square&labelColor=1b1a2b" alt="Android 7.0 or newer">
  <a href="https://karmathehacker.github.io/Zenshin-app/"><img src="https://img.shields.io/badge/Marketplace-197%20extensions-6152df?style=flat-square&labelColor=1b1a2b" alt="Zenshin Marketplace"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-6152df?style=flat-square&labelColor=1b1a2b" alt="License: GPL-3.0"></a>
</p>

<p align="center">
  <a href="https://github.com/karmatheHacker/Zenshin-app/releases">Download APK</a> &nbsp;&middot;&nbsp;
  <a href="https://karmathehacker.github.io/Zenshin-app/">Marketplace</a> &nbsp;&middot;&nbsp;
  <a href="#demo-video">Video</a> &nbsp;&middot;&nbsp;
  <a href="#quick-setup">Setup</a> &nbsp;&middot;&nbsp;
  <a href="#screenshots">Screenshots</a> &nbsp;&middot;&nbsp;
  <a href="https://karmathehacker.github.io/Zenshin-app/privacy.html">Privacy</a> &nbsp;&middot;&nbsp;
  <a href="https://karmathehacker.github.io/Zenshin-app/legal.html">Legal</a>
</p>

<p align="center"><sub>Open-source Android app (GPL-3.0) &middot; built on <a href="https://github.com/5rahim/seanime">Seanime</a> by 5rahim.</sub></p>

---

## Demo Video

<p align="center">
  <a href="https://raw.githubusercontent.com/karmatheHacker/Zenshin-app/main/docs/images/readme/zenshin-demo.mp4">
    <img src="docs/images/readme/zenshin-preview.webp" alt="Zenshin Android app walkthrough: Home, Discover, Anime, Manga, Schedule, Marketplace, and Settings" width="300">
  </a>
</p>

<p align="center">
  <video src="https://raw.githubusercontent.com/karmatheHacker/Zenshin-app/main/docs/images/readme/zenshin-demo.mp4" controls width="300"></video>
</p>

<p align="center">
  <sub>Recorded directly on Android with Zenshin 4.6.0. Tap the preview above or <a href="docs/images/readme/zenshin-demo.mp4">open the full 22-second MP4 walkthrough</a>.</sub>
</p>

---

## Zenshin Marketplace

Zenshin ships empty with no built-in media sources. The official **Zenshin Marketplace** (197 extensions across anime streaming, manga, torrents, and custom sources) is pre-configured by default, or you can paste this URL in **More &rarr; Extensions &rarr; Marketplace &rarr; Change**:

```text
https://karmathehacker.github.io/Zenshin-app/marketplace.json
```

- **Web catalog (one-click Add to Zenshin):** [karmathehacker.github.io/Zenshin-app](https://karmathehacker.github.io/Zenshin-app/)
- **Repository shortcut:** Pasting `https://github.com/karmatheHacker/Zenshin-app` also works directly inside Zenshin.

---

## Why use Zenshin

- **Everything runs on the device.** On-device TypeScript core, QuickJS extension sandbox, torrent engine, and mpv player &mdash; no PC or home server needed.
- **You pick the sources.** Starts completely empty. Add streaming, torrent, manga, Stremio, or APK extensions yourself.
- **No ads, no tracking.** Free GPL-3.0 open-source software with zero ad SDKs and zero analytics.
- **Trackers or offline.** Sync lists and progress with AniList, MyAnimeList, Trakt, SIMKL, or MDBList &mdash; or stay 100% offline with a local profile.
- **Nine languages.** English, German, Spanish, Russian, Simplified Chinese, Brazilian Portuguese, French, Japanese, and Korean.
- **Customizable look.** Classic or Liquid Glass UI, dark & light modes, custom themes, and Android home-screen widgets.

---

## Screenshots

<p align="center">
  <img src="docs/images/readme/zenshin-home.webp" alt="Zenshin Home screen" width="24%">
  <img src="docs/images/readme/zenshin-discover.webp" alt="Zenshin Discover Anime" width="24%">
  <img src="docs/images/readme/zenshin-anime.webp" alt="Zenshin Anime details and episodes" width="24%">
  <img src="docs/images/readme/zenshin-manga.webp" alt="Zenshin Discover Manga" width="24%">
</p>

<p align="center">
  <img src="docs/images/readme/zenshin-schedule.webp" alt="Zenshin Airing Schedule" width="24%">
  <img src="docs/images/readme/zenshin-marketplace.webp" alt="Zenshin Marketplace with 197 extensions" width="24%">
  <img src="docs/images/readme/zenshin-settings.webp" alt="Zenshin Settings" width="24%">
</p>

---

## What it does

<table>
  <tr><td><b>Watch</b></td><td>Stream anime online (Sub or Dub), play torrents directly, or connect a debrid provider (Real-Debrid, TorBox, AllDebrid, Premiumize, Offcloud). Powered by built-in <b>mpv</b> for styled ASS subtitles, multi-track MKV audio/sub switching, skip intro/outro, and external player support.</td></tr>
  <tr><td><b>Download</b></td><td>Download episodes and manga chapters for offline playback with Wi-Fi-only queues, torrent speed limits, and batch episode selection.</td></tr>
  <tr><td><b>Read</b></td><td>Read manga online or offline in vertical long-strip, single-page, or two-page modes with automatic chapter resume.</td></tr>
  <tr><td><b>Track</b></td><td>Sync progress with AniList, MyAnimeList, Trakt, SIMKL, and MDBList, or keep everything locally on-device with one-tap JSON backup &amp; restore.</td></tr>
  <tr><td><b>Schedule</b></td><td>See upcoming episodes over the next two weeks with airing countdowns, notifications, and Android home-screen widgets.</td></tr>
  <tr><td><b>Cast &amp; Servers</b></td><td>Cast to Chromecast or DLNA TVs, connect to Jellyfin, Emby, or Plex servers, or join desktop Nakama watch parties.</td></tr>
</table>

---

## Quick Setup

1. **Install Zenshin** on Android 7.0+ (`arm64-v8a` / `armeabi-v7a`) from [GitHub Releases](https://github.com/karmatheHacker/Zenshin-app/releases).
2. **Choose your language &amp; tracker** (AniList, MyAnimeList, or local offline profile).
3. **Install sources** from **More &rarr; Extensions &rarr; Marketplace** using the Zenshin Marketplace URL above (`https://karmathehacker.github.io/Zenshin-app/marketplace.json`).

---

## Development

### Android App (`native/`)

```bash
cd native
npm install
npm run typecheck
npm test
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

### Zenshin Marketplace (`marketplace/`)

```bash
npm --prefix marketplace run validate
npm --prefix marketplace run check-health
npm --prefix marketplace run build
npm --prefix marketplace run dev
```

---

## Legal, Privacy &amp; Credits

- **Privacy Policy:** [karmathehacker.github.io/Zenshin-app/privacy.html](https://karmathehacker.github.io/Zenshin-app/privacy.html)
- **Legal &amp; Imprint:** [karmathehacker.github.io/Zenshin-app/legal.html](https://karmathehacker.github.io/Zenshin-app/legal.html)
- **License:** [GNU General Public License v3.0 (GPL-3.0)](LICENSE)
- **Upstream Credit:** Built on [Seanime](https://github.com/5rahim/seanime) by **5rahim**. Zenshin hosts no media; all content comes from user-installed third-party extensions.
