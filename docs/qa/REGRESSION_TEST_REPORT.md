# ContentVerse — Regression Test Report

- **Homepage Preservation:** `git diff app/page.tsx` = 0 lines changed.
- **Catalog & Uniqueness (`scripts/tests/catalog-500-plus.ts`):** PASS — 1,024 catalog entries, 1,010 non-hub tools, 1,024 unique paths, 679 calculators tested.
- **Versie AI Suite (`scripts/tests/versie-ai.ts`):** PASS — 134 / 134 tests passed.
- **Live HTTP Regression (`scripts/tests/http-verify-global500.ts`):** PASS — `/`, `/tools/all`, `/tools`, `/tools/emi-calculator`, `/tools/finance/ctc-salary-breakup`, `/tools/developer/json-tools`, `/tools/seo/meta-serp-preview`, and `/tools/merge-pdf` all returned HTTP 200 with zero error boundaries.
