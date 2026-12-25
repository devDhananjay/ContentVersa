CREATE TABLE IF NOT EXISTS "BrowserPushDelivery" (
  "id" uuid PRIMARY KEY,
  "topic" text NOT NULL,
  "attemptedAt" timestamptz NOT NULL DEFAULT now(),
  "acceptedAt" timestamptz,
  "failedAt" timestamptz,
  "receivedAt" timestamptz,
  "openedAt" timestamptz
);

CREATE INDEX IF NOT EXISTS "BrowserPushDelivery_attemptedAt_idx"
  ON "BrowserPushDelivery" ("attemptedAt");
