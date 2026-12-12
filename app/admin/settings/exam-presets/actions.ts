"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { resolveSessionRole } from "@/lib/auth/resolve-session-role";
import { isDatabaseConfigured } from "@/lib/prisma";
import { examPresetSchema, indiaDate } from "@/lib/tools/exam-preset";
import { saveExamPreset } from "@/lib/tools/exam-preset-store";
import { DOCVERSE_PATH } from "@/lib/tools/docverse";

export type PresetFormState = { message: string; success?: boolean };

export async function savePreset(form: FormData): Promise<PresetFormState> {
  const user = await getCurrentUser();
  const role = user && await resolveSessionRole(user);
  if (!user || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    return { message: "Only administrators can manage presets." };
  }
  if (!isDatabaseConfigured()) return { message: "A database connection is required to save presets." };

  const readImage = (category: string) => ({
    width: form.get(`${category}-width`) || undefined,
    height: form.get(`${category}-height`) || undefined,
    dpi: form.get(`${category}-dpi`) || undefined,
    minKb: form.get(`${category}-min`) || undefined,
    maxKb: form.get(`${category}-max`),
    format: form.get(`${category}-format`),
    instructions: form.get(`${category}-instructions`),
  });
  const deskEntries = {
    noticeNumber: String(form.get("desk-noticeNumber") || "").trim() || undefined,
    hindiExam: String(form.get("desk-hindiExam") || "").trim() || undefined,
    deadlineLabelEn: String(form.get("desk-deadlineLabelEn") || "").trim() || undefined,
    deadlineLabelHi: String(form.get("desk-deadlineLabelHi") || "").trim() || undefined,
    applyUrl: String(form.get("desk-applyUrl") || "").trim() || undefined,
    eligibilitySummaryEn: String(form.get("desk-eligibilitySummaryEn") || "").trim() || undefined,
    livePhotoRequired: form.get("desk-livePhotoRequired") === "on" ? true : undefined,
  };
  const hasDesk = Object.values(deskEntries).some(Boolean);

  const result = examPresetSchema.safeParse({
    exam: form.get("exam"),
    cycle: form.get("cycle"),
    source: form.get("source"),
    verifiedOn: form.get("verifiedOn"),
    validThrough: form.get("validThrough"),
    published: form.get("published") === "on",
    photo: readImage("photo"),
    signature: readImage("signature"),
    ...(hasDesk ? { desk: deskEntries } : {}),
  });
  if (!result.success) {
    const issue = result.error.issues[0];
    return { message: `${issue.path.join(" ")}. ${issue.message}` };
  }
  const today = indiaDate();
  if (result.data.verifiedOn > today) return { message: "Verification date cannot be in the future." };
  if (result.data.published && result.data.validThrough < today) {
    return { message: "Set a current expiry date or save the preset unpublished." };
  }
  const id = form.get("id");
  const revision = form.get("revision");
  const edit = id || revision
    ? z.object({ id: z.string().uuid(), revision: z.string().datetime() }).safeParse({ id, revision })
    : undefined;
  if (edit && !edit.success) return { message: "Invalid edit. Reload the presets page and try again." };
  try {
    const saved = await saveExamPreset(
      result.data,
      user.sub,
      edit?.success ? { id: edit.data.id, revision: new Date(edit.data.revision) } : undefined,
    );
    if (!saved) return { message: "This preset was updated elsewhere. Reload the page and try again." };
  } catch (error) {
    console.error("[DocVerse] Could not save an exam preset", error);
    return { message: "Could not save the preset. Try again." };
  }
  revalidatePath("/admin/settings/exam-presets");
  revalidatePath(`${DOCVERSE_PATH}/exam-documents`);
  return { success: true, message: "Exam preset saved." };
}
