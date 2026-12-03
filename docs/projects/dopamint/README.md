# DOPAMINT — original concept case study

Public route: `/projects/dopamint/`. Metadata source: `src/data/dopamint.ts`.

## Current state

- 9 original AI-assisted concept visualizations with human art direction.
- Responsive WebP derivatives generated at build time with explicit dimensions and descriptive alternatives.
- Category filters and counts derived from the same metadata as the gallery.
- Accessible dialog with keyboard navigation, focus restoration, provenance and reduced-motion support.
- 24 legacy research references are deliberately excluded from the public build until creator and reuse rights are documented.

## Files

- `src/data/dopamint.ts` — categories, titles, alternatives, publication state and provenance.
- `src/pages/projects/dopamint.astro` — optimized gallery and accessible lightbox.
- `src/styles/dopamint.css` — case-study presentation.
- `src/assets/dopamint/originals/` — public original visualizations.
- `src/assets/dopamint/gallery/` — internal, unpublished research references.
- `docs/projects/dopamint/asset-index.md` — generated counts and complete inventory.

## Update workflow

1. Add or revise the item in `src/data/dopamint.ts`.
2. Record source, creator and rights before setting `published: true`.
3. Put original work in `src/assets/dopamint/originals/`; never relabel a research reference as original.
4. Run `npm run docs:assets`, `npm run check`, `npm run test` and `npm run build`.
