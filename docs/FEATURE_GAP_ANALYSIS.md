# ContentVerse — Feature Gap Analysis

> Status legend:  
> - **Existing & Functional**: Production-ready, works end-to-end.  
> - **Existing — Needs Improvement**: Live, but missing required sub-features, dedicated SEO routes, UX polish, or hardening.  
> - **Existing — Incomplete**: Partial implementation or bundled only inside a multi-tool workbench.  
> - **Duplicate**: Overlapping functionality across legacy `/tools/*` and Verse sub-hubs.  
> - **Missing**: Not yet implemented in repository.  
> - **Blocked by External Dependency**: Requires authorized third-party APIs or isolated server workers.

---

## 1. Platform & Cross-Cutting Gaps

| Capability | Classification | Observed State & Exact Gap |
| --- | --- | --- |
| **Unified Tool Registry (`lib/tools/`)** | Existing — Needs Improvement | 12 separate arrays/maps stitched together in `lib/tools/directory.ts`; lacks unified `id`, `processingType`, `authRequired`, `offlineCapable`, `version`, `faqs` across all tools |
| **Standard Tool Page Architecture** | Existing — Needs Improvement | `VerseToolShell` covers most new hubs, but legacy `/tools/[slug]` uses `ToolPageShell` and DocVerse/TextVerse use custom wrappers; feedback widget & consistent empty/error/reset states vary |
| **Homepage Utility-First Redesign** | Existing — Needs Improvement | `app/page.tsx` is editorial/guides-led; needs utility hero (`Everything You Need, Every Day`), universal search bar, and Popular/Recent/Favourite/Module tool strips while preserving editorial content |
| **Mobile Navigation (`mobile-nav.tsx`)** | Existing — Needs Improvement | Currently `Home | Explore | Write | Alerts | Profile`; prompt recommends utility-aligned `Home | Tools | AI | Money | Profile` |
| **PWA & Offline Support** | Existing — Incomplete | `app/manifest.ts` and `firebase-messaging-sw.js` exist, but **no offline Service Worker** caches app shell or offline tools (calculators, notepad, to-do, text, dev tools) |
| **Universal Search (`/search`)** | Existing — Needs Improvement | Search exists, but lacks tool-first instant autocomplete, keyboard shortcut (`⌘K`/`/`), `search_performed` & `search_no_results` analytics tracking |
| **Analytics & Admin Product Intelligence** | Existing — Needs Improvement | `tool_opened`, `tool_started`, `tool_completed`, `file_downloaded`, `result_copied` exist client-side; missing `tool_failed`, `search_no_results`, server aggregation of tool completion/failure/latency/AI cost |
| **Guest-to-Account Cloud Sync** | Existing — Incomplete | MoneyVerse & JobPilot sync when logged in; DocVerse/Daily/Education local history/checklists live only in `localStorage` with no explicit guest-to-account migration flow |

---

## 2. Module-by-Module Gap Matrix

### 2.1 ImageVerse (Foundation: `/tools/docverse` — 11 existing image tools)
- **Existing & Functional**: `compress-image` (with 10/20/30/50/100/200/500 KB presets + custom target), `resize-image`, `edit-image` (rotate/flip/blur/watermark/brightness/contrast/DPI/convert), `crop-image`, `redact-image`, `image-collage`, `image-base64` (encode & decode), `passport-photo` (A4 sheet), `resize-signature`, `photo-signature-merge`.
- **Existing — Needs Improvement**:
  - `remove-background`: Only solid/uniform background flood/color replacement; lacks subject segmentation (e.g. client-side ML/ONNX or edge-aware matting) and arbitrary background image/color presets.
  - `passport-photo`: Missing **4×6 printable photo sheet** alongside A4, and multi-copy count controls.
  - Batch tools: `compress-image` handles up to 10 images with individual downloads, but lacks **Download All as ZIP** (`jszip`) and dedicated **Batch Image Converter**.
