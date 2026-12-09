# DUPAMAN — Portfolio 2028 Baseline Audit

**Date:** 2026-12-09
**Repository:** `https://github.com/rafia22110/DUPAMAN-Digital-Product-Studio`
**Verified HEAD:** `94a929e5dd19f6c2433b0a4ec43658f38f64b4f7` (`main`)
**Working branch:** `design/portfolio-2028-upgrade`
**Production URL audited:** `https://dupaman.com/` (Cloudflare Workers)

## 1. Live Production & Build Verification

- `https://dupaman.com/` returns HTTP `200`, serving the restored Yam LaChaim `sea-orbit` artwork (`<iframe>` count: `0`) and the six-gate `#work` grid.
- `https://dupaman.com/work/reveal/` returns HTTP `200` with the legacy CSS-mask landscape placeholder.
- `https://yam-lachaim.vercel.app/` and `https://yam-lachaim-m2gm.vercel.app/` both return HTTP `200` with identical title `ים לחיים — מרכז קהילתי ליהדות ישראלית מחברת`. The canonical `https://yam-lachaim.vercel.app/` link is live and preserved.
- Candidate live showcases verified:
  - `https://bayfront-events-os.vercel.app/` → HTTP `200` (Maestro concept site — requires Agent Games disclaimer).
  - `https://aegis-private-seven.vercel.app/` → HTTP `200` (Aegis Mirror).
  - `https://taupe-genie-61548b.netlify.app/` → HTTP `200` (MT-Security Israel).
- Mobile 390×844 baseline on `https://dupaman.com/`: `clientWidth = 390`, `scrollWidth = 390` (no horizontal overflow).
- Live console note: Cloudflare Web Analytics beacon (`static.cloudflareinsights.com/beacon.min.js`) is blocked by the existing strict `script-src 'self' 'unsafe-inline'` CSP; no first-party runtime JS errors occurred.

## 2. Classified Findings (P0 / P1 / P2)

### P0 — Critical / Blocking

1. **Invisible header navigation on `/work/reveal/`**: `.site-header` uses `color: var(--paper)` (`#f1eadb`) with transparent background at scroll `y = 0`, rendering navigation links completely invisible against the `#f1eadb` paper background on light-top pages.
   - Evidence: `scratch/baseline/live-reveal-1440.png`, `src/styles/global.css:129-147`.
2. **Prettier CI failure (`src/pages/index.astro`)**: Extra blank line at line 403 causes `npm run format:check` to exit `1` (matching GitHub Actions quality run `48053867672`).
3. **Contradictory E2E test (`tests/e2e/site.spec.ts:78-87`)**: `Yam LaChaim remains featured as a live project` asserts an `<iframe>` inside `#projects .featured-project`, contradicting commit `94a929e` and line 18 (`iframe` count `0`).
4. **Yam LaChaim capability list styling regression (`src/pages/index.astro:185-189`, `src/styles/home.css:605-618`)**: Markup uses `<ul class="project-capabilities"><li>...</li></ul>` while CSS targets `.project-capabilities span`, causing raw HTML bullet dots and missing bordered pills.
   - Evidence: `scratch/baseline/live-home-1440-yam.png`.
5. **Cloudflare deploy workflow secret visibility (`.github/workflows/deploy-cloudflare.yml`)**: Workflow requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the GitHub `Production` environment; historical run `48053867536` failed because `CLOUDFLARE_API_TOKEN` was not exposed to the `Production` environment. Must be resolved by the repository owner in GitHub Settings → Environments → `Production` (no secrets modified or exposed here).

### P1 — Core Portfolio & Experience Gaps

1. **REVEAL 2028 is a flat black placeholder (`src/pages/work/reveal.astro`)**: Uses `/visuals/reveal-original-landscape.svg` under a dark CSS gradient instead of the real portrait pair (`portrait-color.webp` / `portrait-matte.webp`), eyes pair, landscape pair, Canvas2D persistent eraser, Lens/Amber/Frost modes, reset, and touch/keyboard controls.
2. **Six gates render as six identical blank dark arches (`src/components/GalleryGates.astro`)**:
   - Default rest state hides all artwork (`opacity: 0`) behind giant Unicode glyphs.
   - All six gates share the same radial hover mask instead of six distinct interaction personalities.
   - `motion` gate uses 3 empty rotating rings (`<div class="motion-study">`).
   - `immersive` gate uses a placeholder miniature SVG city (`<div class="mini-world">`).
   - `lab` gate still points to `reveal-original-landscape.svg` instead of the portrait pair.
   - Three collection rows (`ai-products`, `motion`, `immersive`) show empty `"Collection in preparation."` placeholders.
3. **Missing bilingual English/Hebrew RTL architecture**: `BaseLayout.astro` hardcodes `<html lang="en">` with no Hebrew toggle, `dir="rtl"`, Hebrew font pairing, or localized copy from `04_CONTENT/copy.json`.
4. **Sukkah Geometry promoted in DOPAMINT case study (`src/pages/projects/dopamint.astro:83`)**: Links directly to `/work/sukkah-geometry/`; per brief, Sukkah Geometry source should be preserved but hidden from public portfolio promotion until owner approval.

### P2 — Polish, Motion, SEO & Hygiene

1. **Cross-document View Transitions & kinetic typography**: No `@view-transition { navigation: auto; }`, no curated kinetic hero/section reveal grammar, and no shared-element transition into case studies.
2. **Unused legacy components/assets**: `src/components/ProjectCard.astro` is no longer rendered on `index.astro`; `public/yam-lachaim-home.jpg` is unreferenced after `sea-orbit` restoration; `public/visuals/oculoflow-preview.svg` and `public/visuals/reveal-original-landscape.svg` need classification in `cleanup-inventory.md`.
3. **Dedicated case studies & collection depth**: `ai-products` (Maestro AI with required Agent Games disclaimer), `motion` (obsidian book studies), and `immersive` (interactive 3D miniature world studio experiment) need real, navigable exhibition experiences.
