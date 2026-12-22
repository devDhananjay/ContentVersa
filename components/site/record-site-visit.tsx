"use client";

import * as React from "react";
import { getVisitorClientKey, saveVisitorClientKey } from "./visitor-client-key";

const SESSION_FLAG = "cv_site_visit_sent";

/** Records one unique site visitor per device; repeat hits do not inflate the count. */
export function RecordSiteVisit() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (sessionStorage.getItem(SESSION_FLAG)) return;
      sessionStorage.setItem(SESSION_FLAG, "1");
    } catch {
      // Record the first visit even when session storage is blocked.
    }

    fetch("/api/site/visit", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientKey: getVisitorClientKey() }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { uniqueVisitors?: number; visitorKey?: string } | null) => {
        if (typeof data?.visitorKey === "string") {
          saveVisitorClientKey(data.visitorKey);
        }
        if (typeof data?.uniqueVisitors === "number") {
          window.dispatchEvent(
            new CustomEvent("cv-site-visit", {
              detail: { uniqueVisitors: data.uniqueVisitors },
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  return null;
}
