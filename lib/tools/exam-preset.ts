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
  dpi: z.coerce.number().int().min(72).max(1200).optional(),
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

const officialGovPortalUrl = z.string().trim().max(1500).url().refine((value) => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  const host = url.hostname;
  return url.protocol === "https:" && !url.username && !url.password && !url.port
    && /(?:^|\.)(?:gov\.in|nic\.in|ac\.in|edu\.in|ibps\.in|sbi\.co\.in|sbi\.bank\.in)$/.test(host);
}, "Use a valid HTTPS official portal link.");

export const examDeskMetaSchema = z.object({
  slug: z.string().trim().max(80).optional(),
  hindiExam: z.string().trim().max(140).optional(),
  noticeNumber: z.string().trim().max(80).optional(),
  deadlineIso: z.string().trim().max(40).optional(),
  deadlineLabelEn: z.string().trim().max(120).optional(),
  deadlineLabelHi: z.string().trim().max(120).optional(),
  examDate: dateOnly.optional(),
  applyUrl: officialGovPortalUrl.optional(),
  ageCutoffDate: dateOnly.optional(),
  minAge: z.coerce.number().int().min(14).max(40).optional(),
  maxAge: z.coerce.number().int().min(16).max(60).optional(),
  eligibilitySummaryEn: z.string().trim().max(500).optional(),
  eligibilitySummaryHi: z.string().trim().max(500).optional(),
  checklistEn: z.array(z.string().trim().max(240)).max(12).optional(),
  checklistHi: z.array(z.string().trim().max(240)).max(12).optional(),
  livePhotoRequired: z.boolean().optional(),
  livePhotoNoteEn: z.string().trim().max(300).optional(),
  livePhotoNoteHi: z.string().trim().max(300).optional(),
});

export const examPresetSchema = z.object({
  exam: z.string().trim().min(2).max(120),
  cycle: z.string().trim().min(2).max(80),
  source: publicExamSource,
  verifiedOn: dateOnly,
  validThrough: dateOnly,
  published: z.boolean(),
  photo: examImageSpecSchema,
  signature: examImageSpecSchema,
  desk: examDeskMetaSchema.optional(),
}).refine(
  ({ verifiedOn, validThrough }) => verifiedOn <= validThrough,
  { path: ["validThrough"], message: "Valid-through date must be on or after verification." },
);

export type ExamDeskMeta = z.infer<typeof examDeskMetaSchema>;
export type ExamPreset = z.infer<typeof examPresetSchema>;
export type ExamImageSpec = z.infer<typeof examImageSpecSchema>;
export type SavedExamPreset = ExamPreset & { id: string; revision: string };

