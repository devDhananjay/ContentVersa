"use client";

import { getFirebaseMessagingApp, loadFirebasePublicConfig } from "@/lib/firebase-config-client";
import { ALERT_TOPICS, type AlertTopic } from "@/lib/tools/alert-topics";

const workerPath = "/firebase-messaging-sw.js";
const workerScope = "/firebase-push/";
const tokenKey = "cv.push.registration.v2";
const browserKey = "cv.push.public.v1";

export function getPublicPushRegistration(): { token: string; topic: AlertTopic; refreshedAt: number } | null {
  try {
    const value = JSON.parse(localStorage.getItem(browserKey) ?? "null");
    return typeof value?.token === "string" && ALERT_TOPICS.includes(value.topic) ? value : null;
  } catch { return null; }
}

export async function savePublicPush(topic: AlertTopic, locale: "en" | "hi", askPermission = true) {
  const previous = getPublicPushRegistration();
  const result = await getFirebaseDeviceToken(askPermission);
  if (!result.token) throw new Error(result.error ?? "Could not register this device.");
  const response = await fetch("/api/tools/browser-alerts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: result.token, previousToken: previous?.token, topic, locale }),
  });
  if (!response.ok) throw new Error("Could not save this device. Try again.");
  const record = { token: result.token, topic, refreshedAt: Date.now() };
  try { localStorage.setItem(browserKey, JSON.stringify(record)); } catch { /* Session state can still revoke it. */ }
  window.dispatchEvent(new Event("cv-push-change"));
  return record;
}

export async function disablePublicPush(token: string) {
  const response = await fetch("/api/tools/browser-alerts", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  if (!response.ok) throw new Error("Could not stop push on this device. Try again.");
  try { localStorage.removeItem(browserKey); } catch { /* Server delivery has stopped. */ }
  window.dispatchEvent(new Event("cv-push-change"));
}
type PushResult = { token: string | null; error?: string };
let messagingInit: Promise<PushResult> | null = null;

export function getPushRegistration(userId: string): string | null {
  try {
    const value = JSON.parse(localStorage.getItem(tokenKey) ?? "null");
    return value?.userId === userId && typeof value.token === "string" ? value.token : null;
  } catch { return null; }
}

async function waitForWorker(registration: ServiceWorkerRegistration) {
  if (registration.active?.state === "activated") return;
  const worker = registration.installing ?? registration.waiting ?? registration.active;
  if (!worker) throw new Error("Push service worker is unavailable.");
  await new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      worker.removeEventListener("statechange", check);
      window.clearTimeout(timeout);
      if (error) reject(error);
      else resolve();
    };
    const check = () => {
      if (worker.state === "activated") finish();
      if (worker.state === "redundant") finish(new Error("Push setup failed. Reload and try again."));
    };
    const timeout = window.setTimeout(() => finish(new Error("Push setup timed out. Try again.")), 10000);
    worker.addEventListener("statechange", check);
    check();
  });
}

export async function getFirebaseDeviceToken(askPermission = true): Promise<PushResult> {
  if (!window.isSecureContext || !("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
    return { token: null, error: "Push is unavailable in this browser." };
  }
  if (messagingInit) return messagingInit;
  messagingInit = (async () => {
    try {
      // Safari requires permission to be requested directly from the button gesture.
      const permission = Notification.permission === "default" && askPermission
        ? await Notification.requestPermission() : Notification.permission;
      if (permission !== "granted") {
        return { token: null, error: "Allow notifications in your browser’s site settings and try again." };
      }

      const config = await loadFirebasePublicConfig();
      const app = config?.vapidKey ? await getFirebaseMessagingApp() : null;
      if (!config?.vapidKey || !app) return { token: null, error: "Push is unavailable on this site." };
      const { getMessaging, getToken, isSupported } = await import("firebase/messaging");
      if (!(await isSupported())) return { token: null, error: "Push is unavailable in this browser." };

      const registration = await navigator.serviceWorker.register(workerPath, { scope: workerScope });
      await waitForWorker(registration);
      const token = await getToken(getMessaging(app), { vapidKey: config.vapidKey, serviceWorkerRegistration: registration });
      if (!token) throw new Error("Could not register this browser.");
      return { token };
    } catch (error) {
      return { token: null, error: error instanceof Error ? error.message : "Push registration failed." };
    } finally {
      messagingInit = null;
    }
  })();
  return messagingInit;
}
