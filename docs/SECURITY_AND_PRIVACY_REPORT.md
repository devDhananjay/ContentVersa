# ContentVerse — Security & Privacy Report

**Audit Date:** 2026-12-24

## 1. HTTP Security Headers (`next.config.ts`)
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `Content-Security-Policy` configured in `next.config.ts`.

## 2. Client-Side Privacy & Workflow Handoff
- PDF/Image processing (`compress-pdf`, `merge-pdf`, `split-pdf`, `images-to-pdf`, DocVerse image tools) runs in the browser without uploading files to ContentVerse servers.
- New connected workflow handoff (`lib/tools/workflow-handoff.ts`) stores calculator state strictly in `sessionStorage` and carried-over files strictly in browser `IndexedDB` (`cv-workflow-files`) with a 15-minute TTL, 25 MB cap, and explicit user dismiss/use controls.
- Analytics (`trackToolEvent`) tracks event names and `tool_slug` only — never raw inputs, file contents, or PII.

## 3. Admin & API Hardening
- Admin routes (`/admin/*`) and APIs enforce session authentication + role checks (`isAdminRole` / `requireAdminApi`).
- `GET /api/admin/translations` validates `status` against `["DRAFT", "READY", "PUBLISHED"]` (`400` on invalid input).
- No secrets or `.env` files are committed or packaged in standalone `build/`.
