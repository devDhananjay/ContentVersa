# ContentVerse — Existing Features Inventory

> Grounded directly in repository inspection on 2026-12-11.  
> Total `directoryTools` count: **153 entries** (plus standalone domain hubs).

---

## 1. Existing Domain Hubs (Beyond `/tools/*`)

| Module / Hub | Primary Routes | Status | Key Capabilities |
| --- | --- | --- | --- |
| **ContentVerse Home & Publishing** | `/`, `/blogs`, `/blogs/[slug]`, `/guides`, `/news`, `/reels`, `/categories`, `/search`, `/leaderboard` | Existing & functional | Long-form publishing, evergreen guides, TOI news ingestion, short reels, polls, quizzes, bookmarks, tips, `/hi` Hindi support |
| **ContentVerse AI** | `/ai`, `/api/ai/chat`, `/api/ai/assist` | Existing, needs hardening | 9 modes (`ask`, `summarize`, `explain`, `compare`, `resume`, `finance`, `pdf`, `bank-statement`, `screenshot`) via Gemini REST; lacks rate/cost limits |
| **MoneyVerse** | `/moneyverse`, `/moneyverse/bank-statement-analyzer`, `/moneyverse/screenshot-scan`, `/api/moneyverse/*` | Existing & functional | Authenticated expense tracker, monthly budgets, bill/EMI reminders, AI PDF/image bank statement analyzer (5/user quota), UPI screenshot OCR |
| **GoldVerse** | `/goldverse`, `/goldverse/calculators`, `/huid-verification`, `/api/goldverse/*` | Existing, recently hardened | City gold rates (5paisa/Yahoo/MetalpriceAPI + separated indicative fallback), silver rates, HUID lookup (3 free/account or `BIS_MOCK`), Jewellery Bill Check & Compare Two Quotes |
| **CineVerse** | `/cineverse`, `/cineverse/movie/[id]`, `/api/cineverse/*` | Existing & functional | TMDB movie discovery, OTT streaming providers, trailer alerts, authenticated watchlist |
| **Jobs, Results & JobPilot** | `/jobs`, `/jobs/govt`, `/jobs/private`, `/results`, `/jobpilot`, `/jobpilot/tracker` | Existing & functional | Govt/private job feeds, board results, JobPilot ATS resume analyzer, cover letter generator, application tracker + Chrome extension (`extensions/hirepilot`) |
| **Sports** | `/sports`, `/sports/match/[id]`, `/sports/series/[id]`, `/sports/player/[id]` | Existing & functional | Cricbuzz-cached cricket scores, rankings, schedules, cricket alert subscriptions |
| **Finance Hub** | `/finance`, `/finance/stock/[symbol]`, `/api/finance/*` | Existing & functional | Nifty/Sensex tickers, Yahoo stock quotes, authenticated stock watchlist |
| **Admin & Creator Dashboards** | `/admin/*`, `/dashboard/*` | Existing & functional | User/role management, moderation, SEO redirects/plans, AI article pipeline, monetization flags, FY rules, exam presets, enquiries & alert digests |
| **Trust, Alerts & Monetization** | `/tools/alerts`, `/advertise`, `/about`, `/contact`, `/privacy`, `/terms`, `/policy`, `/premium` | Existing & functional | Explicit-consent job/exam/gold email alerts + unsubscribe tokens, 30-day direct sponsor pilots, AdSense slots |

---

## 2. Existing Tools Inventory (`153` Registered Entries)

### 2.1 Legacy Registry (`/tools/[slug]` — 40 tools in `lib/tools/registry.ts`)
- **PDF (4)**: `merge-pdf`, `split-pdf`, `compress-pdf`, `images-to-pdf`
- **Finance & Tax (10)**: `emi-calculator`, `sip-calculator`, `fd-calculator`, `rd-calculator`, `ppf-calculator`, `gst-calculator`, `salary-tax-calculator`, `term-cover-calculator`, `take-home-calculator`, `epf-calculator`
- **Banking / Tax ID / Civic (7)**: `ifsc-finder`, `pincode-finder`, `rto-finder`, `vehicle-plate-decoder`, `pan-gstin-checker`, `fssai-checker`, `election-info`
- **Rates & Daily (7)**: `fuel-price`, `silver-rate`, `weather`, `currency-converter`, `age-calculator`, `indian-holidays`, `english-hindi-translator`
- **Railways & Maps (8)**: `pnr-status`, `train-running-status`, `geo-location`, `nearby-places`, `nearby-hotels`, `nearby-restaurants`, `nearby-hospitals`, `nearby-schools`, `nearby-atms` *(9 total in travel/maps)*
- **Utilities / Dev (3)**: `qr-generator`, `barcode-generator`, `uuid-generator`

