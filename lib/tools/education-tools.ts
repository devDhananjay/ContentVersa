import type { CalcField, CalcOutput, CalcToolDef, VerseToolMeta } from "./verse-types";
import { unitMathPackEducation } from "./packs/unit-math-tools";
import { educationExtraPack } from "./packs/india-daily-health-tools";
import { matrixEducationPack } from "./packs/converter-calculator-matrix";
import { exp500Education } from "./packs/expansion-500-pack";
import { topNotchEducationTools } from "./packs/top-notch-missing-tools";
import { global500EducationCalc, global500EducationInteractive } from "./packs/global500";
import { global1000EducationCalc } from "./packs/global1000/education";
import { global3000MetaForHub } from "./packs/global3000/hub-meta";

export const EDUCATION_TOOLS_PATH = "/tools/education";
const UPDATED = "2026-12-10";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const ATTENDANCE_PATH = `${EDUCATION_TOOLS_PATH}/attendance-calculator`;
export const ATTENDANCE_HI = {
  title: "उपस्थिति कैलकुलेटर — 75% के लिए कितनी कक्षाएँ चाहिए?",
  description: "कुल और उपस्थित कक्षाएँ डालें। वर्तमान उपस्थिति और लक्ष्य तक पहुँचने के लिए लगातार कितनी कक्षाएँ लेनी हैं, यह जानें।",
  formula: "उपस्थिति (%) = (उपस्थित कक्षाएँ ÷ कुल कक्षाएँ) × 100",
};

const attendanceFields: CalcField[] = [
  { id: "attended", label: "Classes Attended", type: "number", defaultValue: 42, min: 0, step: 1 },
  { id: "total", label: "Total Classes Conducted", type: "number", defaultValue: 60, min: 1, step: 1 },
  { id: "target", label: "Target Attendance (%)", type: "number", defaultValue: 75, min: 1, max: 99, step: 1 },
];

export const hindiAttendanceFields = attendanceFields.map((field, index) => ({
  ...field,
  label: ["उपस्थित कक्षाएँ", "अब तक हुई कुल कक्षाएँ", "उपस्थिति का लक्ष्य (%)"][index],
}));

function attendanceResult(v: Record<string, string | number | boolean>, hi: boolean): CalcOutput {
  const att = v.attended === "" ? NaN : num(v.attended, NaN);
  const tot = num(v.total, NaN);
  const targetPct = num(v.target, NaN);
  if (!Number.isSafeInteger(att) || !Number.isSafeInteger(tot) || att < 0 || tot < 1) {
    return { metrics: [], error: hi ? "कक्षाओं की गिनती पूर्णांक में डालें। कुल कक्षाएँ कम से कम एक होनी चाहिए।" : "Enter whole class counts. Total classes must be at least one." };
  }
  if (!Number.isInteger(targetPct) || targetPct < 1 || targetPct > 99) {
    return { metrics: [], error: hi ? "1% से 99% के बीच पूरा लक्ष्य प्रतिशत डालें।" : "Enter a whole target percentage between 1% and 99%." };
  }
  if (att > tot) return { metrics: [], error: hi ? "उपस्थित कक्षाएँ कुल कक्षाओं से ज़्यादा नहीं हो सकतीं।" : "Attended classes cannot exceed total conducted classes." };
  const cur = (att / tot) * 100;
  const pointsAboveTarget = BigInt(att) * 100n - BigInt(tot) * BigInt(targetPct);
  if (pointsAboveTarget >= 0n) {
    const canMiss = pointsAboveTarget / BigInt(targetPct);
    return {
      metrics: [
        { label: hi ? "वर्तमान उपस्थिति" : "Current Attendance", value: `${cur.toFixed(2)}%`, highlight: true },
        { label: hi ? "छोड़ सकने वाली कक्षाएँ" : "Buffer Available", value: hi ? `अधिकतम ${canMiss} कक्षाएँ छोड़ सकते हैं` : `You can miss up to ${canMiss} class(es)` },
      ],
    };
  }
  const pointsPerClass = BigInt(100 - targetPct);
  const need = (-pointsAboveTarget + pointsPerClass - 1n) / pointsPerClass;
  return {
    metrics: [
      { label: hi ? "वर्तमान उपस्थिति" : "Current Attendance", value: `${cur.toFixed(2)}%`, highlight: true },
      { label: hi ? `${targetPct}% के लिए ज़रूरी कक्षाएँ` : `Classes Needed for ${targetPct}%`, value: hi ? `अगली ${need} कक्षाओं में लगातार उपस्थित रहें` : `Attend next ${need} consecutive class(es)`, highlight: true },
    ],
  };
}

