# DUPAMAN — The Digital Atelier

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Developer: @rafia22110](https://img.shields.io/badge/developer-%40rafia22110-181717?logo=github&logoColor=white)](https://github.com/rafia22110)

DUPAMAN is Rafael Argenti’s independent digital product studio: expressive websites, applied AI systems, product design, identity and campaign worlds. The site is built as a production Astro application rather than a static visual mockup.

## Product scope

- Editorial, responsive portfolio with accessible navigation, project filters and reduced-motion support.
- Original case studies for DOPAMINT, Sukkah Geometry and Babka Bakery.
- No third-party homepage iframes. External projects open as deliberate, labelled destinations.
- Server-backed enquiry delivery with validation, rate limiting, persistence and optional email notification.
- Passwordless client accounts with hashed, single-use magic links and secure HttpOnly sessions.
- Authenticated template downloads with download-event records.
- Backend-backed work orders with a unique reference and a transparent indicative planning range.
- Shared SEO head, canonical URLs, Open Graph metadata, sitemap, robots and branded 404.

## Stack

Astro 7 · strict TypeScript · GSAP + ScrollTrigger for progressive enhancement · MotherDuck or Postgres · Resend-compatible transactional email · Cloudflare Workers with Static Assets · Playwright + axe · Node tests through tsx.

Lenis and Astro ClientRouter were intentionally removed. Native scrolling and full-page navigation keep lifecycle behavior predictable and reduce motion and focus defects.

## Requirements

- Node `22.23.4` or newer within Node 22 (see `.nvmrc`).
- npm with the committed `package-lock.json`.
- MotherDuck or Postgres for enquiries, accounts, work orders and protected downloads.
- A verified transactional sender for production magic links and notifications.

## Local setup

```bash
cp .env.example .env
npm ci
npm run dev
```

For full functionality, configure one database provider. MotherDuck uses the supplied `duckdb:///md:דופמין` URI plus a server-only access token:

```bash
DATABASE_URL=duckdb:///md:דופמין
MOTHERDUCK_TOKEN=your-token
```

The app also accepts a plain `md:דופמין` value or `MOTHERDUCK_DATABASE=דופמין`. It connects through MotherDuck's Postgres wire endpoint, which works from Cloudflare Workers and does not require a native DuckDB extension. The regional endpoint is derived from the token's `mdRegion` claim; set `MOTHERDUCK_HOST` only when an explicit override is needed. Schema setup is idempotent and runs once per server instance by default; use `npm run db:init` for an explicit migration or set `DB_AUTO_MIGRATE=false` to disable automatic setup.

For PostgreSQL instead, set `DATABASE_URL=postgresql://...` and run `npm run db:init` (or `psql "$DATABASE_URL" -f db/schema.sql`).

Set these server-only variables in `.env` (never expose them through `PUBLIC_`):

| Variable              | Purpose                                                       |
| --------------------- | ------------------------------------------------------------- |
| `DATABASE_URL`        | `duckdb:///md:דופמין` for MotherDuck, or a Postgres URL       |
| `MOTHERDUCK_TOKEN`    | MotherDuck access token; required when MotherDuck is selected |
| `MOTHERDUCK_DATABASE` | Optional database name override; defaults to `דופמין`         |
| `MOTHERDUCK_HOST`     | Optional Postgres endpoint host                               |
| `DB_AUTO_MIGRATE`     | `false` disables first-request idempotent schema setup        |
| `RESEND_API_KEY`      | Transactional email API key                                   |
| `ENQUIRY_TO_EMAIL`    | DUPAMAN destination for enquiries and work orders             |
| `ENQUIRY_FROM_EMAIL`  | Verified sender identity                                      |
| `RATE_LIMIT_SALT`     | Long random salt; optional with MotherDuck, which derives one |
| `PUBLIC_SITE_URL`     | Public canonical origin, e.g. `https://dupaman.com`           |

In development only, a magic-link response can include a debug link when email delivery is not configured. Production never returns a sign-in token in an API response.

## Commands

| Command                      | Purpose                                                     |
| ---------------------------- | ----------------------------------------------------------- |
| `npm run dev`                | Local development server                                    |
| `npm run check`              | Strict Astro and TypeScript diagnostics                     |
| `npm run test:unit`          | Validation, estimate and content-integrity tests            |
| `npm run test:e2e`           | Playwright interaction, keyboard, metadata and axe tests    |
| `npm run test:links`         | Internal route, asset and fragment integrity                |
| `npm run build`              | Production build with the Cloudflare adapter                |
| `npm run preview:cloudflare` | Build and preview in Cloudflare's workerd runtime           |
| `npm run deploy`             | Build and deploy to Cloudflare Workers                      |
| `npm run cf:types`           | Generate binding types from the Wrangler configuration      |
| `npm run build:node`         | Build a local Node production server for end-to-end testing |
| `npm run start:node`         | Run the local Node production server on port 4321           |
| `npm run docs:assets`        | Regenerate DOPAMINT counts and asset documentation          |
| `npm run db:init`            | Apply the idempotent schema to the configured database      |
| `npm run format:check`       | Formatting gate                                             |

`npm test` runs unit and browser suites. CI installs Chromium before the browser suite.

## Quality gates

The GitHub Actions workflow installs with `npm ci`, verifies generated asset documentation, runs strict checks and unit tests, builds production, exercises Chromium interaction/accessibility tests, and crawls internal links. A successful transpile alone is not treated as a quality gate.

Before deploying:

```bash
npm ci
npm run docs:assets
npm run check
npm run test:unit
npm run build
npm run test:e2e
npm run test:links
```

For link checking, run `npm run build:node` and `npm run start:node`, then run `npm run test:links` against `http://127.0.0.1:4321`. Set `BASE_URL` to target another origin. Add `-- --external` only for an intentional third-party availability check.

## Asset provenance

`src/data/dopamint.ts` is the single source for categories, filters, counts, public state and provenance. Only original, rights-cleared visuals are imported by the public gallery. Twenty-four supplied reference images remain in the repository for research continuity but are not emitted into the public site until their creators and reuse permissions are documented.

See `docs/projects/dopamint/asset-index.md` for generated counts and the complete inventory.

## Deployment

The production target is **Cloudflare Workers with Static Assets**. `wrangler.jsonc` defines the existing `dupaman-digital-product-studio` Worker, the Astro server entrypoint, the `ASSETS` binding, observability, the `dupaman.com` production custom domain, and non-secret runtime variables. `public/_headers` protects static assets and `src/middleware.ts` applies the same baseline security headers to server-rendered pages and API responses.

Cloudflare Workers Builds is connected to this repository: pull requests receive preview deployments and `main` deploys to production. The production Worker is also reachable at `https://dupaman-digital-product-studio.rafiargsnti221169.workers.dev`.

For a manual deployment from an authenticated workstation:

```bash
npm ci
npm run deploy
```

Before the first production deployment, set the runtime secrets on the Worker in Cloudflare (**Workers & Pages → dupaman-digital-product-studio → Settings → Variables and Secrets**). These names are intentionally not committed:

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put MOTHERDUCK_TOKEN
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put ENQUIRY_FROM_EMAIL
# Optional when MotherDuck should not derive the rate-limit salt:
npx wrangler secret put RATE_LIMIT_SALT
```

`DATABASE_URL` and `MOTHERDUCK_TOKEN` are separate values. Use `DATABASE_URL=duckdb:///md:דופמין` with the Read/Write MotherDuck token. `MOTHERDUCK_DATABASE=דופמין`, `ENQUIRY_TO_EMAIL`, and `PUBLIC_SITE_URL=https://dupaman.com` are already declared in `wrangler.jsonc`. `DB_AUTO_MIGRATE=false` can be added after an explicit migration. For PostgreSQL, run `npm run db:init` or apply `db/schema.sql` once, then store its connection string in `DATABASE_URL`.

`ENQUIRY_FROM_EMAIL` must use a domain whose DNS is authenticated in Resend. Until `dupaman.com` has the required Resend DNS records, a testing sender such as `onboarding@resend.dev` only supports delivery to the Resend account owner; it is not a production sender. Production email-link URLs use the canonical `PUBLIC_SITE_URL`.

The GitHub Actions `Deploy to Cloudflare Workers` workflow is available for token-based deployments. Set repository or `Production` environment secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; optionally set `CLOUDFLARE_DEPLOY_ENABLED=true` and `PUBLIC_SITE_URL` repository variables. Manual workflow runs fail loudly when credentials are missing. Runtime secrets may instead be stored in that same GitHub environment; the workflow uploads any supplied values to the Worker without printing them, while leaving dashboard-managed values untouched when they are absent.

No analytics or advertising cookies are enabled. The only application cookie is the strictly necessary account session cookie.

## License and attribution

Copyright 2026 Rafael Argenti.

This repository is licensed under the [Apache License 2.0](LICENSE). Developed by [Rafael Argenti (@rafia22110)](https://github.com/rafia22110).
