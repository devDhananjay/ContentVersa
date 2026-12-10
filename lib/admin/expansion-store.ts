import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";
import { EDITORIAL_STAGES } from "@/lib/admin/editorial-constants";

export { EDITORIAL_STAGES };

export const editorialItemSchema = z.object({
  title: z.string().trim().min(3).max(160),
  topicCluster: z.string().trim().min(2).max(80),
  targetKeyword: z.string().trim().min(2).max(120),
  searchIntent: z.enum(["informational", "transactional", "navigational"]),
  stage: z.enum(EDITORIAL_STAGES),
  assignedAuthor: z.string().trim().min(2).max(80),
  targetDate: z.string().date(),
  sourceVerified: z.boolean(),
  copyrightChecked: z.boolean(),
  notes: z.string().trim().max(500).default(""),
});

export type EditorialItem = z.infer<typeof editorialItemSchema> & { id: string; updatedAt: string };

export const redirectRuleSchema = z.object({
  source: z.string().trim().startsWith("/").max(200),
  destination: z.string().trim().startsWith("/").max(200),
  code: z.enum(["301", "302"]),
  active: z.boolean(),
});

export type RedirectRule = z.infer<typeof redirectRuleSchema> & { id: string };

export const adsenseConfigSchema = z.object({
  enabled: z.boolean(),
  publisherId: z.string().trim().max(60),
  horizontalSlot: z.string().trim().max(40),
  inArticleSlot: z.string().trim().max(40),
  sidebarSlot: z.string().trim().max(40),
  disabledHubs: z.array(z.string()).default([]),
  excludedPaths: z.array(z.string()).default(["/tools/docverse"]),
});

export type AdsenseConfig = z.infer<typeof adsenseConfigSchema>;

export const DEFAULT_ADSENSE_CONFIG: AdsenseConfig = {
  enabled: false,
  publisherId: "",
  horizontalSlot: "",
  inArticleSlot: "",
  sidebarSlot: "",
  disabledHubs: ["docverse"],
  excludedPaths: ["/tools/docverse", "/auth", "/dashboard", "/admin"],
};

export const kpiTargetSchema = z.object({
  monthlyRevenueTargetInr: z.number().min(1000).max(50_000_000),
  assumedPageRpmInr: z.number().min(1).max(10000),
  monthlyHostingInr: z.number().min(0).max(5_000_000),
  monthlyApiInr: z.number().min(0).max(5_000_000),
});

export type KpiTargetConfig = z.infer<typeof kpiTargetSchema>;

export const DEFAULT_KPI_TARGETS: KpiTargetConfig = {
  monthlyRevenueTargetInr: 25000,
  assumedPageRpmInr: 120,
  monthlyHostingInr: 0,
  monthlyApiInr: 0,
};

export async function readSettingJson<T>(key: string, fallback: T): Promise<T> {
  if (!isDatabaseConfigured()) return fallback;
  return safeDbQuery(
    fallback,
    async () => {
      const row = await prisma.siteSetting.findUnique({ where: { key }, select: { valueJson: true } });
      return (row?.valueJson as T) ?? fallback;
    },
    `readSettingJson:${key}`,
  );
}

export async function writeSettingJson(key: string, valueJson: object, actorId: string, action: string) {
  if (!isDatabaseConfigured()) return false;
  await prisma.siteSetting.upsert({
    where: { key },
    create: { key, valueJson },
    update: { valueJson },
  });
  await prisma.siteSetting.create({
    data: {
      key: `audit.log.${Date.now()}.${randomUUID().slice(0, 8)}`,
      valueJson: { actorId, action, key, at: new Date().toISOString() },
    },
  });
  return true;
}

export async function listPrefixSettings<T>(prefix: string): Promise<Array<{ id: string; data: T; updatedAt: string }>> {
  if (!isDatabaseConfigured()) return [];
  return safeDbQuery(
    [],
    async () => {
      const rows = await prisma.siteSetting.findMany({
        where: { key: { startsWith: prefix } },
        orderBy: { updatedAt: "desc" },
        take: 100,
        select: { key: true, valueJson: true, updatedAt: true },
      });
      return rows.map((r) => ({
        id: r.key.slice(prefix.length),
        data: r.valueJson as T,
        updatedAt: r.updatedAt.toISOString(),
      }));
    },
    `listPrefixSettings:${prefix}`,
  );
}
