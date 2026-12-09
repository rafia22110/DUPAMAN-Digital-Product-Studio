# DUPAMAN — Portfolio 2028 Implementation Plan

**Date:** 2026-12-09 · **Branch:** `design/portfolio-2028-upgrade` · **Base HEAD:** `94a929e5dd19f6c2433b0a4ec43658f38f64b4f7`

## Locked Decisions & Protected Boundaries

- **Preserved:** Homepage hero composition (`Digital Soul.`), original logo, Art Nouveau gate frames/arches, Rafael Argenti founder story & portrait, flagship Yam LaChaim `sea-orbit` artwork and live `https://yam-lachaim.vercel.app/` link, contact/quote/auth/download/privacy flows, Cloudflare Workers hosting (`wrangler.jsonc`).
- **Default locale:** English (`lang="en"`), with a persistent, accessible Hebrew (`lang="he"`, `dir="rtl"`) language toggle and localized copy sourced from `04_CONTENT/copy.json`.
- **No fabricated claims or placeholders:** No fake clients/awards, no AI-generated concepts presented as finished products, no empty rotating rings, no fake SVG city, no Sukkah Geometry promotion.
- **No secret/infra changes:** Cloudflare `Production` environment secret visibility is documented for owner action without touching secrets or DNS.

## Execution Phases

### Phase P0 — Baseline Integrity & Regressions

- Fix Prettier formatting in `src/pages/index.astro`.
- Fix `.site-header` legibility on light-background subpages (`src/styles/global.css`).
- Fix `.project-capabilities li` pill styling in `src/styles/home.css`.
- Fix contradictory `iframe` assertion in `tests/e2e/site.spec.ts` to verify the restored Yam LaChaim `sea-orbit` artwork and live link.
- Remove public promotion link to `/work/sukkah-geometry/` from `src/pages/projects/dopamint.astro` (pointing to `/work/reveal/`), and add `noindex` to `src/pages/work/sukkah-geometry.astro` while preserving its source and route.

### Phase P1A — REVEAL 2028 Optical Laboratory

- Copy only the 6 optimized WebP assets (`portrait-color`, `portrait-matte`, `eyes-bright`, `eyes-dark`, `landscape-color`, `landscape-matte`) from `01_ASSETS/reveal/web/` to `public/visuals/reveal/`.
- Rebuild `src/pages/work/reveal.astro` with a dedicated TypeScript module (`src/scripts/reveal-lab.ts`):
  - Canvas2D dual-layer compositor with persistent alpha mask (`destination-out`) and coalesced/interpolated pointer strokes.
  - Modes: **Lens**, **Erase**, **Amber Glass**, **Frosted Glass**, **Show all / Hide**, **Reset**.
  - Pair switcher: Portrait (1:1 primary), Eyes (1280×714 wide), Landscape (1:1).
  - Radius slider (`35–240`), keyboard controls (Arrows, Space in Erase mode, Escape to reset), explicit touch Draw/Explore mode so page scroll is never trapped, high-DPR clamping (`<= 2`), reduced-motion support, and real `<img>` fallback on load failure or no-JS.

### Phase P1B — Six Distinct Gates & Curated Exhibitions

- Copy optimized studio assets:
  - `open-book.jpg` and `closed-book.jpg` → `public/visuals/motion/` (with provenance note).
  - `maestro-disclaimer.png` and `maestro-45s.mp4` → `public/visuals/ai/` (on-demand video, no autoplay, muted by default, with required disclaimer `"Concept demo built for Agent Games · Not affiliated with Exploratorium"`).
- Refactor `src/components/GalleryGates.astro` with six genuinely distinct visual interiors and interaction personalities (subtle visible art at rest, no obscuring giant glyphs):
  1. `experiences` — Digital Experiences: architectural champagne/steel glass tilt + sheen over real flagship/studio visual.
  2. `ai-products` — AI Products: violet/graphite optical scan band over Maestro AI interface visual.
  3. `brand-worlds` — Brand Worlds: warm amber sculptural spotlight over DOPAMINT original artwork.
  4. `motion` — Motion & Visual Art: obsidian/silver book study with gentle traveling light & cross-dissolve between closed/open book.
  5. `immersive` — Immersive Worlds: deep emerald/copper optical depth preview linking to a real interactive 3D miniature terrarium/atelier study (`/work/immersive/`).
  6. `lab` — Experimental Lab: live local REVEAL aperture over the real `portrait-matte.webp` / `portrait-color.webp` pair (eyes subtly luminous at rest), clicking into `/work/reveal/`.
- Build curated exhibition / case-study routes so every gate leads to real, navigable work:
  - `/work/maestro/` — Maestro AI case study with on-demand 45s demo video, disclaimer evidence, and live concept link.
  - `/work/motion/` — Motion & Visual Art exhibition with obsidian book studies and restrained perspective gallery controls.
  - `/work/immersive/` — Playable 3D miniature glass-terrarium studio experiment (lazy-loaded Canvas2D/WebGL isometric-to-3D orbital scene with real camera orbit, animated luminous vessel/train loop, reset camera, keyboard controls, reduced-motion static still, and clean disposal on exit; clearly labeled `Studio experiment`).

### Phase P1C — Typography, Kinetic Text, Bilingual EN/HE RTL & Accessibility

- Add self-hosted `@fontsource/heebo` or system Hebrew fallback + logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`) and `[dir='rtl']` rules.
- Add accessible EN / עב language toggle in `SiteHeader.astro` with `localStorage` persistence, updating `<html lang dir>` and full bilingual copy across navigation, hero, studio, six gates, collections, Yam LaChaim, atelier, founder, contact, and REVEAL controls.
- Add `@view-transition { navigation: auto; }` and refined kinetic reveal grammar (line-group mask rise on hero, scroll-triggered section entrances, micro-interaction underline draws, full `prefers-reduced-motion` support).

### Phase P2 — Verification, QA & Release Artifacts

- Add unit and Playwright E2E tests covering REVEAL 2028 modes/keyboard/reset, six distinct gates, bilingual EN/HE RTL toggle, Maestro disclaimer, and new exhibition routes.
- Run `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run build`, `npm run test:e2e`, and `npm run test:links`.
- Capture after-upgrade screenshots (1440×900, 768×1024, 390×844, EN + HE RTL, REVEAL interactions, gates, exhibitions) and write `ASSET_MAP.md`, `MOTION_SYSTEM.md`, `QA_REPORT.md`, and `RELEASE_REPORT.md`.
