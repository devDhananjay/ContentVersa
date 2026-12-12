"use client";

import * as React from "react";
import { useSession } from "@/components/auth/use-session";

const PROMPT_KEY = "cv_notif_prompted";

/**
 * On site open (logged-in user): request notification permission if not set yet.
 * If already granted, register silently — no extra popup/banner.
 */
export function AutoPushPermission() {
  const { user, loading } = useSession();

  React.useEffect(() => {
    if (loading || !user) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;

    let cancelled = false;
    const run = async () => {
      const permission = Notification.permission;

      if (permission === "denied") return;
      if (permission === "default" && sessionStorage.getItem(PROMPT_KEY) === "1") return;

      const { registerFirebasePushToken } = await import("@/lib/firebase-messaging");
      if (cancelled) return;
      if (permission === "default") sessionStorage.setItem(PROMPT_KEY, "1");
      await registerFirebasePushToken({ askPermission: permission === "default" });
    };

    const t = window.setTimeout(run, 800);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [user, loading]);

  return null;
}
