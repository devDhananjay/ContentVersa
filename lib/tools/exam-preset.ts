import { z } from "zod";

const publicExamSource = z.string().trim().max(1500).url().refine((value) => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  const host = url.hostname;
  return url.protocol === "https:" && !url.username && !url.password && !url.port
    && /(?:^|\.)(?:gov\.in|nic\.in|ac\.in|edu\.in|ibps\.in|sbi\.co\.in|sbi\.bank\.in)$/.test(host)
    && (url.pathname !== "/" || Boolean(url.search));
}, "Use the HTTPS link to an official notice or upload instructions.");

const dateOnly = z.string().date();
const dimension = z.coerce.number().int().min(1).max(6000);
const fileSize = z.coerce.number().finite().min(0.1).max(12288);

export const examImageSpecSchema = z.object({
  width: dimension.optional(),
  height: dimension.optional(),
  minKb: fileSize.optional(),
  maxKb: fileSize,
  format: z.enum(["image/jpeg", "image/png", "image/webp"]),
  instructions: z.string().trim().max(500),
}).refine(
  ({ width, height, minKb, maxKb }) => ((width == null && height == null)
    || (width != null && height != null && width * height <= 16_000_000))
    && (minKb == null || minKb <= maxKb),
  "Enter both dimensions up to 16 megapixels, or leave them blank, and set a valid file-size range.",
);

export const examPresetSchema = z.object({
  exam: z.string().trim().min(2).max(120),
  cycle: z.string().trim().min(2).max(80),
  source: publicExamSource,
  verifiedOn: dateOnly,
  validThrough: dateOnly,
  published: z.boolean(),
  photo: examImageSpecSchema,
  signature: examImageSpecSchema,
}).refine(
  ({ verifiedOn, validThrough }) => verifiedOn <= validThrough,
  { path: ["validThrough"], message: "Valid-through date must be on or after verification." },
);

export type ExamPreset = z.infer<typeof examPresetSchema>;
export type ExamImageSpec = z.infer<typeof examImageSpecSchema>;
export type SavedExamPreset = ExamPreset & { id: string; revision: string };

export function indiaDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function isActiveExamPreset(preset: ExamPreset, today = indiaDate()) {
  return preset.published && preset.verifiedOn <= today && today <= preset.validThrough;
}
