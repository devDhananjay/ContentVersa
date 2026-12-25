import "server-only";

import { CONTENT_RECOMMENDATION_TARGETS } from "@/lib/seo/content-recommendations";
import { getPopularFallbackTools } from "@/lib/seo/popular-tool-recommendations";
import { directoryTools } from "@/lib/tools/directory";
import { getPopularTools } from "@/lib/tools/directory-usage";
import { getDisabledToolPaths, getToolFlags } from "@/lib/tools/feature-flags";

export async function getRecommendationOptions() {
  const [flags, popularPaths] = await Promise.all([getToolFlags(), getPopularTools()]);
  const disabledPaths = new Set(getDisabledToolPaths(flags, [
    ...directoryTools,
    ...CONTENT_RECOMMENDATION_TARGETS.map(({ href }) => ({ path: href })),
  ]));
  return { disabledPaths, fallbackLinks: getPopularFallbackTools(popularPaths, disabledPaths) };
}
