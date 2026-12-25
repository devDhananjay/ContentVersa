import "server-only";

import { randomUUID } from "node:crypto";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function startPushDelivery(topic: string) {
  if (!isDatabaseConfigured()) return null;
  const id = randomUUID();
  try {
    await prisma.$executeRaw`
      INSERT INTO "BrowserPushDelivery" ("id", "topic") VALUES (${id}::uuid, ${topic})
    `;
    return id;
  } catch (error) {
    console.error("[push metrics] could not record attempt", error instanceof Error ? error.name : "");
    return null;
  }
}

export async function finishPushDelivery(id: string | null, accepted: boolean) {
  if (!id) return;
  try {
    await prisma.$executeRaw`
      UPDATE "BrowserPushDelivery"
      SET "acceptedAt" = CASE WHEN ${accepted} THEN now() ELSE "acceptedAt" END,
          "failedAt" = CASE WHEN ${accepted} THEN "failedAt" ELSE now() END
      WHERE "id" = ${id}::uuid
    `;
  } catch (error) {
    console.error("[push metrics] could not record send result", error instanceof Error ? error.name : "");
  }
}

export async function recordPushReceipt(id: string, opened: boolean) {
  await prisma.$executeRaw`
    UPDATE "BrowserPushDelivery"
    SET "receivedAt" = COALESCE("receivedAt", now()),
        "openedAt" = CASE WHEN ${opened} THEN COALESCE("openedAt", now()) ELSE "openedAt" END
    WHERE "id" = ${id}::uuid
      AND "attemptedAt" >= now() - interval '30 days'
      AND ("receivedAt" IS NULL OR (${opened} AND "openedAt" IS NULL))
  `;
}

export type PushDeliveryCounts = {
  topic: string;
  attempts: number;
  accepted: number;
  received: number;
  opened: number;
  failed: number;
};

export async function getPushDeliveryCounts(days: number): Promise<PushDeliveryCounts[] | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.$queryRaw<PushDeliveryCounts[]>`
      SELECT "topic", count(*)::int AS attempts,
             count(*) FILTER (WHERE "acceptedAt" IS NOT NULL)::int AS accepted,
             count(*) FILTER (WHERE "receivedAt" IS NOT NULL)::int AS received,
             count(*) FILTER (WHERE "openedAt" IS NOT NULL)::int AS opened,
             count(*) FILTER (WHERE "failedAt" IS NOT NULL)::int AS failed
      FROM "BrowserPushDelivery"
      WHERE "attemptedAt" >= now() - make_interval(days => ${days}::int)
      GROUP BY "topic"
    `;
  } catch (error) {
    console.error("[push metrics] could not read delivery report", error instanceof Error ? error.name : "");
    return null;
  }
}

export async function getPushOptInCounts(days: number) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await prisma.$queryRaw<{ event: string; count: number }[]>`
      SELECT "event", count(*)::int AS count
      FROM "BrowserPushOptIn"
      WHERE "day" > (now() AT TIME ZONE 'UTC')::date - ${days}::int
      GROUP BY "event"
    `;
  } catch (error) {
    console.error("[push metrics] could not read opt-in report", error instanceof Error ? error.name : "");
    return null;
  }
}
