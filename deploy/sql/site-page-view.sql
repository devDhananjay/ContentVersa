BEGIN;

CREATE TABLE IF NOT EXISTS "SitePageView" (
  "id" UUID PRIMARY KEY,
  "path" TEXT NOT NULL,
  "module" TEXT NOT NULL,
  "visitorKey" TEXT NOT NULL,
  "visitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "SitePageView_visitedAt_idx" ON "SitePageView" ("visitedAt");
CREATE INDEX IF NOT EXISTS "SitePageView_module_visitedAt_idx" ON "SitePageView" ("module", "visitedAt");

COMMIT;
