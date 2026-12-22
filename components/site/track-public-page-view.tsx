"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { publicTrafficPath } from "@/lib/analytics/public-traffic-path";
import { getVisitorClientKey, saveVisitorClientKey } from "./visitor-client-key";

function recordPath(pathname: string) {
  const path = publicTrafficPath(pathname);
  if (!path) return;
  fetch("/api/site/page-view", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    body: JSON.stringify({ id: crypto.randomUUID(), path, clientKey: getVisitorClientKey() }),
  })
    .then((response) => response.ok ? response.json() : null)
    .then((data) => {
      if (typeof data?.visitorKey === "string") saveVisitorClientKey(data.visitorKey);
    })
    .catch(() => {});
}

export function TrackPublicPageView() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || last.current === pathname) return;
    last.current = pathname;
    recordPath(pathname);
  }, [pathname]);

  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted && last.current) recordPath(last.current);
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return null;
}
