# ContentVerse expansion audit and rollout

Initial audit recorded on 10 December 2026. Public HTTP checks establish reachability and metadata. Repository inspection establishes implementation coverage. Authenticated functionality, provider data quality, production ad rendering and real-user performance require separate acceptance checks.

## Existing system

| Area | Status and evidence |
| --- | --- |
| Platform and storage | Next.js 15 App Router, React 19, TypeScript and Tailwind. Server-rendered hubs and 168 API route files use PostgreSQL through Prisma 5. Redis and object storage are optional integrations. Deployment assets cover standalone Next.js, Nginx, PM2, AWS RDS and cron. |
| Authentication and users | Password and Firebase identity flows, JWT sessions, profile, roles, moderation and creator dashboards exist. Pending workspace changes cover token verification and auth responses. Account creation, authenticated sessions and role transitions still need staging coverage. |
| Publishing and creators | Blogs, guides, news, reels, editorial moderation, translations, bookmarks, notifications and creator reporting exist. Content duplication, indexability and editorial quality already have repository audit scripts. |
| Finance and MoneyVerse | Public finance and MoneyVerse routes respond. Existing utilities include budget and expense tracking, bank statement analysis, screenshot scanning, EMI, SIP, FD, RD, PPF, GST, salary tax, take-home salary, term cover and EPF. Salary or investment expansion should use the current calculators and audit financial-year rule provenance first. |
| GoldVerse and CineVerse | Both hubs respond. Gold rates, jewellery tools, HUID guidance, movie discovery and watchlists already have code. Licensed feed provenance, freshness, authenticated watchlists and provider quotas require verification. |
| AI | The public AI interface responds and declares noindex. The current server-side integrations should be inventoried by configured provider and quota before expanding usage. |
| Jobs, education and career | Jobs, government/private listings, results and JobPilot exist. JobPilot includes résumé analysis and tracking. Dedicated EduVerse, classroom generators and a maintained exam document preset catalog are missing. |
| Administration and analytics | Admin routes cover users, moderation, content, local analytics, SEO and revenue. Anonymous access to the SEO admin redirects to sign-in. Search Console and AdSense account-level reporting and per-module profitability require authorized data. GA tagging is present in production HTML. |
| Trust and monetization | Privacy, terms, cookies, contact, creator program, premium and advertise pages exist. AdSense account status and paid subscription/payment flows require authenticated verification. |
| Security | Keep the pending auth changes intact. Extend admin-only features with role checks, audit records and versioning. Assess authorized staging access and data handling before connecting new provider accounts or changing retention. |

## Existing tool inventory and duplicate analysis

The production Tools hub and all four sampled PDF routes returned HTTP 200. The 40 registered tools have tool pages, renderers and guides. Full field-level and upstream API checks are still pending for the catalog. The existing editorial audit flags EPF, take-home salary and term cover below the project's internal 600-word target. This is an editorial benchmark.

- Identity, locators and civic utilities include IFSC, pincode, RTO, vehicle plate decoding, PAN/GSTIN format checking, FSSAI format checking, election information and Indian holidays.
- Finance and rates include EMI, SIP, FD, RD, PPF, GST, fuel prices, silver rates, currency conversion, salary tax, term cover, take-home salary and EPF.
- Daily utilities include weather, age, QR, barcode, UUID, PNR, train running status, English–Hindi translation, geolocation and nearby places with hotels, restaurants, hospitals, schools and ATM views.
- Document tools include PDF merge, PDF split, PDF compression and images to PDF. Existing PDF compression rewrites PDF structure. Scanned content and optimized PDFs may show little improvement. The split tool handles contiguous ranges.
- DocVerse will link to those existing PDF URLs and add a page organizer for arbitrary selection and ordering. BizVerse should reuse GST, QR, barcode and loan EMI components. Later DeveloperVerse should reuse UUID tools, and career eligibility should reuse age calculations where appropriate.

## SEO and AdSense findings

