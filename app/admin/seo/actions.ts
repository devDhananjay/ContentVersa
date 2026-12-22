"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/auth/roles";
import { refreshToolSearchMonitor } from "@/lib/seo/tool-search-monitor";

export async function refreshSearchReport() {
  if (!isAdminUser(await getCurrentUser())) return { message: "Admin access required.", ok: false };

  try {
    const result = await refreshToolSearchMonitor();
    switch (result.status) {
      case "updated":
        revalidatePath("/admin/seo");
        return { message: "Search Console report updated.", ok: true };
      case "running":
        return { message: "A refresh is already running. Reload this page shortly.", ok: false };
      case "unconfigured":
        return { message: "Connect Search Console before refreshing.", ok: false };
      default:
        return { message: "Tool data is currently unavailable. Try again later.", ok: false };
    }
  } catch (error) {
    console.error("[admin seo refresh]", error);
    return { message: "Could not fetch the report. Check Search Console property access and API settings.", ok: false };
  }
}
