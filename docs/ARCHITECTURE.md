# Architecture, assumptions and limitations

## Goal and priorities

The brief asks for a working, coherent prototype in about a day, prioritising the public website, one complete project flow and the QR identity. I built those to a finished standard, and kept the assistant, map and dashboard lightweight but fully working.

## Architecture

```
            ┌───────────────────────── Browser only ─────────────────────────┐
            │                                                                 │
  Routes    │  Home  Projects  ProjectDetail  Map  Trees  TreeProfile         │
 (HashRouter)│  Assistant  Dashboard                                          │
            │        │              │                 │                       │
            │        ▼              ▼                 ▼                       │
            │  components (Hero3D, MapView, ChatPanel, QrCode, GrowthChart)   │
            │        │                                                        │
            │        ▼                                                        │
            │  lib/store.ts  ◄── single source of truth ──►  localStorage     │
            │        ▲             (seeded from data/seed.ts)                 │
            │        │                                                        │
            │  assistant/engine.ts ── reads store + assistant/knowledge.ts    │
            │  lib/qr.ts ── builds profile links, encodes records into QR     │
            │  lib/integrity.ts ── SHA-256 fingerprint chain (Web Crypto)     │
            └─────────────────────────────────────────────────────────────────┘
```

- **Static single-page app** (React + TypeScript + Vite). No server is needed to run or host it.
- **Hash routing** so every URL, including QR links, works on any static host without rewrite rules.
- **One data module.** Every read and write goes through `src/lib/store.ts`, exposed to React with `useSyncExternalStore`. Replacing localStorage with a REST or Supabase backend later means changing this one file; pages don't change.
- **Immutable updates.** Each change produces a new state object, so React re-renders predictably and export/reset are trivial.
- **Code splitting.** Three.js (hero only, ~135 KB gzipped) and Leaflet (map only) are separate chunks loaded on demand. The rest of the app is about 105 KB gzipped.

## Key design decisions

### Tree identity that works without a server
A QR code must open on any phone, but demo data lives in one browser. So:
- **Seed trees** exist in every browser, so their QR holds a short link: `…/#/trees/EGX-T-0001`.
- **Trees created in the dashboard** get a QR that also carries a compact, base64url-encoded copy of the record (latest 4 visits) in a `d` parameter. A phone that has never opened the site still shows the full profile, with a notice explaining where the data came from.
- In production the QR would hold only the short ID and the record would come from the API.

### Traceable monitoring history
Each monitoring visit gets a fingerprint: `SHA-256(previous fingerprint + visit)`. Editing any past visit would change every fingerprint after it, making tampering visible. Status changes from the dashboard are **added as new visits**, never written over history. This is a demonstration of a tamper-evident log, not a blockchain or certification.

### Honest assistant without an AI model
The brief allows a clearly labelled mock, and requires sources and acknowledged unknowns. The engine:
1. Answers questions about the demo data (counts, projects by region/category/status, tree IDs) from the live store.
2. Otherwise ranks 17 hand-written knowledge cards with a small BM25-style keyword scorer, with extra weight for card keywords.
3. Answers "I don't know" when the best score is low or the card covers less than half of the question's words.

Every answer shows its source (card ID or "E-GOX demo records"). The `answer(question, state)` function is the seam where a real LLM with retrieval over a vetted knowledge base could be plugged in later, without changing the chat UI.

### Design for Ethiopia first
Real place names and coordinates, Amharic species names beside English and scientific names, planting guidance tied to Ethiopian rainy seasons, and a map masked to Ethiopia. Copy is short and plain, so translation to Amharic or Afaan Oromo would be straightforward.

### Accessibility and responsiveness
Semantic landmarks, labelled form controls, keyboard-operable markers and dialogs, visible focus, 44px touch targets, `prefers-reduced-motion` respected (the 3D hero draws a still frame and parallax is off), and a no-WebGL fallback (flat SVG map with linked project dots). The 3D hero is lazy-loaded and pauses whenever it is off screen. Layouts are tested at phone (390px) and desktop widths.

## Assumptions

- Records are illustrative; all people and organisations are fictional. Coordinates are approximate places, not real plots.
- One user per browser; there is no login or roles in this demo. The dashboard stands in for an admin view.
- In a real system, contributions would be confirmed by the project steward before publication.
- Map tiles come from OpenStreetMap's public tile server (fair-use for a demo, attribution shown). Production would use a hosted tile provider.

## Limitations (and what I'd do next)

| Limitation | Next step |
| --- | --- |
| Data is stored per browser (localStorage); no sync between devices. | Move `lib/store.ts` onto an API (e.g. Node/Express or Supabase with Postgres + PostGIS). |
| No authentication or roles. | Add accounts with roles: public, contributor, steward, admin. Steward approval for contributions. |
| Assistant is keyword retrieval over 17 cards, English only. | Retrieval-augmented LLM over a vetted, sourced knowledge base; Amharic and Afaan Oromo support. |
| Fingerprints are computed in the browser, so they show consistency, not proof. | Compute and sign them on the server, publish periodic checkpoints. |
| No photo evidence for monitoring visits. | Photo upload with GPS and timestamp, offline-first mobile capture for field teams. |
| Map has no clustering; fine for 10 projects, not for thousands. | Marker clustering, server-side tiles or vector tiles. |
| No automated tests. | Unit tests for the store, QR encoding and assistant scorer; Playwright tests for the main flows. |
