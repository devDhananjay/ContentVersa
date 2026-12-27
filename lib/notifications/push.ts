/**
 * Firebase Cloud Messaging (optional).
 * Requires service account JSON (FIREBASE_ADMIN_CREDENTIALS or secrets file).
 * Browser registration uses NEXT_PUBLIC_FIREBASE_VAPID_KEY.
 */

import {
  getFirebaseAdminCredentials,
  loadFirebaseAdminCredentialsJson,
} from "@/lib/firebase-admin-credentials";
import type { EditorialPushTopic } from "@/lib/notifications/editorial-topics";
import { getAppUrl } from "@/lib/app-url";
import { finishPushDelivery, startPushDelivery } from "@/lib/notifications/push-delivery-metrics";

type PushPayload = {
  title: string;
  body: string;
  link?: string;
};

let warnedNoCredentials = false;
let cachedAccessToken: { token: string; expiresAt: number } | null = null;

/** Why server-side FCM send is unavailable (empty env, bad JSON, etc.). */
export function getFirebaseAdminPushStatus(): {
  configured: boolean;
  reason?: "missing" | "empty" | "invalid_json" | "incomplete";
  source?: "env" | "file";
} {
  const fromEnv = process.env.FIREBASE_ADMIN_CREDENTIALS?.trim();
  if (fromEnv && fromEnv !== '""' && fromEnv !== "''") {
    const creds = getFirebaseAdminCredentials();
    if (creds) return { configured: true, source: "env" };
    try {
      JSON.parse(fromEnv);
      return { configured: false, reason: "incomplete", source: "env" };
    } catch {
      return { configured: false, reason: "invalid_json", source: "env" };
    }
  }

  const raw = loadFirebaseAdminCredentialsJson();
  if (!raw) return { configured: false, reason: "missing" };
  const creds = getFirebaseAdminCredentials();
  if (creds) return { configured: true, source: "file" };
  try {
    JSON.parse(raw);
    return { configured: false, reason: "incomplete", source: "file" };
  } catch {
    return { configured: false, reason: "invalid_json", source: "file" };
  }
}

async function getAccessToken(): Promise<string | null> {
  if (cachedAccessToken && Date.now() < cachedAccessToken.expiresAt) {
    return cachedAccessToken.token;
  }
  const creds = getFirebaseAdminCredentials();
  if (!creds) return null;

  try {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(
      JSON.stringify({ alg: "RS256", typ: "JWT" })
    ).toString("base64url");
    const claim = Buffer.from(
      JSON.stringify({
        iss: creds.client_email,
        sub: creds.client_email,
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
        scope: "https://www.googleapis.com/auth/firebase.messaging",
      })
    ).toString("base64url");

    const crypto = await import("crypto");
    const signInput = `${header}.${claim}`;
    const signature = crypto
      .createSign("RSA-SHA256")
      .update(signInput)
      .sign(creds.private_key.replace(/\\n/g, "\n"), "base64url");

    const jwt = `${signInput}.${signature}`;
    let tokenJson: { access_token?: string; expires_in?: number } = {};
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          signal: AbortSignal.timeout(10000),
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
            assertion: jwt,
          }),
        });
        tokenJson = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
        if (tokenJson.access_token) break;
      } catch (err) {
        if (attempt === 3) throw err;
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    }
    if (tokenJson.access_token) {
      const ttlMs = Math.max(60, (tokenJson.expires_in ?? 3600) - 300) * 1000;
      cachedAccessToken = { token: tokenJson.access_token, expiresAt: Date.now() + ttlMs };
    }
    return tokenJson.access_token ?? null;
  } catch (err) {
    console.error("[fcm] token error", err);
    return null;
  }
}

type SendResult = "sent" | "invalid" | "failed";

export async function createPushSender() {
  const accessToken = await getAccessToken();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || getFirebaseAdminCredentials()?.project_id;
  if (!accessToken || !projectId) return null;

  const url = `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`;
  return async (token: string, payload: PushPayload, topic = "account"): Promise<SendResult> => {
    const link = payload.link ? URL.parse(payload.link, getAppUrl()) : null;
    const deliveryId = await startPushDelivery(topic);
    let accepted = false;
    try {
      const res = await fetch(url, {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: {
            token,
            notification: { title: payload.title, body: payload.body },
            data: deliveryId ? { cvDeliveryId: deliveryId } : undefined,
            webpush: link?.protocol === "https:" ? { fcmOptions: { link: link.href } } : undefined,
          },
        }),
      });
      if (res.ok) {
        accepted = true;
        return "sent";
      }
      const response = await res.json().catch(() => null);
      const details = response?.error?.details as Array<{ "@type"?: string; errorCode?: string }> | undefined;
      const code = Array.isArray(details) && details.find(
        (item) => item["@type"] === "type.googleapis.com/google.firebase.fcm.v1.FcmError",
      )?.errorCode;
      if (code === "UNREGISTERED") return "invalid";
      console.error("[fcm] send failed", res.status, code || response?.error?.status);
    } catch (err) {
      console.error("[fcm] send failed", err instanceof Error ? err.name : "");
    } finally {
      await finishPushDelivery(deliveryId, accepted);
    }
    return "failed";
  };
}

