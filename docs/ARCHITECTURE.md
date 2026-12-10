# ContentVerse — Target Product & Technical Architecture

> Grounded in existing Next.js 15 + PostgreSQL + Prisma 5 + Redis stack (`package.json`, `prisma/schema.prisma`, `next.config.ts`).

---

## 1. Architectural Principles

1. **Logical Modular Ecosystem, Single Application**: All 16 Verse modules (`ImageVerse`, `PDFVerse`, `FormVerse`, `DailyVerse`, `StudyVerse`, `BusinessVerse`, `MoneyVerse`, `DeveloperVerse`, `SocialVerse`, `TravelVerse`, `HealthVerse`, `TextVerse`, `MediaVerse`, `ContentVerse AI`, `GoldVerse`, `CineVerse`) live inside one Next.js App Router codebase sharing authentication, design tokens, navigation, analytics, and database.
2. **Browser-First Processing**: Prefer Canvas, Web Workers, WebAssembly (`pdf-lib`, `pdfjs-dist`, `tesseract.js`, `jszip`), Web Crypto, and IndexedDB/localStorage to keep server CPU and API costs near zero while protecting user file privacy.
3. **Preserve Existing URLs & Equity**: Keep all 40 `/tools/[slug]` and existing Verse routes (`/tools/docverse/*`, `/tools/finance/*`, `/goldverse/*`, etc.) active. Use permanent 301 redirects only if consolidating duplicate paths, never breaking indexed URLs.
4. **Centralized Typed Registry**: Replace fragmented arrays across `lib/tools/*.ts` with one canonical registry schema (`lib/tools/catalog.ts`) that drives Search, Category Hubs, Related Tools, Sitemaps, Analytics, Feature Flags, and PWA offline manifest eligibility.

---

## 2. Unified Tool Registry Architecture

### 2.1 Canonical Tool Record (`ToolCatalogEntry`)

```ts
export type ToolProcessingMode = "client" | "server" | "external-api" | "ai";

export interface ToolCatalogEntry {
  id: string;
  slug: string;
  path: string;                 // canonical URL path, e.g. /tools/docverse/compress-image
  verse: VerseModuleId;         // imageverse | pdfverse | formverse | dailyverse | ...
  category: DirectoryCategory;
  name: string;
  shortName: string;
  description: string;
  shortDescription: string;
  icon: string;                 // Lucide icon key
  keywords: string[];
  supportedLocales: ("en" | "hi")[];
  relatedIds: string[];
  seo: {
    title: string;
    description: string;
    canonicalPath: string;
    noindex?: boolean;
  };
  processing: ToolProcessingMode;
  offlineCapable: boolean;
  authRequired: boolean;
  premiumTier?: "free" | "freemium";
  adEligible: boolean;
  version: string;
  status: "active" | "beta" | "disabled" | "blocked";
  lastUpdated: string;
}
```

### 2.2 Consumers of the Registry
- **Universal Search (`⌘K` / `/search` / Homepage Hero)**: Instant client-side fuzzy match across `name`, `keywords`, `verse`, and `shortDescription`, tracking `search_performed` and `search_no_results`.
- **Standard Tool Shell (`VerseToolShell` / `ToolPageShell`)**: Breadcrumb, H1, primary tool above-the-fold, status/preview/reset/download, privacy notice, instructions, supported formats, FAQs, related tools, related articles, feedback widget, and policy-safe ad slots (never adjacent to Upload/Process/Download).
- **Dynamic Sitemaps**: `app/tools-sitemap.xml/route.ts` and `lib/data/sitemap-urls.ts` automatically include active, indexable entries and their `/hi` alternates.
- **Admin Control (`app/admin/tools-control/`)**: Toggle hubs/tools, inspect availability, and manage feature flags via `SiteSetting` (`platform.tools.flags`).

---

## 3. Client-Side vs Backend vs External API Matrix