### 2.2 DocVerse (`/tools/docverse/[tool]` — 17 tools in `lib/tools/docverse.ts`)
- **Image Tools (11)**: `compress-image`, `resize-image`, `edit-image`, `crop-image`, `remove-background` (solid/uniform color fill), `redact-image` (permanent raster PNG), `image-collage`, `image-base64`, `passport-photo` (with A4 PDF sheet), `resize-signature`, `photo-signature-merge`
- **Document / PDF / Exam (5)**: `exam-documents` (Exam Application Desk with active UPSC CDS I & NDA I 2027 presets), `scan-to-pdf`, `pdf-text-extract` (server `pdf-parse`), `organize-pdf` (reorder/rotate/delete/extract pages), `edit-pdf` (watermark, page numbers, visual signature stamp, metadata strip)
- **Writing (1)**: `word-counter`

### 2.3 TextVerse (`/tools/text/[tool]` — 6 tools in `lib/tools/textverse.ts`)
`text-cleanup`, `text-compare`, `html-converter`, `placeholder-text`, `password-generator`, `character-limits`

### 2.4 Finance Verse (`/tools/finance/[tool]` — 36 tools in `lib/tools/finance-tools.ts`)
`ctc-salary-breakup`, `salary-hike`, `gratuity`, `esi`, `professional-tax`, `bonus-overtime`, `notice-period-buyout`, `leave-encashment`, `hourly-wage`, `step-up-sip`, `lumpsum`, `swp`, `stp`, `cagr`, `xirr`, `roi`, `compound-simple-interest`, `mutual-fund-return`, `nps`, `sukanya-samriddhi`, `retirement-fire`, `inflation-tvom`, `investment-goal`, `loan-eligibility`, `loan-prepayment`, `loan-comparison`, `loan-amortization`, `credit-card-interest`, `home-vs-rent`, `hra-exemption`, `capital-gains`, `advance-tax`, `tds-estimator`, `gold-etf-sovereign`, `emergency-fund`, `net-worth-tracker`

### 2.5 BusinessVerse (`/tools/business/[tool]` — 18 tools in `lib/tools/business-tools.ts`)
`profit-margin-markup`, `break-even`, `product-pricing`, `business-roi`, `discount-commission`, `inventory-reorder`, `unit-manufacturing-cost`, `freelance-hourly-rate`, `working-capital`, `marketplace-seller-profit`, `roas-acos-tacos`, `marketplace-price-compare`, `marketplace-seller-payout` (CSV reconciler), `invoice-generator` (GST/Non-GST, Quotation, Proforma, PO, Challan, Receipt, Credit/Debit Note, Letterhead), `upi-qr-generator`, `hsn-sac-finder`, `sku-listing-helper`, `product-label-business-card`

### 2.6 EducationVerse (`/tools/education/[tool]` — 7 tools) & JobTools (`/jobs/tools/[tool]` — 4 tools)
- **Education**: `percentage-grade-marks`, `cgpa-percentage`, `attendance-calculator`, `study-exam-planner` (timetable + Pomodoro + countdown + flashcards), `scientific-unit-calc`, `school-document-maker`, `school-erp-enquiry`
- **Jobs**: `exam-age-eligibility`, `salary-comparison`, `typing-speed-test`, `practice-quiz-interview`

### 2.7 IndiaVerse (`/tools/india/[tool]` — 6 tools)
`indian-number-words` (EN + HI), `date-working-days`, `indian-land-converter`, `electricity-lpg-bill`, `mileage-travel-expense`, `govt-services-guide`

### 2.8 DeveloperVerse (`/tools/developer/[tool]` — 4 bundled workbenches)
- `json-tools` (JSON/CSV/XML/YAML format/validate/convert)
- `encoding-hash-tools` (Base64, URL, HTML entities, Unicode, Binary/Hex, Unix timestamp, SHA-256/512)
- `programming-tools` (Regex tester, JWT decoder, SQL/HTML/CSS/JS format/minify, Markdown preview, Cron builder, HTTP codes, UA parser)
- `design-css-tools` (HEX/RGB/HSL, WCAG contrast, palettes, gradients, box-shadow, border-radius, Flexbox/Grid, SVG, Favicon)

### 2.9 SEO Tools (`/tools/seo/[tool]` — 5 tools)
`meta-serp-preview`, `utm-builder`, `robots-sitemap-generator`, `schema-markup-generator`, `content-seo-analyzer`

### 2.10 Lifestyle (`/tools/lifestyle/[tool]` — 6 tools)
`bmi-bmr-calories`, `walking-steps-pace`, `unit-measurement-converter`, `percentage-tip-bill-split`, `appliance-power-cost`, `clock-timer-timezone`

### 2.11 GoldVerse Calculators (`/goldverse/calculators/[tool]` — 4 tools)
`jewellery-price-bill`, `compare-jeweller-quotes`, `purity-karat-exchange`, `weight-size-guide`
