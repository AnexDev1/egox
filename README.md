# E-GOX · Ethiopia Green Opportunity Exchange (demo)

A working web prototype that makes environmental action in Ethiopia **visible, accessible and traceable**. Built for the AY Labs E-GOX demo challenge.

> **All projects, organisations, people and figures are fictional samples.** Place names and coordinates are real so the map is meaningful. Nothing here is official or verified, and no institutional endorsement is claimed.

## What's inside

| Requirement | Where | What it does |
| --- | --- | --- |
| 01 Public website | `/` | Landing page with a 3D model of Ethiopia (Three.js): a terraced plateau where trees sprout from the highlands outwards and a pin marks every project at its real location (pin height = planting progress). Hover a pin to preview, click to open. Scroll and pointer parallax, parallax highland ridges, mission, featured initiatives, tree-identity preview, clear navigation. |
| 02 AI climate assistant | `/assistant` + floating "Ask E-GOX" button | Conversational demo assistant. Answers from a labelled **sample knowledge base** (17 cards) and from the live demo records. Every answer cites its source. Low-confidence questions get an honest "I don't know". No API key, nothing leaves the browser. |
| 03 Digital tree identity | `/trees`, `/trees/:id` | Each tree has an ID (`EGX-T-0001`) and a scannable QR code linking to its profile: species (English, Amharic, scientific), planting date, location, fictional contributor, growth chart and monitoring history. Download the QR as PNG or print a tag. |
| 04 Interactive climate map | `/map` | Leaflet map of all projects, coloured by category. Filter by category and status, toggle tagged trees, select a marker or list item to see details, category, location and status. |
| 05 Management dashboard | `/dashboard` | Create, edit and delete projects and trees, set locations by clicking a map of Ethiopia (region and area are suggested from the nearest town; points outside the border are refused), change status inline, register a tree and get its QR immediately, export all data as JSON, reset the demo. Saved in a clearly labelled local demo store. |

**One complete project flow:** Home → Projects (filter) → Project detail → log a contribution (it appears in the public log and updates progress) → open a tagged tree → scan its QR / record a monitoring visit.

## Run it locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
npm run build      # type-checks, then builds to dist/
npm run preview    # serves dist/ on http://localhost:4173
```

## Deploy (free)

The build is a static site with hash routing, so it needs no server rewrites.

- **Vercel:** import the repo, framework preset *Vite*, build command `npm run build`, output `dist`.
- **Netlify:** build command `npm run build`, publish directory `dist`.
- **GitHub Pages:** upload the contents of `dist/`.

QR codes use the address the site is served from, so generate and print tags from the deployed URL.

## Try these

- Ask the assistant: *"When should I plant trees?"*, *"Which projects are in Amhara?"*, *"Tell me about EGX-T-0004"*, then something off-topic like *"Who won the world cup?"*.
- In the dashboard, register a tree, then scan its QR with a phone that has never opened the site. The profile still opens, because the QR carries the record (see the architecture note).
- Change a tree's health in the dashboard and open its profile: the change was added as a new monitoring visit with its own fingerprint, not an overwrite.

## Stack

React 18 + TypeScript + Vite · Three.js (hero only, lazy-loaded) · Leaflet with OpenStreetMap tiles (map) · `qrcode` (QR generation) · lucide-react (icons). No backend, no paid services, no API keys.

## Project structure

```
src/
  App.tsx, main.tsx          routes (HashRouter) and entry
  data/                      types, seed records, species list, Ethiopia outline
  lib/store.ts               the local demo store (only place that reads/writes data)
  lib/qr.ts                  tree profile links + QR generation
  lib/integrity.ts           fingerprint chain for monitoring history
  lib/geo.ts                 Ethiopia outline, point-in-polygon, flat projection
  assistant/                 knowledge base + answer engine
  components/                Layout, Hero3D, HeroMap (fallback), MapView, ChatPanel, QrCode, GrowthChart, ...
  pages/                     one file per route
  styles/                    design tokens and page styles
scripts/build-geo.mjs        regenerates the Ethiopia outline from Natural Earth
docs/ARCHITECTURE.md         architecture, assumptions and limitations
```

## Credits

Performance: Three.js is used only for the home hero and loads after the page text. The scene is ~20 draw calls (trees are one instanced mesh), has no shadow maps, caps the pixel ratio, and only animates while the hero is on screen and the tab is visible. Without WebGL it falls back to a flat SVG map; with reduced motion it draws a still frame. Leaflet loads only on the map page.

Country outline: Natural Earth (public domain) via the `world-atlas` package. Map tiles: © OpenStreetMap contributors. Species facts are general reference information, simplified for display.
