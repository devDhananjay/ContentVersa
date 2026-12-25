CREATE TABLE IF NOT EXISTS "BrowserPushOptIn" (
  "day" date NOT NULL,
  "browserId" uuid NOT NULL,
  "event" text NOT NULL,
  PRIMARY KEY ("day", "browserId", "event")
);
