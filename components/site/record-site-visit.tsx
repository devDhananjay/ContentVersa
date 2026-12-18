"use client";

import * as React from "react";

const SESSION_FLAG = "cv_site_visit_sent";
const CLIENT_KEY = "cv_site_vid";

/** Records one unique site visitor per device; repeat hits do not inflate the count. */
export function RecordSiteVisit() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(SESSION_FLAG)) return;
    sessionStorage.setItem(SESSION_FLAG, "1");

    let clientKey: string | undefined;
    try {
      clientKey = localStorage.getItem(CLIENT_KEY) ?? undefined;
    } catch {
      clientKey = undefined;
    }

    fetch("/api/site/visit", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clientKey ? { clientKey } : {}),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { uniqueVisitors?: number; visitorKey?: string } | null) => {
        if (typeof data?.visitorKey === "string") {
          try {
            localStorage.setItem(CLIENT_KEY, data.visitorKey);
          } catch {
            /* private mode */
          }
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
