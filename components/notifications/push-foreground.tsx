"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useSession } from "@/components/auth/use-session";
import { getFirebaseMessagingApp } from "@/lib/firebase-config-client";
import { getPublicPushRegistration, getPushRegistration } from "@/lib/firebase-messaging";

export function PushForeground() {
  const { user } = useSession();
  const userId = user?.sub;
  const [message, setMessage] = useState<{ title: string; body?: string; href: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let starting = false;
    const optedIn = () => Boolean(getPublicPushRegistration() || (userId && getPushRegistration(userId)));
    async function sync() {
      if (cancelled || !optedIn()) {
        unsubscribe?.();
        unsubscribe = undefined;
        setMessage(null);
        return;
      }
      if (unsubscribe || starting) return;
      starting = true;
      try {
        const app = await getFirebaseMessagingApp();
        if (!app || cancelled) return;
        const { isSupported, getMessaging, onMessage } = await import("firebase/messaging");
        if (!(await isSupported()) || cancelled || !optedIn()) return;
        unsubscribe = onMessage(getMessaging(app), (payload) => {
          const title = payload.notification?.title;
          if (!title) return;
          const target = URL.parse(payload.fcmOptions?.link ?? "/tools/alerts", location.origin);
          setMessage({ title, body: payload.notification?.body, href: target?.origin === location.origin ? target.href : "/tools/alerts" });
        });
      } catch { /* Background delivery remains handled by Firebase. */ }
      finally { starting = false; }
    }

    const refresh = () => void sync();
    refresh();
    window.addEventListener("cv-push-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      cancelled = true;
      unsubscribe?.();
      window.removeEventListener("cv-push-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [userId]);

  if (!message) return null;
  return (
    <div className="fixed inset-x-3 bottom-24 z-50 flex max-w-sm items-start gap-3 rounded-2xl border bg-card p-4 shadow-lg sm:left-auto sm:right-6">
      <div className="min-w-0 flex-1" role="status">
        <a href={message.href} className="block font-semibold hover:underline">{message.title}</a>
        {message.body && <p className="mt-1 text-sm text-muted-foreground">{message.body}</p>}
      </div>
      <button type="button" aria-label="Dismiss notification" className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-muted" onClick={() => setMessage(null)}><X aria-hidden="true" className="size-4" /></button>
    </div>
  );
}
