# DUPAMAN — A New Digital Product Studio

A new bilingual Astro portfolio for Rafael Argenti, designed from scratch with an Art Nouveau-inspired visual language: architectural arches, botanical flourishes, warm gold, deep midnight blue and luminous cyan/violet accents.

## Stack
- Astro 5, static output
- No database connection, API routes, legacy server, PocketBase, secrets or external runtime
- Browser-only project filters and Hebrew / English language toggle
- Project intake form prepares a local brief for copying; it does not transmit or store personal data
- Member access and protected downloads are intentionally inactive until secure authentication and object storage are selected and configured

## Development
```bash
npm install
npm run dev
npm run build
```

## Before enabling member accounts
Select an authentication/storage provider, configure email verification, redirect URLs, file permissions, row-level policies, privacy/consent language, rate limiting and test a complete registration-to-download flow.