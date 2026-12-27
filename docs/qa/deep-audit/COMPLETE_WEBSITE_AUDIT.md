# ContentVerse website audit

The audited application is the Next.js 15 App Router project at repository HEAD `524b3ac6e` plus the working-tree fixes listed in the changelog. The public site received read-only SEO checks. Browser fixtures, account writes, failure simulation, and the catalog crawl ran against disposable loopback previews. The previews used synthetic inputs and a separate PostgreSQL database.

The source inventory contains 5,035 tools, 14 hubs, 161 page templates, and 193 distinct API route templates. The concrete HTTP coverage includes catalog routes, locale variants, static paths, known location combinations, and paths enumerated by the local sitemaps. Database and provider-driven dynamic routes can have additional instances. [Website route inventory](WEBSITE_ROUTE_INVENTORY.json)

The stack uses React and Next.js for rendering and route handlers, Prisma/PostgreSQL for durable data, Redis with a memory fallback, and browser-based document, image, text and calculator engines. The test scope includes the homepage, directory and filters, multilingual text fixtures, locale routing, local recents and favorites, Versie chat and recommendations, PDF and image workflows, account lifecycle, and the associated API contracts. External integration families include finance, media catalogs, translation, geocoding, sports, alerts, payments, mail, cloud storage, Firebase and generative AI. [Tool inventory](TOOL_INVENTORY.json)

The completed crawl recorded 10,473 URLs and probes. It verified 10,433 direct checks and 37 redirect chains. Three noindex pages returned HTTP 200 but lacked an H1 in the captured markup. No catalog tool returned an unexpected 404 or 5xx in the final route results.

The manifest gives each tool its exact URL and evidence for routes, discovery, engine execution and available browser fixtures. A primary fixture covers the assertion described in the evidence. Full acceptance requires the remaining tool-specific cases in the brief. [Test manifest](TOOL_TEST_MANIFEST.json) · [Functional report](FUNCTIONAL_TEST_REPORT.json) · [Progress](QA_PROGRESS.json)

## Reproduce

Use Node 22 and a disposable PostgreSQL database. Set `DATABASE_URL` and a synthetic `JWT_SECRET`, run `npm ci`, `npx prisma db push --skip-generate`, and `npm run build`. Copy `public` and `.next/static` into the standalone preview before starting it. The CI workflow shows connected and disconnected preview startup and the isolated Playwright dependency installation.

- Core smoke is `node --import tsx scripts/tests/catalog-search-smoke.ts`.
- Focused browser flows are `node scripts/tests/tool-workflow-audit.cjs http://127.0.0.1:3087 <comma-separated-path-filters>`. Filter by a full path or a category substring. Set `DOCVERSE_PLAYWRIGHT_MODULE` to an installed Playwright module.
- API fixtures run with `QA_ORIGIN=http://127.0.0.1:3087 node --import tsx --test scripts/tests/qa-api.ts`.
- Full route batches run with `QA_ORIGIN=http://127.0.0.1:3087 node --import tsx scripts/tests/qa-catalog.ts --both-locales --crawl`. Results are appended after each group. Re-running retries blocked results. Set `QA_PATH_PREFIX` for a smaller batch.
- Exact-name discovery runs with `node --import tsx scripts/tests/qa-search-discovery.ts`.
- Refresh the manifests and progress with `node --import tsx scripts/tests/qa-report.ts` after copying verified regression outputs into the evidence directory.
- Keep evidence from distinct revisions and browser/provider configurations in separate folders. Record the tested configuration with each result. Set `QA_OUTPUT` to choose the evidence directory.

[Release decision](FINAL_PRODUCTION_READINESS_REPORT.md)

