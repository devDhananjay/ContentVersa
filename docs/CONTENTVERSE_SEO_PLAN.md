# ContentVerse — Technical SEO & Organic Growth Plan

## 1. Existing SEO Infrastructure

- **Dynamic Sitemaps:** `app/sitemap.ts`, `app/sitemap-index.xml/route.ts`, `app/tools-sitemap.xml/route.ts`, `app/news-sitemap.xml/route.ts`.
- **Robots:** `app/robots.ts` allows `Mediapartners-Google`, `AdsBot-Google`, and public hubs while disallowing `/dashboard`, `/admin`, `/api`, `/auth/`, `/discover`, `/reels`, `/leaderboard` (plus `/hi/*` counterparts).
- **Localization:** `/hi/:path*` rewrite in `next.config.ts`, `x-cv-locale` header in `middleware.ts`, `buildHreflangAlternates()` in `lib/i18n/hreflang.ts`.
- **Structured Data:** `utilityToolJsonLd()` & `toolHubCollectionJsonLd()` in `lib/seo.ts`, `VerseToolShell` (`WebApplication`, `BreadcrumbList`, `FAQPage`).

## 2. Expansion SEO Rules

1. **Preserve All Existing URLs:** Keep all 40 `/tools/[slug]` and 145+ sub-hub URLs live with `200 OK`.
2. **New Top-Level Module Canonical Hubs:**
   - `/documentverse`, `/dailyverse`, `/examverse`, `/bhashaverse`, `/salaryverse`, `/businessverse`, `/gameverse`, `/yojanaverse`, `/travelverse`, `/cyberverse`
   - Each hub emits self-referencing canonicals, EN/HI `hreflang` alternates where localized, `CollectionPage` / `WebApplication` JSON-LD, breadcrumb structured data, and internal links to its tools.
3. **High-Intent Search Landing Pages (Only Distinct Functional Intents):**
   - Image compression presets (`10 KB`, `20 KB`, `30 KB`, `50 KB`, `100 KB`, `200 KB`, `500 KB`), passport photo, stamp photo, signature resizer, Aadhaar masking, PDF rotate/extract/remove/page-number/watermark/compress, English-to-Hindi transliteration, Kruti Dev ↔ Unicode, Hindi typing test, Aaj ka Panchang, CTC-to-in-hand, GST invoice generator, UPI QR generator.
4. **Anti-Thin-Content Guardrail:** Every indexed page must ship an immediately interactive tool workbench near the top, clear instructions, examples/methodology, FAQs, privacy note, and zero duplicate doorway templates.
5. **Sitemap Updates:** Update `app/tools-sitemap.xml/route.ts` and `lib/data/sitemap-urls.ts` in Phase 6 after verifying each new route renders cleanly and passes checks.
