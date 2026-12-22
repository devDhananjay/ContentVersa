"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/auth/roles";
import { isSearchConsoleConfigured, searchConsoleProperty } from "@/lib/analytics/search-console";
import { isSearchReportRange, SEARCH_REPORT_PATH } from "@/lib/seo/search-report-range";
import { getSearchPerformanceForRange, searchMetricsTag } from "@/lib/seo/tool-search-monitor";

export async function refreshSearchReport(_state: { message: string; ok: boolean } | null, formData: FormData) {
  if (!isAdminUser(await getCurrentUser())) return { message: "Admin access required.", ok: false };
  if (!isSearchConsoleConfigured()) return { message: "Connect Search Console before refreshing.", ok: false };
  const startDate = formData.get("from");
  const endDate = formData.get("to");
  if (typeof startDate !== "string" || typeof endDate !== "string" || !isSearchReportRange({ startDate, endDate })) {
    return { message: "Choose a valid date range.", ok: false };
  }

  try {
    const property = searchConsoleProperty();
    const period = { startDate, endDate };
    revalidateTag(searchMetricsTag(property, period));
    await getSearchPerformanceForRange(property, period);
    revalidatePath(SEARCH_REPORT_PATH);
    return { message: "Search Console report updated.", ok: true };
  } catch (error) {
    console.error("[admin seo refresh]", error);
    return { message: "Could not fetch the report. Check Search Console property access and API settings.", ok: false };
  }
}