export const DEFAULT_ACTIVE_EXAM_PRESETS: Array<ExamPreset & { id: string }> = [
  {
    id: "builtin-upsc-cds-1-2027",
    exam: "UPSC CDS (I)",
    cycle: "2027 (Notice 04/2027-CDS-I)",
    source: "https://www.upsc.gov.in/active-examinations/",
    verifiedOn: "2026-12-11",
    validThrough: "2026-12-22",
    published: true,
    photo: {
      width: 400,
      height: 400,
      minKb: 20,
      maxKb: 200,
      format: "image/jpeg",
      instructions:
        "UPSC OTR/CAF photo rule: 350×350 to 1000×1000 px JPG, 20–200 KB, plain light/white background, face covering at least 75% of the frame with both ears visible.",
    },
    signature: {
      width: 400,
      height: 400,
      minKb: 20,
      maxKb: 100,
      format: "image/jpeg",
      instructions:
        "UPSC Triple Signature rule: Sign 3 times vertically (one below the other) on plain white unlined paper with black ink pen, scan as one JPG (350–500 px, 20–100 KB).",
    },
    desk: {
      slug: "upsc-cds-1-2027",
      hindiExam: "UPSC सीडीएस (I) परीक्षा 2027",
      noticeNumber: "Notice No. 04/2027-CDS-I (Published 02 Dec 2026)",
      deadlineIso: "2026-12-22T18:00:00+05:30",
      deadlineLabelEn: "22 Dec 2026, 6:00 PM IST",
      deadlineLabelHi: "22 दिसंबर 2026, शाम 6:00 बजे IST",
      examDate: "2027-04-11",
      applyUrl: "https://upsconline.nic.in/",
      ageCutoffDate: "2028-01-01",
      minAge: 19,
      maxAge: 25,
      eligibilitySummaryEn:
        "IMA / INA / AFA / OTA Academy-wise age & birth-date cutoffs apply (generally 19–25 years as per academy; check official CDS-I 2027 notice PDF for exact DOB window & graduation status).",
      eligibilitySummaryHi:
        "IMA / INA / AFA / OTA के अनुसार अलग-अलग आयु सीमा (लगभग 19–25 वर्ष) और स्नातक पात्रता लागू होती है। सटीक जन्मतिथि सीमा के लिए आधिकारिक CDS-I 2027 नोटिस PDF जांचें।",
      checklistEn: [
        "Active UPSC One-Time Registration (OTR) profile & valid Email/Mobile",
        "Photo ID proof details (Aadhaar, Voter ID, PAN, Passport, or Driving Licence)",
        "Passport photograph JPG (20–200 KB, 350–1000 px, 75% face visibility)",
        "Triple signature JPG in black ink on white paper (20–100 KB, 350–500 px)",
        "Webcam or mobile QR ready on upsconline.nic.in for Live Photo capture",
        "Class 10th & Graduation mark-sheet/appearing details + fee payment method",
      ],
      checklistHi: [
        "सक्रिय UPSC वन-टाइम रजिस्ट्रेशन (OTR) प्रोफ़ाइल, ईमेल और मोबाइल नंबर",
        "फोटो पहचान पत्र विवरण (आधार, वोटर ID, पैन, पासपोर्ट या ड्राइविंग लाइसेंस)",
        "पासपोर्ट फोटो JPG (20–200 KB, 350–1000 px, 75% चेहरा स्पष्ट)",
        "सफेद कागज़ पर काली स्याही से 3 बार लंबवत हस्ताक्षर (Triple Signature JPG, 20–100 KB)",
        "upsconline.nic.in पर लाइव फोटो कैप्चर के लिए वेबकैम या मोबाइल QR तैयार रखें",
        "10वीं और स्नातक की जानकारी व आवेदन शुल्क भुगतान का माध्यम",
      ],
      livePhotoNoteEn:
        "UPSC CAF also captures a live photograph via webcam or mobile QR scan and matches it against your uploaded photo.",
      livePhotoNoteHi:
        "UPSC आवेदन में वेबकैम या मोबाइल QR से लाइव फोटो भी कैप्चर की जाएगी, जिसे आपकी अपलोड की गई फोटो से मिलाया जाएगा।",
    },
  },
  {
    id: "builtin-upsc-nda-1-2027",
    exam: "UPSC NDA & NA (I)",
    cycle: "2027 (Notice 03/2027)",
    source: "https://www.upsc.gov.in/active-examinations/",
    verifiedOn: "2026-12-11",
    validThrough: "2026-12-22",
    published: true,
    photo: {
      width: 400,
      height: 400,
      minKb: 20,
      maxKb: 200,
      format: "image/jpeg",
      instructions:
        "UPSC OTR/CAF photo rule: 350×350 to 1000×1000 px JPG, 20–200 KB, plain white/light background, face covering at least 75% of the frame.",
    },
    signature: {
      width: 400,
      height: 400,
      minKb: 20,
      maxKb: 100,
      format: "image/jpeg",
      instructions:
        "UPSC Triple Signature rule: Sign 3 times vertically on plain white unlined paper with black ink pen, scan together as one JPG (350–500 px, 20–100 KB).",
    },
    desk: {
      slug: "upsc-nda-1-2027",
      hindiExam: "UPSC एनडीए एवं एनए (I) परीक्षा 2027",
      noticeNumber: "Notice No. 03/2027 (Published 02 Dec 2026)",
      deadlineIso: "2026-12-22T18:00:00+05:30",
      deadlineLabelEn: "22 Dec 2026, 6:00 PM IST",
      deadlineLabelHi: "22 दिसंबर 2026, शाम 6:00 बजे IST",
      examDate: "2027-04-11",
      applyUrl: "https://upsconline.nic.in/",
      ageCutoffDate: "2028-01-01",
      minAge: 16,
      maxAge: 19,
      eligibilitySummaryEn:
        "Unmarried candidates meeting NDA & NA (I) 2027 birth-date range (typically ~16.5–19.5 years) and Class 12th / appearing criteria. Verify exact DOB window in official notice 03/2027.",
      eligibilitySummaryHi:
        "अविवाहित उम्मीदवार जो NDA & NA (I) 2027 की सटीक जन्मतिथि सीमा (लगभग 16.5–19.5 वर्ष) और 12वीं कक्षा की पात्रता पूरी करते हों। आधिकारिक नोटिस 03/2027 में सटीक जन्मतिथि सीमा जांचें।",
      checklistEn: [
        "Active UPSC OTR registration & Photo ID details (Aadhaar / School ID / PAN / Passport)",
        "Passport photograph JPG (20–200 KB, 350–1000 px, white background)",
        "Triple signature JPG in black ink on white paper (20–100 KB, 350–500 px)",
        "Class 10th & 12th (passed/appearing) academic details + PCM proof if opting for Air Force/Navy",
        "Webcam or mobile QR ready for mandatory Live Photo capture on upsconline.nic.in",
      ],
      checklistHi: [
        "सक्रिय UPSC OTR पंजीकरण और पहचान पत्र विवरण (आधार / स्कूल ID / पैन / पासपोर्ट)",
        "पासपोर्ट फोटो JPG (20–200 KB, 350–1000 px, सफेद पृष्ठभूमि)",
        "सफेद कागज़ पर काली स्याही से 3 बार लंबवत हस्ताक्षर (Triple Signature JPG, 20–100 KB)",
        "10वीं और 12वीं (उत्तीर्ण/अध्ययनरत) शैक्षणिक विवरण (Air Force/Navy के लिए Physics/Maths)",
        "upsconline.nic.in पर लाइव फोटो कैप्चर के लिए वेबकैम या मोबाइल QR तैयार रखें",
      ],
      livePhotoNoteEn:
        "Live photograph capture on the UPSC portal is mandatory and verified automatically against your uploaded passport photo.",
      livePhotoNoteHi:
        "UPSC पोर्टल पर लाइव फोटो कैप्चर अनिवार्य है और इसे आपकी अपलोड की गई फोटो से मिलान किया जाएगा।",
    },
  },
];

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
