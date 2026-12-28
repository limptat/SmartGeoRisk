# Smart GeoRisk prototype

This is a clickable prototype of **Smart GeoRisk**, ASH's offshore geohazard and marine operations platform. It is built with HTML and Tailwind CSS v4, the same way as the AIROV platform, and is set up so the pages can be moved to Angular later.

Smart GeoRisk is the *Decide* product in the ASH portfolio. AI extracts knowledge from survey and geotechnical reports, ranks geohazard risk and supports vessel and anchor planning, all with a full audit trail. It is built for four people: the GIS analyst, the geohazards specialist, the marine captain or engineer, and the operations manager.

## Open it

Double-click `index.html` (or `login.html`). Everything works offline from the folder. You don't need a server, internet access or a build step.

## Pages

Sign in on `login.html`, or pick a demo role, and you land on the **Dashboard**. Everything after that shares one header (Dashboard, Studies, Marine, Administration, by role), one assistant and one status vocabulary.

| Page | What it covers |
| --- | --- |
| `login.html` | **Sign in** with a username and password from your administrator, or **Explore the demo** as any of the ten roles, grouped as in the account menu. Signing in opens the Dashboard. The brand panel is the **seabed relief**. |
| `home.html` | **Dashboard** (the file keeps its name), different for each role: a **profile header** (the role icon, the person's name, then role · last login, and what the role does), four figures with an icon each, **Your tasks** (worked out from what blocks the study, most urgent first, each with one action), the **active study** (map, where each of the seven steps stands, *Continue*), the studies, and recent activity. |
| `studies.html` | **Studies**: every study with its environment, stage, data and project. Filter Offshore / Onshore, search, see the selected study's facts and steps. **New study** (GIS analyst): offshore anchor sites or onshore well pads, name, project, decision date, area of interest. |
| `readiness.html` | **1 · Data**: what blocks a governed run in one sentence, the **evidence gate** (9 items, mandatory or conditional, with grades A–D), the **dataset catalogue** (15), and **uploads**: checked, held in quarantine, then released with a reason by a named person into the working copy. |
| `evidence.html` | **2 · Evidence**: what AI extracted from the geophysical report (98 items), filtered by state, with the quote, page and position. **Verify, amend, ask for a specialist or reject** (specialists only; reject and amend need a note). Optional AI suggestions. **AI detections** (none yet). |
| `hazards.html` | **3 · Hazards**: the study map with map layers, the hazard intensity legend (no data is hatched, never low), and the **hazard types** (255 features): select one to show it, then accept, amend or reject it. The hazard types the method covers, with their references. |
| `criteria.html` | **4 · Criteria**: the criteria set in use (draft v0.1; the engineering approver approves or returns it), **how a location is checked** (eight steps), **exclusions** (EX-OF-1 to 6), **suitability limits** (C-OF-1 to 6, worst criterion decides), the **demonstration risk matrix**, **confidence**, and **the six measures** explained: a card each, with an icon for what it measures at the top right and, under a hairline, where its value comes from; the three that can't be shown yet (likelihood, consequence, risk) say why in warn, with a lock. |
| `screening.html` | **5 · Screening**: a new run on an anchor plan (the progress follows the method), the plan on the map, and the **results**: each pattern with its exclusions, suitability, confidence, risk and rank, **why** in plain words, sensitivity, and **compare runs**. |
| `review.html` | **6 · Review**: the **lifecycle** S0–S7 (shown once), **what's stopping approval** with a *Fix* link each, the four **discipline reviews**, the **approval package**, the manager's **decision**, **external references** (S6, S7) and the history. |
| `reports.html` | **7 · Reports**: exports grouped by when they become available (now, after a risk run, from S5), the **reproducibility** snapshot of a run, and the **audit log** with filters. |
| `planner.html` | **Marine · Anchor planner**: the units of plan SCN-OF-002 (MP-01, MP-02), the map in metres on the study grid. **Drag an anchor**, or select it and use the arrow keys (10 m). Lines that cross another unit's turn red. **Add a unit** from the fleet library without losing what you changed. Undo / redo, *Reset to saved*, **Save version**, *Run screening*. The selected anchor in WGS 84 and EPSG:32631, its bearing, line length and nearest hazard. The anchor table. |
| `fleet.html` | **Marine · Fleet library**: vessels, rigs and barges with how they moor. *Plan with this unit* adds it to the planner. *Add a unit* (checked by a mooring engineer before use). |
| `handover.html` | **Marine · Handover**: the four stages of an anchor plan, the **practicality statement**, **alternative position requests**, the **rig move record**, specialist feedback, the **handover pack** (from S5), screening history and external references. |
| `admin.html` | **Administration** (system administrator): **people and roles** (change a role or add a person, confirmed with your username), **study access** (an assignment ends when the person's new role doesn't cover it), **studies and projects**, and the **audit log**, where every change made on the page is an event. |

**Things to try**
- Switch between light and dark with the sun and moon buttons. The login page always opens in dark, also when you come from the ASH website in light mode. A switch made there holds in that tab and goes along when you sign in.
- Watch the brand panel. The seabed profiles appear far to near, then short lights start one by one on random lines: each glides in leaving a fading wake on its line, stops, and builds a small offshore structure that fades away, then shoots on.
- On the login page, choose **Explore the demo** and pick a role. In the app, the account menu **switches to any of the ten roles**. Both lists have the same roles, groups, order and icons, because both are drawn from `ROLES` in `app.js` (`ROLE_GROUPS`): the header, the Dashboard, the tasks and what each button lets you do follow the role. Picking a profile, on the login page or in the account menu, always starts on that role's **Dashboard**, whatever page you were on. The account menu's role list is **always shown in full, never in a scrolling box**: one column when the window is at least 52rem (832 px) tall, two columns in a wider menu (35rem) below that; each role group stays whole in its column (`.account-menu`, `.role-list`, `.role-group` in `styles.css`). Only in a window too short even for two columns (under about 590 px) does the whole menu scroll.
- Follow the steps of NS-0002 from **1 Data** to **7 Reports** with the step bar or the *Next* card at the bottom of each step.
- Click **Illustrative results** in the study bar to see why no result can be used to decide yet.
- Open the **Assistant** on any page and try a suggested question. What-ifs ask you to confirm first.
- In the **Anchor planner** (as a mooring engineer or GIS analyst), drag A1 of MP-01 away from MP-02: the red lines clear. Save a version, then run the screening.
- Switch the study to NS-0003 in the study bar to see what a study with no data looks like. Its **Data** step starts right there: *Upload data*, then *Release*, on the same page. A **new study** opens on it too.

**Prototype-only behaviour** (remove or replace for production)
- Any username and password sign in, except the password `wrong`. A signed-in account gets the GIS analyst role.
- The session (`sessionStorage`, `sgr.session`) holds the username, or the demo role. New studies (`sgr.newStudies`) last as long as the session and are cleared on sign out, because the demo says that nothing you change is kept. The active study (`sgr.study`) and read notifications (`sgr.read`) are kept on this device (`localStorage`).
- All content comes from `assets/js/data.js`: the Dudgeon OWF survey data (2013) and its illustrative screening. Actions update the page only; nothing is saved.
- The evidence register shows a sample of 8 of the 98 extracted items.
- An upload sent without choosing a file gets a name marked *(example)*, so the flow can be shown without one. Data released to a study other than NS-0002 stays an upload: its next steps are empty.
- The ten people (`people` in `data.js`, one per role) are made-up sample names with usernames such as `w.hafzan`; they appear in the account menu, Administration, the reviews and the history.
- The maps are inline SVG drawn from a fixed seed: schematic, but with real coordinates (WGS 84 and UTM zone 31N). The anchors of SCN-OF-002 match the source plan.

**Assumptions to confirm**
- The ten roles come from the role guides (`ROLES` in `app.js`), and the demo offers all of them, on the login page and in the account menu. The ASH product portfolio names four of them as the main users (GIS analyst, Geohazards specialist, Marine captain / engineer, Operations manager); *Operations manager* stands for Management / Decision maker, and *Marine captain / engineer* for the Marine captain.
- Geohazards Intelligence and Marine Intelligence are one product with two sections (Studies and Marine), and offshore or onshore is a property of each study, not a separate entry screen.

## Folder structure

```
platform/
├─ index.html            → redirects to login.html
├─ login.html
├─ home.html             Dashboard
├─ studies.html          Studies
├─ readiness.html        1 Data            ┐
├─ evidence.html         2 Evidence        │
├─ hazards.html          3 Hazards         │ the seven steps of a study
├─ criteria.html         4 Criteria        │ (study bar)
├─ screening.html        5 Screening       │
├─ review.html           6 Review          │
├─ reports.html          7 Reports         ┘
├─ planner.html          Marine · Anchor planner  ┐
├─ fleet.html            Marine · Fleet library   │ (marine bar)
├─ handover.html         Marine · Handover        ┘
├─ admin.html            Administration
├─ src/styles.css        ← the single source of styles (design tokens + shared components)
├─ assets/
│  ├─ css/sgr.css        ← compiled from src/styles.css (don't edit by hand)
│  ├─ fonts/             Archivo (UI), JetBrains Mono (IDs, references, measurements)
│  ├─ img/               sgr-logo.svg (light), sgr-logo-reversed.svg (dark), sgr-symbol.svg (light), sgr-symbol-reversed.svg (dark), favicon.svg
│  └─ js/
│     ├─ theme.js        colour mode (light / dark): loaded in <head>, remembers the choice and takes it along
│     ├─ data.js         the sample content: studies, data, evidence, hazards, criteria, runs, plans, fleet, people
│     ├─ app.js          session, the ten roles and what each may do, the study context, the header and context bars,
│     │                  menus, tabs, toasts, and the status vocabulary
│     ├─ assistant.js    the assistant drawer, the same on every page
│     ├─ map.js          the study map and the anchor planner map (SVG), WGS 84 ↔ UTM
│     ├─ login.js
│     └─ <page>.js       one script per page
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
| `aqua` | `#45D6C5` | `#00857A` | Aqua Teal, an ASH brand colour. Not for status (use `ok`) |
| `ice` | `#EEF2F6` | `#0E1726` | Text; hairlines and tints at low opacity (`border-ice/10`, `bg-ice/[0.06]`) |
| `abyss` | `#070B12` | `#F2F5F8` | Page background |
| `trench` | `#0D131D` | `#FFFFFF` | Panels |
| `hull` | `#151D2A` | `#FFFFFF` | Raised controls, menus |
| `chocolate` | `#100A07` | `#100A07` | Dark chocolate: a warm brand ground, the same in both modes. The login brand panel in dark mode |
| `ok` | `#4ADE80` | `#15803D` | System green: done, valid, approved, live |
| `warn` | `#FBBF24` | `#B45309` | System amber: needs attention, waiting |
| `alert` | `#F87171` | `#C8323F` | System red: blocked, missing, errors, destructive actions |
| `info` | `#A5B4FC` | `#4F46E5` | System indigo: information, in review |
| `ok-mark`, `warn-mark`, `alert-mark` | as above | `#16A34A`, `#F59E0B`, `#DC2626` | The fill of the solid state marks (brighter by day); the icon on them is `on-mark` (ink at night, white by day; always ink on amber) |
| `mist` | `#8E9BAE` | `#5B6779` | Neutral metadata, seabed features |
| `shade` | `#000` | navy at 40% | Drop shadows (`shadow-shade/50`) |
| `risk-low` | `#46D39A` | `#0B7A54` | Geohazard risk: low |
| `risk-medium` | `#F2C94C` | `#8A6300` | Geohazard risk: medium |
| `risk-high` | `#FF9142` | `#B14C09` | Geohazard risk: high |
| `risk-critical` | `#FF5A6E` | `#C8283E` | Geohazard risk: critical |

The token names describe a role, so in light mode `ice` is the dark text colour and `abyss` is the light page.

**System colours are not brand colours (15 Dec 2026).** A status is shown only in the system colours (`ok`, `warn`, `alert`, `info`, plus neutral grey and the hatched *unknown*); the brand colours (Signature Blue, Sea Blue, Electric Cyan, Aqua Teal) are for identity, primary actions, selection, focus, links and the assistant, and never show a status. The geohazard risk scale and hazard intensity are their own domain scales. The four state marks are solid circles in the system colours (green tick, amber "!", red lock; *Not started* stays a dashed ring), so they read at 16 px in both modes.
Light-mode accents and risk colours are deepened so text in them keeps at least 4.5:1 contrast on white, and the risk colours also on their own pill tints.

## Light and dark mode

- `assets/js/theme.js` sets `data-color-mode="dark"` or `"light"` on `<html>` before the page paints. Dark is the default. The platform keeps a mode of its own, apart from the ASH website: every page has `data-own-mode` on `<html>`. The login page (and `index.html`, which leads to it) has `data-own-mode="dark"`: it always opens in dark, whatever mode the website is in, and a switch made there holds in that tab (`sessionStorage`). On the pages after it, the choice is saved on the device (`localStorage`: `sgr.colorMode.platform`), and every link takes it along (`home.html#dark`), so it also stays where storage is blocked. A script that opens a page does the same with `SmartGeoRisk.colorMode.carry(url)`.
- The tokens above are swapped under that attribute, so existing `bg-*`, `text-*` and `border-*` classes follow the mode on their own.
- `data-color-mode="dark"` on any element keeps it dark in light mode.
- For a one-off light-mode tweak, use the `light:` variant, e.g. `light:bg-sea/[0.07]`.
- Secondary text gets a little more opacity so even small text keeps at least 4.5:1 contrast (WCAG AA). The rules are near the end of `src/styles.css`, as on AIROV. They only reach `text-ice/NN` in the HTML and scripts, so a component class writes the raised step itself (`text-ice/55 light:text-ice/69`). By day the words in `pill-live`, `pill-warn` and `pill-alert` are the status colour with 10% ink, for the same reason.
- Logos swap with `logo-for-dark` (`sgr-logo-reversed.svg`) and `logo-for-light` (`sgr-logo.svg`).

## Login page

- The layout is the same as AIROV's: the brand panel on the left, the entry panel on the right from 1024px wide, and stacked below that.
- **The seabed relief** is Smart GeoRisk's brand moment: the seabed as a survey-grade terrain wireframe in perspective, quiet and exact.
  - 64 profiles run far to near and reach the left and right edges of the panel (the far ones are continued sideways). Each is filled with the page colour, so nearer profiles hide the ones behind, and fades with distance.
  - **Glints** (`.glint`): short lights in Electric Cyan (Sea Blue in light mode). Each is a line with a gradient (`.glint-grad`), bright at the head and fading smoothly to nothing at the tail, over a wider, fainter copy for its glow (`.glint-glow`). Behind it the terrain line it passes lights up in a long, fading wake (`.glint-wake`). `login.js` starts one every 1.5 to 2.8 s on a profile picked at random in the upper part of the panel. It runs in from either side and slows to a stop with its head on a visible spot in the middle of the panel; its tail glides in after it and the line fades into a glowing dot (`.glint-dot`). From the dot a small line drawing builds itself (`.glint-build`), picked at random and never the same twice in a row: an offshore jacket platform, an offshore wind turbine, a terminal with tanks and a jetty, a jack-up rig, a survey vessel with its multibeam swath, a subsea wellhead, an anchor with its mooring line, a geotechnical CPT rig or a pipeline end (PLET). It holds, then fades away. Then the line grows out of the dot the same way, picking up speed, and runs out (3.5 to 4.9 s of travel, about 2.3 s stopped). `login.js` draws every frame (requestAnimationFrame): the dash, the gradient's direction and the dot. The next light always starts before the current one fades, so there is always at least one moving light.
  - On load the profiles appear far to near. With reduced motion the relief is still: no glint.
  - In dark mode the brand panel is dark chocolate (`color-chocolate`, `.relief-panel`); the sign-in side keeps the slate surfaces.
  - The relief, the glow behind it (`.relief-sky`) and the scrim behind the headline all follow the colour mode.
- **The entry panel** has two views: sign in and the demo roles. `login.js` draws the role list, swaps the views and moves focus to each view's heading. Signing in, or entering the demo, opens the Dashboard.
- The entry panel fits the window, as on AIROV. One CSS variable, `--fit`, shrinks the spacing smoothly as the window gets shorter.
- **Minimum height.** Side by side (from 1024px wide), the page is never shorter than 720px: that is where `--fit` reaches 0 and both views fit (the demo roles are the taller one: their rows are 32px there and grow to 38px; stacked they are 44px, for touch). In a shorter window the whole page scrolls, brand panel and entry panel together; the entry panel no longer scrolls on its own. Stacked, the page simply scrolls.

Shared component classes (the same set as AIROV): `btn` (`btn-primary`, `btn-secondary`, `btn-ghost`, `btn-danger`, `btn-sm`, `btn-lg`, `btn-icon`),
`panel`, `field`, `field-label`, `value-box`, `pill` (`pill-live`, `pill-idle`, `pill-warn`, `pill-alert`, and for Smart GeoRisk `pill-risk-low`, `pill-risk-medium`, `pill-risk-high`, `pill-risk-critical` with `risk-dot`), `live-dot`, `nav-link`, `tab`, `toggle`, `switch`, `group-label`, `progress`, `range`, `dialog`,
`mode-switch` (`mode-switch-compact`), `logo-for-dark`, `logo-for-light`, `user-chip`, `menu`, `menu-item`.
Workspace additions: `stat-strip` (`stat`, `stat-value`, `stat-note`), `count`, `note` (`note-label`), and tooltips on any element with `data-tip` (`data-tip-left`, `data-tip-up`, `data-tip-center`).

## Workspace design

The workspace was rebuilt from the content of the earlier Smart GeoRisk AI prototype and the product documents (BRS, BRD, PRD v0.4, the role guides and the end-to-end workflow), with a new structure and new writing.

**Structure**
- **One shell, as on AIROV.** A sticky header with the sections for your role (Dashboard, Studies, Marine, Administration), the assistant, notifications, the colour mode and the account menu. No product picker and no environment picker before you can start: offshore or onshore is part of each study.
- **A context bar under the header** says where you are. On study pages it names the study (with a switcher), its environment and stage, the *Illustrative results* label, and **the seven steps**, in the order of the end-to-end workflow: *Data → Evidence → Hazards → Criteria → Screening → Review → Reports*. Each step shows its state. On marine pages it holds *Anchor planner · Fleet library · Handover* and the study the plans use.
- **Every page opens the same way:** *Step n of 7*, a title, one sentence on what the page is for, then the main action on the right. Study steps end with *Previous* and *Next* links.
- **Role-aware, not role-confusing.** Everyone sees the same pages for a section; buttons a role can't use are disabled and say who can ("Verified by a geohazards specialist…"). The Dashboard gives each role its own tasks. **No link leads to a page the role can't open:** `canOpen(href)` in `app.js` leaves such a link out or shows it as text (the steps on the rig move coordinator's Dashboard, *Open in the anchor planner* for a specialist), and a role only gets the notifications it can follow. A role's name inside a sentence goes through `inSentence()`: *mooring engineer*, but *GIS analyst* and *HSE reviewer*.

**Hierarchy and actions** (15 Dec 2026)
- **One blue button per page:** the main action, in the heading. Buttons inside panels are secondary (the Dashboard's *Continue*, Handover's *Send request*). A primary button you can't use yet turns neutral (`.btn-primary:disabled`), so the eye goes to what you can do; one that is busy (`aria-busy="true"`, a screening run) keeps its colour.
- **Key figures with context** (`.stat-strip` cards, built by `statStrip()` in `app.js`; chosen by the user on 15 Dec 2026 from five options): each figure out of its total with a bar (*2 of 3* tasks, *1 of 4* studies with data, *3 of 9 missing* in the evidence gate, *0 of 255* features checked). Label and icon on top (the icon at 1.3rem, 20.8 px: 30% larger than the standard 16 px, at the user's request on 16 Dec 2026), the figure, the bar, then a note at the bottom. The bar is green toward done, or amber / red when the figure is a problem (`tone: 'warn' | 'alert'`, which also colours the count): system colours only. A figure with no total (*Audit events 126*) has no bar. By day the cards are inset grey (option C, chosen by the user on 16 Dec 2026 from five options, replacing the pale cyan `#F0FCFF`): `#E9EEF3`, one shade darker than the page (`#F2F5F8`), with no outline and no shadow, so only the figures and bars carry colour. At night they stay on the slate panel colour. Used on the Dashboard (per role), Data, Hazards and Administration.
- **Callouts are filled, like a toast:** no border, a soft fill in their tone and the icon in a round badge. The one that says what blocks the study (`callout-alert`) is warm: a coral between alert and orange, on a peach fill by day.
- **Counts are one filled badge** (`.count`; `.chip-count` is the same) beside every label that has one: tabs, filter chips and panel titles (*Your tasks*, *Ready now*). On the selected tab or chip it turns Sea Blue by day, cyan-tinted at night.
- **Icon-only buttons are just the icon** (ghost: no fill or outline at rest; a soft background on hover and focus), for actions everyone knows by their icon, repeated on rows: open, download, upload, change role, remove from study, undo, redo, reset to saved (`iconButton()` in `app.js`). The words are still there: the tooltip shows them on hover and keyboard focus, and they are the accessible name, specific to the row ("Download Ranking table, CSV"). At the end of a row the tip opens to the left (`data-tip-left`), so it stays inside the row and is never cut off. Decisions (release, reject, verify, approve, send) and each page's main action keep their words.
- **Dashboard tasks are whole-row links**, each ending in the same plain arrow (just the icon, like the other icon buttons), whose tooltip says where it goes (*Open Data*, *See what blocks it*). Tasks for later have a quieter title.
- **Studies: the detail panel follows the table.** It shows the selected study only while that study is listed. With nothing listed (e.g. *Onshore*), there is no panel and the empty state takes the full width; with the selection filtered out, the panel says *No study selected*. Clearing the filter brings the selection back.
- **Role icons are always on a Sea Blue tile** (`#026BE3`, `bg-sea`, icon white; in both modes), the same blue everywhere: the Dashboard profile header (48–56 px, rounded square), the account button (28 px, round), and through `roleTile(icon, size)` in `app.js` the account menu's *Role* and *Switch role* rows (20 / 24 px, `rounded-md`) and the Administration people table (20 px). The login page's role list uses the same tiles; the picked role has the same tint and check mark as in the account menu.
- **Dashboard profile header:** no greeting. The role icon (as on the account button), the person's name as the title, then *role · Last login 14 Dec 2026, 16:12* on one line (the person's previous sign-in, `lastLogin` in `data.js`, in the 12 px caption size of notes (`text-xs`) on the role's baseline; left out when unknown), and what the role does as the lede.
- **Dashboard studies** are three lines each: the ID (with *Active* beside it), the name in full, then environment and stage.
- **Audit log:** *Hash chain intact* is a green pill beside the title; the line under it gives the event count.
- **Reports:** ready exports have one icon button (*Open* for PNG and HTML, *Download* for files). Locked exports are quieter (dashed format badge, muted text) with a lock where the button would be; the group's heading already says why.
- **Tooltips, as on AIROV** (the same CSS: text in `data-tip`, on hover and keyboard focus). Where they are:
  - every icon-only button, with the shortcut where there is one, as this computer writes it (*Undo (⌘Z)* on a Mac, *Undo (Ctrl+Z)* elsewhere), and every Copy button says what it copies (*Copy run ID*);
  - the header's *Assistant* (*Ask about this page*) and notifications;
  - each study step in the study bar (its state and why: *Blocked: 3 datasets missing*), stage pills (*Stage S0 of S7: analyst inputs*) and the state marks (*Blocked*, *Needs attention*);
  - status pills whose word alone doesn't say what follows (*In quarantine*, *Unknown*, *No survey data*, *To confirm*…): the explanation is the 4th field of `STATUS` in `app.js`, and `statusPill(key, { tip })` can replace or drop it.
  One addition to AIROV: just before a tip shows, `app.js` checks it fits, and if it would be cut off by the window, a scrolling table or a rounded panel, it moves it to the first side that fits (below, above, left, right; `data-tip-right` and `data-tip-start` were added for this). Angular's MatTooltip / CDK overlay flip the same way.
- **Notes start with "Note:"** (`note()` in `app.js`, `.note`): one line in the standard caption size and colour (12 px, `text-ice/55`), with only "Note:" in medium weight. Used for who does something when it isn't you, when something becomes available, and short hints; not a callout. Callouts are kept for what blocks the study.
- **People's names are Signature Blue** (`.person`; asked for by the user on 16 Dec 2026): every person's name on every page is ASH Signature Blue `#00338F` by day, 11.6:1 on white, at the size and weight of where it sits: the account chip and menu, the Dashboard profile header, Recent activity, task text, audit logs, owners, "by" columns, reviewers, the assistant's answers, notifications and toasts. `person(name)` in `app.js` marks a name on its own; `names(text)` escapes a sentence and marks every known name in it (`DATA.people`, the signed-in person, and any names passed as `also`). At night names keep the text colour, because Signature Blue is too dark to read on the dark surfaces. A name is not a link and not a status. Names inside `<select>` options can't be coloured and stay plain.
- **A task or a notification opens the study it is about** (`data-study` on the link), also when another study is active. The marine pages always work on the study their anchor plans belong to (`study` on each plan in `data.js`), and the marine bar names that one.
- **The keyboard keeps its place.** Lists and tables that are drawn again after a click go through `redraw(box, html)` in `app.js`, which puts the focus back on the same row or button. Rows you can select (`[data-row]`) answer to Enter and Space. A link to a tab (`readiness.html#uploads`) opens it, also from the same page. When a dialog closes and the list behind it was drawn again, the focus goes to the same button in the new list, or the nearest one.
- **Unsaved work asks before you leave.** A page that can lose work sets `SmartGeoRisk.unsaved` (the anchor planner). Links and reloads get the browser's own question; *Sign out* and *Switch role* ask in a dialog first (`leave()` in `app.js`), so nothing changes if you stay.
- **The detail follows the filter in Evidence** as in Studies: the item stays if it is still listed, otherwise the first one in the list shows, or *No item selected*.
- **Toasts show above an open dialog:** a dialog covers the page whatever the `z-index`, so while one is open `toast()` shows inside it.
- **Previous and Next** at the end of a step are plain links, not panels, so the step's own content leads.
- The page lede is a step smaller (15 px) and quieter than panel titles.

**States** (one vocabulary, `statusPill()` and `stateMark()` in `app.js`)
- Steps and tasks: *Done* (tick), *Needs attention* (!), *Blocked* (lock), *Not started* (dashed ring). Colour is never the only cue.
- Data: *Valid*, *Partial*, *Missing*, *Not checked*. Uploads: *In quarantine*, *Released*, *Rejected*. Evidence: *Unverified*, *Needs specialist*, *Verified*, *Rejected*, *Not enough evidence*. Locations: *Eligible*, *Excluded*, *Unknown*.
- **Unknown and no data are hatched**, never shown in a colour that could read as safe. Hazard intensity (what is there) uses an amber scale; risk (likelihood × consequence) uses the risk scale; they are never mixed.
- **Illustrative** is said once per study, in the study bar, with the reasons a click away, and as a watermark on maps and results.

**Writing**
- Sentence case everywhere. Buttons start with a verb (*Upload data*, *Run screening*, *Save version*). No arrows or capitals in labels.
- Say what happened and what to do next: "Governed screening is blocked by 3 missing datasets…", "Fix the data".
- Internal codes stay out of the interface (requirement IDs, rule numbers, model names). Record IDs people use stay in mono: NS-0002, RUN-OF-…, EV-001, C-OF-1, EX-OF-1, MP-01, A1.
- Numbers as they are, never zero-padded. Dates always carry the year: *14 Dec 2026, 16:36* (`fmtDateTime`; timestamps in activity, notifications, logs and uploads too), and a day in full as *Tuesday, 15 December 2026* (`fmtDay`).

**The assistant** is one drawer with one name on every page (it replaces *Ask AI*, *Governed AI agent*, *Expert assistant* and *AI Assistant*). It suggests questions for the page, asks before a what-if runs, and says plainly what it can't do: approve, choose locations, change criteria or verify evidence.

## Browsers and devices

Made for the three browser engines, Chromium (Chrome, Edge, Samsung Internet), WebKit (Safari, and every browser on iPhone) and Gecko (Firefox), from a 320 px phone to a 2560 px screen, upright and on its side. Last full check in all three: 28 Dec 2026 (Chrome 159, WebKitGTK 2.52, Firefox 162). The oldest versions that work are the ones Tailwind CSS v4 supports: Chrome and Edge 111, Safari 16.4 (iPhone and iPad on iOS 16.4) and Firefox 128.

- **Touch screens** (`@media (pointer: coarse)`, at the end of `src/styles.css`): text fields are 16 px, so Safari doesn't zoom the page in when one is tapped, and small text links, switches and anything with the class `tap` take a finger-sized tap without looking any bigger.
- **Maps:** the wheel and the trackpad zoom by how far you scroll, a pinch zooms on a trackpad and on a touch screen, and the buttons ease to the new view. On the study maps one finger up or down scrolls the page, across moves the map, and two fingers move and zoom it, so a map never traps the page. In the anchor planner one finger moves the map or an anchor. A map keeps your view when the window changes size.
- **Selects** (`select.field`) have our own chevron, so they look the same in Safari, Chrome and Firefox.
- **Tables that scroll sideways** take the keyboard focus when nothing in them can (`initScrollers`), so the arrow keys scroll them in Safari too. The edge that hides more fades out, as on the strips. On phones the two tables you act on fit without scrolling: the evidence gate puts need and grade under the item, and Uploads puts the status under the file, with *Release* and *Reject* beside it.
- **From page to page** the old page fades into the new one where the browser can (`@view-transition`: Chrome, Edge, Safari 18.2 and newer Firefox versions). Elsewhere, and with reduced motion, it simply changes.
- **Rows that don't fit** (`strip`): the header links, the study steps and the tabs scroll sideways on narrow screens. `initStrips` in `app.js` brings the current item into view and fades the edge that hides more.
- Each page's `format-detection` meta tag stops phones turning IDs and coordinates into phone links.

## Moving to Angular

1. Create the app (`ng new`). Add Tailwind v4 (`npm i tailwindcss @tailwindcss/postcss`), then copy `src/styles.css` into the app's `src/styles.css`.
   Point `@source` at your templates and update the font URLs.
2. Copy `assets/fonts` and `assets/img` into `public/`.
3. Comments in the HTML mark the component boundaries: `<!-- ▼ app-brand-panel -->`, `<!-- ▼ app-role-picker -->` and so on. Each page JS file starts with its Angular mapping.

| Prototype | Angular |
| --- | --- |
| `login.html` + `login.js` | `LoginPage` with two Reactive Forms (sign in, demo role) and a view signal; `AuthService` |
| `login.html` → brand panel | `<app-brand-panel>` with `<app-seabed-relief>` (static SVG + CSS) |
| `login.html` → demo roles | `<app-role-picker [(role)]>` |
| `app.js` → `session`, `currentUser` | `SessionService` (auth guard + current user) |
| `theme.js` | `ThemeService` (a mode signal; an effect sets `data-color-mode` and saves the choice) + `<app-mode-switch>`; keep the first-paint part as a short script in `index.html` |
| `app.js` → `initShell` | `<app-header>`, `<app-context-bar>` (study steps or marine tabs), `<app-next-step>`; `StudyContextService`; `PermissionService` (`can()`, from the BRD permission matrix) |
| `app.js` → `statusPill`, `stateMark` | `<app-status-pill>`, `<app-state-mark>` |
| `assistant.js` | `AssistantService` + `<app-assistant-drawer>` |
| `map.js` | `<app-study-map>`, `<app-anchor-map>` on MapLibre or the ArcGIS JS API |
| `data.js` | the HTTP services (StudyService, DatasetService, EvidenceService, ScreeningService, PlanService …) |
| `<page>.html` + `<page>.js` | one routed page each; comments mark the components (`<!-- ▼ app-… -->`) |

## Keeping everything in step

Every change to the platform reaches four places, the same as AIROV:

1. **Local folder:** `~/Desktop/SmartGeoRisk/platform/` and `designDocs/`, side by side.
2. **Git:** this repo and `SmartGeoRisk-DesignDocs`, pushed.
3. **Design Docs:** rebuilt from this folder with `python3 designDocs/build/build.py`.
4. **Artifacts on claude.ai** (in the `smartgeorisk` folder): `platform` and `designDocs`, republished.
