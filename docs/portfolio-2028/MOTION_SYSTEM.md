# DUPAMAN — Portfolio 2028 Motion & Interaction System

**Date:** 2026-12-09 · **Branch:** `design/portfolio-2028-upgrade`

## Timing & Easing Tokens (`src/styles/global.css`)

- `--ease-soft`: `cubic-bezier(0.22, 1, 0.36, 1)` (decelerating editorial settle)
- `--dur-micro`: `200ms` (link arrow shift `4px` / `-4px` in RTL, button state, focus rings)
- `--dur-hover`: `340ms` (gate interior light, glass sheen, spotlight response)
- `--dur-reveal`: `720ms` (section scroll-in reveal via one-shot `IntersectionObserver`)
- Cross-document page transitions: native `@view-transition { navigation: auto; }` (zero conflicting SPA router, full graceful fallback).

## Six Distinct Gate Personalities (`src/components/GalleryGates.astro`)

| Gate                     | Rest State                                        | Hover / Focus / Pointer                                         | Reduced Motion / Touch Fallback                               |
| ------------------------ | ------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------- |
| `01` Digital Experiences | Illuminated stained-glass atelier behind arch     | ±5° 2.5D perspective tilt + champagne glass sheen sweep         | Static framed atelier, instant focus highlight                |
| `02` AI Products         | Maestro UI plate in graphite-violet veil          | Ultraviolet optical scan band glides vertically                 | Static crisp UI plate                                         |
| `03` Brand Worlds        | DOPAMINT reserve packaging in warm shadow         | Local organic amber spotlight tracks pointer + subtle lift      | Static warm-lit product                                       |
| `04` Motion & Visual Art | Closed obsidian glass-bound book                  | Cross-dissolve to open silver-filigree spread + iridescent glow | Instant state change, no continuous animation                 |
| `05` Immersive Worlds    | Layered emerald/copper diorama towers + rail      | Multi-plane foreground/background parallax + beacon glide       | Static layered diorama                                        |
| `06` Experimental Lab    | REVEAL charcoal matte portrait + subtle eye glint | Local feathered pigment aperture reveals full-color plate       | Touch shows default eye aperture; full lab on `/work/reveal/` |

## Optical & 3D Lab Budgets

- **REVEAL 2028 (`/work/reveal/`):** Dirty-flag `requestAnimationFrame` only while pointer/keyboard changes occur; cached bounding rect; coalesced pointer interpolation; DPR capped (`<= 2`); `touch-action: pan-y` by default so mobile scroll is never trapped; explicit `Touch draw mode` toggle; full `<img>` fallback on error or no-JS.
- **Glass Terrarium (`/work/immersive/`):** Loaded exclusively on `/work/immersive/`; pauses automatically on `visibilitychange` (tab hidden) and under `prefers-reduced-motion: reduce`; deterministic `pagehide` teardown.
