"use client";

import * as React from "react";

export function SwRegister() {
  const [offline, setOffline] = React.useState(false);
  const [waitingWorker, setWaitingWorker] = React.useState<ServiceWorker | null>(null);

  React.useEffect(() => {
    setOffline(typeof navigator !== "undefined" ? !navigator.onLine : false);
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);

    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" || window.location.hostname === "localhost")
    ) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          if (reg.waiting) {
            setWaitingWorker(reg.waiting);
          }
          reg.addEventListener("updatefound", () => {
            const nextWorker = reg.installing;
            if (!nextWorker) return;
            nextWorker.addEventListener("statechange", () => {
              if (nextWorker.state === "installed" && navigator.serviceWorker.controller) {
                setWaitingWorker(nextWorker);
              }
            });
          });
        })
        .catch(() => undefined);
    }

    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  if (!offline && !waitingWorker) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 left-3 z-50 flex flex-wrap items-center gap-2 rounded-xl border border-slate-300 bg-slate-900 px-3 py-2 text-xs text-white shadow-lg dark:border-slate-700"
    >
      {offline ? (
        <span>Offline mode — browser-based tools work; live APIs are paused.</span>
      ) : null}
      {waitingWorker ? (
        <button
          type="button"
          onClick={() => {
            waitingWorker.postMessage({ type: "SKIP_WAITING" });
            window.location.reload();
          }}
          className="rounded-md bg-primary px-2 py-0.5 font-semibold text-primary-foreground hover:bg-primary/85"
        >
          Update ready · Refresh
        </button>
      ) : null}
    </div>
  );
}
