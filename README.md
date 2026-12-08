<p align="center">
  <img src="docs/images/readme/logo.png" alt="Zenshin logo" width="112" height="112">
</p>

<h1 align="center">Zenshin</h1>

<p align="center">
  <b>Anime and manga on your Android phone or tablet.</b><br>
  Stream episodes, play torrents, read manga online or offline, and sync with AniList or MyAnimeList.<br>
  Free, open source, no ads, no tracking &mdash; everything runs locally on your device.
</p>

<p align="center">
  <a href="https://github.com/karmatheHacker/Zenshin-app/releases"><b>Download APK (GitHub Releases)</b></a>
  &nbsp;&middot;&nbsp;
  <a href="https://karmathehacker.github.io/Zenshin-app/"><b>Zenshin Marketplace</b></a>
  &nbsp;&middot;&nbsp;
  <a href="docs/images/readme/zenshin-demo.mp4"><b>Watch Full Demo Video (MP4)</b></a>
</p>

---

## Live Preview

<p align="center">
  <img src="docs/images/readme/zenshin-preview.webp" alt="Zenshin Android app walkthrough" width="280">
</p>

<p align="center">
  <sub>Animated preview captured directly from Zenshin running on Android. <a href="docs/images/readme/zenshin-demo.mp4">Download / watch the full 22-second MP4 walkthrough</a>.</sub>
</p>

---

## Screenshots

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/images/readme/zenshin-home.webp" alt="Zenshin Home" width="240"><br>
      <sub><b>Home</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/readme/zenshin-discover.webp" alt="Zenshin Discover Anime" width="240"><br>
      <sub><b>Discover Anime</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/readme/zenshin-anime.webp" alt="Zenshin Anime Details" width="240"><br>
      <sub><b>Anime &amp; Episodes</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/images/readme/zenshin-manga.webp" alt="Zenshin Discover Manga" width="240"><br>
      <sub><b>Discover Manga</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/readme/zenshin-schedule.webp" alt="Zenshin Airing Schedule" width="240"><br>
      <sub><b>Airing Schedule</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/readme/zenshin-marketplace.webp" alt="Zenshin Marketplace" width="240"><br>
      <sub><b>Zenshin Marketplace (197 Extensions)</b></sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/images/readme/zenshin-settings.webp" alt="Zenshin Settings" width="240"><br>
  <sub><b>Settings</b></sub>
</p>

---

## Features

- **Built-in mpv player:** Full styled ASS/SSA subtitle rendering, multi-track MKV audio & subtitle switching, gesture controls, skip intro/outro, and external player support (VLC, MX Player, mpv).
- **Anime, torrents & manga in one app:** Stream episodes online, play or download torrents and debrid links (Real-Debrid, TorBox, AllDebrid, Premiumize, Offcloud), and read manga in vertical strip or paged modes.
- **Trackers & offline lists:** Sync progress with **AniList**, **MyAnimeList**, **Trakt**, **SIMKL**, and **MDBList**, or stay completely offline with a local profile.
- **Offline downloads & widgets:** Download episodes and manga chapters with Wi-Fi-only queues, airing notifications, and Android home-screen widgets.
- **Media servers & casting:** Connect to **Jellyfin**, **Emby**, **Plex**, or **Nakama** hosts, and cast to **Chromecast** or **DLNA** TVs.
- **Zenshin Marketplace:** Ships empty with no built-in media; browse and install from the curated [Zenshin Marketplace](https://karmathehacker.github.io/Zenshin-app/) (197 extensions across streaming, manga, torrents, and custom sources).
- **Private & open source:** Zero ads, zero analytics, zero tracking SDKs, full local JSON backup & restore, available in 9 languages.

---

## Quick Setup

1. **Install Zenshin** on Android 7.0+ (`arm64-v8a` / `armeabi-v7a`) from [GitHub Releases](https://github.com/karmatheHacker/Zenshin-app/releases).
2. **Choose your language & tracker** (AniList, MyAnimeList, or local offline profile).
3. **Install sources** from **More &rarr; Extensions &rarr; Marketplace**. Zenshin is pre-configured with the official Zenshin Marketplace:
   ```text
   https://karmathehacker.github.io/Zenshin-app/marketplace.json
   ```
   Or browse the catalog on the web at [karmathehacker.github.io/Zenshin-app](https://karmathehacker.github.io/Zenshin-app/) and tap **Add to Zenshin** (`zenshinmobile://`).

---

## Repository Structure

| Directory | Purpose |
| --- | --- |
| [`native/`](native/) | Expo / React Native Android app (`com.zenshin.app`) with its on-device TypeScript core, QuickJS extension sandbox, and native modules (`mpv`, downloads, torrent engine, Aniyomi host, Chromecast/DLNA). |
| [`marketplace/`](marketplace/) | Self-hosted Zenshin Marketplace catalog builder, QuickJS validator, health checker, starter templates, and GitHub Pages showcase. |
| [`marketplace.json`](marketplace.json) | Root catalog feed referencing the live GitHub Pages manifests. |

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
# Validate local extensions in QuickJS sandbox
npm --prefix marketplace run validate

# Run health check across all extensions
npm --prefix marketplace run check-health

# Build dist/ locally
npm --prefix marketplace run build

# Run local preview server on http://127.0.0.1:4173
npm --prefix marketplace run dev
```

---

## License & Credits

Zenshin is open-source software licensed under the **GNU General Public License v3.0** ([LICENSE](LICENSE)).

Built on the **Seanime** ecosystem originally created by **5rahim**. Zenshin does not host or distribute any media; all content comes from third-party extensions chosen and installed by the user.
