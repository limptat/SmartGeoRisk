# Smart GeoRisk prototype

This is a clickable prototype of **Smart GeoRisk**, ASH's offshore geohazard and marine operations platform. It is built with HTML and Tailwind CSS v4, the same way as the AIROV platform, and is set up so the pages can be moved to Angular later.

Smart GeoRisk is the *Decide* product in the ASH portfolio. AI extracts knowledge from survey and geotechnical reports, ranks geohazard risk and supports vessel and anchor planning, all with a full audit trail. It is built for four people: the GIS analyst, the geohazards specialist, the marine captain or engineer, and the operations manager.

## Open it

Double-click `index.html` (or `login.html`). Everything works offline from the folder. You don't need a server, internet access or a build step.

## Pages

| Page | What it covers |
| --- | --- |
| `login.html` | **Sign in** with a username and password from your administrator: Caps Lock warning, show or hide the password, and *Forgot password?* (an administrator resets it). **Explore the demo** picks a seat: GIS analyst, Geohazards specialist, Marine captain / engineer or Operations manager. A signed-in view stands in for the workspace. The brand panel is the **seabed relief**: a terrain wireframe in perspective, with short lights in Electric Cyan running along random lines. |

**Things to try**
- Switch between light and dark with the sun and moon buttons. The choice is remembered on every page and in every open tab.
- Watch the brand panel. The seabed profiles appear far to near, then short lights start one by one on random lines: each glides in leaving a fading wake on its line, stops, and builds a small offshore structure that fades away, then shoots on.
- Sign in with any username and the password `wrong` to see the error. Any other password signs you in.
- Press **Forgot password?**, or type in the password field with Caps Lock on.
- Choose **Explore the demo**, pick a seat, then **Enter as …**. Use **Sign out** to start again.

**Prototype-only behaviour** (remove or replace for production)
- Any username and password sign in, except the password `wrong`. The signed-in view ends the flow until the workspace is designed.
- The session (`sessionStorage`, `sgr.session`) holds the username, or the demo seat. The username is filled in again on the next visit in the same tab.
- The relief is illustrative: a made-up seabed (a seamount, a smaller knoll, a winding channel, sand waves). It is drawn once into `login.html` as inline SVG.

**Assumption to confirm:** the four demo seats and their one-line descriptions come from the ASH product portfolio (December 2026).

## Folder structure

```
platform/
├─ index.html            → redirects to login.html
├─ login.html
├─ src/styles.css        ← the single source of styles (design tokens + shared components)
├─ assets/
│  ├─ css/sgr.css        ← compiled from src/styles.css (don't edit by hand)
│  ├─ fonts/             Archivo (UI), JetBrains Mono (IDs, references, measurements)
│  ├─ img/               sgr-logo.svg (light), sgr-logo-reversed.svg (dark), sgr-symbol.svg (light), sgr-symbol-reversed.svg (dark), favicon.svg
│  └─ js/
│     ├─ theme.js        colour mode (light / dark): loaded in <head>, remembers the choice
│     ├─ app.js          session and the four roles
│     └─ login.js
└─ package.json          Tailwind build scripts
```

## Changing styles

The pages use the compiled `assets/css/sgr.css`. If you add or change Tailwind classes in the HTML or JS, rebuild it:

```bash
npm install
npm run dev     # rebuilds on every save
npm run build   # one-off, minified
```

## Design tokens (`src/styles.css`)

Smart GeoRisk uses the same token roles and component classes as AIROV, so the ASH products feel like one family. Sea Blue, Electric Cyan and Signature Blue are shared ASH colours. Smart GeoRisk has its own slate surfaces and a geohazard risk scale.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `signature` | `#00338F` | `#00338F` | ASH Signature Blue: large brand moments (the depth behind the login relief) |
| `sea` | `#026BE3` | `#026BE3` | The Smart GeoRisk wordmark; primary buttons |
| `electric` | `#00CCFF` | `#0079A8` | Focus, selection, signal; the moving lights on the login relief |
| `aqua` | `#45D6C5` | `#00857A` | Approved / healthy |
| `ice` | `#EEF2F6` | `#0E1726` | Text; hairlines and tints at low opacity (`border-ice/10`, `bg-ice/[0.06]`) |
| `abyss` | `#070B12` | `#F2F5F8` | Page background |
| `trench` | `#0D131D` | `#FFFFFF` | Panels |
| `hull` | `#151D2A` | `#FFFFFF` | Raised controls, menus |
| `chocolate` | `#100A07` | `#100A07` | Dark chocolate: a warm brand ground, the same in both modes. The login brand panel in dark mode |
| `warn` | `#F5B544` | `#875400` | Waiting, caution |
| `alert` | `#FF7A85` | `#C8323F` | Errors, destructive actions |
| `mist` | `#8E9BAE` | `#5B6779` | Neutral metadata, seabed features |
| `shade` | `#000` | navy at 40% | Drop shadows (`shadow-shade/50`) |
| `risk-low` | `#46D39A` | `#0B7A54` | Geohazard risk: low |
| `risk-medium` | `#F2C94C` | `#8A6300` | Geohazard risk: medium |
| `risk-high` | `#FF9142` | `#B14C09` | Geohazard risk: high |
| `risk-critical` | `#FF5A6E` | `#C8283E` | Geohazard risk: critical |

The token names describe a role, so in light mode `ice` is the dark text colour and `abyss` is the light page.
Light-mode accents and risk colours are deepened so text in them keeps at least 4.5:1 contrast on white, and the risk colours also on their own pill tints.

