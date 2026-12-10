import "server-only";
import { readSettingJson } from "@/lib/admin/expansion-store";

export interface ToolFeatureFlags {
  disabledHubs: string[];
  disabledSlugs: string[];
}

export const DEFAULT_TOOL_FLAGS: ToolFeatureFlags = {
  disabledHubs: [],
  disabledSlugs: [],
};

export async function getToolFlags(): Promise<ToolFeatureFlags> {
  const raw = await readSettingJson<Partial<ToolFeatureFlags>>("platform.tools.flags", DEFAULT_TOOL_FLAGS);
  return {
    disabledHubs: Array.isArray(raw?.disabledHubs) ? raw.disabledHubs.map(String) : [],
    disabledSlugs: Array.isArray(raw?.disabledSlugs) ? raw.disabledSlugs.map(String) : [],
  };
}

export function isToolActiveInFlags(flags: ToolFeatureFlags, hub: string, slug?: string): boolean {
  if (flags.disabledHubs.includes(hub)) return false;
  if (slug && flags.disabledSlugs.includes(slug)) return false;
  return true;
}

export async function isToolActive(hub: string, slug?: string): Promise<boolean> {
  const flags = await getToolFlags();
  return isToolActiveInFlags(flags, hub, slug);
}

/** Map a tool path like /tools/docverse/crop-image or /tools/emi-calculator to its hub & slug. */
export function hubAndSlugFromPath(path: string): { hub: string; slug: string } {
  const clean = path.replace(/^\/hi(?=\/)/, "");
  if (clean.startsWith("/tools/docverse/")) return { hub: "docverse", slug: clean.slice("/tools/docverse/".length) };
  if (clean === "/tools/docverse") return { hub: "docverse", slug: "" };
  if (clean.startsWith("/tools/text/")) return { hub: "text", slug: clean.slice("/tools/text/".length) };
  if (clean === "/tools/text") return { hub: "text", slug: "" };
  if (clean.startsWith("/tools/finance/")) return { hub: "finance", slug: clean.slice("/tools/finance/".length) };
  if (clean.startsWith("/tools/business/")) return { hub: "business", slug: clean.slice("/tools/business/".length) };
  if (clean.startsWith("/tools/education/")) return { hub: "education", slug: clean.slice("/tools/education/".length) };
  if (clean.startsWith("/tools/developer/")) return { hub: "developer", slug: clean.slice("/tools/developer/".length) };
  if (clean.startsWith("/tools/seo/")) return { hub: "seo", slug: clean.slice("/tools/seo/".length) };
  if (clean.startsWith("/tools/india/")) return { hub: "india", slug: clean.slice("/tools/india/".length) };
  if (clean.startsWith("/tools/lifestyle/")) return { hub: "lifestyle", slug: clean.slice("/tools/lifestyle/".length) };
  if (clean.startsWith("/jobs/tools/")) return { hub: "education", slug: clean.slice("/jobs/tools/".length) };
  if (clean.startsWith("/goldverse/calculators/")) return { hub: "finance", slug: clean.slice("/goldverse/calculators/".length) };
  if (clean.startsWith("/tools/")) return { hub: "legacy", slug: clean.slice("/tools/".length) };
  return { hub: "other", slug: clean };
}
