# DUPAMAN — Portfolio 2028 Phase II Owner Actions & Release Reliability

**Date:** 2026-12-10 · **Branch:** `design/portfolio-2028-phase2`

## 1. Automated GitHub Actions vs Cloudflare Workers Builds

- **Cloudflare Workers Builds (Connected to GitHub `main`):** Verified working — automatically built and deployed Phase I commit `7218a4e` directly to `https://dupaman.com/` (confirmed live on 2026-12-10).
- **GitHub Actions `.github/workflows/deploy-cloudflare.yml`:** Historical run `48285299987` failed at the credential presence check (`CLOUDFLARE_API_TOKEN is not configured in the Production environment`). No secrets were printed, modified, or rotated.
- **Optional owner action to make the GitHub Actions deploy workflow green too:**
  1. Open `https://github.com/rafia22110/DUPAMAN-Digital-Product-Studio/settings/environments` → `Production`.
  2. Confirm `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` exist as secrets scoped to the `Production` environment (or disable `CLOUDFLARE_DEPLOY_ENABLED` if relying solely on Cloudflare Workers Builds).

## 2. Deferred Drive Candidates (Optional Future Slices)

- `מינ פיפא.zip` (`1ZP7-dxqLyNCl72OXyGfxG8GDJhYv-o3o`) — confirm branding/licensing before public placement.
- `אפ גמד זהב.zip` / `גמד זהב.html` (`17zJRkY-iPEmKl-9l5yMnLhcp4zsa7jsV`) — confirm whether to publish as a standalone Immersive Worlds exhibit.
- `בנק3.zip` / `בנק2.zip` — confirm preferred variant and dummy-data disclosure.

## 3. Release Approval & Rollback

- Phase II currently lives on `design/portfolio-2028-phase2` and has **not** been merged to `main` or deployed to `https://dupaman.com/`.
- Rollback after any future merge: Cloudflare Dashboard → Workers & Pages → `dupaman-digital-product-studio` → Deployments → Rollback, or targeted `git revert <sha>` on `main`.
