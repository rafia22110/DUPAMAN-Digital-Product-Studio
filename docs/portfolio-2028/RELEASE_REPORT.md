# DUPAMAN — Portfolio 2028 Release Report

**Date:** 2026-12-09 (Verified Live: 2026-12-09 12:04 Israel Time)
**Repository:** `https://github.com/rafia22110/DUPAMAN-Digital-Product-Studio`
**Base `main` SHA:** `94a929e5dd19f6c2433b0a4ec43658f38f64b4f7`
**Released `main` SHA:** `9c3445cab1b40d5a78ac65895db16de9127969a8` (plus follow-up eager-image & report update)
**Production Domain:** `https://dupaman.com/` (Cloudflare Workers — **DEPLOYED & VERIFIED LIVE**)

## 1. Release Matrix

| Feature / Milestone                                                       | Planned | Implemented Locally | Tested Locally | Pushed | Merged | Deployed | Verified Live |
| ------------------------------------------------------------------------- | :-----: | :-----------------: | :------------: | :----: | :----: | :------: | :-----------: |
| P0: Prettier CI fix, header contrast, Yam pills, E2E test fix             |   Yes   |   Yes (`3323075`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |
| P1A: REVEAL 2028 Canvas2D Optical Lab (`/work/reveal/`)                   |   Yes   |   Yes (`6ad1768`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |
| P1B: Six Distinct Gates + Curated Collections (`GalleryGates.astro`)      |   Yes   |   Yes (`6ad1768`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |
| P1B: Maestro AI Case Study + Agent Games Disclaimer (`/work/maestro/`)    |   Yes   |   Yes (`6ad1768`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |
| P1B: Motion & Visual Art Exhibition (`/work/motion/`)                     |   Yes   |   Yes (`6ad1768`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |
| P1D: Glass Terrarium 3D Studio Experiment (`/work/immersive/`)            |   Yes   |   Yes (`6ad1768`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |
| P1C: Bilingual EN/HE RTL Toggle, View Transitions & Motion Grammar        |   Yes   |   Yes (`e97ff46`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |
| P2: Audit, Cleanup Inventory, Asset Map, Motion System, QA & Release Docs |   Yes   |   Yes (`9c3445c`)   |      Yes       |  Yes   |  Yes   |   Yes    |      Yes      |

## 2. Live Production Verification Evidence (`https://dupaman.com/`)

- Verified live via fresh Playwright Chromium session against `https://dupaman.com/`:
  - `/` → HTTP `200`, 6 distinct gates active, EN/HE RTL toggle switches `<html lang="he" dir="rtl">` cleanly, mobile 390×844 `scrollWidth === clientWidth` (`390 === 390`).
  - `/work/reveal/` → HTTP `200`, Canvas2D Erase stroke verified live over aligned portrait plates with 0 first-party failed requests.
  - `/work/maestro/` → HTTP `200`, competition disclaimer and on-demand video live.
  - `/work/motion/` → HTTP `200`, curated exhibition live.
  - `/work/immersive/` → HTTP `200`, 3D Glass Terrarium studio experiment live.
  - First-party failed requests (4xx/5xx): `0`.

## 3. Rollback Procedure

- If any regression is later discovered on `https://dupaman.com/`:
  - **Immediate runtime rollback:** Roll back to the previous healthy Worker version in Cloudflare Dashboard → Workers & Pages → `dupaman-digital-product-studio` → Deployments → Rollback.
  - **Git rollback:** Run a targeted `git revert <commit-sha>` on `main` (never `git reset --hard`, never force-push, never alter DNS or delete secrets).