- The live sitemap and news sitemap parsed as XML. The main sitemap listed 10,770 unique URL entries and the news sitemap listed 469. The main sitemap was heavily weighted toward blog URLs. Review current Search Console coverage, consolidations and freshness before increasing editorial output. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- The sampled public hubs and PDF pages emitted canonical metadata. The AI and JobPilot hubs emitted noindex. New DocVerse URLs will use self-referencing canonicals and the main sitemap. Existing English and Hindi behavior is retained. [Google canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- Live `ads.txt` returned HTTP 200. Its publisher ID matched the one in the sampled homepage, Tools hub and Merge PDF markup. The local file matched production, and has a pre-existing workspace diff. Google account ownership, eligibility, fill and revenue still require account access.
- Existing utility pages inherit a global AdSense script and render slots below forms. DocVerse will render no manual ad placements. Verify account-level Auto ads page exclusions for `/tools/docverse` and its children in staging or before launch, since account settings can place ads independently. [Google AdSense placement guidance](https://support.google.com/adsense/answer/1346295)

## Architecture and routes

Link the DocVerse directory from the existing `/tools` page. Keep the 40-entry registry stable because homepage modules read its length. Use the existing card, button, input, container and typography components inside the new routes.

| Route | First increment |
| --- | --- |
| `/tools/docverse` | Document and text directory with links to four existing PDF tools |
| `/tools/docverse/compress-image` | Browser image compression with KB presets, custom targets, batch processing and size comparison |
| `/tools/docverse/resize-image` | Pixel, centimetre and inch resize with fit controls and downloads |
| `/tools/docverse/passport-photo` | Adjustable portrait crop and a printable photo sheet |
| `/tools/docverse/resize-signature` | Signature dimensions, white padding and optional size range |
| `/tools/docverse/edit-image` | Rotate, flip, adjust brightness and contrast, fill transparent areas, and convert between browser-supported image formats |
| `/tools/docverse/image-base64` | Encode and decode JPG, PNG and WebP bytes with format and size validation |
| `/tools/docverse/photo-signature-merge` | Combine a photo and signature in one JPG with an on-device preview |
| `/tools/docverse/exam-documents` | Official notice links, cycle-specific presets and manual photo and signature editors |
| `/tools/docverse/organize-pdf` | Reorder, rotate, remove and export selected PDF pages |
| `/tools/docverse/edit-pdf` | Watermark, page numbers, visual signature placement, document property removal and preview |
| `/tools/docverse/word-counter` | Word, character, line, sentence and paragraph counts with reading and speaking estimates |
| `/tools/text` | TextVerse directory using the existing word counter, plus cleanup, comparison, HTML, placeholder text, password and character-limit tools |

DocVerse uses native Canvas, File and browser text APIs plus the existing `pdf-lib` dependency. It uses local file processing, with no additional database table, environment variable, paid API or server file storage. The site-wide page-visit tracker still runs without access to the file, filename or entered text. Estimated incremental cost is limited to ordinary page bandwidth, CDN traffic and existing application hosting. Measure actual usage before estimating currency amounts.

Administrators manage the exam catalog at `/admin/settings/exam-presets`. A record stores a cycle, official notice or upload guide, verification date, valid-through date in India, publication state and separate photo and signature settings. Dimensions are optional for notices that specify only a file-size range. The public form lists only active, published records. It keeps manual preparation available and processes uploaded files in the browser. Presets reuse the existing `SiteSetting` table, so this increment requires no schema migration.

The local review database includes one UPSC CDS (I) 2027 reference, verified on 10 December 2026. The notice requires separate live photo capture and calls for three signatures on plain white paper. The upload guide gives JPEG limits of 20–200 KB for the photo and 20–100 KB for the signature. The signature preset picks 400 × 400 px within the published pixel range. The notice lists 22 December 2026 at 6:00 PM IST as the application deadline. Review each cycle before publishing it in an environment. [UPSC examination notice](https://www.upsc.gov.in/uploads/2026/09/Notif-CDSE-I-27-Engl-02122027.pdf#page=2) [UPSC upload guide](https://upsconline.nic.in/ngrp/assets/PDF/instruction-photo-signature-upload-upsc.pdf)

## Homepage protection, QA and rollback

Run all QA against a loopback preview with local data or fixtures. Do not send smoke tests, crawls, load tests, or other automated verification requests to the live site. Use the local preview proxy for manual browser testing to block third-party ads, conversion tags and analytics requests. It applies to the local listener only. Start the local Next.js process with `SPORTS_AUTO_SYNC=0` when using a database, and use local fixtures for any provider integration.

Capture checksums for the homepage, home components, root layout and styles, navigation, ad components, existing tool registry, middleware and dependency files. Use an isolated preview without production credentials for exact source comparisons. Capture the desktop, tablet and mobile viewports before and after, compare metadata and navigation, and account for independently changing news or rate data. Production snapshots document the deployed starting point.

Test each new route end to end on Chromium and WebKit. Check file headers, byte and decoded dimensions, corrupt files, output type and dimensions, target size failures, page ordering, download filenames, narrow navigation, keyboard controls, canonical URLs, sitemap links and anonymous access. Keep processing local and avoid persisting documents, filenames or text. Production promotion requires acceptance and explicit approval.

Back up the current release identifier, workspace status, baseline files and environment using existing restricted storage. If rollback is needed after deployment, restore the previous tested standalone release. This increment has no schema migration or persistent writes. During development, reverse only the DocVerse changes and preserve unrelated workspace edits.

## First increment verification

- Chromium and WebKit smoke tests passed against isolated development and production previews. The suite checks image compression bytes, invalid image rejection, resize dimensions, signature size validation, A4 PDF size, PDF page selection and order, text counts, custom filenames, canonical metadata and the eight sitemap URLs.
- The homepage source baseline includes 92 files and dependencies. Their SHA-256 hashes match the starting workspace. Desktop and tablet screenshots matched pixel for pixel. The mobile comparison differed by 31 of 329,160 pixels around the floating support control. The HTTP status, anonymous authentication response status, headings, navigation, ad-slot markers and metadata matched across all three viewports.
- TypeScript checks and an isolated Next.js production build passed. The build used an uncached webpack run and a single build CPU in the temporary checkout to accommodate limited disk space.
- The existing Tools hub produced the same hydration error on the baseline and expanded previews with the local ad configuration. The DocVerse routes passed their own hydration and download checks. Staging checks still need authenticated behavior, real ad delivery and Auto ads exclusions.
- The second increment adds the exam preset editor, image editor and PDF rotation. The full verified exam catalogue and remaining image and PDF utilities are still open Phase 1 work.

## Second increment verification

- The updated production build completed with cached local fonts and provider fixtures. Browser checks used the local proxy, an isolated PostgreSQL database and a test JWT secret. The admin scenario covered access control, rejection of an unofficial source, publication, image downloads and unpublication. The updated DocVerse sitemap contains nine URLs.
- All 92 homepage checksums and the desktop, tablet and mobile screenshot pixels matched the previous preview under the same local fixtures. Homepage metadata, navigation and anonymous response statuses matched at each viewport.
- An existing sports startup job ran once when the local database was first attached. The preview was restarted with sports sync disabled. The browser proxy also blocked requests to AdSense and analytics hosts throughout QA.

## Third increment coverage

- TextVerse covers the writing and text operations in section 12 through six tools and the existing word counter. Marketing and social length checks count displayed characters. They are planning aids where a platform uses weighted characters or pixel widths. [YouTube title rules](https://support.google.com/youtube/answer/57404?hl=en)
- The Tools directory searches the original registry, DocVerse and TextVerse, supports alphabetical categories and keeps favorites and recent tool paths on the device. Popularity uses recorded visits from signed-in users over the last 30 days, with no popularity list when no matching data exists.
- The new PDF editor exports a page-content copy. A visible signature stamp is available alongside watermarks and numbering. Cryptographic signature services, OCR, authorized password handling, permanent redaction and reliable office-document conversion remain open. The source photo background fill works with transparencies. Automatic removal of an opaque background remains open.
- Passport name/date captions, photo and signature pairing, and Base64 conversion run in the browser. The full official exam catalogue and the remaining image codec and PDF operations are still part of Phase 1. Later finance, business, SEO, revenue, jobs, education, developer and retention phases are pending at this acceptance gate.

Run Next.js on `127.0.0.1:4320` with local configuration in one terminal. Run `node scripts/tests/local-preview-proxy.cjs 4319 4320` in a second terminal and open `http://127.0.0.1:4319/tools/docverse`. Playwright and its test browsers can be installed outside the repository to keep the application lockfile unchanged. Set `DOCVERSE_CANONICAL_ORIGIN` to the preview's metadata origin if it differs from `http://localhost:3001`. This relation is checked from the locally rendered metadata.

```sh
docverse_qa_dir="$(mktemp -d)"
npm install --prefix "$docverse_qa_dir" playwright
"$docverse_qa_dir/node_modules/.bin/playwright" install chromium webkit
DOCVERSE_PLAYWRIGHT_MODULE="$docverse_qa_dir/node_modules/playwright" \
  node scripts/tests/docverse-smoke.cjs http://127.0.0.1:4319
```

## Phase order

1. Complete the Phase 0 audit and homepage baseline.
2. Verify the Phase 1 DocVerse increments. Continue verifying examination cycles and implement the remaining photo, PDF and text utilities.
3. Expand MoneyVerse and BizVerse with validated rules, configurable seller fees and invoice workflows.
4. Expand original content, technical SEO and localization.
5. Add authorized AdSense and analytics reporting with eligibility controls and cost tracking.
6. Expand jobs, education and India utilities, then developer tools and GoldVerse.
7. Add retention, premium-ready tools and module-level profitability.

Each phase requires a homepage and feature acceptance check before advancing.
