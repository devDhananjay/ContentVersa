# ContentVerse — Master Implementation Plan

> **Rule #1 (Non-Negotiable):** Preserve `app/page.tsx`, `components/home/*`, `components/site/*`, `app/layout.tsx`, and `app/globals.css` visually intact. Zero homepage additions, removals, or layout edits.

---

## 1. Proposed Route Architecture (Additive, Preserves All Existing URLs)

| New Dedicated Route | Purpose | Reused Existing Infrastructure |
| --- | --- | --- |
| `/documentverse` | Comprehensive Image, PDF, Passport & Smart Exam Document hub | `/tools/docverse/*`, `/tools/{merge,split,compress,images-to}-pdf`, `pdf-lib`, `exam-preset-store.ts` |
| `/dailyverse` | Daily Indian information dashboard (Panchang, Holidays, Rates, Weather, AQI, Cricket, GK, News) | `gold-price.ts`, `silver-price.ts`, `fuel-price.ts`, `india-holidays.ts`, `sports/data.ts`, `quizzes/daily.ts`, `live-news.ts` |
| `/examverse` | Student & Competitive Exam platform (calculators, typing practice, mock tests, trackers) | `/tools/education/*`, `/jobs/tools/*`, `/jobs`, `/results`, `exam-preset-store.ts` |
| `/bhashaverse` | Indian Language & Hindi utility platform + extensible regional language registry | `/tools/text/*`, `/tools/english-hindi-translator`, `word-counter`, `indian-number-words` |
| `/salaryverse` | Indian Salary, Tax, HR Calculators & Job Offer Comparison | `/tools/finance/*`, `/tools/salary-tax-calculator`, `/tools/take-home-calculator`, `/tools/epf-calculator`, `finance-rules.ts` |
| `/businessverse` | MSME, Shopkeeper, GST Invoicing & Digital Dukaan workspace | `/tools/business/*` (`invoice-generator`, `upi-qr-generator`, `seller-payout-check`, `business-office-tools`) |
| `/gameverse` | Free daily games, word puzzles, Sudoku, 2048 & India quizzes | `quizzes/daily.ts`, `lucide-react`, client-side storage |
| `/yojanaverse` | Central & State Government Scheme Finder & Eligibility Guidance | `/guides/schemes`, verified `.gov.in`/`.nic.in` source schemas |
| `/travelverse` | Indian Travel, Fuel/EV, Railway Reference, Metro, RTO & Trip Planner | `/tools/{pnr-status,train-running-status,fuel-price,rto-finder,vehicle-plate-decoder}`, `/tools/india/mileage-travel-expense` |
| `/cyberverse` | Local-only Password Strength, Scam/URL/SMS/Job Risk, QR Preview, Email Header & Privacy | `redact-image`, `image-exif-metadata`, `password-generator` |

---

## 2. Database & API Strategy

- **No destructive migrations:** Keep all 61 existing Prisma models untouched.
- **Persistence:** Reuse `SiteSetting` JSON store (`lib/admin/expansion-store.ts`) for versioned rules, admin-managed presets, daily content overrides, schemes, holiday/festival calendars, quiz banks, and SEO metadata; use `localStorage` / IndexedDB for guest tools (Digital Dukaan, GameVerse streaks, DailyVerse favorites, ExamVerse bookmarks, YojanaVerse saved schemes) with optional authenticated user sync APIs (`/api/user/workspace` or module-scoped routes backed by `SiteSetting` or additive Prisma tables if explicitly approved).
- **Required APIs (New / Extended):**
  - `GET /api/dailyverse/snapshot` — Aggregates cached Gold/Silver, Fuel, Weather/AQI, Cricket, News, Panchang, Holidays with `fetchedAt`, `stale`, and source attribution.
  - `GET /api/cyberverse/url-check` (optional lightweight header/DNS check) or strictly client-side heuristic + SSRF-safe server check blocking RFC1918/loopback/link-local IPs.
  - `GET/POST /api/user/workspace` (authenticated sync for saved schemes, Digital Dukaan guest-to-account backup, quiz/typing personal bests — using `SiteSetting` per-user key `user.workspace.<userId>` to avoid schema migration risk).

---

## 3. Dependencies & Estimated Infrastructure Costs

- **New Dependencies Evaluated:**
  - `pdfjs-dist` (MIT/Apache-2.0) — Required for genuine client-side `PDF to JPG` and raster PDF compression without server uploads. Will verify bundle/worker compatibility with Next.js 15 before adding, or use pure-browser Canvas/worker approach.
  - Zero paid external APIs added without explicit approval.
- **Estimated Marginal Infrastructure Cost:** `₹0/month` incremental compute for client-side DocumentVerse, BhashaVerse, SalaryVerse, BusinessVerse, GameVerse, CyberVerse, and mathematical Panchang/Namaz calculations. Standard CDN/VPS bandwidth only.

---

## 4. Security & Privacy Controls

- Local browser processing for images, PDFs, password strength checks, Aadhaar masking, email header parsing, and QR scanning.
- Strict SSRF IP/scheme filtering on any URL inspection or shortener endpoint.
- Zero sensitive PII (Aadhaar, bank statements, passwords, health logs, raw document text) sent to GA4 or `/api/analytics/tool-event`.
- Rate limiting and prompt-injection delimiters preserved on all AI routes.

---

## 5. Phased Execution Priority

- **Phase 0:** Audit, Homepage Baseline Checksums, 9 Documentation Files (`docs/CONTENTVERSE_*.md`).
- **Phase 1:** `/documentverse` hub + missing image/passport/Aadhaar/signature/PDF tools + verified exam catalog upgrades; `/bhashaverse` hub + transliteration, virtual keyboard, Hindi counters/formatters/letters + regional language framework.
- **Phase 2:** `/dailyverse` dashboard (Panchang, Tithi, Rahu Kaal, Hindu/Vrat/Holiday calendars, Namaz, Suvichar, Itihas, GK, News, Rates, Weather/AQI, Cricket).
- **Phase 3:** `/examverse` (calculators, multi-mode Hindi/English typing practice, mock tests, trackers) & `/salaryverse` (FY-versioned Old/New tax, FnF, EPS, Salary Slip, Job Offer Comparison with charts).
- **Phase 4:** `/businessverse` (Digital Dukaan, Cash Denomination, Poster/Price List, Amount UPI QR) & `/gameverse` (15+ daily games & quizzes, streaks, badges, scorecards).
- **Phase 5:** `/yojanaverse`, `/travelverse`, `/cyberverse`, missing Section 15 Indian tools, and existing module enhancements (GoldVerse, MoneyVerse, CineVerse, Sports, Finance, AI, Jobs, Guides).
- **Phase 6:** Centralized Tool Registry with Hindi search aliases (`catalog.ts`), `/tools` directory upgrades, Sitemaps & SEO metadata, Admin Dashboard expansions, unit/integration tests, production build & homepage regression check.
