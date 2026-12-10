# ContentVerse — Master Expansion Roadmap & Phase 1 Plan

> Strategy: Incremental, verified, independently testable batches. No phase advances until TypeScript, lint, functional QA, security review, and production build checks pass.

---

## 1. Estimated Infrastructure Cost & Implementation Complexity

| Component | Target Runtime | Est. Marginal Cost (INR/mo at ~100k–500k PV) | Complexity |
| --- | --- | --- | --- |
| **Client-Side Tools (Image, Dev, Text, Calculators, Daily, PDF.js/pdf-lib)** | User browser | **₹0** (static JS/CDN bandwidth only) | Low–Medium |
| **Core Next.js + PostgreSQL + Redis** | Existing VPS/EC2 + RDS + Redis | **₹0 incremental** up to current capacity | Low |
| **Local Font Self-Hosting & PWA SW** | Static assets on server/CDN | **₹0** (also fixes offline build failure) | Low |
| **Isolated Office/HTML-to-PDF/Video Worker** | Separate sandboxed Docker worker | **₹1,500–₹4,500/mo** extra VPS/container if needed | High (Deferred) |
| **Gemini AI Utilities** | Server proxy with strict quotas | Controlled by daily user/IP cap + `AiUsageLedger` | Medium |
| **Authorized Travel/Railway/Courier APIs** | Paid third-party APIs | Requires business approval before activation | Blocked until approved |

---

## 2. Prioritized Feature Matrix

| Priority | Domain | Batch / Deliverable | Processing | Complexity |
| --- | --- | --- | --- | --- |
| **P0 (Critical)** | Security & Build | Fix `DEMO_MODE` fail-open, require `JWT_SECRET` in prod, lock `/api/upload` (auth, magic bytes, remove SVG inline risk), rate-limit `/api/ai/chat`, add CSP/HSTS, self-host Google Fonts (`Source_Serif_4`, `JetBrains_Mono`) | Server / Config | Low–Medium |
| **P0 (Foundation)** | Core Architecture | Unified `ToolCatalogEntry` registry (`lib/tools/catalog.ts`), standardized `ToolPageShell` feedback/error/reset states, `tool_failed` & `search_no_results` analytics | Shared | Medium |
| **P1 (Phase 1)** | ImageVerse | Upgrade `compress-image` + ZIP batch export (`jszip`), dedicated SEO routes (`/tools/image-compressor`, `compress-image-to-20kb`, `50kb`, `jpg-to-png`, `png-to-jpg`, `jpg-to-webp`, `webp-to-jpg`), `4x6` passport sheet, EXIF viewer/remover, Pixelate, Color Picker/Palette, Grayscale, Aspect Ratio, DPI converter | Client | Medium |
| **P1 (Phase 1)** | Daily / Social / Home | **Utility-first Homepage redesign** (preserve editorial/hubs + universal search + Popular/Recent/Favourites), MobileNav (`Home \| Tools \| AI \| Money \| Profile`), `Online Notepad`, `Smart Calculator`, `WhatsApp Direct Chat / Link / QR / Formatter` | Client | Medium |
| **P2 (Phase 2)** | PDFVerse & FormVerse | `PDF to JPG` / `JPG to PDF` (`pdfjs-dist`), `Text to PDF`, `PDF Metadata Viewer/Editor`, `Fill PDF Forms`, `Compare Two PDFs`, **True Raster PDF Redaction**, **Admin Exam Preset Desk form fields**, SSC/IBPS/SBI/RRB/NEET verified presets (only after official notice check), `Handwritten Declaration` & `Thumb Impression` resizers, Job detail page integration | Client (+ Server text extract) | Medium–High |
| **P3 (Phase 3)** | DailyVerse & StudyVerse | `Daily To-Do`, `Daily/Weekly/Monthly Planner`, `Habit Tracker` (timestamp-safe timers, guest `localStorage` + optional DB sync), **Hindi Typing Speed Test** + 15/30/60/120s modes + progress history, `Hindi Voice Typing`, `Kruti Dev ↔ Unicode`, `Daily GK/Current Affairs` with verified sources, MoneyVerse quick-expense bridge | Client + Optional DB | Medium |
| **P4 (Phase 4)** | BusinessVerse & DeveloperVerse | Business Profile + Saved Customers/Products + Invoice History (guest + DB sync), `Salary Slip` & `Rent Receipt` generators, `Cheque Formatter`, `Digital Khata`, `Spreadsheet/CSV Cleaner & Merger`, Unbundle Dev tools (`JSON Diff`, `File Checksum`, `Sandboxed HTML Playground`, `MD5`, `MIME`) | Client + Optional DB | Medium |
| **P5 (Phase 5)** | StudyVerse, SocialVerse, TextVerse | `Flashcards` standalone, `Daily Vocabulary`, `Fraction/Average/Ratio`, `URL Shortener` (with safe-URL/phishing guard & abuse report), `Link-in-Bio`, `QR Scanner`, `Caption/Hashtag/Title Builders`, `Leave/Formal/Hindi Letter Generators` | Client + Server (Shortener) | Medium |
| **P6 (Phase 6)** | TravelVerse, HealthVerse, MediaVerse, AI | Open-Meteo `AQI Checker`, `Sunrise/Sunset`, `Bank Holidays`, Official Metro/Rail deep-links (or authorized APIs), `Water/Weight/Sleep/Meal Wellness Trackers` (strict privacy + delete), `SRT ↔ VTT`, `Video Thumbnail Extractor`, `AI Provider Abstraction + Quota Ledger` | Client + Server + APIs | Medium–High |
| **P7 (Phase 7)** | PWA, Perf, Admin & Monetization | Offline Service Worker + update prompt, Admin Product Intelligence dashboard (real DAU/MAU, tool completion/failure, zero-result searches, AI cost), CWV optimization, AdSense policy audit | Infra + Client | Medium |