export async function sendPushToUser(userId: string, payload: PushPayload, options?: { publicTopic?: string; editorialTopic?: EditorialPushTopic }) {
  const { prisma, isDatabaseConfigured } = await import("@/lib/prisma");
  if (!isDatabaseConfigured()) return 0;

  const tokens = await prisma.pushToken.findMany({
    where: { userId },
    select: { id: true, token: true, updatedAt: true },
  });
  if (!tokens.length) return 0;

  const send = await createPushSender();
  if (!send) {
    if (!warnedNoCredentials) {
      warnedNoCredentials = true;
      console.warn("[fcm] Firebase push is unavailable.");
    }
    return 0;
  }

  let accepted = 0;
  for (const { id, token, updatedAt } of tokens) {
    if (options?.editorialTopic) {
      const { editorialDeviceKey } = await import("@/lib/notifications/editorial-delivery");
      const editorial = await prisma.siteSetting.findUnique({
        where: { key: editorialDeviceKey(token) },
        select: { valueJson: true },
      });
      if ((editorial?.valueJson as { channels?: string[] } | null)?.channels?.includes(options.editorialTopic)) continue;
    }
    if (options?.publicTopic) {
      const { browserAlertKey } = await import("@/lib/tools/browser-alerts");
      const publicAlert = await prisma.siteSetting.findUnique({ where: { key: browserAlertKey(token) }, select: { valueJson: true } });
      if ((publicAlert?.valueJson as { topic?: string } | null)?.topic === options.publicTopic) continue;
    }
    const outcome = await send(token, payload, options?.editorialTopic ?? (options?.publicTopic ? "tools" : "account"));
    if (outcome === "sent") accepted++;
    if (outcome === "invalid") {
      await prisma.pushToken.deleteMany({ where: { id, userId, token, updatedAt } });
    }
  }
  return accepted;
}

export async function sendPushToUsersBulk(
  userIds: string[],
  payload: PushPayload,
  topic = "news"
): Promise<{ matched: number; sent: number; invalid: number; failed: number }> {
  const stats = { matched: 0, sent: 0, invalid: 0, failed: 0 };
  if (!userIds.length) return stats;
  const { prisma, isDatabaseConfigured } = await import("@/lib/prisma");
  if (!isDatabaseConfigured()) return stats;

  const tokens = await prisma.pushToken.findMany({
    where: { userId: { in: userIds } },
    select: { id: true, userId: true, token: true, updatedAt: true },
  });
  stats.matched = tokens.length;
  if (!tokens.length) return stats;

  const send = await createPushSender();
  if (!send) {
    if (!warnedNoCredentials) {
      warnedNoCredentials = true;
      console.warn("[fcm] Firebase push is unavailable.");
    }
    stats.failed = tokens.length;
    return stats;
  }

  for (const { id, userId, token, updatedAt } of tokens) {
    const outcome = await send(token, payload, topic);
    if (outcome === "sent") stats.sent++;
    else if (outcome === "invalid") {
      stats.invalid++;
      await prisma.pushToken.deleteMany({ where: { id, userId, token, updatedAt } });
    } else {
      stats.failed++;
    }
  }
  return stats;
}

/**
 * Broadcast a push notification to ALL registered devices:
 * both logged-in user tokens (PushToken) and guest browser tokens (alerts.editorial.* / alerts.browser.*),
 * deduplicated by token.
 */
export async function sendPushToAllSubscribers(
  payload: PushPayload,
  topic: EditorialPushTopic = "trending"
): Promise<{ matched: number; sent: number; invalid: number; failed: number }> {
  const stats = { matched: 0, sent: 0, invalid: 0, failed: 0 };
  const { prisma, isDatabaseConfigured } = await import("@/lib/prisma");
  if (!isDatabaseConfigured()) return stats;

  const [userTokens, guestSettings] = await Promise.all([
    prisma.pushToken.findMany({
      select: { id: true, userId: true, token: true, updatedAt: true },
    }),
    prisma.siteSetting.findMany({
      where: { key: { startsWith: "alerts.editorial." } },
      select: { key: true, valueJson: true, updatedAt: true },
    }),
  ]);

  const byToken = new Map<string, { kind: "user" | "guest"; id?: string; userId?: string; key?: string; updatedAt: Date }>();
  for (const row of userTokens) {
    if (row.token) byToken.set(row.token, { kind: "user", id: row.id, userId: row.userId, updatedAt: row.updatedAt });
  }
  for (const row of guestSettings) {
    const device = row.valueJson as { token?: string; channels?: EditorialPushTopic[] } | null;
    const tok = device?.token;
    if (!tok) continue;
    if (!device?.channels?.includes(topic)) {
      byToken.delete(tok);
    } else if (!byToken.has(tok)) {
      byToken.set(tok, { kind: "guest", key: row.key, updatedAt: row.updatedAt });
    }
  }

  stats.matched = byToken.size;
  if (!stats.matched) return stats;

  const send = await createPushSender();
  if (!send) {
    if (!warnedNoCredentials) {
      warnedNoCredentials = true;
      console.warn("[fcm] Firebase push is unavailable.");
    }
    stats.failed = stats.matched;
    return stats;
  }

  const entries = [...byToken.entries()];
  for (let i = 0; i < entries.length; i += 5) {
    await Promise.all(
      entries.slice(i, i + 5).map(async ([token, meta]) => {
        const outcome = await send(token, payload, topic);
        if (outcome === "sent") stats.sent++;
        else if (outcome === "invalid") {
          stats.invalid++;
          if (meta.kind === "user" && meta.id && meta.userId) {
            await prisma.pushToken.deleteMany({ where: { id: meta.id, userId: meta.userId, token, updatedAt: meta.updatedAt } });
          } else if (meta.kind === "guest" && meta.key) {
            await prisma.siteSetting.deleteMany({ where: { key: meta.key, updatedAt: meta.updatedAt } });
          }
        } else {
          stats.failed++;
        }
      })
    );
  }
  return stats;
}
