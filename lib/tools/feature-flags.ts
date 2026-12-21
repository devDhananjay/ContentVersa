import "server-only";
import { readSettingJson } from "@/lib/admin/expansion-store";

export interface ToolFeatureFlags {
  disabledHubs: string[];
  disabledSlugs: string[];
}

const TOOL_HUB_PATHS = {
  "/tools/docverse": "docverse",
  "/tools/pdf": "docverse",
  "/tools/image": "docverse",
  "/tools/text": "text",
  "/tools/finance": "finance",
  "/tools/business": "business",
  "/tools/education": "education",
  "/tools/developer": "developer",
  "/tools/seo": "seo",
  "/tools/india": "india",
  "/tools/lifestyle": "lifestyle",
  "/tools/social": "social",
  "/tools/media": "media",
  "/jobs/tools": "education",
  "/goldverse/calculators": "finance",
};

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
  if (hub === "text" && slug === "voice-to-text" && flags.disabledSlugs.includes("hindi-voice-typing")) return false;
  return true;
}

export async function isToolActive(hub: string, slug?: string): Promise<boolean> {
  const flags = await getToolFlags();
  return isToolActiveInFlags(flags, hub, slug);
}

/** Map a tool path like /tools/docverse/crop-image or /tools/emi-calculator to its hub & slug. */
export function hubAndSlugFromPath(path: string): { hub: string; slug: string } {
  const clean = path.replace(/^\/hi(?=\/)/, "");
  for (const [prefix, hub] of Object.entries(TOOL_HUB_PATHS)) {
    if (clean === prefix || clean.startsWith(`${prefix}/`)) {
      return { hub, slug: clean.slice(prefix.length + 1) };
    }
  }
  if (clean.startsWith("/tools/")) return { hub: "legacy", slug: clean.slice("/tools/".length) };
  return { hub: "other", slug: clean };
}

export function getDisabledToolPaths(flags: ToolFeatureFlags, tools: readonly { path: string }[]): string[] {
  return tools
    .filter(({ path }) => {
      const { hub, slug } = hubAndSlugFromPath(path);
      return !isToolActiveInFlags(flags, hub, slug);
    })
    .map(({ path }) => path);
}
