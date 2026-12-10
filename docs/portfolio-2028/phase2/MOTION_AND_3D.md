# DUPAMAN — Portfolio 2028 Phase II Motion & 3D Architecture

**Date:** 2026-12-10 · **Branch:** `design/portfolio-2028-phase2`

## 1. Living Atelier in Glass (`src/scripts/immersive-terrarium.ts`)

- **Rendering approach:** Custom real-time perspective-projected 3D engine on Canvas2D (DPR capped at `1.5`), loaded strictly on `/work/immersive/` with zero global bundle impact.
- **Authored scene hierarchy:**
  - Octagonal charcoal & antique-brass plinth with cast ground shadow and inlaid courtyard pathways.
  - Double-rail circular brass track with sleepers and a Clockwork Brass Viaduct Arch.
  - Five distinct buildings (_Glass Conservatory_, _Optical Foundry_, _Typography Pavilion_, _Archive House_, _AI Observatory_) with cupola/gable/stepped roofs and proximity-reactive glowing arched windows.
  - Sculpted cypress trees, warm courtyard lanterns, drifting golden dust motes, specular bell-jar glass dome, and an animated luminous brass tram with headlight cone.
- **Controls & fallbacks:** Bounded pointer orbit, `+ / −` zoom, keyboard arrows/`+`/`−`, 6 camera landmark presets (`Overview`, `Glass Conservatory`, `Optical Foundry`, `Typography Pavilion`, `Archive House`, `Follow Tram`), `Pause / Resume orbit`, `Reset camera`, live FPS/ms telemetry pill, `visibilitychange` auto-pause, `prefers-reduced-motion` static initial frame, and deterministic `pagehide` teardown.

## 2. Motion Exhibition & REVEAL Optical Refinements

- **Motion (`/work/motion/`):** Added `IntersectionObserver` scroll-snap synchronization (updating active card & `Item X of Y` counter on manual swipe without feedback loops), RTL-aware arrow keys, `Full composition` (`object-fit: contain`) toggle, and focus-managed native `<dialog>` lightbox.
- **REVEAL 2028 (`/work/reveal/`):** Preserved exact portrait registration and dirty-frame Canvas2D compositor; added experimental **Violet Glass** optical mode alongside Lens, Erase, Amber Glass, and Frosted Glass.
