"use client";

import { getFirebaseMessagingApp, loadFirebasePublicConfig } from "@/lib/firebase-config-client";
import { ALERT_TOPICS, type AlertTopic } from "@/lib/tools/alert-topics";

import { EDITORIAL_PUSH_TOPICS, type EditorialPushTopic } from "@/lib/notifications/editorial-topics";

const editorialKey = "cv.push.editorial.v1";

type EditorialRegistration = { token: string; channels: EditorialPushTopic[]; refreshedAt: number };
let editorialInMemory: EditorialRegistration | null = null;

export function getEditorialPushRegistration(): EditorialRegistration | null {
  try {
    const saved = JSON.parse(localStorage.getItem(editorialKey) ?? "null");
    if (typeof saved?.token === "string" && Array.isArray(saved.channels)
      && saved.channels.length > 0 && saved.channels.every((channel: EditorialPushTopic) => EDITORIAL_PUSH_TOPICS.includes(channel))) {
      return saved;
    }
  } catch { return editorialInMemory; }
  return editorialInMemory;
}

export async function updateEditorialPush(channels: EditorialPushTopic[], locale: "en" | "hi", askPermission = true) {
  const previous = getEditorialPushRegistration();
  let registration: EditorialRegistration | null = null;
  if (channels.length > 0) {
    const { token, error } = await getFirebaseDeviceToken(askPermission);
    if (!token) throw new Error(error ?? "Could not register this device.");
    const response = await fetch("/api/notifications/browser", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, previousToken: previous?.token, channels, locale }),
    });
    if (!response.ok) throw new Error("Could not save notifications. Try again.");
    registration = { token, channels, refreshedAt: Date.now() };
  } else if (previous) {
    const response = await fetch("/api/notifications/browser", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: previous.token }),
    });
    if (!response.ok) throw new Error("Could not turn off notifications. Try again.");
  }
  try {
    if (registration) localStorage.setItem(editorialKey, JSON.stringify(registration));
    else localStorage.removeItem(editorialKey);
    editorialInMemory = null;
  } catch { editorialInMemory = registration; }
  window.dispatchEvent(new Event("cv-push-change"));
  return registration;
}

const workerPath = "/firebase-messaging-sw.js";
const workerScope = "/firebase-push/";
const tokenKey = "cv.push.registration.v2";
const browserKey = "cv.push.public.v1";

// Permission may remain granted after Safari has removed the underlying push registration.
export async function hasEditorialPushSubscription(): Promise<boolean> {
  const registration = await navigator.serviceWorker.getRegistration(workerScope);
  return registration?.scope === new URL(workerScope, location.origin).href
    && Boolean(await registration.pushManager.getSubscription());
}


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

type PreparedPush = {
  registration: ServiceWorkerRegistration;
  applicationServerKey: Uint8Array<ArrayBuffer>;
  getDeviceToken: () => Promise<string>;
};
let preparedPush: PreparedPush | null = null;
let preparingPush: Promise<PreparedPush> | null = null;

function browserSupportsPush() {
  return window.isSecureContext && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
}

async function prepareBrowserPush(): Promise<PreparedPush> {
  if (preparedPush?.registration.active?.state === "activated") return preparedPush;
  if (preparingPush) return preparingPush;
  preparingPush = (async () => {
    const [config, app, messaging] = await Promise.all([
      loadFirebasePublicConfig(), getFirebaseMessagingApp(), import("firebase/messaging"),
    ]);
    if (!config?.vapidKey || !app) throw new Error("Push is unavailable on this site.");
    if (!(await messaging.isSupported())) throw new Error("Push is unavailable in this browser.");
    const base64 = config.vapidKey.replace(/-/g, "+").replace(/_/g, "/");
    const applicationServerKey = Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
      character => character.charCodeAt(0));
    const registration = await navigator.serviceWorker.register(workerPath, { scope: workerScope });
    await waitForWorker(registration);
    preparedPush = {
      registration,
      applicationServerKey,
      getDeviceToken: () => messaging.getToken(messaging.getMessaging(app), {
        vapidKey: config.vapidKey,
        serviceWorkerRegistration: registration,
      }),
    };
    return preparedPush;
  })();
  try {
    return await preparingPush;
  } finally {
    preparingPush = null;
  }
}

export async function prepareEditorialPush(): Promise<boolean> {
  if (!browserSupportsPush()) return false;
  await prepareBrowserPush();
  return true;
}

function pushRegistrationError(error: unknown): string {
  if (Notification.permission === "denied") {
    return "Allow notifications in your browser’s site settings and try again.";
  }
  const message = error instanceof Error ? error.message : "";
  if (/push service not available|registration failed|aborterror/i.test(message) ||
      (error instanceof DOMException && error.name === "AbortError")) {
    return "Your browser couldn’t reach its push service. Reopen the browser, check your connection, and try Enable notifications again.";
  }
  return message || "Push registration failed.";
}

export async function getFirebaseDeviceToken(askPermission = true): Promise<PushResult> {
  if (!browserSupportsPush()) return { token: null, error: "Push is unavailable in this browser." };
  if (messagingInit) return messagingInit;
  messagingInit = (async () => {
    try {
      if (askPermission && preparedPush?.registration.active?.state === "activated" &&
          Notification.permission !== "denied") {
        const { registration, applicationServerKey, getDeviceToken } = preparedPush;
        // A first subscription in Safari must begin inside the user's click.
        await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
        const token = await getDeviceToken();
        if (!token) throw new Error("Could not register this browser.");
        return { token };
      }

      const permission = Notification.permission === "default" && askPermission
        ? await Notification.requestPermission() : Notification.permission;
      if (permission !== "granted") {
        return { token: null, error: "Allow notifications in your browser’s site settings and try again." };
      }
      const { getDeviceToken } = await prepareBrowserPush();
      const token = await getDeviceToken();
      if (!token) throw new Error("Could not register this browser.");
      return { token };
    } catch (error) {
      return { token: null, error: pushRegistrationError(error) };
    }
  })();
  try {
    return await messagingInit;
  } finally {
    messagingInit = null;
  }
}
