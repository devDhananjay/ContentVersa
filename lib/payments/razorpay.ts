import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const AI_PASS_PRICE_INR = 499;
export const AI_PASS_AMOUNT_PAISE = AI_PASS_PRICE_INR * 100;
export const AI_PASS_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export function getRazorpayConfig() {
  const keyId =
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  return {
    configured: Boolean(keyId && keySecret),
    keyId,
    keySecret,
  };
}

export function aiPassSettingKey(userId: string) {
  return `ai.pass.user.${userId}`;
}

export async function hasAiPass(userId: string): Promise<boolean> {
  if (!userId || !isDatabaseConfigured()) return false;
  const row = await prisma.siteSetting.findUnique({
    where: { key: aiPassSettingKey(userId) },
    select: { valueJson: true },
  });
  const val = row?.valueJson as { active?: boolean; expiresAt?: string } | null;
  if (val?.active !== true) return false;
  if (val.expiresAt && new Date(val.expiresAt).getTime() <= Date.now()) {
    return false;
  }
  return true;
}

export async function grantAiPass(
  userId: string,
  details: { orderId: string; paymentId: string; amountPaise: number }
) {
  if (!isDatabaseConfigured()) {
    throw new Error("Database not configured");
  }
  const now = new Date();
  const expiresAt = new Date(now.getTime() + AI_PASS_DURATION_MS).toISOString();
  const payload = {
    active: true,
    plan: "AI_PRO_MONTHLY_499",
    amountInr: AI_PASS_PRICE_INR,
    orderId: details.orderId,
    paymentId: details.paymentId,
    unlockedAt: now.toISOString(),
    expiresAt,
  };
  await prisma.$transaction([
    prisma.siteSetting.upsert({
      where: { key: aiPassSettingKey(userId) },
      create: {
        key: aiPassSettingKey(userId),
        valueJson: payload,
      },
      update: {
        valueJson: payload,
      },
    }),
    prisma.siteSetting.upsert({
      where: { key: `ai.order.${details.orderId}` },
      create: {
        key: `ai.order.${details.orderId}`,
        valueJson: {
          userId,
          paymentId: details.paymentId,
          amountPaise: details.amountPaise,
          status: "PAID",
          paidAt: now.toISOString(),
          expiresAt,
        },
      },
      update: {
        valueJson: {
          userId,
          paymentId: details.paymentId,
          amountPaise: details.amountPaise,
          status: "PAID",
          paidAt: now.toISOString(),
          expiresAt,
        },
      },
    }),
  ]);
}

export async function createRazorpayAiOrder(userId: string) {
  const { configured, keyId, keySecret } = getRazorpayConfig();
  if (!configured) {
    throw new Error("Razorpay is not configured on the server.");
  }

  const receipt = `cv_ai_${userId.slice(-8)}_${Date.now().toString(36)}`.slice(0, 40);
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: AI_PASS_AMOUNT_PAISE,
      currency: "INR",
      receipt,
      notes: {
        userId,
        product: "ContentVerse AI Writing Assist & Article Pass",
      },
    }),
  });

  const data = (await res.json()) as {
    id?: string;
    amount?: number;
    currency?: string;
    error?: { description?: string };
  };

  if (!res.ok || !data.id) {
    throw new Error(data.error?.description || "Could not create Razorpay order.");
  }

  return {
    orderId: data.id,
    amount: data.amount ?? AI_PASS_AMOUNT_PAISE,
    currency: data.currency ?? "INR",
    keyId,
  };
}

export function verifyRazorpaySignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const { configured, keySecret } = getRazorpayConfig();
  if (!configured) return false;
  const expected = createHmac("sha256", keySecret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(input.signature.trim(), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
