"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Bell, X } from "lucide-react";
import { useSession } from "@/components/auth/use-session";
import { getFirebaseMessagingApp } from "@/lib/firebase-config-client";
import { getEditorialPushRegistration, getPublicPushRegistration, getPushRegistration } from "@/lib/firebase-messaging";

function reportPushEvent(id: string | undefined, event: "received" | "opened") {
  if (!id) return;
  void fetch("/api/notifications/receipt", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, event }),
    keepalive: true,
  }).catch(() => {});
}

export function PushForeground() {
  const { user } = useSession();
  const userId = user?.sub;
  const [messages, setMessages] = useState<{ title: string; body?: string; href: string; deliveryId?: string }[]>([]);
  const [message] = messages;

  useEffect(() => {
    const container = navigator.serviceWorker;
    if (!container) return;
    const openNotification = (event: MessageEvent) => {
      if (event.data?.type !== "cv:open-notification" || !(event.source instanceof ServiceWorker)) return;
      const worker = URL.parse(event.source.scriptURL);
      const target = URL.parse(event.data.url);
      if (worker?.origin !== location.origin || worker.pathname !== "/firebase-messaging-sw.js"
        || target?.origin !== location.origin) return;
      event.ports[0]?.postMessage(true);
      location.assign(target.href);
    };
    container.addEventListener("message", openNotification);
    return () => container.removeEventListener("message", openNotification);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let starting = false;
    const optedIn = () => Boolean(getEditorialPushRegistration() || getPublicPushRegistration() || (userId && getPushRegistration(userId)));
    async function sync() {
      if (cancelled || !optedIn()) {
        unsubscribe?.();
        unsubscribe = undefined;
        setMessages([]);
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
          const href = target?.origin === location.origin ? target.href : "/tools/alerts";
          const deliveryId = payload.data?.cvDeliveryId;
          reportPushEvent(deliveryId, "received");
          setMessages(previous => [...previous, { title, body: payload.notification?.body, href, deliveryId }]);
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
  const dismiss = () => setMessages(previous => previous.slice(1));

  return (
    <div className="fixed inset-x-3 top-[calc(var(--site-header-offset)+0.75rem)] z-[60] flex items-start gap-1 rounded-2xl border bg-card p-2.5 shadow-xl sm:left-auto sm:right-6 sm:w-[28rem] sm:p-3">
      <div className="min-w-0 flex-1" role="status" aria-atomic="true">
        <a href={message.href} onClick={() => {
          reportPushEvent(message.deliveryId, "opened");
          dismiss();
        }} className="group flex items-start gap-3 rounded-xl p-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Bell aria-hidden="true" className="size-5" />
          </span>
          <span className="min-w-0 flex-1 break-words">
            <span className="block text-base font-semibold leading-snug">{message.title}</span>
            {message.body && <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{message.body}</span>}
          </span>
          <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        </a>
      </div>
      <button type="button" aria-label="Dismiss notification" className="grid size-10 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground" onClick={dismiss}>
        <X aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
