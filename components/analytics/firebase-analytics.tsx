"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Keep the Firebase SDK off the initial rendering path. */
export function FirebaseAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    if (!pathname) return;
    const query = searchParams?.toString();
    const pagePath = query ? `${pathname}?${query}` : pathname;
    const pageLocation = window.location.href;
    const pageTitle = document.title;
    let cancelled = false;

    const track = async () => {
      try {
        const { getFirebaseAnalytics } = await import("@/lib/firebase");
        const analytics = await getFirebaseAnalytics();
        if (!analytics || cancelled) return;
        const { logEvent } = await import("firebase/analytics");
        if (!cancelled) {
          logEvent(analytics, "page_view", {
            page_path: pagePath,
            page_location: pageLocation,
            page_title: pageTitle,
          });
        }
      } catch {
        // Analytics must not interrupt navigation if the SDK is unavailable.
      }
    };

    const schedule = () => void track();
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
    };
  }, [pathname, searchParams]);

  return null;
}
