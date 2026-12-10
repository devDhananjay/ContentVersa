import "server-only";
import { randomUUID } from "node:crypto";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";
import { examPresetSchema, isActiveExamPreset, type ExamPreset, type SavedExamPreset } from "./exam-preset";

const prefix = "docverse.exam.";

export async function readExamPresets(): Promise<SavedExamPreset[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await prisma.siteSetting.findMany({
    where: { key: { startsWith: prefix } },
    orderBy: { updatedAt: "desc" },
    select: { key: true, valueJson: true, updatedAt: true },
  });
  return rows.flatMap((row) => {
    const checked = examPresetSchema.safeParse(row.valueJson);
    return checked.success ? [{
      ...checked.data,
      id: row.key.slice(prefix.length),
      revision: row.updatedAt.toISOString(),
    }] : [];
  });
}

export async function listActiveExamPresets() {
  const presets = await safeDbQuery([], readExamPresets, "DocVerse examination presets");
  return presets.filter((preset) => isActiveExamPreset(preset)).map(({ revision: _revision, ...preset }) => preset);
}

export async function saveExamPreset(preset: ExamPreset, updatedBy: string, previous?: { id: string; revision: Date }) {
  const valueJson = { ...preset, updatedBy };
  if (!previous) {
    await prisma.siteSetting.create({ data: { key: prefix + randomUUID(), valueJson } });
    return true;
  }
  const result = await prisma.siteSetting.updateMany({
    where: { key: prefix + previous.id, updatedAt: previous.revision },
    data: { valueJson },
  });
  return result.count === 1;
}
