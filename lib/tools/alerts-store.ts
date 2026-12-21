import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { PARTNERSHIP_OFFERS, type PartnershipOffer } from "@/lib/site/partnership-offers";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";

import type { AlertTopic } from "./alert-topics";
export type { AlertTopic } from "./alert-topics";

export interface AlertSubscriptionRecord {
  topic: AlertTopic;
  email: string;
  frequency: "daily" | "weekly";
  preference: string;
  locale?: "en" | "hi";
  consent: true;
  active: boolean;
  unsubscribeToken: string;
  subscribedAt: string;
  updatedAt: string;
  unsubscribedAt?: string;
}

export interface BusinessEnquiryRecord {
  kind: "school_erp" | "sponsorship" | "api_access" | "seller_pilot" | "affiliate";
  offer?: PartnershipOffer["id"];
  institution: string;
  contactName: string;
  email: string;
  studentCount?: string;
  notes?: string;
  consent: true;
  status: "new" | "reviewed" | "contacted" | "closed";
  followUpNotes: string;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: string;
  lastEmailedAt?: string;
}

export class StorageUnavailableError extends Error {
  constructor() {
    super("Database storage is unavailable. Submission could not be persisted.");
  }
}

function assertDb() {
  if (!isDatabaseConfigured()) throw new StorageUnavailableError();
}

function subKey(topic: AlertTopic, email: string) {
  const hash = createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 24);
  return `alerts.sub.${topic}.${hash}`;
}

type AlertRequest = {
  topic: AlertTopic;
  email: string;
  frequency: "daily" | "weekly";
  preference?: string;
  locale?: "en" | "hi";
};

type PendingAlert = AlertRequest & { tokenHash: string; expiresAt: string };

const pendingPrefix = "alerts.pending.";
const subscriptionPrefix = "alerts.sub.";
const confirmationCooldown = 5 * 60_000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function requestAlertConfirmation(input: AlertRequest) {
  assertDb();
  const email = input.email.trim().toLowerCase();
  const preference = input.preference?.trim() || "";
  const key = subKey(input.topic, email);
  const existing = await prisma.siteSetting.findUnique({ where: { key }, select: { valueJson: true } });
  const previous = existing?.valueJson as Partial<AlertSubscriptionRecord> | undefined;
  if (previous?.active && previous.consent && previous.frequency === input.frequency &&
      (previous.preference || "") === preference && (previous.locale || "en") === (input.locale || "en")) {
    return null;
  }

  const pendingKey = key.replace(subscriptionPrefix, pendingPrefix);
  const token = randomBytes(24).toString("hex");
  const valueJson = {
    ...input,
    email,
    preference,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
  };

  const created = await prisma.siteSetting.createMany({ data: { key: pendingKey, valueJson }, skipDuplicates: true });
  if (!created.count) {
    const updated = await prisma.siteSetting.updateMany({
      where: { key: pendingKey, updatedAt: { lte: new Date(Date.now() - confirmationCooldown) } },
      data: { valueJson },
    });
    if (!updated.count) return null;
  }
  return { pendingKey, token };
}

export async function discardAlertConfirmation(pendingKey: string, token: string) {
  await prisma.siteSetting.deleteMany({
    where: { key: pendingKey, valueJson: { path: ["tokenHash"], equals: hashToken(token) } },
  });
}

export async function confirmAlertSubscription(token: string): Promise<boolean> {
  assertDb();
  if (!/^[a-f0-9]{48}$/.test(token)) return false;
  const tokenHash = hashToken(token);
  const where = { key: { startsWith: pendingPrefix }, valueJson: { path: ["tokenHash"], equals: tokenHash } };
  return prisma.$transaction(async (tx) => {
    const row = await tx.siteSetting.findFirst({ where, select: { key: true, valueJson: true } });
    if (!row) return false;
    const pending = row.valueJson as unknown as PendingAlert;
    if (!(Date.parse(pending.expiresAt) > Date.now())) return false;

    const consumed = await tx.siteSetting.deleteMany({ where: { ...where, key: row.key } });
    if (!consumed.count) return false;
    const key = subKey(pending.topic, pending.email);
    const existing = await tx.siteSetting.findUnique({ where: { key }, select: { valueJson: true } });
    const previous = existing?.valueJson as unknown as AlertSubscriptionRecord | undefined;
    const now = new Date().toISOString();
    const valueJson = {
      topic: pending.topic,
      email: pending.email,
      frequency: pending.frequency,
      preference: pending.preference || "",
      locale: pending.locale || "en",
      consent: true,
      active: true,
      unsubscribeToken: previous?.unsubscribeToken || randomBytes(16).toString("hex"),
      subscribedAt: previous?.subscribedAt || now,
      updatedAt: now,
    };
    await tx.siteSetting.upsert({
      where: { key },
      create: { key, valueJson },
      update: { valueJson },
    });
    return true;
  });
}

