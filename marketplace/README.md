# Zenshin Marketplace

Self-hosted extension marketplace for **Zenshin** — includes a catalog builder, schema + QuickJS sandbox validator, starter templates for all 4 extension types, a working public-domain Internet Archive demo provider, and a web showcase page with one-click **Add to Zenshin**.

## Structure

- `extensions/<id>/` — one folder per extension (`manifest.json`, `payload.ts` or `payload.js`, optional `icon.svg`/`icon.png`)
- `scripts/build.mjs` — compiles `extensions/*` into `dist/marketplace.json`, per-extension manifests/payloads, and copies `web/`
- `scripts/validate.mjs` — validates every manifest against Zenshin's rules and trial-loads every extension inside QuickJS WASM (with Sucrase TypeScript transpilation) to verify `new Provider().getSettings()`
- `scripts/serve.mjs` — local HTTP dev server for testing live on your Android emulator or phone
- `web/index.html` — static web showcase page with search, type filters, manifest preview, and one-click `Add to Zenshin` button
- `github-pages.workflow.yml` — ready-to-use GitHub Actions workflow for automated validation & GitHub Pages deployment

## Commands

```bash
# Validate all manifests + trial-load in QuickJS
npm --prefix marketplace run validate

# Build dist/ using baseUrl from marketplace.config.json (or override with --base-url)
npm --prefix marketplace run build

# Start local dev server on http://127.0.0.1:4173
npm --prefix marketplace run dev
```

## Testing Locally on Android Emulator

1. Start the local marketplace server:
   ```bash
   npm --prefix marketplace run dev
   ```
2. Forward port `4173` to the emulator:
   ```bash
   adb reverse tcp:4173 tcp:4173
   ```
3. In Zenshin, open **More → Extensions → Marketplace → Add marketplace** and paste:
   ```
   http://127.0.0.1:4173/marketplace.json
   ```
   Or trigger the deep link directly:
   ```bash
   adb shell am start -a android.intent.action.VIEW -d "seanimemobile://add-marketplace?url=http%3A%2F%2F127.0.0.1%3A4173%2Fmarketplace.json" com.seanime.app.native
   ```

## Publishing to GitHub Pages

1. Push this repository to `https://github.com/karmatheHacker/Zenshin-app`.
2. In repo **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow at `.github/workflows/deploy-marketplace.yml` automatically builds `marketplace/dist/` and deploys it to `https://karmathehacker.github.io/Zenshin-app` (catalog feed: `https://karmathehacker.github.io/Zenshin-app/marketplace.json`).
4. Both `DEFAULT_MARKETPLACE_URL` in `native/src/core/extensions/manage/manage.ts` and the `release` variant in `native/app-variants.json` are already wired to this URL.