## Light and dark mode

- `assets/js/theme.js` sets `data-color-mode="dark"` or `"light"` on `<html>` before the page paints. Dark is the default; the choice is saved in `localStorage` (`sgr.colorMode`).
- The tokens above are swapped under that attribute, so existing `bg-*`, `text-*` and `border-*` classes follow the mode on their own.
- `data-color-mode="dark"` on any element keeps it dark in light mode.
- For a one-off light-mode tweak, use the `light:` variant, e.g. `light:bg-sea/[0.07]`.
- Secondary text gets a little more opacity so even small text keeps at least 4.5:1 contrast (WCAG AA). The rules are near the end of `src/styles.css`, as on AIROV.
- Logos swap with `logo-for-dark` (`sgr-logo-reversed.svg`) and `logo-for-light` (`sgr-logo.svg`).

## Login page

- The layout is the same as AIROV's: the brand panel on the left, the entry panel on the right from 1024px wide, and stacked below that.
- **The seabed relief** is Smart GeoRisk's brand moment: the seabed as a survey-grade terrain wireframe in perspective, quiet and exact.
  - 64 profiles run far to near and reach the left and right edges of the panel (the far ones are continued sideways). Each is filled with the page colour, so nearer profiles hide the ones behind, and fades with distance.
  - **Glints** (`.glint`): short lights in Electric Cyan (Sea Blue in light mode). Each is a line with a gradient (`.glint-grad`), bright at the head and fading smoothly to nothing at the tail, over a wider, fainter copy for its glow (`.glint-glow`). Behind it the terrain line it passes lights up in a long, fading wake (`.glint-wake`). `login.js` starts one every 1.5 to 2.8 s on a profile picked at random in the upper part of the panel. It runs in from either side and slows to a stop with its head on a visible spot in the middle of the panel; its tail glides in after it and the line fades into a glowing dot (`.glint-dot`). From the dot a small line drawing builds itself (`.glint-build`), picked at random and never the same twice in a row: an offshore jacket platform, an offshore wind turbine, a terminal with tanks and a jetty, a jack-up rig, a survey vessel with its multibeam swath, a subsea wellhead, an anchor with its mooring line, a geotechnical CPT rig or a pipeline end (PLET). It holds, then fades away. Then the line grows out of the dot the same way, picking up speed, and runs out (3.5 to 4.9 s of travel, about 2.3 s stopped). `login.js` draws every frame (requestAnimationFrame): the dash, the gradient's direction and the dot. The next light always starts before the current one fades, so there is always at least one moving light.
  - On load the profiles appear far to near. With reduced motion the relief is still: no glint.
  - In dark mode the brand panel is dark chocolate (`color-chocolate`, `.relief-panel`); the sign-in side keeps the slate surfaces.
  - The relief, the glow behind it (`.relief-sky`) and the scrim behind the headline all follow the colour mode.
- **The entry panel** has three views: sign in, the demo seats and signed in. `login.js` swaps them and moves focus to each view's heading.
- The entry panel fits the window, as on AIROV. One CSS variable, `--fit`, shrinks the spacing smoothly as the window gets shorter.

Shared component classes (the same set as AIROV): `btn` (`btn-primary`, `btn-secondary`, `btn-ghost`, `btn-danger`, `btn-sm`, `btn-lg`, `btn-icon`),
`panel`, `field`, `field-label`, `value-box`, `pill` (`pill-live`, `pill-idle`, `pill-warn`, `pill-alert`, and for Smart GeoRisk `pill-risk-low`, `pill-risk-medium`, `pill-risk-high`, `pill-risk-critical` with `risk-dot`), `live-dot`, `nav-link`, `tab`, `toggle`, `switch`, `group-label`, `progress`, `range`, `dialog`,
`mode-switch` (`mode-switch-compact`), `logo-for-dark`, `logo-for-light`, `user-chip`, `menu`, `menu-item`.

## Moving to Angular

1. Create the app (`ng new`). Add Tailwind v4 (`npm i tailwindcss @tailwindcss/postcss`), then copy `src/styles.css` into the app's `src/styles.css`.
   Point `@source` at your templates and update the font URLs.
2. Copy `assets/fonts` and `assets/img` into `public/`.
3. Comments in the HTML mark the component boundaries: `<!-- ▼ app-brand-panel -->`, `<!-- ▼ app-role-picker -->` and so on. Each page JS file starts with its Angular mapping.

| Prototype | Angular |
| --- | --- |
| `login.html` + `login.js` | `LoginPage` with two Reactive Forms (sign in, demo seat) and a view signal; `AuthService` |
| `login.html` → brand panel | `<app-brand-panel>` with `<app-seabed-relief>` (static SVG + CSS) |
| `login.html` → demo seats | `<app-role-picker [(role)]>` |
| `app.js` → `session` | `SessionService` (auth guard + current user) |
| `theme.js` | `ThemeService` (a mode signal; an effect sets `data-color-mode` and saves the choice) + `<app-mode-switch>`; keep the first-paint part as a short script in `index.html` |

## Keeping everything in step

Every change to the platform reaches four places, the same as AIROV:

1. **Local folder:** `~/Desktop/SmartGeoRisk/platform/` and `designDocs/`, side by side.
2. **Git:** this repo and `SmartGeoRisk-DesignDocs`, pushed.
3. **Design Docs:** rebuilt from this folder with `python3 designDocs/build/build.py`.
4. **Artifacts on claude.ai** (in the `smartgeorisk` folder): `platform` and `designDocs`, republished.
