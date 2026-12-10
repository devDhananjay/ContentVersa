import "server-only";
import { randomUUID } from "node:crypto";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";
import {
  DEFAULT_ACTIVE_EXAM_PRESETS,
  examPresetSchema,
  isActiveExamPreset,
  type ExamPreset,
  type SavedExamPreset,
} from "./exam-preset";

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

export async function listActiveExamPresets(): Promise<Array<ExamPreset & { id: string }>> {
  const dbPresets = await safeDbQuery([], readExamPresets, "DocVerse examination presets");
  const dbKeys = new Set(dbPresets.map((p) => `${p.exam.toLowerCase()}::${p.cycle.toLowerCase()}`));
  const activeDb = dbPresets
    .filter((preset) => isActiveExamPreset(preset))
    .map(({ revision: _revision, ...preset }) => preset);

  const activeBuiltIn = DEFAULT_ACTIVE_EXAM_PRESETS.filter(
    (preset) =>
      isActiveExamPreset(preset) &&
      !dbKeys.has(`${preset.exam.toLowerCase()}::${preset.cycle.toLowerCase()}`),
  );

  return [...activeDb, ...activeBuiltIn];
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
