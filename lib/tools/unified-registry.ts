import { getUnifiedToolCatalog, type ToolCatalogEntry } from "@/lib/tools/catalog";
import { TOOL_REGISTRY, type ToolDef } from "@/lib/tools/registry";

/**
 * Unified registry bridge connecting legacy /tools/[slug] entries with the
 * complete 227-entry catalog (lib/tools/catalog.ts) without circular imports.
 */
export function getAllToolRegistryEntries(): Array<ToolCatalogEntry & { legacy?: ToolDef }> {
  const legacyBySlug = new Map(TOOL_REGISTRY.map((t) => [t.slug as string, t]));
  return getUnifiedToolCatalog().map((entry) => ({
    ...entry,
    legacy: legacyBySlug.get(entry.slug),
  }));
}

export function getUnifiedCatalogEntry(slugOrPath: string): ToolCatalogEntry | undefined {
  const catalog = getUnifiedToolCatalog();
  return catalog.find((entry) => entry.slug === slugOrPath || entry.path === slugOrPath);
}

export function getToolCatalogSummary() {
  const catalog = getUnifiedToolCatalog();
  const hubCount = catalog.filter((entry) => entry.id.startsWith("hub-")).length;
  return {
    totalEntries: catalog.length,
    hubCount,
    toolCount: catalog.length - hubCount,
    legacySlugCount: TOOL_REGISTRY.length,
  };
}
