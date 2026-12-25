# ContentVerse — Performance Report

**Date:** 2026-12-24

## 1. Architecture & Bundle Optimizations
- Next.js 15 standalone build (`output: "standalone"`) with route-level code splitting.
- Client-side processing for PDF/Image tools (`pdf-lib`, Canvas API, Web Workers) minimizes server CPU and bandwidth.
- Admin analytics & stats queries cached via `unstable_cache` (`revalidate: 120`) in `lib/data/admin-platform-stats.ts`.
- Live production server (`ec2-user`, 916 MB RAM) enforces `--max-old-space-size=384` in `scripts/pm2-start.sh` and PM2 `--max-memory-restart 450M`.

## 2. Measured Metrics & Limitations
- **Lighthouse / Lab Core Web Vitals (LCP, INP, CLS):** **Not measured in this session.** `lighthouse`, `google-chrome`, and `playwright` binaries are not installed in this environment, and Chrome DevTools MCP could not connect (`DevToolsActivePort` missing).
- **No scores have been fabricated.**
- **Observed Production Bottleneck:** EC2 instance RAM (`916 MB`) causes periodic PM2 memory restarts when `next-app` exceeds `450 MB` RSS.

## 3. Recommended Next Measurement Steps
1. Run `npx lighthouse https://contentverse.co.in --preset=desktop` and mobile preset once Chrome/Lighthouse is available to record baseline LCP/INP/CLS.
2. Monitor EC2 swap/RSS or upgrade EC2 instance memory if `next-app` restart frequency impacts user latency.
