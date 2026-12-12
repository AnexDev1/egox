# E-GOX · Ethiopia Green Opportunity Exchange

A web prototype that makes environmental action in Ethiopia **visible, accessible and traceable**: discover projects, follow every tree from seedling to forest, ask climate questions, and manage records, all in one place.

**▶ Live demo: [egox-ay.vercel.app](https://egox-ay.vercel.app/)**

Built for the AY Labs E-GOX demo challenge.

> **Demonstration data only.** All projects, organisations, people and figures are fictional. Place names and coordinates are real so the map is meaningful. Nothing here is official or verified, and no institutional endorsement is claimed.

---

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [A two-minute tour](#a-two-minute-tour)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Quality: performance, accessibility, privacy](#quality-performance-accessibility-privacy)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Limitations and next steps](#limitations-and-next-steps)
- [Data and credits](#data-and-credits)

---

## Features

The five requirements from the brief, and where to find each one.

### 01 · Public website (`/`)
- A 3D model of Ethiopia as a terraced plateau. Trees grow from the highlands outwards, and a pin marks every project at its real location.
- A pin's height shows the project's planting progress. Hover to preview a project; click to open it.
- Mission, featured initiatives, a tree-identity preview and clear navigation to projects, the map and the tree registry.

### 02 · Climate assistant (`/assistant`, plus the "Ask E-GOX" button on every page)
- Answers from a clearly labelled **sample knowledge base** (17 cards) and from the live demo records.
- **Every answer names its source**, such as a card ID or "E-GOX demo records".
- Says **"I don't know"** when a question is outside its knowledge, instead of guessing.
- A labelled demo assistant: no AI model or API key, and questions never leave the browser.

### 03 · Digital tree identity (`/trees`, `/trees/:id`)
- Every tree has an ID (for example `EGX-T-0001`) and a **scannable QR code** that opens its profile.
- The profile shows the species (English, Amharic and scientific names), planting date, location, a fictional contributor, a growth chart and the full monitoring history.
- **Tamper-evident history:** each monitoring visit is fingerprinted together with the one before it, so editing past records would be visible.
- Download the QR as a PNG, copy the link, or print a tag.

### 04 · Interactive climate map (`/map`)
- All sample projects on a map of Ethiopia, coloured by category.
- Filter by category and status, and optionally show tagged trees.
- Select a marker or a list item to see the project's details, category, location, status and its tagged trees.

### 05 · Management dashboard (`/dashboard`)
- Create, edit and delete projects and trees, and change status inline.
- **Pick locations on a map of Ethiopia.** The region and area are suggested from the nearest town, and points outside the border are refused.
- Register a tree and get its QR code immediately.
- Health and status changes are **recorded as new monitoring visits**, never overwritten.
- Export all data as JSON, or reset the demo.
- Data is saved in a clearly labelled local demo store (browser storage).

**One complete flow, end to end:** Home → Projects (filter) → project page → log a contribution (progress updates immediately) → open a tagged tree → scan its QR code.

---

## Quick start

**Requirements:** Node.js 18 or newer.

```bash
git clone https://github.com/AnexDev1/egox.git
cd egox
npm install
npm run dev
```

Open **http://localhost:5173**.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server with hot reload. |
| `npm run build` | Type-checks, then builds an optimised static site into `dist/`. |
| `npm run preview` | Serves the production build at http://localhost:4173. |
| `npm run geo` | Regenerates the Ethiopia outline from Natural Earth data (rarely needed). |

---

## A two-minute tour

Open the [live demo](https://egox-ay.vercel.app/) or a local copy, then:

1. **Home:** move your pointer over the 3D map, then click a pin to open that project.
2. **Project:** on *Jimma Highlands Coffee Agroforestry*, click **Log a contribution** and add 50 seedlings. The log and the progress bar update immediately.
3. **Tree identity:** open tree `EGX-T-0001` and scan its QR code with a phone.
4. **Assistant:** try these four questions:
   - *"When should I plant trees in Ethiopia?"* cites knowledge card KB-04.
   - *"Which projects are in Amhara?"* answers from the live data.
   - *"Tell me about EGX-T-0004"* looks up a tree.
   - *"Who won the world cup?"* gets an honest "I don't know".
5. **Dashboard:**
   - Click **New project** and click the map to place it.
   - Register a tree and scan its new QR code with a phone that has never opened the site. The profile still opens, because the QR code carries the record.
   - Change a tree's health and open its profile. The change appears as a new, fingerprinted visit.

---

## Tech stack

| Area | Choice | Why |
| --- | --- | --- |
| Framework | React 18 + TypeScript | Typed, component-based UI. |
| Build | Vite | Fast development; small static builds. |
| Routing | React Router (hash routing) | QR codes and deep links work on any static host, with no server configuration. |
| 3D | Three.js (home page only) | Interactive hero, loaded on demand. |
| Maps | Leaflet + OpenStreetMap tiles | Free, keyless, accessible markers. |
| QR codes | `qrcode` | Generated in the browser; downloadable as PNG. |
| Icons | lucide-react | Consistent, lightweight icon set. |

No backend, no paid services and no API keys.

---

## Architecture

```
Pages (one per route)
   │
   ├── components ── Hero3D · MapView · LocationPicker · ChatPanel · QrCode · GrowthChart
   │
   ├── lib/store.ts ──────── single source of truth ──► browser storage (seeded from data/seed.ts)
   ├── assistant/engine.ts ─ answers from the store + knowledge cards
   ├── lib/qr.ts ─────────── profile links and QR payloads
   └── lib/integrity.ts ──── SHA-256 fingerprint chain for monitoring history
```

- **One data module.** Every read and write goes through `src/lib/store.ts`. Moving to a real API later means changing that one file; the pages stay the same.
- **History is append-only.** Updates add new monitoring visits rather than rewriting old ones.
- **Works without a server.** QR codes for trees created in the browser carry a compact copy of the record. In production they would carry only the ID.

The full design notes, assumptions and limitations are in **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

---

## Quality: performance, accessibility, privacy

**Performance**
- The core app is about **105 KB** (gzipped).
- Three.js (about 134 KB) loads only on the home page, after the text.
- Leaflet (about 43 KB) loads only where a map is shown.
- The 3D scene is light: about 20 draw calls, with all trees drawn as a single instanced mesh. It has no shadow maps and a capped pixel ratio.
- The scene **only animates while it is on screen** and the browser tab is visible.

**Accessibility**
- Semantic landmarks, labelled form controls and visible keyboard focus.
- Map markers can be used with the keyboard, and dialogs are accessible.
- `prefers-reduced-motion` is respected: the 3D hero draws a still frame and parallax is turned off.
- Without WebGL, the hero falls back to a flat SVG map with linked project dots.
- Layouts are responsive, from phone to desktop.

**Privacy**
- No accounts, tracking or analytics.
- Assistant questions are answered in the browser and never sent anywhere.
- The only third-party requests are web fonts (Google Fonts) and map tiles (OpenStreetMap).

---

## Project structure

```
src/
├── App.tsx, main.tsx     Routes and entry point
├── pages/                One file per route (Home, Projects, ProjectDetail, Trees, TreeProfile, Map, Assistant, Dashboard)
├── components/           Layout, Hero3D, HeroMap (fallback), MapView, LocationPicker, ChatPanel, QrCode, GrowthChart, …
├── assistant/            Knowledge cards and the answer engine
├── data/                 Types, sample records, species list, Ethiopia outline
├── lib/
│   ├── store.ts          Local demo store (the only place data is read or written)
│   ├── qr.ts             Profile links and QR generation
│   ├── integrity.ts      Fingerprint chain for monitoring history
│   ├── geo.ts            Ethiopia outline, point-in-polygon test, projection
│   ├── places.ts         Nearest-town lookup for region suggestions
│   └── parallax.ts       Scroll parallax hook
└── styles/               Design tokens and page styles
scripts/build-geo.mjs     Regenerates the Ethiopia outline
docs/ARCHITECTURE.md      Architecture, assumptions and limitations
```

---

## Deployment

The production build is a static site, so it runs on any static host without server rewrites.

| Host | Settings |
| --- | --- |
| **Vercel** | Import the repository. Framework preset: *Vite*. Build command: `npm run build`. Output directory: `dist`. |
| **Netlify** | Build command: `npm run build`. Publish directory: `dist`. |
| **GitHub Pages** | Run `npm run build` and publish the contents of `dist/`. |

> QR codes point to the address the site is served from. Generate and print tags from the deployed site, not from `localhost`.

---

## Limitations and next steps

This is an assessment prototype, not production software.

| Today | Next step |
| --- | --- |
| Data is stored per browser and not shared between devices. | An API with Postgres and PostGIS behind `lib/store.ts`. |
| No accounts or roles. | Public, contributor, steward and admin roles, with steward approval of contributions. |
| The assistant does keyword retrieval over 17 English cards. | A retrieval-augmented assistant over vetted sources, in Amharic and Afaan Oromo. |
| Fingerprints are computed in the browser. | Fingerprints computed and signed on the server, with published checkpoints. |
| No photo evidence for monitoring visits. | Photo uploads with GPS and timestamp, and offline-first capture for field teams. |
| No automated tests. | Unit tests for the store, QR encoding and assistant, plus end-to-end tests of the main flows. |

---

## Data and credits

- **Country outline:** Natural Earth (public domain), via the `world-atlas` package.
- **Map tiles:** © OpenStreetMap contributors.
- **Species information:** general reference facts, simplified for display.
- **Sample records:** all projects, people and organisations are fictional and for demonstration only.
