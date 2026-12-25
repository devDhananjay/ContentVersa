import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { contentVerseRoot, istDateParts } from "@/lib/meta/social-schedule";

export type MetaSchedulePreviewSlot = {
  slotId: string;
  ok: boolean;
  title?: string;
  image?: string;
  content?: string;
  href?: string | null;
  contentId?: string;
  error?: string;
};

export type MetaSchedulePreviewPayload = {
  ok: boolean;
  dateKey: string;
  generatedAt: string;
  slots: MetaSchedulePreviewSlot[];
};

const PREVIEW_TTL_MS = 20 * 60 * 1000;

export function previewCachePath(dateKey = istDateParts().dateKey) {
  return path.join(contentVerseRoot(), "data/meta-social-schedule", `${dateKey}-preview.json`);
}

export async function readMetaSchedulePreviewCache(dateKey = istDateParts().dateKey) {
  try {
    const file = previewCachePath(dateKey);
    const [raw, info] = await Promise.all([readFile(file, "utf8"), stat(file)]);
    const payload = JSON.parse(raw) as MetaSchedulePreviewPayload;
    if (!payload?.slots?.length) return null;
    return {
      payload,
      fresh: Date.now() - info.mtimeMs < PREVIEW_TTL_MS,
    };
  } catch {
    return null;
  }
}
