# ContentVerse 5,000+ Architecture Report

## 1. Current Stack
- **Framework:** Next.js 15.5.31 (App Router, Turbopack dev, standalone `build/server.js` prod)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS + ContentVerse design tokens (`--saffron`, `--neon-purple`, `bg-card`, `border-border/70`)
- **Database:** PostgreSQL + Prisma 5.22.0 (for editorial content, analytics, alerts, user accounts)
- **Tool Processing:** Client-side browser engines (`CalcToolClient`, `InteractiveToolWorkbench`) + dedicated API routes where external/server data is required.

## 2. Bottlenecks Identified at 2,000+ Scale & Fixes for 5,000–20,000+
1. **Bundle Coupling:** Previous `global1000` packs imported compute maps directly inside `*-tool-client.tsx`.
   - **Fix (`global3000`):** Split metadata (`manifest.ts`) from implementation (`packs/*.ts`). Client routers check `getGlobal3000Meta(slug)` and lazy-load only the target 50-tool pack via `loadGlobal3000Pack(packId)`.
2. **Static Prerendering Build Time & EC2 Disk:** Prerendering 5,000+ static tool pages at `next build` time increases build duration and `.next/server/app` size on the ~1 GB RAM / ~253 MB free disk EC2 host.
   - **Fix:** Hub `[tool]/page.tsx` routes use `dynamic = "force-dynamic"` + `dynamicParams = true` with `notFound()` validation, serving full SSR HTML + SEO metadata + JSON-LD on demand for all `global3000` tools.
3. **Duplicate Prevention:** All `global3000` slugs, titles, and paths are validated against `EXISTING_TOOL_INVENTORY.json` and `getUnifiedToolCatalog()` in automated validation before any batch is accepted.
