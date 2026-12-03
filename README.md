# DUPAMAN — The Digital Atelier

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

Astro 7 · strict TypeScript · GSAP + ScrollTrigger for progressive enhancement · Postgres · Resend-compatible transactional email · Vercel adapter · Playwright + axe · Node tests through tsx.

Lenis and Astro ClientRouter were intentionally removed. Native scrolling and full-page navigation keep lifecycle behavior predictable and reduce motion and focus defects.

## Requirements

- Node `22.23.4` or newer within Node 22 (see `.nvmrc`).
- npm with the committed `package-lock.json`.
- Postgres for enquiries, accounts, work orders and protected downloads.
- A verified transactional sender for production magic links and notifications.

## Local setup

```bash
cp .env.example .env
npm ci
npm run dev
```

For full functionality, create a Postgres database and run:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

Set these server-only variables in `.env` (never expose them through `PUBLIC_`):

| Variable             | Purpose                                                    |
| -------------------- | ---------------------------------------------------------- |
| `DATABASE_URL`       | Postgres connection string                                 |
| `RESEND_API_KEY`     | Transactional email API key                                |
| `ENQUIRY_TO_EMAIL`   | DUPAMAN destination for enquiries and work orders          |
| `ENQUIRY_FROM_EMAIL` | Verified sender identity                                   |
| `RATE_LIMIT_SALT`    | Long random salt for pseudonymised rate-limit keys         |
| `PUBLIC_SITE_URL`    | Public canonical origin, e.g. `https://dupaman.vercel.app` |

In development only, a magic-link response can include a debug link when email delivery is not configured. Production never returns a sign-in token in an API response.

## Commands

| Command                | Purpose                                                     |
| ---------------------- | ----------------------------------------------------------- |
| `npm run dev`          | Local development server                                    |
| `npm run check`        | Strict Astro and TypeScript diagnostics                     |
| `npm run test:unit`    | Validation, estimate and content-integrity tests            |
| `npm run test:e2e`     | Playwright interaction, keyboard, metadata and axe tests    |
| `npm run test:links`   | Internal route, asset and fragment integrity                |
| `npm run build`        | Production build with optimized images                      |
| `npm run build:node`   | Build a local Node production server for end-to-end testing |
| `npm run start:node`   | Run the local Node production server on port 4321           |
| `npm run docs:assets`  | Regenerate DOPAMINT counts and asset documentation          |
| `npm run format:check` | Formatting gate                                             |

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

The project uses the Vercel adapter with server output. Configure the environment variables above in Vercel, run `db/schema.sql` once against the production database, and deploy the current branch. `PUBLIC_SITE_URL` must be the final HTTPS origin so canonical, social, sitemap, robots and email-link URLs agree.

No analytics or advertising cookies are enabled. The only application cookie is the strictly necessary account session cookie.
