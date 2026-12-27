# Production deployment

- Release: `cvqa-20261227T095207Z`
- Active Next.js build: `ktfFSlHCZcrFde58GUOMv`
- Previous build: `SzlGP-4yga0PbBsyF6lCc`
- App runtime: Node.js 22.24.0, installed in the ContentVerse release
- Rollback: `/home/ec2-user/ContentVersa/.release-backups/cvqa-20261227T095207Z`

The production build used the published client configuration and passed Linux native-module checks for Sharp and Prisma before activation. Only the ContentVerse process was restarted. The existing production environment, data and uploads were preserved. The release required no database migration. Previous CSS and JavaScript assets were carried forward for cached pages.

Six public routes served the new build ID and returned HTTP 200. Live CSS and JavaScript returned HTTP 200 with the expected media types. Chromium confirmed the corrected month-end age calculation after hydration. A synthetic PDF returned its expected text and page count. PM2 reported the ContentVerse process online with no further restart during the checks.

[Public routes and assets](evidence/production/public-smoke.jsonl) · [Calculator](evidence/production/browser-smoke.jsonl) · [PDF extraction](evidence/production/pdf-smoke.jsonl)
