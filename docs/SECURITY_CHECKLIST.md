# ContentVerse — Security & Privacy Checklist (Phase 0 Audit)

> Grounded in repository inspection (`middleware.ts`, `lib/auth/*`, `app/api/**`, `next.config.ts`).

---

## 1. Critical Security Findings (Fix in Batch 1A Before Expanding)

| ID | Severity | Location | Observed Issue | Required Fix |
| --- | --- | --- | --- | --- |
| **SEC-01** | **CRITICAL** | `middleware.ts:14` | `const DEMO_MODE = process.env.DEMO_MODE !== "0";` — fails **open** if `DEMO_MODE` env var is omitted, bypassing `/admin` and `/dashboard` edge auth | Flip to explicit opt-in (`process.env.DEMO_MODE === "1" && process.env.NODE_ENV !== "production"`), so production always enforces auth |
| **SEC-02** | **CRITICAL** | `lib/auth/session-token.ts:4` | Hardcoded fallback secret `"dev-secret-change-me-please-change-me-please"` when `JWT_SECRET` is unset | Throw fatal startup error in `NODE_ENV === "production"` if `JWT_SECRET` is missing or `< 32` chars |
| **SEC-03** | **HIGH** | `app/api/upload/route.ts` | Unauthenticated `POST /api/upload`, no rate limit, accepts `image/svg+xml` (stored XSS risk if opened directly), trusts client `file.type` without magic-byte inspection | Require authenticated session (`getCurrentUser()`), apply rate limit, reject or sanitize SVG, verify magic bytes (`PNG`, `JPEG`, `WebP`, `GIF`, `AVIF`), enforce random UUID filenames |
| **SEC-04** | **HIGH** | `app/api/ai/chat/route.ts` | No rate limit, no auth/IP quota, accepts 12k-char prompts + 12×8k history straight to Gemini API | Add Redis/IP rate limit + daily token/request cap + prompt-injection boundary wrappers + abuse logging |
| **SEC-05** | **MEDIUM** | `next.config.ts:125-131` | Missing `Content-Security-Policy`, `Strict-Transport-Security`, and `Permissions-Policy` headers | Add report-only then enforced CSP compatible with AdSense/GA4/Firebase, HSTS (`max-age=31536000; includeSubDomains`), and `Permissions-Policy` |
| **SEC-06** | **MEDIUM** | `lib/tools/rate-limit.ts` | In-memory `Map` rate limiter does not share state across multiple Node/PM2 workers and resets on restart | Upgrade to Redis-backed sliding window using `lib/redis.ts` with in-memory fallback only when Redis is disabled |
| **SEC-07** | **LOW** | `lib/goldverse/huid-verify.ts` | `BIS_MOCK === "true"` returns mock HUID data | Ensure UI visibly labels `source === "mock"` as test/demo data and guard against accidental `BIS_MOCK=true` in production |

---

## 2. Ongoing Security-by-Design Controls

### 2.1 File Processing Security (ImageVerse / PDFVerse / MediaVerse)
- [ ] Prefer client-side processing so user documents never touch ContentVerse servers.
- [ ] On server upload routes (`pdf-extract`, `bank-statement/analyze`, `upload`), enforce strict `content-length` + byte limits, validate magic bytes (`%PDF-`, PNG/JPG/WebP headers), strip path traversal characters, and store zero user files when transient.
- [ ] Never implement fake PDF redaction (removable black boxes); only offer permanent rasterized redaction (`redact-image` / rasterized PDF pages) or verified content-stream removal.
- [ ] Never bypass password-protected PDFs; only unlock when the user supplies the known password.
- [ ] Never execute uploaded files or render untrusted SVG/HTML without strict sandboxing (`sandbox="allow-scripts"` without `allow-same-origin`).

### 2.2 URL Shortener & User-Generated Content (SocialVerse / Blogs)
- [ ] Validate `http://` / `https://` schemes only; block `javascript:`, `data:`, `file:`, private/loopback IPs (SSRF protection).
- [ ] Add phishing/blocklist domain screening, rate limiting, and a public abuse-report endpoint before launching URL Shortener.
- [ ] Sanitize all Markdown/HTML conversions (`html-converter`, `markdown-blocks.ts`) to prevent XSS.

### 2.3 Privacy, Sensitive Data & Analytics
- [ ] Never log or send JWTs, passwords, API keys, Aadhaar/PAN numbers, bank statement contents, personal notes, or health logs to GA4 or server logs.
- [ ] Keep `trackToolEvent` strictly limited to non-PII metadata (`tool_slug`, `module_hub`, `format`, `duration_ms`, `success`).
- [ ] Never cache `/api/moneyverse/*`, `/api/auth/*`, `/api/jobpilot/*`, or `/dashboard/*` in Service Worker or shared CDN caches.
- [ ] Provide explicit consent + clear deletion/export controls for MoneyVerse, HealthVerse, and DailyVerse cloud-synced data.
- [ ] Keep secrets exclusively in environment variables (never commit `.env*` or print credentials in docs/logs).