- **Duplicate / Route SEO Gap**: Dedicated indexable routes requested (`/tools/image-compressor`, `/tools/compress-image-to-20kb`, `/tools/compress-image-to-50kb`, `/tools/jpg-to-png`, `/tools/png-to-jpg`, `/tools/jpg-to-webp`, `/tools/webp-to-jpg`, `/tools/svg-to-png`) currently only exist inside generic `/tools/docverse/*` workbenches.
- **Missing**:
  - `HEIC to JPG` (needs browser decoder / worker check)
  - `Image Upscaler` & `Image Quality Enhancer`
  - `Pixelate Image` (distinct from blur/solid redaction)
  - `Image Metadata Viewer` & dedicated `EXIF Metadata Remover` (currently stripping is implicit inside `edit-image`)
  - `Image Color Picker` & `Image Color Palette Extractor` (from uploaded image)
  - `Grayscale Image Converter`, dedicated `Image DPI Converter`, `Image Aspect Ratio Calculator`

### 2.2 PDFVerse (Foundation: 4 legacy PDF tools + 5 DocVerse PDF/document tools)
- **Existing & Functional**: `merge-pdf`, `split-pdf`, `compress-pdf`, `images-to-pdf`, `organize-pdf`, `edit-pdf` (watermark, page numbers, visual signature stamp, metadata strip), `scan-to-pdf`, `pdf-text-extract`.
- **Duplicate**: `merge-pdf`, `split-pdf`, `compress-pdf`, `images-to-pdf` live at `/tools/*` while `organize-pdf` / `edit-pdf` live at `/tools/docverse/*`.
- **Existing — Needs Improvement**:
  - `compress-pdf`: Only rewrites `pdf-lib` object streams (limited gain on scanned PDFs; needs raster-recompression option with quality slider).
  - `edit-pdf` / `organize-pdf`: Separate **Rotate PDF**, **Delete PDF Pages**, **Extract PDF Pages**, **Add Page Numbers**, **Add Watermark**, **Sign PDF** entries are bundled inside `organize-pdf` & `edit-pdf` rather than exposed with direct intent URLs/presets.
- **Missing (Client-Side Feasible)**:
  - `PDF to JPG` / `JPG to PDF` / `PNG to PDF` (needs PDF.js canvas rendering)
  - `Text to PDF`, `Extract Images from PDF`
  - `PDF Metadata Viewer` & `PDF Metadata Editor`
  - `Compare Two PDFs` (text/page diff), `Fill PDF Forms` (AcroForm fields via `pdf-lib`), `PDF Page Size Converter`
  - `Password Protect PDF` / `Unlock PDF with known password` (`pdf-lib` lacks native RC4/AES write encryption; requires WASM/worker like `qpdf` or `muPDF`)
  - `PDF Redaction` (true content removal via rasterizing redacted pages or PDF content-stream scrubbing; UI must never fake with black rectangles)
  - `PDF OCR` & `Scanned PDF to Searchable PDF` (client-side `tesseract.js` + PDF.js or isolated worker)
- **Blocked by External Dependency / Worker Infrastructure**:
  - `PDF to Word`, `Word to PDF`, `PDF to Excel`, `Excel to PDF`, `PDF to PowerPoint`, `PowerPoint to PDF`, `HTML to PDF` (faithful formatting requires isolated headless LibreOffice / Chromium backend worker; currently intentionally omitted in `app/tools/docverse/page.tsx`).

### 2.3 FormVerse (Foundation: `/tools/docverse/exam-documents`, `/jobs/tools/exam-age-eligibility`, `/admin/settings/exam-presets`)
- **Existing & Functional**: Exam Application Desk (`exam-documents`) with active verified UPSC CDS I & NDA I 2027 presets, bilingual EN/HI checklist, `.ics` calendar reminder, `exam-age-eligibility`, `passport-photo`, `resize-signature`, Admin preset CRUD.
- **Existing — Needs Improvement**:
  - Admin preset form (`app/admin/settings/exam-presets/preset-form.tsx`) does not yet expose the new `desk` fields (`hindiExam`, `noticeNumber`, `deadlineIso`, `applyUrl`, `checklistEn`/`Hi`, `livePhotoRequired`) or `DPI` field.
  - Exam-specific landing presets for verified cycles (SSC, IBPS, SBI, RRB, NEET, JEE, CUET, PAN Application Photo, Visa Photo) require official notice verification before publishing.
  - Job detail pages (`/jobs/govt`, `/jobs/private`) do not yet embed inline FormVerse document prep cards.
