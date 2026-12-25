# ContentVerse — Complete Audit Report

**Audit Date:** 2026-12-24
**Production Domain:** https://contentverse.co.in
**Stack:** Next.js 15 (`App Router`, `output: "standalone"`), React 19, Prisma 5 + PostgreSQL, Redis (`ioredis`), Tailwind CSS

## 1. Existing Modules & Tool Inventory Summary
- **Unified Catalog (`lib/tools/catalog.ts`):** 227 entries (213 tool destinations + 14 hubs).
- **Legacy Registry (`lib/tools/registry.ts`):** 40 `/tools/[slug]` entries, now bridged to the unified catalog via `getAllToolRegistryEntries()`, `getUnifiedCatalogEntry()`, and `getToolCatalogSummary()`.
- **Core Verse Modules:** DocumentVerse (`/documentverse`, `/tools/docverse/*`), DailyVerse (`/dailyverse`), ExamVerse (`/examverse`), LanguageVerse (`/languageverse`, with `/bhashaverse` 301/308 redirect), SalaryVerse (`/salaryverse`), BusinessVerse (`/businessverse`), GameVerse (`/gameverse`), YojanaVerse (`/yojanaverse`), TravelVerse (`/travelverse`), CyberVerse (`/cyberverse`), GoldVerse (`/goldverse`), MoneyVerse (`/moneyverse`), CineVerse (`/cineverse`), ShaadiVerse (`/shaadiverse`).

## 2. Issue Classification & Resolution Status
- **P0 (Critical):**
  - No broken public routes observed on live HTTP checks (`/`, `/tools`, `/blogs`, `/news`, `/shaadiverse`, `/yojanaverse` → `200`).
  - Static asset permission issue from earlier rsync deploy (`0700` on EC2 root) resolved; deploy checklist updated to preserve `0755` / `0644`.
- **P1 (Major Usability, SEO, Workflow):**
  - **Resolved:** Unified registry bridge in `lib/tools/registry.ts`.
  - **Resolved:** Connected client-side file (IndexedDB) and calculator state (`sessionStorage`) workflow handoff (`lib/tools/workflow-handoff.ts`).
  - **Resolved:** Consistent `Try example`, `Reset`, `Copy result`, and local history `Clear` controls in `CalculatorWorkbench` and `ToolQuickActions`.
  - **Resolved (Expanded):** Added full Hindi workbench + guide + FAQ + self-canonical support for `emi-calculator`, `sip-calculator`, and `gst-calculator` (expanding `HINDI_LEGACY_TOOL_SLUGS` from 5 to 8 legacy tools).
  - **Pending:** 177 remaining Hindi tool URLs still point to English canonicals pending human Hindi review.
- **P2 (Automation & Lab Metrics):**
  - **Pending:** `playwright` and `lighthouse` are not installed in `package.json`, blocking automated multi-browser (`Chromium`/`Firefox`/`WebKit`) and lab Core Web Vitals runs in this environment.
