# ContentVerse — Centralized Tool Registry Reference

> Canonical source of truth in code: [`lib/tools/catalog.ts`](file:///Users/meondev/Desktop/ContentVerse/lib/tools/catalog.ts) and [`lib/tools/directory.ts`](file:///Users/meondev/Desktop/ContentVerse/lib/tools/directory.ts).

## Current Verified Counts (Post-Phase 6 Expansion)

| Source File | Base Route | Registered Count |
| --- | --- | --- |
| `lib/tools/registry.ts` | `/tools/[slug]` | 40 |
| `lib/tools/docverse.ts` | `/tools/docverse/[tool]` | 51 |
| `lib/tools/textverse.ts` | `/tools/text/[tool]` | 9 |
| `lib/tools/finance-tools.ts` | `/tools/finance/[tool]` | 36 |
| `lib/tools/business-tools.ts` | `/tools/business/[tool]` | 23 |
| `lib/tools/education-tools.ts` | `/tools/education/[tool]` | 8 |
| `lib/tools/job-tools.ts` | `/jobs/tools/[tool]` | 4 |
| `lib/tools/india-tools.ts` | `/tools/india/[tool]` | 9 |
| `lib/tools/developer-tools.ts` | `/tools/developer/[tool]` | 8 |
| `lib/tools/seo-tools.ts` | `/tools/seo/[tool]` | 5 |
| `lib/tools/lifestyle-tools.ts` | `/tools/lifestyle/[tool]` | 10 |
| `lib/tools/gold-tools.ts` | `/goldverse/calculators/[tool]` | 4 |
| `lib/tools/social-tools.ts` | `/tools/social/[tool]` | 3 |
| `lib/tools/media-tools.ts` | `/tools/media/[tool]` | 3 |
| **Unique Tool URLs Verified (`expansion-all-verify.cjs`)** | — | **208** |
| **Standalone Module Hubs in `catalog.ts`** | `/documentverse`, `/dailyverse`, `/examverse`, `/bhashaverse`, `/salaryverse`, `/businessverse`, `/gameverse`, `/yojanaverse`, `/travelverse`, `/cyberverse`, `/ai`, `/moneyverse`, `/goldverse`, `/huid-verification` | **14** |

- Hindi & Hinglish search aliases (`hindiAliases` + `HINDI_USECASE_ALIASES` in `components/tools/tools-hub-grid.tsx`) support queries such as `photo chota karna`, `photo 20 kb`, `salary kitni milegi`, `aaj ki tithi`, `hindi mein typing`, `sarkari form photo`, `pdf size kam karna`, and `gst bill banana`.
