/**
 * Firebase Cloud Messaging (optional).
 * Requires service account JSON (FIREBASE_ADMIN_CREDENTIALS or secrets file).
 * Browser registration uses NEXT_PUBLIC_FIREBASE_VAPID_KEY.
 */

import {
  getFirebaseAdminCredentials,
  loadFirebaseAdminCredentialsJson,
} from "@/lib/firebase-admin-credentials";
import { getAppUrl } from "@/lib/app-url";

type PushPayload = {
  title: string;
  body: string;
  link?: string;
};

let warnedNoCredentials = false;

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
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwt,
      }),
    });
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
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
  return async (token: string, payload: PushPayload): Promise<SendResult> => {
    const link = payload.link ? URL.parse(payload.link, getAppUrl()) : null;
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
            webpush: link?.protocol === "https:" ? { fcmOptions: { link: link.href } } : undefined,
          },
        }),
      });
      if (res.ok) return "sent";
      const response = await res.json().catch(() => null);
      const details = response?.error?.details as Array<{ "@type"?: string; errorCode?: string }> | undefined;
      const code = Array.isArray(details) && details.find(
        (item) => item["@type"] === "type.googleapis.com/google.firebase.fcm.v1.FcmError",
      )?.errorCode;
      if (code === "UNREGISTERED") return "invalid";
      console.error("[fcm] send failed", res.status, code || response?.error?.status);
    } catch (err) {
      console.error("[fcm] send failed", err instanceof Error ? err.name : "");
    }
    return "failed";
  };
}

export async function sendPushToUser(userId: string, payload: PushPayload, options?: { publicTopic?: string }) {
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
    if (options?.publicTopic) {
      const { browserAlertKey } = await import("@/lib/tools/browser-alerts");
      const publicAlert = await prisma.siteSetting.findUnique({ where: { key: browserAlertKey(token) }, select: { valueJson: true } });
      if ((publicAlert?.valueJson as { topic?: string } | null)?.topic === options.publicTopic) continue;
    }
    const outcome = await send(token, payload);
    if (outcome === "sent") accepted++;
    if (outcome === "invalid") {
      await prisma.pushToken.deleteMany({ where: { id, userId, token, updatedAt } });
    }
  }
  return accepted;
}
