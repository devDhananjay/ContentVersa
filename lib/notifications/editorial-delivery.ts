import "server-only";

import { createHash } from "node:crypto";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { createPushSender } from "@/lib/notifications/push";
import type { EditorialPushTopic } from "./editorial-topics";

export const EDITORIAL_PUSH_PREFIX = "alerts.editorial.";

export type EditorialDevice = {
  token: string;
  channels: EditorialPushTopic[];
  locale: "en" | "hi";
};

export function editorialDeviceKey(token: string) {
  return EDITORIAL_PUSH_PREFIX + createHash("sha256").update(token).digest("hex");
}

export async function sendEditorialPush(
  channel: EditorialPushTopic,
  event: string,
  messages: Record<EditorialDevice["locale"], { title: string; body: string; link: string }>
) {
  const result = { matched: 0, sent: 0, invalid: 0, failed: 0, skipped: 0 };
  if (!isDatabaseConfigured()) return result;

  const where = {
    key: { startsWith: EDITORIAL_PUSH_PREFIX },
    valueJson: { path: ["channels"], array_contains: [channel] },
    updatedAt: { lte: new Date() },
  };
  const pageSize = 50;
  let cursor: string | undefined;
  let sender: ReturnType<typeof createPushSender> | undefined;

  for (;;) {
    const rows = await prisma.siteSetting.findMany({
      where: { ...where, ...(cursor ? { key: { ...where.key, gt: cursor } } : {}) },
      select: { key: true, valueJson: true, updatedAt: true },
      orderBy: { key: "asc" },
      take: pageSize,
    });
    if (!rows.length) break;

    const send = await (sender ??= createPushSender());
    if (!send) {
      result.matched = await prisma.siteSetting.count({ where });
      result.failed = result.matched;
      return result;
    }
    result.matched += rows.length;
    for (let i = 0; i < rows.length; i += 5) {
      await Promise.all(rows.slice(i, i + 5).map(async (row) => {
        const device = row.valueJson as unknown as EditorialDevice;
        const current = await prisma.siteSetting.findFirst({
          where: { key: row.key, updatedAt: row.updatedAt },
          select: { key: true },
        });
        if (!current) {
          result.skipped++;
          return;
        }
        const alertKey = `editorial:${channel}:${event}:${row.key}`;
        const { count } = await prisma.alertDispatch.createMany({ data: { alertKey }, skipDuplicates: true });
        if (!count) {
          result.skipped++;
          return;
        }
        const status = await send(device.token, messages[device.locale], channel);
        result[status]++;
        if (status === "invalid") {
          await prisma.siteSetting.deleteMany({ where: { key: row.key, updatedAt: row.updatedAt } });
        }
      }));
    }
    cursor = rows.at(-1)?.key;
    if (rows.length < pageSize) break;
  }
  return result;
}
