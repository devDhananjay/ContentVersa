"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { resolveSessionRole } from "@/lib/auth/resolve-session-role";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  editorialItemSchema,
  listPrefixSettings,
  redirectRuleSchema,
  type RedirectRule,
  writeSettingJson,
} from "@/lib/admin/expansion-store";

async function requireAdmin() {
  const user = await getCurrentUser();
  const role = user && (await resolveSessionRole(user));
  if (!user || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    return null;
  }
  return user;
}

export async function saveEditorialItemAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin role required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database is not configured." };

  const parsed = editorialItemSchema.safeParse({
    title: form.get("title"),
    topicCluster: form.get("topicCluster"),
    targetKeyword: form.get("targetKeyword"),
    searchIntent: form.get("searchIntent"),
    stage: form.get("stage"),
    assignedAuthor: form.get("assignedAuthor"),
    targetDate: form.get("targetDate"),
    sourceVerified: form.get("sourceVerified") === "on",
    copyrightChecked: form.get("copyrightChecked") === "on",
    notes: form.get("notes") || "",
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || "Invalid editorial item." };
  }

  const existingId = String(form.get("id") || "").trim();
  const id = existingId || randomUUID();
  await writeSettingJson(`editorial.item.${id}`, parsed.data, user.sub, "save_editorial_item");
  revalidatePath("/admin/editorial");
  return { ok: true, message: "Saved editorial workflow record." };
}

export async function saveRedirectRuleAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin role required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database is not configured." };

  const parsed = redirectRuleSchema.safeParse({
    source: form.get("source"),
    destination: form.get("destination"),
    code: form.get("code") || "301",
    active: form.get("active") === "on",
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || "Invalid redirect rule." };
  }

  const norm = (p: string) => p.trim().replace(/\/+$/, "") || "/";
  const src = norm(parsed.data.source);
  const dst = norm(parsed.data.destination);
  if (src === "/") return { ok: false, message: "Homepage '/' cannot be redirected." };
  if (src === dst) return { ok: false, message: "Source and destination paths cannot be identical." };

  const existing = await listPrefixSettings<Omit<RedirectRule, "id">>("seo.redirect.");
  const nextMap = new Map<string, string>();
  for (const row of existing) {
    if (row.data?.active) nextMap.set(norm(row.data.source), norm(row.data.destination));
  }
  nextMap.set(src, dst);
  // Detect cycles from src -> dst -> ...
  const seen = new Set<string>([src]);
  let cur: string | undefined = dst;
  for (let i = 0; i < 20 && cur; i++) {
    if (seen.has(cur)) {
      return { ok: false, message: `Redirect loop detected involving ${cur}.` };
    }
    seen.add(cur);
    cur = nextMap.get(cur);
  }

  const id = randomUUID();
  await writeSettingJson(`seo.redirect.${id}`, { ...parsed.data, source: src, destination: dst }, user.sub, "save_redirect_rule");
  revalidatePath("/admin/editorial");
  return { ok: true, message: "Saved redirect rule." };
}

export async function deleteSettingKeyAction(keyPrefix: "editorial.item." | "seo.redirect.", id: string) {
  const user = await requireAdmin();
  if (!user || !isDatabaseConfigured()) return { ok: false };
  await prisma.siteSetting.deleteMany({ where: { key: `${keyPrefix}${id}` } });
  revalidatePath("/admin/editorial");
  return { ok: true };
}