export async function unsubscribeAlertByToken(token: string): Promise<{ found: boolean }> {
  assertDb();
  if (!/^[a-f0-9]{16,64}$/i.test(token)) return { found: false };
  const where = { key: { startsWith: subscriptionPrefix }, valueJson: { path: ["unsubscribeToken"], equals: token } };
  for (let attempt = 0; attempt < 3; attempt++) {
    const match = await prisma.siteSetting.findFirst({ where, select: { key: true, valueJson: true, updatedAt: true } });
    if (!match) return { found: false };
    const record = match.valueJson as unknown as AlertSubscriptionRecord;
    if (!record.active) return { found: true };
    const now = new Date().toISOString();
    const updated = await prisma.siteSetting.updateMany({
      where: { key: match.key, updatedAt: match.updatedAt },
      data: { valueJson: { ...record, active: false, unsubscribedAt: now, updatedAt: now } },
    });
    if (updated.count) return { found: true };
  }
  throw new Error("Could not update the alert subscription.");
}

export async function listAlertSubscriptions() {
  if (!isDatabaseConfigured()) return [];
  const rows = await prisma.siteSetting.findMany({
    where: { key: { startsWith: "alerts.sub." } },
    orderBy: { updatedAt: "desc" },
    take: 500,
    select: { key: true, valueJson: true },
  });
  return rows.map((r) => ({ key: r.key, ...(r.valueJson as unknown as AlertSubscriptionRecord) }));
}

export async function createBusinessEnquiry(input: {
  kind: BusinessEnquiryRecord["kind"];
  offer?: PartnershipOffer["id"];
  submissionId?: string;
  institution: string;
  contactName: string;
  email: string;
  studentCount?: string;
  notes?: string;
}) {
  assertDb();
  const now = new Date().toISOString();
  const offerSubmission = input.offer && input.submissionId;
  const suffix = offerSubmission
    ? `${input.offer}.${offerSubmission}`
    : `${Date.now()}.${randomUUID().slice(0, 6)}`;
  const key = `enquiry.${input.kind}.${suffix}`;
  const record: BusinessEnquiryRecord = {
    kind: input.kind,
    ...(input.offer ? { offer: input.offer } : {}),
    institution: input.institution.trim(),
    contactName: input.contactName.trim(),
    email: input.email.trim().toLowerCase(),
    studentCount: input.studentCount?.trim(),
    notes: input.notes?.trim(),
    consent: true,
    status: "new",
    followUpNotes: "",
    createdAt: now,
    updatedAt: now,
  };
  const data = { key, valueJson: record as unknown as object };
  if (offerSubmission) {
    const { count } = await prisma.siteSetting.createMany({ data: [data], skipDuplicates: true });
    return { key, created: count === 1 };
  }
  await prisma.siteSetting.create({ data });
  return { key, created: true };
}

export async function getCommercialEnquiryCounts() {
  if (!isDatabaseConfigured()) return null;
  return safeDbQuery(null, async () => {
    const offers = await Promise.all(PARTNERSHIP_OFFERS.map(async (offer) => ({
      title: offer.title,
      count: await prisma.siteSetting.count({
        where: {
          key: { startsWith: `enquiry.${offer.kind}.` },
          valueJson: { path: ["offer"], equals: offer.id },
        },
      }),
    })));
    const sellerPilot = await prisma.siteSetting.count({ where: { key: { startsWith: "enquiry.seller_pilot." } } });
    return [...offers, { title: "Seller payout audit pilot", count: sellerPilot }];
  }, "commercial enquiry counts");
}

export async function listBusinessEnquiries() {
  if (!isDatabaseConfigured()) return [];
  const rows = await prisma.siteSetting.findMany({
    where: { key: { startsWith: "enquiry." } },
    orderBy: { updatedAt: "desc" },
    take: 200,
    select: { key: true, valueJson: true },
  });
  return rows.map((r) => ({ key: r.key, ...(r.valueJson as unknown as BusinessEnquiryRecord) }));
}

export async function updateBusinessEnquiry(
  key: string,
  patch: {
    status: BusinessEnquiryRecord["status"];
    followUpNotes: string;
    reviewedBy: string;
    lastEmailedAt?: string;
  },
) {
  assertDb();
  if (!key.startsWith("enquiry.")) throw new Error("Invalid enquiry key.");
  const row = await prisma.siteSetting.findUnique({ where: { key }, select: { valueJson: true } });
  if (!row) return false;
  const prev = row.valueJson as unknown as BusinessEnquiryRecord;
  const next: BusinessEnquiryRecord = {
    ...prev,
    status: patch.status,
    followUpNotes: patch.followUpNotes,
    reviewedBy: patch.reviewedBy,
    updatedAt: new Date().toISOString(),
    ...(patch.lastEmailedAt ? { lastEmailedAt: patch.lastEmailedAt } : {}),
  };
  await prisma.siteSetting.update({ where: { key }, data: { valueJson: next as unknown as object } });
  await prisma.siteSetting.create({
    data: {
      key: `audit.log.${Date.now()}.${randomUUID().slice(0, 8)}`,
      valueJson: { actorId: patch.reviewedBy, action: "update_enquiry", key, status: patch.status, at: next.updatedAt },
    },
  });
  return true;
}
