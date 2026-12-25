"use client";

import type { PushOptInEvent } from "./opt-in-events";

const storageKey = "cv.push.opt-in-day";
let activeDay: { date: string; id: string; events: PushOptInEvent[] } | undefined;

export function reportPushOptIn(event: PushOptInEvent) {
  try {
    const date = new Date().toISOString().slice(0, 10);
    if (activeDay?.date !== date) {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      activeDay = stored?.date === date && typeof stored.id === "string" && Array.isArray(stored.events)
        ? stored : { date, id: crypto.randomUUID(), events: [] };
    }
    const day = activeDay!;
    if (day.events.includes(event)) return;
    day.events.push(event);
    void fetch("/api/notifications/opt-in-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ id: day.id, event }),
    }).then(response => {
      if (!response.ok) throw new Error("Opt-in metric unavailable");
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      const events = stored?.id === day.id && Array.isArray(stored.events) ? stored.events : [];
      localStorage.setItem(storageKey, JSON.stringify({ date, id: day.id, events: [...new Set([...events, event])] }));
    }).catch(() => { day.events = day.events.filter(value => value !== event); });
  } catch { /* Enrollment works when browser storage is unavailable. */ }
}