---

## 3. Detailed Phase Breakdown

- **Phase 0 — Audit & Foundation (Current Gate)**: Repository audit, 8 planning docs (`docs/*.md`), security baseline review, Phase 1 approval.
- **Phase 1 — Security Hardening, Registry & High-Demand Utility Launch**:
  - *Batch 1A (Security & Build)*: Harden `DEMO_MODE`, `JWT_SECRET`, `/api/upload`, `/api/ai/chat`, Redis rate limiting, security headers, and self-host fonts so `npm run build` succeeds offline.
  - *Batch 1B (Unified Registry & Homepage/Nav)*: Introduce `lib/tools/catalog.ts` wrapping all 153+ tools without breaking URLs; add utility-first hero + universal search + Recent/Favourite/Popular strips on `/` and update `MobileNav`.
  - *Batch 1C (ImageVerse Expansion)*: Add `jszip` batch download, EXIF viewer/remover, Pixelate, Image Color Picker & Palette Extractor, Grayscale, Aspect Ratio Calculator, `4×6` Passport sheet, and high-intent canonical/preset routes (`image-compressor`, `compress-image-to-20kb`, `compress-image-to-50kb`, `jpg-to-png`, `png-to-jpg`, `jpg-to-webp`, `webp-to-jpg`, `svg-to-png`).
  - *Batch 1D (High-Demand Daily & WhatsApp Tools)*: Ship `Online Notepad` (auto-save, export/import, dark mode), `Smart Calculator`, and `WhatsApp Direct Chat / Link / QR / Formatter`.
- **Phase 2 — PDFVerse & FormVerse Expansion**: `pdfjs-dist` client PDF rendering (`PDF to JPG`, `PDF Metadata`, `Compare PDFs`, `Fill Forms`, true raster redaction), `Tesseract.js` evaluation for client OCR, Admin Exam Preset form upgrade, verified FormVerse tools.
- **Phase 3 — Daily Retention & StudyVerse**: Planners, Habits, Timestamp-safe Timers, Hindi/English Typing Test, Kruti Dev ↔ Unicode, MoneyVerse income/category/duplicate detection & guest-to-account sync.
- **Phase 4 — BusinessVerse & DeveloperVerse**: Business profiles/khata/salary slips/rent receipts, decimal-safe arithmetic audit, spreadsheet utilities, standalone Dev routes & sandboxed HTML playground.
- **Phase 5 — SocialVerse, Education & Language**: URL shortener (with phishing guard), QR scanner, Link-in-bio, vocabulary/flashcards, Hindi voice typing & letter generators.
- **Phase 6 — TravelVerse, HealthVerse, MediaVerse & AI Governance**: Wellness trackers, AQI/Sunrise, SRT/VTT/Thumbnails, centralized AI gateway & cost ledger, optional isolated worker evaluation for Office/Video if approved.
- **Phase 7 — PWA, Performance, Admin Intelligence & Monetization**: Offline SW, CWV audit on low-end Android throttling, real server-side analytics dashboard, AdSense placement audit.
