"use client";

import * as React from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";

const CONSENT_KEY = "cv.cookie.consent.v1";

export function CookieConsentBanner() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    try {
      if (!localStorage.getItem(CONSENT_KEY)) {
        setVisible(true);
      }
    } catch {
      /* Ignore storage errors */
    }
  }, []);

  function choose(value: "all" | "essential") {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* Ignore storage errors */
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie preferences"
      data-floating-obstacle
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur sm:left-auto sm:right-4"
    >
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-2 text-xs text-muted-foreground">
          <p className="text-sm font-semibold text-foreground">Cookies &amp; Privacy</p>
          <p>
            ContentVerse uses essential cookies for preferences and analytics/advertising cookies (AdSense/GA4). Read our{" "}
            <Link href="/cookies" className="text-primary underline">
              Cookie Policy
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="button" size="sm" onClick={() => choose("all")}>
              Accept all
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => choose("essential")}>
              Essential only
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
