# ContentVerse — Security & Privacy Report

## 1. Baseline Security Controls Verified in Codebase

| Control | Current Implementation | File Reference |
| --- | --- | --- |
| **Edge Auth Protection** | `DEMO_MODE` strictly opt-in (`NODE_ENV !== "production" && DEMO_MODE === "1"`); `/dashboard` and `/admin` verify JWT cookie `cv_session` and role | `middleware.ts` |
| **JWT Signing** | HS256 via `jose`; production requires runtime `JWT_SECRET` | `lib/auth/session-token.ts` |
| **Security Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Strict-Transport-Security` (includeSubDomains + preload), `Permissions-Policy`, `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, **`Content-Security-Policy`** (AdSense/GA4-compatible; nonce migration pending) | `next.config.ts` |
| **Upload Validation** | Auth check, magic-byte inspection, UUID filenames, rate limiting | `app/api/upload/route.ts` |
| **AI Guardrails** | Rate limiting (`lib/tools/rate-limit.ts`) & prompt-injection delimiter wrapping | `app/api/ai/chat/route.ts`, `lib/ai/cv-ai-respond.ts` |
| **Analytics Privacy** | `trackToolEvent` strips non-slug characters and sends zero file contents, passwords, Aadhaar numbers, or personal inputs | `lib/analytics/tool-events.ts` |
| **PWA Cache Exclusion** | `public/sw.js` strictly excludes `/api/*`, `/admin`, `/dashboard`, `/moneyverse`, `/auth`, `/profile` | `public/sw.js` |

## 2. Security Requirements for Upcoming Expansion Modules

- **DocumentVerse:** All image, signature, passport, ID print layout, and Aadhaar masking processing must execute 100% locally in browser Canvas/Web Workers with permanent raster flattening (EXIF stripped) and zero server retention.
- **CyberVerse:** Password strength checking must execute strictly in browser memory with zero network transmission; URL risk inspection must never auto-open links and any server check must block loopback, link-local, and RFC1918 private IPs (SSRF protection).
- **YojanaVerse:** Never collect Aadhaar numbers, OTPs, bank account numbers, or sensitive KYC documents; eligibility questionnaire must run locally and state preliminary guidance only.
- **BusinessVerse:** Guest invoices and Digital Dukaan records stay in browser storage; authenticated sync routes must enforce session user ownership checks.
- **BhashaVerse / AI:** AI writing features must enforce rate limits, max character bounds, and input sanitization.