export function calculateAttendance(v: Record<string, string | number | boolean>): CalcOutput {
  return attendanceResult(v, false);
}

export function calculateAttendanceHindi(v: Record<string, string | number | boolean>): CalcOutput {
  return attendanceResult(v, true);
}

export const educationCalcTools: CalcToolDef[] = [
  {
    slug: "percentage-grade-marks",
    hub: "education",
    title: "Percentage, Marks & Grade Calculator",
    description: "Calculate exam percentage, pass/division status and letter grade from obtained and maximum marks.",
    keywords: ["percentage calculator marks", "grade calculator", "exam marks percentage"],
    lastUpdated: UPDATED,
    formula: "Percentage = (Obtained Marks ÷ Maximum Marks) × 100",
    fields: [
      { id: "obtained", label: "Marks Obtained", type: "number", defaultValue: 432, min: 0, step: 1 },
      { id: "total", label: "Maximum Marks", type: "number", defaultValue: 500, min: 1, step: 1 },
    ],
    compute(v) {
      const obt = num(v.obtained);
      const tot = Math.max(1, num(v.total, 100));
      if (obt > tot) return { metrics: [], error: "Obtained marks cannot exceed maximum marks." };
      const pct = (obt / tot) * 100;
      const grade = pct >= 90 ? "A+ (Outstanding)" : pct >= 80 ? "A (Excellent)" : pct >= 70 ? "B+ (Very Good)" : pct >= 60 ? "B (First Division)" : pct >= 50 ? "C (Second Division)" : pct >= 33 ? "D (Pass)" : "Below 33%";
      return {
        metrics: [
          { label: "Percentage", value: `${pct.toFixed(2)}%`, highlight: true },
          { label: "Indicative Grade / Division", value: grade },
          { label: "Marks Remaining for Full Score", value: String(tot - obt) },
        ],
      };
    },
  },
  {
    slug: "cgpa-percentage",
    hub: "education",
    title: "CGPA, SGPA & GPA to Percentage Converter",
    description: "Convert 10-point CGPA or SGPA to percentage using CBSE (×9.5), engineering (−0.75×10) or custom university scales.",
    keywords: ["CGPA to percentage", "SGPA calculator", "GPA converter"],
    lastUpdated: UPDATED,
    fields: [
      { id: "cgpa", label: "CGPA / SGPA Score", type: "number", defaultValue: 8.4, min: 0, max: 10, step: 0.05 },
      {
        id: "scale",
        label: "Conversion Formula",
        type: "select",
        defaultValue: "cbse",
        options: [
          { label: "CBSE / Standard 9.5× (CGPA × 9.5)", value: "cbse" },
          { label: "Mumbai / VTU style ((CGPA − 0.75) × 10)", value: "minus075" },
          { label: "SPPU / Engineering ((CGPA − 0.5) × 10)", value: "minus050" },
          { label: "Direct 10× (CGPA × 10)", value: "ten" },
        ],
      },
    ],
    compute(v) {
      const c = Math.min(10, Math.max(0, num(v.cgpa)));
      const sc = String(v.scale);
      const pct = sc === "cbse" ? c * 9.5 : sc === "minus075" ? Math.max(0, (c - 0.75) * 10) : sc === "minus050" ? Math.max(0, (c - 0.5) * 10) : c * 10;
      const gpa4 = (c / 10) * 4;
      return {
        metrics: [
          { label: "Converted Percentage", value: `${pct.toFixed(2)}%`, highlight: true },
          { label: "Approximate 4.0 GPA Equivalent", value: `${gpa4.toFixed(2)} / 4.0` },
        ],
        note: "Always verify the exact conversion formula printed on your university or board transcript.",
      };
    },
  },
  {
    slug: "attendance-calculator",
    hub: "education",
    title: "Attendance Percentage & Required Classes Calculator",
    description: "Check your current class attendance percentage and calculate how many classes you must attend or can miss to keep 75% or 85%.",
    keywords: ["attendance calculator", "75% attendance calculator", "bunk calculator"],
    lastUpdated: UPDATED,
    fields: attendanceFields,
    compute: calculateAttendance,
  },
  {
    slug: "fraction-average-ratio",
    hub: "education",
    title: "Fraction, Average, Ratio & Proportion Calculator",
    description: "Simplify fractions, compute decimal/percentage equivalents, calculate arithmetic averages and solve A:B = C:X proportions.",
    keywords: ["fraction calculator", "average calculator", "ratio calculator", "proportion solver"],
    lastUpdated: UPDATED,
    fields: [
      { id: "numA", label: "Numerator / Value A", type: "number", defaultValue: 18, step: 1 },
      { id: "denB", label: "Denominator / Value B", type: "number", defaultValue: 24, step: 1 },
      { id: "scaleC", label: "Target Ratio Left Side (C for C:X)", type: "number", defaultValue: 60, step: 1 },
      { id: "list", label: "Numbers for Average (comma-separated)", type: "text", defaultValue: "78, 84, 91, 67, 85" },
    ],
    compute(v) {
      const a = Math.round(num(v.numA));
      const b = Math.round(num(v.denB));
      if (b === 0) return { metrics: [], error: "Denominator / Value B cannot be zero." };
      const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
      const d = gcd(a, b) || 1;
      const xSolved = (num(v.scaleC) * b) / (a || 1);
      const nums = String(v.list || "")
        .split(/[\s,]+/)
        .map(Number)
        .filter((n) => Number.isFinite(n));
      const avg = nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 0;
      return {
        metrics: [
          { label: "Simplified Fraction & Ratio", value: `${a / d}/${b / d} (${a / d}:${b / d})`, highlight: true },
          { label: "Decimal & Percentage", value: `${(a / b).toFixed(4)} (${((a / b) * 100).toFixed(2)}%)` },
          { label: "Solved Proportion (C : X)", value: `${num(v.scaleC)} : ${xSolved.toFixed(2)}` },
          { label: `Average of ${nums.length} Numbers`, value: nums.length ? avg.toFixed(2) : "—" },
        ],
      };
    },
  },
  {
    slug: "exam-rank-percentile",
    hub: "education",
    title: "NEET / JEE / CUET Percentile to Rank Estimator",
    description: "Estimate an indicative All-India Rank range from your exam percentile and total appeared candidates.",
    keywords: ["percentile to rank calculator", "jee rank predictor", "neet percentile rank estimator", "cuet percentile calculator"],
    lastUpdated: UPDATED,
    disclaimer: "Statistical approximation only: Rank ≈ ((100 - Percentile) / 100) × Total Candidates + 1. Official NTA/exam ranks depend on tie-breaking rules and multi-session normalization.",
    fields: [
      { id: "percentile", label: "Your Percentile (0 – 100)", type: "number", defaultValue: 96.5, min: 0, max: 100, step: 0.01 },
      { id: "candidates", label: "Total Appeared Candidates", type: "number", defaultValue: 1200000, min: 100, step: 10000 },
    ],
    compute(v) {
      const p = num(v.percentile, 96.5);
      const total = Math.max(100, num(v.candidates, 1200000));
      if (p < 0 || p > 100) return { metrics: [], error: "Percentile must be between 0 and 100." };
      const estRank = Math.max(1, Math.round(((100 - p) / 100) * total) + 1);
      const low = Math.max(1, Math.round(estRank * 0.9));
      const high = Math.max(estRank, Math.round(estRank * 1.1));
      return {
        metrics: [
          { label: "Estimated Indicative Rank", value: `#${estRank.toLocaleString("en-IN")}`, highlight: true },
          { label: "Likely Rank Band (±10%)", value: `#${low.toLocaleString("en-IN")} – #${high.toLocaleString("en-IN")}` },
          { label: "Candidates Ahead (Approx.)", value: (estRank - 1).toLocaleString("en-IN") },
        ],
      };
    },
  },
];

