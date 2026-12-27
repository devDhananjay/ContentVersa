import fs from "fs";
import { getUnifiedToolCatalog } from "@/lib/tools/catalog";
import { getToolCatalogSummary } from "@/lib/tools/unified-registry";
import { ALL_GLOBAL500_CALC, ALL_GLOBAL500_INTERACTIVE } from "@/lib/tools/packs/global500";

const catalog = getUnifiedToolCatalog();
const summary = getToolCatalogSummary();
const hubs = catalog.filter((t) => t.id.startsWith("hub-"));
const nonHubs = catalog.filter((t) => !t.id.startsWith("hub-"));

const slugCounts = new Map<string, number>();
const pathCounts = new Map<string, number>();
const nameCounts = new Map<string, number>();
const byCategory: Record<string, number> = {};
const byVerse: Record<string, number> = {};
const byProcessing: Record<string, number> = {};

for (const t of nonHubs) {
  slugCounts.set(t.slug, (slugCounts.get(t.slug) ?? 0) + 1);
  pathCounts.set(t.path, (pathCounts.get(t.path) ?? 0) + 1);
  const normName = t.name.toLowerCase().trim();
  nameCounts.set(normName, (nameCounts.get(normName) ?? 0) + 1);
  byCategory[t.category] = (byCategory[t.category] ?? 0) + 1;
  byVerse[t.verse] = (byVerse[t.verse] ?? 0) + 1;
  byProcessing[t.processing] = (byProcessing[t.processing] ?? 0) + 1;
}

const dupSlugs = [...slugCounts.entries()].filter(([, c]) => c > 1);
const dupPaths = [...pathCounts.entries()].filter(([, c]) => c > 1);
const dupNames = [...nameCounts.entries()].filter(([, c]) => c > 1);

const report = {
  auditedAt: new Date().toISOString(),
  summary: {
    totalCatalogEntries: catalog.length,
    hubCount: hubs.length,
    registeredNonHubTools: nonHubs.length,
    uniquePaths: pathCounts.size,
    uniqueSlugs: slugCounts.size,
    uniqueNames: nameCounts.size,
    duplicatePaths: dupPaths.length,
    duplicateSlugs: dupSlugs.length,
    duplicateNames: dupNames.length,
    global500CalcCount: ALL_GLOBAL500_CALC.length,
    global500InteractiveCount: ALL_GLOBAL500_INTERACTIVE.length,
    requiredNewToolsFor2000: Math.max(0, 2000 - pathCounts.size),
    targetNewToolsPlanned: 1000,
    byCategory,
    byVerse,
    byProcessing,
  },
  duplicateSlugs: dupSlugs,
  duplicatePaths: dupPaths,
  duplicateNames: dupNames,
  tools: nonHubs.map((t) => ({
    id: t.id,
    slug: t.slug,
    path: t.path,
    name: t.name,
    shortName: t.shortName,
    category: t.category,
    verse: t.verse,
    processing: t.processing,
    status: t.status,
    keywords: t.keywords,
  })),
};

fs.writeFileSync("docs/EXISTING_TOOL_INVENTORY.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.summary, null, 2));
console.log("dupSlugs:", dupSlugs);
console.log("dupPaths:", dupPaths);
console.log("dupNames:", dupNames);
