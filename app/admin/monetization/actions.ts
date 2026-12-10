"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { resolveSessionRole } from "@/lib/auth/resolve-session-role";
import { isDatabaseConfigured } from "@/lib/prisma";
import { adsenseConfigSchema, kpiTargetSchema, writeSettingJson } from "@/lib/admin/expansion-store";
import { financeRuleSchema } from "@/lib/tools/finance-rules";
import { FINANCE_RULES_SETTING_KEY } from "@/lib/tools/finance-rules-store";

async function requireAdmin() {
  const user = await getCurrentUser();
  const role = user && (await resolveSessionRole(user));
  return user && (role === "ADMIN" || role === "SUPER_ADMIN") ? user : null;
}

export async function saveAdsenseConfigAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin access required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database not configured." };

  const parsed = adsenseConfigSchema.safeParse({
    enabled: form.get("enabled") === "on",
    publisherId: String(form.get("publisherId") || ""),
    horizontalSlot: String(form.get("horizontalSlot") || ""),
    inArticleSlot: String(form.get("inArticleSlot") || ""),
    sidebarSlot: String(form.get("sidebarSlot") || ""),
    disabledHubs: String(form.get("disabledHubs") || "").split(",").map((s) => s.trim()).filter(Boolean),
    excludedPaths: String(form.get("excludedPaths") || "").split("\n").map((s) => s.trim()).filter(Boolean),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid AdSense settings." };
  await writeSettingJson("platform.adsense.config", parsed.data, user.sub, "update_adsense_config");
  revalidatePath("/admin/monetization");
  return { ok: true, message: "AdSense configuration saved." };
}

export async function saveKpiTargetsAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin access required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database not configured." };

  const parsed = kpiTargetSchema.safeParse({
    monthlyRevenueTargetInr: Number(form.get("monthlyRevenueTargetInr")),
    assumedPageRpmInr: Number(form.get("assumedPageRpmInr")),
    monthlyHostingInr: Number(form.get("monthlyHostingInr")),
    monthlyApiInr: Number(form.get("monthlyApiInr")),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "Invalid KPI inputs." };
  await writeSettingJson("platform.kpi.targets", parsed.data, user.sub, "update_kpi_targets");
  revalidatePath("/admin/profitability");
  return { ok: true, message: "KPI & cost allocation targets saved." };
}

export async function saveToolFlagsAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin access required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database not configured." };

  const disabledHubs = form.getAll("disabledHubs").map(String);
  const disabledSlugs = String(form.get("disabledSlugs") || "").split("\n").map((s) => s.trim()).filter(Boolean);
  await writeSettingJson("platform.tools.flags", { disabledHubs, disabledSlugs }, user.sub, "update_tool_flags");
  revalidatePath("/admin/tools-control");
  revalidatePath("/tools");
  revalidatePath("/tools/docverse");
  revalidatePath("/tools/text");
  return { ok: true, message: "Tool feature flags updated." };
}

export async function saveFinanceRulesAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin access required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database not configured." };

  const parsed = financeRuleSchema.safeParse({
    id: String(form.get("id") || ""),
    label: String(form.get("label") || ""),
    effectiveFrom: String(form.get("effectiveFrom") || ""),
    verifiedOn: String(form.get("verifiedOn") || ""),
    sourceLabel: String(form.get("sourceLabel") || ""),
    sourceUrl: String(form.get("sourceUrl") || ""),
    esiWageCeilingMonthly: Number(form.get("esiWageCeilingMonthly")),
    esiEmployeeRatePct: Number(form.get("esiEmployeeRatePct")),
    esiEmployerRatePct: Number(form.get("esiEmployerRatePct")),
    gratuityTaxExemptCap: Number(form.get("gratuityTaxExemptCap")),
    epfStatutoryRatePct: Number(form.get("epfStatutoryRatePct")),
    sukanyaDefaultRatePct: Number(form.get("sukanyaDefaultRatePct")),
    ppfDefaultRatePct: Number(form.get("ppfDefaultRatePct")),
    equityLtcgExemption: Number(form.get("equityLtcgExemption")),
    equityLtcgRatePct: Number(form.get("equityLtcgRatePct")),
    equityStcgRatePct: Number(form.get("equityStcgRatePct")),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || "Invalid financial rule values." };
  }

  await writeSettingJson(FINANCE_RULES_SETTING_KEY, parsed.data, user.sub, "update_finance_rules");
  revalidatePath("/admin/tools-control");
  revalidatePath("/tools/finance");
  return { ok: true, message: "Active Financial Year rules updated." };
}
