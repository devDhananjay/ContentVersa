import "server-only";

import { createHash } from "node:crypto";
import type { AlertTopic } from "./alert-topics";

export const BROWSER_ALERT_PREFIX = "alerts.browser.";

export type BrowserAlert = {
  token: string;
  topic: AlertTopic;
  locale: "en" | "hi";
  updatedAt: string;
};

export function browserAlertKey(token: string) {
  return BROWSER_ALERT_PREFIX + createHash("sha256").update(token).digest("hex");
}
