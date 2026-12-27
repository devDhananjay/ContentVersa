# ContentVerse — Performance & Bundle Report

- **Shared First Load JS:** `103 kB` (observed in `next build` output)
- **Tool Hub Route Bundles:**
  - `/tools/finance/[tool]`: `611 B` route JS (`467 kB` First Load)
  - `/tools/media/[tool]`: `2.45 kB` route JS (`409 kB` First Load)
  - `/tools/seo/[tool]`: `3.28 kB` route JS (`410 kB` First Load)
  - `/tools/social/[tool]`: `5.05 kB` route JS (`412 kB` First Load)
  - `/tools/developer/[tool]`: `9.26 kB` route JS (`416 kB` First Load)
- **Rendering Strategy:** All 500 new tool routes are prerendered via Next.js SSG (`generateStaticParams`) and run 100% client-side with zero network round-trips for calculations.
- **Note on Laboratory/Field Core Web Vitals:** Lighthouse/CrUX field scores are not fabricated here; local production server response across 508 routes completed in 15s (~29ms average per route).