| Tier | Execution Environment | Examples | Cost & Privacy Profile |
| --- | --- | --- | --- |
| **Tier 1: Pure Client-Side** | Browser (`Canvas`, `FileReader`, `Web Crypto`, `pdf-lib`, `PDF.js`, `JSZip`, `SheetJS/CSV`, `IndexedDB`) | Image compress/resize/crop/EXIF/palette, PDF merge/split/organize/watermark/PDF-to-JPG, JSON/Regex/JWT/Hash, GST/Invoice/Payout CSV, Notepad/To-Do/Habits/Pomodoro, Typing test, Kruti Dev↔Unicode | **₹0 marginal compute cost**, works offline (with SW), files never leave device |
| **Tier 2: Lightweight Server Route** | Next.js API + PostgreSQL / Redis | `pdf-text-extract` (`pdf-parse`), URL shortener, Exam Preset CRUD, User Workspace Cloud Sync (Notes/Tasks/Habits/Business Profiles), Tool Analytics Aggregation, Alerts Digest | Low VPS/RDS cost; strict auth, ownership checks, rate limits, magic-byte validation |
| **Tier 3: Isolated Heavy Worker (Deferred Phase 2/6)** | Sandboxed container / worker queue (no internet egress) | Office conversions (`LibreOffice` headless for DOCX/XLSX/PPTX ↔ PDF), `HTML to PDF` (headless Chromium), heavy video/audio transcoding | Higher CPU/RAM; requires queue, strict file limits, temp cleanup, and explicit approval |
| **Tier 4: Authorized External APIs** | Server proxy with Redis cache + circuit breaker + fallback | Gold (`5paisa` / `Yahoo` / `MetalpriceAPI`), HUID (`BIS`), Weather/AQI (`Open-Meteo`), Currency, Places (`Google Places`), AI (`Gemini`), Railways/Courier (only if authorized API provisioned) | API quota/key managed server-side; explicit freshness timestamps (`marketTime` vs `fetchedAt` vs `isIndicative`) |

---

## 4. Database Architecture (`prisma/schema.prisma`)

### 4.1 Reuse Existing Tables First
- `User`, `Session`, `Account`, `Profile` — Unified auth & roles (`GUEST`, `USER`, `VERIFIED_CREATOR`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`).
- `MoneyExpense`, `MoneyBudget`, `MoneyReminder` — All expense/bill/subscription reminder tools extend MoneyVerse tables (no duplicate finance tables).
- `SiteSetting` — Feature flags, active FY finance rules, exam presets (`docverse.exam.*`), alert subscriptions (`alerts.sub.*`), enquiries (`enquiry.*`), audit logs (`audit.log.*`).
- `Analytics`, `UserPageVisit`, `SiteVisitor` — Existing page analytics.

### 4.2 New Additive Models (Introduce Only As Phases Require Them)
- **Phase 1–2**: `ToolFavourite` (userId, toolSlug), `ToolUsageEvent` (toolSlug, eventType, durationMs, ok, deviceType, locale, createdAt — **zero user input/PII**), `ToolFeedback` (toolSlug, helpful, comment, createdAt).
- **Phase 3 (DailyVerse Sync)**: `UserNote`, `UserTask`, `UserHabit`, `UserHabitLog`, `TypingScore`.
- **Phase 4 (BusinessVerse Sync)**: `BusinessProfile`, `BusinessCustomer`, `BusinessProduct`, `BusinessInvoice` (with invoice items).
- **Phase 5 (SocialVerse)**: `ShortUrl` (shortCode, targetUrl, userId, safetyStatus, clicks, expiresAt) + `ShortUrlReport`.
- **Phase 6 (AI Governance)**: `AiUsageLedger` (userId/ipHash, mode, model, inputTokens, outputTokens, estimatedCostInr, createdAt).

---

## 5. AI Provider Abstraction Layer (`lib/ai/provider.ts` — Target)

1. **Single Gateway**: Route `/api/ai/chat`, `/api/ai/assist`, `/api/jobpilot/*`, `/api/moneyverse/*` through one abstraction supporting configurable provider/model chains, timeouts, retries, and structured JSON validation (`zod`).
2. **Cost & Abuse Controls**: Redis-backed sliding-window rate limits per IP + per authenticated user, daily token/request caps, and `AiUsageLedger` logging for Admin Cost & Usage dashboard.
3. **Prompt-Injection & Privacy Guardrails**: Wrap untrusted document/PDF/URL text in strict delimiter tags, forbid tool/system-prompt overrides, strip/reject unconsented sensitive uploads, and clearly disclose third-party AI processing before submission.

---

## 6. PWA & Offline Strategy

- Add a dedicated static/versioned `public/sw.js` (keeping `/firebase-messaging-sw.js` scoped or composed for push) caching static assets, fonts (self-hosted `Source_Serif_4` and `JetBrains_Mono` alongside `Satoshi`!), and offline-safe client tool bundles.
- Add `useNetworkStatus` banner + explicit offline capability badges (`Offline Ready` vs `Requires Internet`).
- **Strict Cache Exclusion**: Never cache `/api/moneyverse/*`, `/api/auth/*`, `/api/goldverse/huid/*`, `/api/jobpilot/*`, or `/dashboard/*` in shared SW caches.
