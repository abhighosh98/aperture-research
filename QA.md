# Verification

Run npm run lint for JavaScript syntax and conflict markers. Run npm test to check catalog selection, malformed inputs, gallery assets, every available panel choice across six tiers and two reading modes, and fresh CLI builds with and without quantitative content.

For a release, clone into a clean directory, repeat the commands and build the lunar example. Open dist/index.html and build/index.html. Check that no error banner appears, the gallery switches topics and the lunar report contains only its four panels. Expand a panel, follow a citation, compile and restore. Repeat on a narrow screen and inspect print preview. Browser actions and factual review are manual checks.

## Optional browser suite

With Playwright Core and a compatible Chromium executable available, run `npm run test:browser`. To keep dependencies outside the project on a POSIX system, use a temporary directory and an installed Chromium.

```sh
qa=$(mktemp -d)
npm install --prefix "$qa" --no-save playwright-core
NODE_PATH="$qa/node_modules" CHROMIUM_PATH="$(command -v chromium)" npm run test:browser
```

The suite generates a temporary site through the CLI, uses touch emulation at 280 and 390 CSS pixels and desktop input at 1366, and blocks external player requests. It checks headline-only Compact all, individual Compact, selection, compilation, restore, capped evidence, docking, depth-specific citations, grouped stills and media activation. Real device behavior, provider playback, print appearance and factual accuracy still need separate review.
