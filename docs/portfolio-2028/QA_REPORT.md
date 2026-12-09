# DUPAMAN — Portfolio 2028 QA & Verification Report

**Date:** 2026-12-09
**Branch:** `design/portfolio-2028-upgrade`
**Environment:** Windows 11 · Node `v24.12.0` · npm `11.6.2` · Google Chrome (Playwright `1.56.1` + `@axe-core/playwright` `4.11.0`)

## 1. Automated Verification Summary

| Check                                       | Command                                           | Result                                                              |
| ------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------- |
| Prettier formatting                         | `npm run format:check`                            | PASS — 0 formatting issues                                          |
| TypeScript & Astro strict check             | `npm run check` (`wrangler types && astro check`) | PASS — 65 files, 0 errors, 0 warnings, 0 hints                      |
| Unit tests                                  | `npm run test:unit`                               | PASS — 26/26 passed                                                 |
| Cloudflare Workers production build         | `npm run build`                                   | PASS — built cleanly with immutable `/_astro/*` headers and sitemap |
| Playwright E2E + Axe WCAG 2.2 AA + No-JS    | `npm run test:e2e -- --project=chromium`          | PASS — 20/20 passed                                                 |
| Internal link & fragment integrity          | `npm run test:links`                              | PASS — 60 internal resources & 13 HTML documents verified           |
| Runtime console errors (local preview)      | Playwright verification run                       | `0` console errors, `0` failed requests                             |
| Responsive overflow (768px & 390px & 320px) | Playwright viewport checks                        | `scrollWidth === clientWidth` across all tested routes              |

## 2. Visual & Interactive QA Highlights

- **Homepage Hero (`/`):** Protected original composition (`Digital Soul.`), botanical stained-glass atelier, logo, and CTAs preserved. Added accessible `EN / עב` toggle.
- **Six Distinct Gates (`#work`):** Replaced uniform black arches, empty rotating rings, and placeholder SVG city with six visually distinct, interactive worlds:
  1. `experiences`: 2.5D architectural champagne/steel glass tilt & sheen over atelier glasswork.
  2. `ai-products`: Ultraviolet optical scan band over real Maestro AI interface plate.
  3. `brand-worlds`: Organic amber spotlight over original DOPAMINT reserve artwork.
  4. `motion`: Obsidian closed book cross-dissolving to silver-clasp open filigree spread with iridescent light.
  5. `immersive`: Layered emerald/copper diorama with parallax depth and glowing rail beacon.
  6. `lab`: Real REVEAL 2028 portrait pair (`portrait-matte.webp` over `portrait-color.webp`) with subtle luminous eye glint at rest and local pigment aperture on hover/focus.
- **Flagship Yam LaChaim (`#projects`):** Restored `sea-orbit` SVG artwork and live `https://yam-lachaim.vercel.app/` link preserved (verified HTTP 200); fixed `.project-capabilities li` gold-bordered pill styling.
- **REVEAL 2028 Optical Lab (`/work/reveal/`):** Fixed invisible top header on light pages; implemented full Canvas2D dual-layer compositor with persistent alpha mask, Lens/Erase/Amber Glass/Frosted Glass modes, Undo, Reset, Show all/Hide, Artwork selector (`Portrait`, `Eyes`, `Landscape`), Lens size slider, keyboard arrows + Space + Escape, explicit Touch draw lock (preserving default vertical scroll), and fallback image.
- **Bilingual EN/HE RTL:** Verified instant switching between English (`lang="en" dir="ltr"`) and Hebrew (`lang="he" dir="rtl"`), `localStorage` persistence across reloads, zero English letter-spacing on Hebrew text, and fixed `.honeypot` RTL off-screen scroll bug discovered during visual QA.
- **Curated Exhibitions:** Verified `/work/maestro/` (with mandatory `"Concept demo built for Agent Games · Not affiliated with Exploratorium"` disclaimer and `preload="none"` muted video), `/work/motion/` (keyboard/swipe scroll-snap plate exhibition), and `/work/immersive/` (compact playable 3D-projected Glass Terrarium studio experiment).

## 3. Untested / Known Limitations

- Firefox and Safari/WebKit were not installed locally on this Windows machine; verification ran on Chromium (Google Chrome via Playwright).
- Google Drive-only candidate assets (`APEX AI HTML`, `DUPMEN v6`, `Mini FIFA ZIP`, `Zume preview`, `Alveare preview`) were not accessible via local workspace and are intentionally omitted rather than fabricated.
- Live production deployment on `https://dupaman.com/` was NOT executed (requires owner approval and GitHub `Production` environment secret visibility for `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`).