- **Missing**: `Handwritten Declaration Resizer`, `Thumb Impression Resizer`, `Document Size Validator`, `Document Dimension Validator`, `Certificate PDF Combiner` (guided wrapper over `merge-pdf` + size targets), `Application Fee Calculator`.

### 2.4 DailyVerse (Foundation: `/tools/lifestyle/clock-timer-timezone`, `/tools/education/study-exam-planner`, `/tools/india/date-working-days`, `/tools/age-calculator`)
- **Existing & Functional**: Clock/Timer/Stopwatch/Timezone, Pomodoro + Countdown (`study-exam-planner`), Age Calculator, Date & Working Days Calculator, Unit Converter, Bill Split, Appliance Cost.
- **Existing — Needs Improvement**: Timers in `clock-timer-timezone.tsx` and `study-planner.tsx` should be audited to ensure timestamp-delta calculation against background tab throttling, plus explicit browser-notification limitation disclaimers.
- **Duplicate**: `age-calculator` (`/tools/age-calculator`) vs `exam-age-eligibility` (`/jobs/tools/exam-age-eligibility`).
- **Missing**: `Online Notepad`, `Rich Text Notes`, `Markdown Notes`, `Daily To-Do List`, `Daily/Weekly/Monthly Planner`, `Habit Tracker`, `Online Alarm`, `Smart Calculator`, `Grocery / Shopping List`, `Birthday Reminder`, `Personal Goals Tracker`, `Daily Journal`, `Quick Checklist` (Note: `Bill Reminder`, `Subscription Reminder`, and `Daily Expense` should link/extend MoneyVerse rather than duplicate!).

### 2.5 SocialVerse (Foundation: `/tools/text/character-limits`, `/tools/seo/utm-builder`, `/tools/qr-generator`)
- **Existing & Functional**: `utm-builder`, `qr-generator`, `character-limits` (YouTube/SEO/social).
- **Missing**:
  - **WhatsApp**: Direct Chat (`wa.me`), Link Generator, WhatsApp QR, Text Formatter (`*bold*`, `_italic_`, `~strike~`), Business Templates.
  - **Instagram / YouTube / Creator**: Bio/Caption/Hashtag/Title/Description/Tag/Video Idea generators (local template + optional AI), IG Post/Story/Profile & YouTube Thumbnail resizers/makers, Fancy Unicode Font Generator, QR Code Scanner (camera/image), **URL Shortener** (needs DB table + phishing/safe-browsing check + abuse report + rate limit), Link-in-Bio Builder, Emoji Picker, Content Calendar, Open Graph Preview (dedicated social route).

### 2.6 StudyVerse (Foundation: `/tools/education/*`, `/jobs/tools/*`)
- **Existing & Functional**: `typing-speed-test`, `practice-quiz-interview`, `study-exam-planner` (timetable/Pomodoro/countdown/flashcards), `scientific-unit-calc`, `percentage-grade-marks`, `cgpa-percentage`, `attendance-calculator`, `school-document-maker`.
- **Existing — Needs Improvement**: `typing-speed-test` needs 15s/30s/60s/120s presets, raw vs net WPM, error highlighting, **Hindi typing (Inscript/Mangal)**, personal progress history, and anti-cheat leaderboard; `flashcards` & `quiz` can be split into standalone SEO-discoverable tools with sourced daily GK/current affairs.
- **Missing**: `Hindi Typing Speed Test`, `Typing Practice Lessons`, `Fraction / Average / Ratio Calculators`, `Daily Vocabulary`, `Mock Test Platform`, `Question Bank`, `Notes Summarizer`, `English Grammar Checker`, `Maths Equation Solver`, `Revision Planner`.

