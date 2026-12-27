import { z } from "zod";
import { BIODATA_TEMPLATES } from "./biodata-templates";
import { biodataFieldLimit, validateBiodataField } from "./biodata-form";

const fieldKeys = z.enum([
  "name", "birth", "height", "location", "maritalStatus", "motherTongue", "languages", "interests", "diet",
  "education", "institution", "profession", "workplace", "workCity", "income",
  "fatherName", "fatherWork", "motherName", "motherWork", "siblings", "familyType", "nativePlace", "family",
  "religion", "community", "birthplace", "birthtime", "gotra", "rashi", "nakshatra", "manglik",
  "about", "preferences", "contactName", "contact", "contactEmail",
]);
const multiline = new Set(["family", "about", "preferences"]);
const templateKeys = z.enum(BIODATA_TEMPLATES.map(({ id }) => id));

export const biodataDraftSchema = z.strictObject({
  data: z.partialRecord(fieldKeys, z.string().trim().max(biodataFieldLimit(true))),
  template: templateKeys,
  photo: z.string().max(650_000).refine((value) => value === "" || /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value)),
}).superRefine(({ data }, context) => {
  for (const key of fieldKeys.options) {
    const message = validateBiodataField(key, data[key] ?? "", { multiline: multiline.has(key) });
    if (message) context.addIssue({ code: "custom", path: ["data", key], message });
  }
});

export type BiodataDraft = z.infer<typeof biodataDraftSchema>;
export type SavedBiodata = { draft: BiodataDraft; updatedAt: string };
