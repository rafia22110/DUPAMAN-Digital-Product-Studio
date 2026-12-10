# DUPAMAN — Portfolio 2028 Phase II Baseline Report

**Date:** 2026-12-10
**Repository:** `https://github.com/rafia22110/DUPAMAN-Digital-Product-Studio`
**Verified `main` SHA:** `7218a4ebcd9c67cd8655f0a1bf1dbb6e0fa7919c`
**Phase II Continuation Branch:** `design/portfolio-2028-phase2`
**Production Domain:** `https://dupaman.com/` (Cloudflare Workers)

## 1. Verified Live Production State

Probed live on 2026-12-10 against `https://dupaman.com/`:

- `/` → HTTP `200`, includes `yam-lachaim-entrance.jpg` (`7218a4e` is LIVE on production!) and `data-lang-toggle`.
- `/work/reveal/` → HTTP `200`, Canvas2D REVEAL 2028 optical laboratory active.
- `/work/maestro/` → HTTP `200`, Maestro AI concept demo + Agent Games disclaimer active.
- `/work/motion/` → HTTP `200`, Obsidian Volumes exhibition active.
- `/work/immersive/` → HTTP `200`, Glass Terrarium compact study active.
- `/projects/dopamint/` → HTTP `200`, 9 DOPAMINT originals active.

## 2. Phase II Delta & Priorities

1. **World 01 — Digital Experiences (`/work/experiences/`):** Currently points only to `#collection-experiences` text links. Upgrade to a dedicated curated web-design exhibition with real desktop/mobile captures of verified live websites, shallow-depth perspective gallery, truthful statuses, and back-navigation.
2. **World 02 — AI Products (`/work/maestro/`):** Keep Maestro AI + exact disclaimer + 45s video; integrate verified recovered Drive prototypes (APEX AI clinic simulation / Alveare / Bank UI if cleared) with strict simulation labels and zero auto-microphone requests.
3. **World 03 — Brand Worlds (`/projects/dopamint/`):** Enrich existing 9-original gallery into a full visual identity case study (palette swatches, material/typography rationale, optical detail inspection, variant showcase) without disturbing the 9 originals.
4. **World 04 — Motion & Visual Art (`/work/motion/`):** Synchronize manual swipe/scroll-snap with active slide & `Item X of Y` counter via `IntersectionObserver`, add RTL directional semantics, fit/contain toggle, and focus-managed lightbox.
5. **World 05 — Immersive Worlds (`/work/immersive/`):** Flagship creative upgrade — elevate from minimal procedural boxes to a museum-grade **Living Atelier in Glass** (inhabited miniature architectural diorama inside a brass-rimmed glass bell jar with arched Art Nouveau windows, warm interior illumination, cobblestone courtyard, cypress greenery, brass viaduct, animated glowing tram gliding into an illuminated tunnel, interactive building inspection hotspots, bounded macro orbit + zoom, pause/reset, keyboard orbit, reduced-motion static render, and deterministic teardown).
6. **World 06 — Experimental Lab (`/work/reveal/`):** Protect the working Canvas2D compositor; add subtle registration polish + optional experimental **Violet Glass** mode & intensity control.
7. **Complete Bilingual EN/HE RTL:** Extend `src/scripts/i18n.ts` and `data-i18n` coverage across all public exhibition routes (`/work/experiences/`, `/work/maestro/`, `/work/motion/`, `/work/immersive/`, `/work/reveal/`, `/projects/dopamint/`).
8. **Independent QA & Release Evidence:** Run full unit, E2E, Axe WCAG 2.2 AA, link integrity, before/after screenshots, and a 30–90s browser walkthrough recording before any approved production release.