### 2.7 BusinessVerse (Foundation: `/tools/business/*` — 18 tools)
- **Existing & Functional**: `invoice-generator` (GST/Non-GST + 10 document types), `upi-qr-generator`, `hsn-sac-finder`, `sku-listing-helper`, `product-label-business-card`, `marketplace-seller-profit`, `marketplace-seller-payout`, `roas-acos-tacos`, `marketplace-price-compare`, `profit-margin-markup`, `break-even`, `product-pricing`, `business-roi`, `discount-commission`, `inventory-reorder`, `unit-manufacturing-cost`, `freelance-hourly-rate`, `working-capital`.
- **Duplicate**: `gst-calculator` (`/tools/gst-calculator`), `pan-gstin-checker`, `qr-generator`, `barcode-generator`, `emi-calculator` exist in legacy registry and are cross-linked from BizVerse.
- **Existing — Needs Improvement**: `invoice-generator` needs saved business profile, saved customers & product catalog, invoice history & payment status (guest `localStorage` + authenticated DB sync), and decimal-safe arithmetic (`BigInt`/integer paise) verification.
- **Missing**: `Salary Slip Generator`, `Rent Receipt Generator`, `Reverse GST Calculator` (split into dedicated mode/route), `Cheque Amount Formatter` (visual cheque preview over `indian-number-words`), `Digital Khata / Customer Ledger`, `Employee Timesheet & Work Hours Calculator`, `Email Signature Generator`, `Excel Duplicate Remover`, `CSV ↔ Excel`, `CSV Data Cleaner`, `Spreadsheet Data Merger`.

### 2.8 MoneyVerse (Foundation: `/moneyverse`, `/tools/finance/*`, `/tools/*` — 46+ calculators + tracker)
- **Existing & Functional**: Expense tracker, budgets, reminders, AI bank statement analyzer, UPI screenshot scan, plus 36 calculators in `finance-tools.ts` and 10 in `registry.ts`.
- **Duplicate**: `emi-calculator`, `sip-calculator`, `fd-calculator`, `rd-calculator`, `ppf-calculator`, `gst-calculator`, `salary-tax-calculator`, `term-cover-calculator`, `take-home-calculator`, `epf-calculator` overlap/complement `finance-tools.ts`.
- **Existing — Needs Improvement**: Add Income Tracker, Category-Wise Spending charts, Duplicate Transaction Detection in statement/expense import, Subscription Tracker view, Credit Card/EMI due reminder presets, Savings Goal Tracker UI, and Car/Home Loan dedicated routes.
- **Missing**: `Split Bill Calculator` (dedicated finance group expense manager vs simple lifestyle bill split), `Group Expense Manager` (multi-person settlement).

### 2.9 TravelVerse & Indian Public Utilities
- **Existing & Functional**: `indian-holidays`, `rto-finder`, `vehicle-plate-decoder`, `pincode-finder`, `ifsc-finder`, `fssai-checker`, `election-info`, `indian-land-converter`, `electricity-lpg-bill`, `mileage-travel-expense`, `govt-services-guide`, `weather`, `nearby-*`.
- **Blocked / External-API Dependent**:
  - `pnr-status` & `train-running-status` (`lib/tools/railway.ts` relies on best-effort unofficial endpoint + official NTES/IRCTC redirects; `Train Between Stations`, `Train Seat Availability`, `Railway Station Info` are missing/blocked without an authorized Rail API).
  - `Metro Route / Fare / First-Last Metro` (DMRC/state metro static/GTFS data not yet integrated).
  - `Toll Cost Estimator` (NHAI toll plaza dataset/API needed).
  - `Courier Tracking` (requires authorized aggregator API or official carrier deep-links).
  - `AQI Checker` (can use Open-Meteo Air Quality API — free, documented).
  - `Sunrise & Sunset`, `Panchang & Tithi`, `Bank Holiday Checker` (sunrise/sunset is pure math; bank holidays extend `indian-holidays`; Panchang requires verified astronomical/ephemeris calculation).
  - `Fuel Price` & `LPG Price Tracker`: Currently Goodreturns HTML scraping + static fallback (`lib/tools/fuel-price.ts`); needs honest `live` vs `indicative` timestamp separation like GoldVerse.

