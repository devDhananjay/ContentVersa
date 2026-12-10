import { formatInr } from "./finance-rules";
import type { CalcToolDef, VerseToolMeta } from "./verse-types";

export const JOB_TOOLS_PATH = "/jobs/tools";
const UPDATED = "2026-12-10";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const jobCalcTools: CalcToolDef[] = [
  {
    slug: "exam-age-eligibility",
    hub: "education",
    title: "Government Exam Age & Relaxation Eligibility Calculator",
    description: "Check exact age on an official cut-off date and evaluate category-wise upper age relaxation for recruitment notices.",
    keywords: ["age eligibility calculator", "govt exam age relaxation", "cut off date age"],
    ymylKind: "schemes",
    lastUpdated: UPDATED,
    disclaimer: "Verify the exact cut-off date and category relaxation rules in your specific SSC, UPSC, Railway or State PSC notification.",
    fields: [
      { id: "dob", label: "Date of Birth", type: "date", defaultValue: "2000-05-15" },
      { id: "cutoff", label: "Notification Cut-Off Date", type: "date", defaultValue: "2026-08-01" },
      { id: "minAge", label: "Minimum Age Required (Years)", type: "number", defaultValue: 18, min: 14, max: 40, step: 1 },
      { id: "maxAge", label: "General Upper Age Limit (Years)", type: "number", defaultValue: 27, min: 18, max: 60, step: 1 },
      {
        id: "relaxation",
        label: "Category Age Relaxation (Years)",
        type: "select",
        defaultValue: "0",
        options: [
          { label: "General / UR (0 years)", value: "0" },
          { label: "OBC-NCL (+3 years typical)", value: "3" },
          { label: "SC / ST (+5 years typical)", value: "5" },
          { label: "PwBD General (+10 years typical)", value: "10" },
        ],
      },
    ],
    compute(v) {
      const dob = new Date(String(v.dob));
      const cut = new Date(String(v.cutoff));
      if (!Number.isFinite(dob.getTime()) || !Number.isFinite(cut.getTime()) || dob > cut) {
        return { metrics: [], error: "Enter a date of birth earlier than the cut-off date." };
      }
      let years = cut.getUTCFullYear() - dob.getUTCFullYear();
      let months = cut.getUTCMonth() - dob.getUTCMonth();
      let days = cut.getUTCDate() - dob.getUTCDate();
      if (days < 0) {
        months -= 1;
        days += new Date(Date.UTC(cut.getUTCFullYear(), cut.getUTCMonth(), 0)).getUTCDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }
      const exactYears = years + months / 12 + days / 365.25;
      const effectiveMax = num(v.maxAge) + num(v.relaxation);
      const eligible = exactYears >= num(v.minAge) && exactYears <= effectiveMax;
      return {
        metrics: [
          { label: "Age on Cut-Off Date", value: `${years} yrs, ${months} mo, ${days} days`, highlight: true },
          { label: "Effective Upper Age Limit", value: `${effectiveMax} years` },
          { label: "Eligibility Status", value: eligible ? "Within specified age window" : "Outside specified age window", highlight: true },
        ],
      };
    },
  },
  {
    slug: "salary-comparison",
    hub: "education",
    title: "Job Offer & Salary Comparison Calculator",
    description: "Compare two job offers on annual CTC, variable bonus, monthly fixed pay and city cost-of-living index.",
    keywords: ["job offer comparison", "salary comparison India"],
    lastUpdated: UPDATED,
    fields: [
      { id: "ctcA", label: "Offer A Total CTC (₹)", type: "number", defaultValue: 1000000, min: 0, step: 25000 },
      { id: "varA", label: "Offer A Variable / Bonus (%)", type: "number", defaultValue: 10, min: 0, max: 50, step: 5 },
      { id: "colA", label: "Offer A Monthly Living Cost (₹)", type: "number", defaultValue: 30000, min: 0, step: 2000 },
      { id: "ctcB", label: "Offer B Total CTC (₹)", type: "number", defaultValue: 1200000, min: 0, step: 25000 },
      { id: "varB", label: "Offer B Variable / Bonus (%)", type: "number", defaultValue: 20, min: 0, max: 50, step: 5 },
      { id: "colB", label: "Offer B Monthly Living Cost (₹)", type: "number", defaultValue: 45000, min: 0, step: 2000 },
    ],
    compute(v) {
      const fixedA = num(v.ctcA) * (1 - num(v.varA) / 100);
      const fixedB = num(v.ctcB) * (1 - num(v.varB) / 100);
      const netSurplusA = fixedA - num(v.colA) * 12;
      const netSurplusB = fixedB - num(v.colB) * 12;
      return {
        metrics: [
          { label: "Offer A Fixed Pay / Net Surplus", value: `${formatInr(fixedA)} / ${formatInr(netSurplusA)}`, highlight: netSurplusA >= netSurplusB },
          { label: "Offer B Fixed Pay / Net Surplus", value: `${formatInr(fixedB)} / ${formatInr(netSurplusB)}`, highlight: netSurplusB > netSurplusA },
        ],
      };
    },
  },
];

export interface JobInteractiveTool extends VerseToolMeta {
  kind: "typing-test" | "grammar-quiz";
}

export const jobInteractiveTools: JobInteractiveTool[] = [
  {
    slug: "typing-speed-test",
    hub: "education",
    kind: "typing-test",
    title: "Typing Speed & Accuracy Test (WPM Practice)",
    description: "Measure live net words-per-minute (WPM), keystrokes and accuracy for SSC, court and clerical typing skill tests.",
    keywords: ["typing speed test WPM", "SSC typing test practice", "CPCT typing"],
    lastUpdated: UPDATED,
  },
  {
    slug: "practice-quiz-interview",
    hub: "education",
    kind: "grammar-quiz",
    title: "English Grammar, Current Affairs & Interview Practice",
    description: "Practice original multiple-choice English grammar questions and review structured interview preparation checklists.",
    keywords: ["English grammar practice", "interview preparation guide", "mock quiz"],
    lastUpdated: UPDATED,
  },
];

export const allJobToolsMeta: VerseToolMeta[] = [...jobCalcTools, ...jobInteractiveTools];
export const jobCalcMap = new Map(jobCalcTools.map((t) => [t.slug, t]));
