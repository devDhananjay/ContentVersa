import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export type AlertTopic = "job_alerts" | "exam_alerts" | "gold_price_alerts";

export interface AlertSubscriptionRecord {
  topic: AlertTopic;
  email: string;
  frequency: "daily" | "weekly";
  preference: string;
  consent: true;
  active: boolean;
  unsubscribeToken: string;
  subscribedAt: string;
  updatedAt: string;
  unsubscribedAt?: string;
}

export interface BusinessEnquiryRecord {
  kind: "school_erp" | "sponsorship" | "api_access" | "seller_pilot";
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

export async function upsertAlertSubscription(input: {
  topic: AlertTopic;
  email: string;
  frequency: "daily" | "weekly";
  preference?: string;
}) {
  assertDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  const key = subKey(input.topic, normalizedEmail);
  const now = new Date().toISOString();

  const existing = await prisma.siteSetting.findUnique({ where: { key }, select: { valueJson: true } });
  const prev = existing?.valueJson as Partial<AlertSubscriptionRecord> | undefined;
  const wasActive = Boolean(prev?.active);
  const samePrefs =
    wasActive &&
    prev?.frequency === input.frequency &&
    (prev?.preference || "") === (input.preference?.trim() || "");

  const record: AlertSubscriptionRecord = {
    topic: input.topic,
    email: normalizedEmail,
    frequency: input.frequency,
    preference: input.preference?.trim() || "",
    consent: true,
    active: true,
    unsubscribeToken: prev?.unsubscribeToken || randomBytes(16).toString("hex"),
    subscribedAt: prev?.subscribedAt || now,
    updatedAt: now,
  };

  await prisma.siteSetting.upsert({
    where: { key },
    create: { key, valueJson: record as unknown as object },
    update: { valueJson: record as unknown as object },
  });

  return {
    duplicate: samePrefs,
    reactivated: Boolean(prev && !wasActive),
    unsubscribeToken: record.unsubscribeToken,
  };
}

export async function unsubscribeAlertByToken(token: string): Promise<{ found: boolean; topic?: string; email?: string }> {
  assertDb();
  const clean = token.trim();
  if (!/^[a-f0-9]{16,64}$/i.test(clean)) return { found: false };

  const rows = await prisma.siteSetting.findMany({
    where: { key: { startsWith: "alerts.sub." } },
    select: { key: true, valueJson: true },
  });
  const match = rows.find((r) => (r.valueJson as Partial<AlertSubscriptionRecord>)?.unsubscribeToken === clean);
  if (!match) return { found: false };

  const prev = match.valueJson as unknown as AlertSubscriptionRecord;
  const updated: AlertSubscriptionRecord = {
    ...prev,
    active: false,
    unsubscribedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await prisma.siteSetting.update({
    where: { key: match.key },
    data: { valueJson: updated as unknown as object },
  });
  return { found: true, topic: prev.topic, email: prev.email };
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
  institution: string;
  contactName: string;
  email: string;
  studentCount?: string;
  notes?: string;
}) {
  assertDb();
  const now = new Date().toISOString();
  const key = `enquiry.${input.kind}.${Date.now()}.${randomUUID().slice(0, 6)}`;
  const record: BusinessEnquiryRecord = {
    kind: input.kind,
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
  await prisma.siteSetting.create({ data: { key, valueJson: record as unknown as object } });
  return { key };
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