### 2.10 HealthVerse (Foundation: `bmi-bmr-calories`, `walking-steps-pace` in `lifestyle-tools.ts`)
- **Existing & Functional**: BMI, BMR, TDEE/Calories, Water Intake estimator, Walking Steps/Pace, Sleep Cycles.
- **Missing**: `Water Intake Tracker`, `Weight Tracker`, `Step Goal Tracker`, `Sleep Tracker`, `Indian Food Calorie Finder` (verified NIN/IFCT dataset), `Meal Planner`, `Workout Timer`, `User-Defined Medicine Reminder` (with explicit non-medical disclaimer & privacy delete controls).

### 2.11 DeveloperVerse (Foundation: 4 bundled workbenches in `lib/tools/developer-tools.ts`)
- **Existing — Incomplete / Needs Unbundling**: Most requested dev tools already work inside the 4 workbenches (`json-tools`, `encoding-hash-tools`, `programming-tools`, `design-css-tools`), but lack individual SEO routes/cards (`JSON Formatter`, `JWT Decoder`, `Regex Tester`, `Cron Builder`, etc.).
- **Missing**: `JSON Diff Checker` (structural JSON diff), `MD5 Hash Generator` (legacy checksum), `File Checksum Generator` (drag-and-drop file SHA-256/SHA-512), `HTML to Markdown`, `Sandboxed HTML Playground` (`iframe sandbox="allow-scripts"` without `allow-same-origin`), `MIME Type Reference`.

### 2.12 TextVerse (Foundation: `textverseTools` (6) + `docverse/word-counter` + `english-hindi-translator`)
- **Existing & Functional**: Word/Char/Sentence/Paragraph/Reading/Speaking counter, Text Cleanup (case, duplicates, whitespace, empty lines, sort, reverse, find/replace, slug), Text Compare, Markdown ↔ HTML, Lorem Ipsum, Password Generator, Character Limits, EN↔HI Translator.
- **Missing**: `Text Repeater`, `Hindi Voice Typing` / `English Voice Typing` (Web Speech API with explicit browser disclosure), `Hinglish to Hindi Transliteration`, `Hindi Typing Keyboard`, `Hindi/English Text to Speech` (Web Speech `speechSynthesis`), `Kruti Dev ↔ Unicode Converter` (essential high-demand Indian govt/typing utility!), `Leave Application / Formal Letter / Hindi Letter Generator`, `AI Email Writer`.

### 2.13 MediaVerse (Audio & Video)
- **Missing (Entire Category)**: Video Compressor, Trimmer, Cropper, Resizer, Rotator, Video ↔ GIF, MP4 to WebM, Video to Audio, Audio Compressor/Trimmer/Merger, MP3 ↔ WAV, Audio Volume, Video Thumbnail Extractor, SRT ↔ VTT Subtitle Converter. *(Subtitle converter & Video Thumbnail Extractor are lightweight browser tools; heavy transcoding requires `@ffmpeg/ffmpeg` WASM with COOP/COEP headers evaluation or isolated worker — scheduled for Phase 6).*

### 2.14 ContentVerse AI
- **Existing & Incomplete**: `/ai` chat covers 9 modes, plus `/jobpilot` (Resume analyzer, Cover letter) and `/moneyverse` (Bank statement, UPI screenshot).
- **Missing**: Centralized provider abstraction layer (budget/token/cost tracking, per-user/IP rate limits, prompt injection sanitization, admin AI cost dashboard), plus dedicated tools for `AI Notes Generator`, `AI Paraphrasing`, `AI Content Idea / Caption / Blog Outline / Interview Question / Study Quiz / Flashcard Generators`, `AI Document OCR`, `AI Invoice Data Extractor`.