export interface EducationInteractiveTool extends VerseToolMeta {
  kind: "study-planner" | "scientific-calc" | "school-docs" | "erp-enquiry";
}

export const educationInteractiveTools: EducationInteractiveTool[] = [
  {
    slug: "study-exam-planner",
    hub: "education",
    kind: "study-planner",
    title: "Study Timetable, Pomodoro Timer, Exam Countdown & Flashcards",
    description: "Plan daily study blocks, run a 25/5 Pomodoro focus timer, track exam countdowns and practice flashcards locally in your browser.",
    keywords: ["study planner", "pomodoro timer", "exam countdown", "flashcard maker"],
    lastUpdated: UPDATED,
  },
  {
    slug: "scientific-unit-calc",
    hub: "education",
    kind: "scientific-calc",
    title: "Scientific Calculator & Physics/Math Unit Converter",
    description: "Evaluate trigonometric, logarithmic, power and factorial expressions plus convert length, mass, temperature and energy units.",
    keywords: ["scientific calculator online", "unit converter students"],
    lastUpdated: UPDATED,
  },
  {
    slug: "school-document-maker",
    hub: "education",
    kind: "school-docs",
    title: "Teacher & School Document Generator (Templates & PDF)",
    description: "Create printable Report Cards, Marksheets, Timetables, Attendance Sheets, Fee Receipts, Certificates, Bonafide Templates, Lesson Plans, Question Papers, Seating Plans, Exam Schedules, Admission Forms, ID Cards & PTM Schedules.",
    keywords: ["report card generator", "marksheet maker", "bonafide certificate template", "question paper builder", "school timetable"],
    adEligible: false,
    lastUpdated: UPDATED,
    disclaimer: "All school document inputs stay on your device and are exported directly to print/PDF without storing student personal data on our servers.",
  },
  {
    slug: "school-erp-enquiry",
    hub: "education",
    kind: "erp-enquiry",
    title: "School ERP & CRM Demo Enquiry (For Administrators)",
    description: "Request a non-intrusive demonstration of institution-ready school ERP and CRM workflows for your school or college.",
    keywords: ["school ERP demo", "school CRM enquiry"],
    faqs: [
      {
        q: "Who should submit a school ERP demo enquiry?",
        a: "School and college administrators can use the form to discuss institutional workflows such as admissions, attendance, fees, and parent communication.",
      },
      {
        q: "What should I include in my enquiry?",
        a: "Use an institutional contact and describe the workflows you want to evaluate, your approximate school size, and any data migration or integration requirements. Leave out student records and account credentials.",
      },
      {
        q: "How can I prepare for the demonstration?",
        a: "Pick one everyday task, such as taking attendance or reconciling fees, and ask to see who can complete, approve, correct, and export it. Bring questions about role permissions, reporting, and staff onboarding.",
      },
    ],
    processing: "server",
    lastUpdated: UPDATED,
  },
];

export const allEducationToolsMeta: VerseToolMeta[] = [
  ...educationCalcTools,
  ...unitMathPackEducation,
  ...educationExtraPack,
  ...matrixEducationPack,
  ...exp500Education,
  ...topNotchEducationTools,
  ...global500EducationCalc,
  ...global500EducationInteractive,
  ...global1000EducationCalc,
  ...global3000MetaForHub("education"),
  ...educationInteractiveTools,
];

export const educationCalcMap = new Map([...educationCalcTools, ...unitMathPackEducation, ...educationExtraPack, ...matrixEducationPack, ...exp500Education, ...topNotchEducationTools, ...global500EducationCalc].map((t) => [t.slug, t]));

export const existingEducationLinks = [
  { title: "Word & Reading Time Counter", path: "/tools/docverse/word-counter", description: "Count essay words, reading & speaking time" },
  { title: "Character Limit Counter", path: "/tools/text/character-limits", description: "Check short-answer and form character limits" },
  { title: "Age Calculator", path: "/tools/age-calculator", description: "Exact age in years, months & days" },
];
