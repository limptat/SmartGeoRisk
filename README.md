# SmartGeoRisk prototype

This is a clickable prototype of the SmartGeoRisk platform. It is built with HTML and Tailwind CSS v4, the same way as the AIROV platform, and is set up so the pages can be moved to Angular later.

SmartGeoRisk is an ASH brand.

## Status

The folders are set up and the logo is in. Work happens in the same order as AIROV:

1. **Brand.** The logo is done: `assets/img/smartgeorisk-logo.svg` for light grounds and `smartgeorisk-logo-reversed.svg` for dark grounds. It uses the ASH colours it shares with AIROV: Sea Blue `#026BE3` and Electric Cyan `#00CCFF`, with `#F7F7F7` in the reversed version.
2. **Platform** (this repo). Add the tokens in `src/styles.css`, the symbol and favicon in `assets/img/` and the fonts in `assets/fonts/`. Then build the pages.
3. **Design Docs** (the `SmartGeoRisk-DesignDocs` repo). Its build scripts generate it from this repo.

## Open it

Double-click `index.html`. Everything works offline from the folder. You don't need a server, internet access or a build step.

## Pages

| Page | What it covers |
| --- | --- |
| *(to come)* | |

## Folder structure

```
platform/
├─ index.html              → opens the first page
├─ <page>.html             one file per page
├─ src/styles.css          ← the single source of styles (design tokens + shared components)
├─ assets/
│  ├─ css/smartgeorisk.css ← compiled from src/styles.css (don't edit by hand)
│  ├─ fonts/               self-hosted variable fonts (woff2)
│  ├─ img/                 smartgeorisk-logo.svg (light), smartgeorisk-logo-reversed.svg (dark),
│  │                       smartgeorisk-symbol.svg, smartgeorisk-symbol-reversed.svg, favicon.svg
│  ├─ js/
│  │  ├─ theme.js          colour mode (light / dark): loaded in <head>, remembers the choice
│  │  ├─ app.js            session, header, toasts, copy, formatting
│  │  ├─ data.js           mock API data
│  │  └─ <page>.js         one script per page
│  └─ vendor/              third-party libraries, kept local so the prototype works offline
└─ package.json            Tailwind build scripts
```

## Changing styles

The pages use the compiled `assets/css/smartgeorisk.css`. If you add or change Tailwind classes in the HTML or JS, rebuild it:

```bash
npm install
npm run dev     # rebuilds on every save
npm run build   # one-off, minified
```

## Design tokens (`src/styles.css`)

These will be set from the SmartGeoRisk brand. As in AIROV, token names describe a role, not a hue, and light mode swaps the same tokens under `data-color-mode="light"` on `<html>`.

## Keeping everything in step

Each change to the platform has to reach four places:

1. **Local folder:** `SmartGeoRisk/platform/` and `SmartGeoRisk/designDocs/` on the Mac, side by side.
2. **Git:** push this repo and `SmartGeoRisk-DesignDocs`.
3. **Design Docs:** rebuild it from this folder with `python3 designDocs/build/build.py`.
4. **Artifacts on claude.ai** (in the `smartgeorisk` folder): republish the changed files to the platform artifact and the Design Docs artifact.
